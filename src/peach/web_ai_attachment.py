"""Validate complete attachments for the selected AI provider."""
from __future__ import annotations

import base64
import io
from dataclasses import dataclass

from PIL import Image

from .user_messages import UserValueError

MAX_IMAGE_BYTES = 4 * 1024 * 1024
MAX_ENCODED_IMAGE = 4 * ((MAX_IMAGE_BYTES + 2) // 3)
MAX_TEXT_BYTES = 64 * 1024
MAX_VIDEO_BYTES = 50 * 1024 * 1024
MAX_ENCODED_VIDEO = 4 * ((MAX_VIDEO_BYTES + 2) // 3)
MAX_REQUEST_BYTES = MAX_ENCODED_VIDEO + 16 * 1024
_VIDEO_TYPES = {"video/mp4", "video/mov", "video/webm", "video/mpeg"}
_IMAGE_TYPES = {"PNG": "image/png", "JPEG": "image/jpeg", "WEBP": "image/webp"}


@dataclass(frozen=True)
class Attachment:
    image: bytes | None = None
    text: str | None = None
    video_url: str | None = None
    image_media_type: str | None = None

    @property
    def media(self) -> dict[str, str]:
        if self.video_url is not None:
            return {"video_url": self.video_url}
        if self.image_media_type is not None:
            return {"image_media_type": self.image_media_type}
        return {}


def prepare_image(encoded: object) -> Attachment:
    if not isinstance(encoded, str) or not encoded or len(encoded) > MAX_ENCODED_IMAGE:
        raise UserValueError("api.aiLibrary.invalidHelpImage")
    try:
        raw = base64.b64decode(encoded, validate=True)
        if len(raw) > MAX_IMAGE_BYTES:
            raise ValueError
        with Image.open(io.BytesIO(raw), formats=list(_IMAGE_TYPES)) as original:
            if getattr(original, "is_animated", False):
                raise ValueError
            mime_type = _IMAGE_TYPES[original.format]
            original.verify()
        return Attachment(image=raw, image_media_type=mime_type)
    except (ValueError, OSError, SyntaxError, Image.DecompressionBombError):
        raise UserValueError("api.aiLibrary.invalidHelpImage") from None


def _prepare_video(value: object) -> Attachment:
    if not isinstance(value, dict):
        raise UserValueError("api.aiLibrary.invalidVideoAttachment")
    mime, encoded = value.get("mime_type"), value.get("data")
    if (not isinstance(mime, str) or mime not in _VIDEO_TYPES
            or not isinstance(encoded, str) or not encoded or len(encoded) > MAX_ENCODED_VIDEO):
        raise UserValueError("api.aiLibrary.invalidVideoAttachment")
    try:
        if not 0 < len(base64.b64decode(encoded, validate=True)) <= MAX_VIDEO_BYTES:
            raise ValueError
    except ValueError:
        raise UserValueError("api.aiLibrary.invalidVideoAttachment") from None
    return Attachment(video_url=f"data:{mime};base64,{encoded}")


def prepare(body: dict) -> Attachment:
    if sum(field in body for field in ("image", "video", "attachment_text")) > 1:
        raise UserValueError("api.aiLibrary.onlyOneAttachment")
    if "video" in body:
        return _prepare_video(body["video"])
    if "image" in body:
        return prepare_image(body["image"])
    if "attachment_text" not in body:
        return Attachment()
    value = body["attachment_text"]
    if not isinstance(value, str) or not value.strip() or "\x00" in value:
        raise UserValueError("api.aiLibrary.invalidAttachmentText")
    try:
        size = len(value.encode("utf-8"))
    except UnicodeEncodeError:
        raise UserValueError("api.aiLibrary.invalidAttachmentText") from None
    if size > MAX_TEXT_BYTES:
        raise UserValueError("api.aiLibrary.invalidAttachmentText")
    return Attachment(text=value)


def inference_error(code: str, attachment: Attachment) -> UserValueError:
    if code in {"invalid", "invalid_output", "upstream", "provider"}:
        if attachment.video_url is not None:
            code = "videoAttachmentRejected"
        elif attachment.image is not None:
            code = "helpImageModel"
    return UserValueError("api.aiLibrary." + code, status_code=502)

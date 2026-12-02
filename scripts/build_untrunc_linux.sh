#!/usr/bin/env bash
set -euo pipefail

project="$(cd "$(dirname "$0")/.." && pwd)"
output="${1:?Usage: bash scripts/build_untrunc_linux.sh OUTPUT}"
mkdir -p "$output"
output="$(cd "$output" && pwd)"
python3 "$project/scripts/fetch_untrunc_sources.py" prepare "$output"
ffmpeg="$output/work/ffmpeg"
cd "$ffmpeg"
./configure --disable-autodetect --disable-everything --disable-programs --disable-doc \
  --disable-debug --disable-shared --enable-static --disable-network --disable-avdevice \
  --disable-avfilter --disable-swscale --disable-swresample --enable-protocol=file \
  --enable-demuxer=mov --enable-decoder=h264,hevc,mpeg4,aac,mp3,alac,amrnb,amrwb,pcm_s16le,pcm_s16be,pcm_s24le,pcm_s24be,mjpeg,prores \
  --enable-parser=h264,hevc,aac,mpegaudio
make -j"$(nproc)"

cd "$output/work/untrunc"
revision="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["version"])' "$project/scripts/untrunc-sources.json")"
make -j"$(nproc)" FF_VER=shared IS_RELEASE=1 EXE=untrunc VER="$revision" \
  CXXFLAGS="-O3 -std=c++17 -D_FILE_OFFSET_BITS=64 -idirafter $ffmpeg" \
  LDFLAGS="$ffmpeg/libavformat/libavformat.a $ffmpeg/libavcodec/libavcodec.a $ffmpeg/libavutil/libavutil.a -pthread -ldl -lm -s"
install -m 755 untrunc "$output/untrunc"

# 源码归档、重建脚本和两份许可证与二进制放入同一镜像。
doc="$output/doc"
mkdir -p "$doc/scripts" "$doc/src/peach"
cp -r "$output/sources" "$doc/"
cp "$project"/scripts/{build_untrunc_linux.sh,fetch_untrunc_sources.py,fetch_ffmpeg_sources.py,untrunc-sources.json} "$doc/scripts/"
cp "$project"/src/peach/{__init__.py,user_agent.py} "$doc/src/peach/"
cp "$project/LICENSE" "$doc/LICENSE"
cp COPYING "$doc/LICENSE-untrunc"
cp "$ffmpeg/COPYING.LGPLv2.1" "$doc/LICENSE-FFmpeg"
cp "$ffmpeg/ffbuild/config.mak" "$doc/buildconf.txt"
dpkg-query -W build-essential g++ make nasm pkg-config > "$doc/build-environment.txt"

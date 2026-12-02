import type { ReactNode } from 'react';
import { ProgressBar } from '@/components/base/progress/progress';
import type { UploadReading } from '../../api';
import { t } from '../../i18n';

/** 上传采用浏览器的字节计数。请求体发完后等待接口返回处理结果。 */
export function UploadProgress({ reading, label = t(reading?.sent ? 'shell:fileTransfer.processing' : 'shell:fileTransfer.uploading') }: {
  reading: UploadReading | null; label?: ReactNode;
}) {
  return <ProgressBar label={label} size="sm" className="w-full" isIndeterminate={!reading?.total || reading.sent}
    value={reading?.loaded} maxValue={reading?.total || 1} showValueLabel={!!reading?.total && !reading.sent} />;
}

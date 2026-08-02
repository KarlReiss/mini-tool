/* eslint-disable */
// @ts-ignore
import request from '@/app/http/vue-query';
import { CustomRequestOptions_ } from '@/app/http/types';

import * as API from './types';

/** OCR 识别 支持两种方式：传 image（新文件，保存+识别），或传 filePath（已有文件路径，直接读磁盘识别，不重复保存）。 POST /ai/ocr/api/recognize */
export function aiOcrApiRecognizeUsingPost({
  body,
  image,
  options,
}: {
  body: API.AiOcrApiRecognizeUsingPostBody;
  image?: globalThis.File;
  options?: CustomRequestOptions_;
}) {
  const formData = new FormData();

  if (image) {
    formData.append('image', image);
  }

  Object.keys(body).forEach((ele) => {
    const item = (body as { [key: string]: any })[ele];

    if (item !== undefined && item !== null) {
      if (typeof item === 'object' && !(item instanceof globalThis.File)) {
        if (item instanceof Array) {
          item.forEach((f) => formData.append(ele, f || ''));
        } else {
          formData.append(ele, JSON.stringify(item));
        }
      } else {
        formData.append(ele, item);
      }
    }
  });

  return request<API.OcrRecognizeResponse>('/ai/ocr/api/recognize', {
    method: 'POST',
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    data: formData,
    ...(options || {}),
  });
}

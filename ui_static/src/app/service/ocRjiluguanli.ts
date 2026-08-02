/* eslint-disable */
// @ts-ignore
import request from '@/app/http/vue-query';
import { CustomRequestOptions_ } from '@/app/http/types';

import * as API from './types';

/** 删除记录（软删除） DELETE /ai/ocr/record/delete/${param0} */
export function aiOcrRecordOpenApiDeleteIdUsingDelete({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.AiOcrRecordOpenApiDeleteIdUsingDeleteParams;
  options?: CustomRequestOptions_;
}) {
  const { id: param0, ...queryParams } = params;

  return request<API.AiOcrRecordOpenApiDeleteIdUsingDeleteResponse>(
    `/ai/ocr/record/delete/${param0}`,
    {
      method: 'DELETE',
      params: { ...queryParams },
      ...(options || {}),
    }
  );
}

/** 获取记录详情（含原始 JSON） GET /ai/ocr/record/detail/${param0} */
export function aiOcrRecordDetailIdUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.AiOcrRecordDetailIdUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  const { id: param0, ...queryParams } = params;

  return request<API.OcrDetailResponse>(`/ai/ocr/record/detail/${param0}`, {
    method: 'GET',
    params: { ...queryParams },
    ...(options || {}),
  });
}

/** 分页查询记录列表 GET /ai/ocr/record/list */
export function aiOcrRecordListUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.AiOcrRecordListUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  return request<API.OcrListResponse>('/ai/ocr/record/list', {
    method: 'GET',
    params: {
      // pageNo has a default value: 1
      pageNo: '1',
      // pageSize has a default value: 10
      pageSize: '10',

      ...params,
    },
    ...(options || {}),
  });
}

/* eslint-disable */
// @ts-ignore
import request from '@/app/http/vue-query';
import { CustomRequestOptions_ } from '@/app/http/types';

import * as API from './types';

/** 危化品出库申请列表 分页查询当前用户危化品出库（领用）申请列表 GET /lims/app/hazardousRecord/list */
export function limsAppHazardousRecordListUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppHazardousRecordListUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppHazardousRecordListUsingGetResponse>(
    '/lims/app/hazardousRecord/list',
    {
      method: 'GET',
      params: {
        // pageNo has a default value: 1
        pageNo: '1',
        // pageSize has a default value: 20
        pageSize: '20',
        ...params,
      },
      ...(options || {}),
    }
  );
}

/** 危化品确认出库 确认出库：标记 relation 已出库、扣减库存、更新申请单状态 POST /lims/app/hazardousRecord/outbound */
export function limsAppHazardousRecordOutboundUsingPost({
  body,
  options,
}: {
  body: API.LimsAppHazardousRecordOutboundUsingPostBody;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppHazardousRecordOutboundUsingPostResponse>(
    '/lims/app/hazardousRecord/outbound',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      data: body,
      ...(options || {}),
    }
  );
}

/** 危化品扫码查物品详情 扫物品条码查询 TbHazardousInventoryRelation 详情 GET /lims/app/hazardousRecord/scan/${param0} */
export function limsAppHazardousRecordScanCodeUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppHazardousRecordScanCodeUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  const { code: param0, ...queryParams } = params;

  return request<API.LimsAppHazardousRecordScanCodeUsingGetResponse>(
    `/lims/app/hazardousRecord/scan/${param0}`,
    {
      method: 'GET',
      params: { ...queryParams },
      ...(options || {}),
    }
  );
}

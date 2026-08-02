/* eslint-disable */
// @ts-ignore
import request from '@/app/http/vue-query';
import { CustomRequestOptions_ } from '@/app/http/types';

import * as API from './types';

/** 试剂耗材出库申请列表 分页查询当前用户出库（领用）申请列表 GET /lims/app/reagentRecord/list */
export function limsAppReagentRecordListUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppReagentRecordListUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppReagentRecordListUsingGetResponse>(
    '/lims/app/reagentRecord/list',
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

/** 试剂耗材确认出库 确认出库：标记 relation 已出库、扣减库存、更新申请单状态 POST /lims/app/reagentRecord/outbound */
export function limsAppReagentRecordOutboundUsingPost({
  body,
  options,
}: {
  body: API.LimsAppReagentRecordOutboundUsingPostBody;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppReagentRecordOutboundUsingPostResponse>(
    '/lims/app/reagentRecord/outbound',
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

/** 试剂耗材扫码查物品详情 扫物品条码查询 TbReagentInventoryRelation 详情 GET /lims/app/reagentRecord/scan/${param0} */
export function limsAppReagentRecordScanCodeUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppReagentRecordScanCodeUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  const { code: param0, ...queryParams } = params;

  return request<API.LimsAppReagentRecordScanCodeUsingGetResponse>(
    `/lims/app/reagentRecord/scan/${param0}`,
    {
      method: 'GET',
      params: { ...queryParams },
      ...(options || {}),
    }
  );
}

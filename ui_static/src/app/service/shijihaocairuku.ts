/* eslint-disable */
// @ts-ignore
import request from '@/app/http/vue-query';
import { CustomRequestOptions_ } from '@/app/http/types';

import * as API from './types';

/** 试剂耗材确认入库 确认入库：更新数量/库存/生成实物条码，根据采购类目保质期参数自动计算到期日 POST /lims/app/reagentReceive/inbound */
export function limsAppReagentReceiveInboundUsingPost({
  body,
  options,
}: {
  body: API.LimsAppReagentReceiveInboundUsingPostBody;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppReagentReceiveInboundUsingPostResponse>(
    '/lims/app/reagentReceive/inbound',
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

/** 试剂耗材入库列表 分页查询采购入库单（状态≠0） GET /lims/app/reagentReceive/list */
export function limsAppReagentReceiveListUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppReagentReceiveListUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppReagentReceiveListUsingGetResponse>(
    '/lims/app/reagentReceive/list',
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

/** 试剂耗材扫码查详情 扫批次码查询采购单详情及可入库数量、保质期参数 GET /lims/app/reagentReceive/scan/${param0} */
export function limsAppReagentReceiveScanBatchNumberUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppReagentReceiveScanBatchNumberUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  const { batchNumber: param0, ...queryParams } = params;

  return request<API.LimsAppReagentReceiveScanBatchNumberUsingGetResponse>(
    `/lims/app/reagentReceive/scan/${param0}`,
    {
      method: 'GET',
      params: { ...queryParams },
      ...(options || {}),
    }
  );
}

/* eslint-disable */
// @ts-ignore
import request from '@/app/http/vue-query';
import { CustomRequestOptions_ } from '@/app/http/types';

import * as API from './types';

/** 危化品确认入库 危化品确认入库，额外支持危化品类型/包装方式/存放地点 POST /lims/app/hazardousReceive/inbound */
export function limsAppHazardousReceiveInboundUsingPost({
  body,
  options,
}: {
  body: API.LimsAppHazardousReceiveInboundUsingPostBody;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppHazardousReceiveInboundUsingPostResponse>(
    '/lims/app/hazardousReceive/inbound',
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

/** 危化品入库列表 分页查询危化品采购入库单（状态≠0） GET /lims/app/hazardousReceive/list */
export function limsAppHazardousReceiveListUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppHazardousReceiveListUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppHazardousReceiveListUsingGetResponse>(
    '/lims/app/hazardousReceive/list',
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

/** 危化品扫码查详情 扫批次码查询危化品采购单详情 GET /lims/app/hazardousReceive/scan/${param0} */
export function limsAppHazardousReceiveScanBatchNumberUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppHazardousReceiveScanBatchNumberUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  const { batchNumber: param0, ...queryParams } = params;

  return request<API.LimsAppHazardousReceiveScanBatchNumberUsingGetResponse>(
    `/lims/app/hazardousReceive/scan/${param0}`,
    {
      method: 'GET',
      params: { ...queryParams },
      ...(options || {}),
    }
  );
}

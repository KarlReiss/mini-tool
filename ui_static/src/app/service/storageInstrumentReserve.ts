/* eslint-disable */
// @ts-ignore
import request from '@/app/http/vue-query';
import { CustomRequestOptions_ } from '@/app/http/types';

import * as API from './types';

/** 设备预约列表 GET /appDevice/storageInstrumentReserve/reserveList */
export function appDeviceStorageInstrumentReserveReserveListUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.AppDeviceStorageInstrumentReserveReserveListUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  return request<API.AppDeviceStorageInstrumentReserveReserveListUsingGetResponse>(
    '/appDevice/storageInstrumentReserve/reserveList',
    {
      method: 'GET',
      params: {
        ...params,
      },
      ...(options || {}),
    }
  );
}

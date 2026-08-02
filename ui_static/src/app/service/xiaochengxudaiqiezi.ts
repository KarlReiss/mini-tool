/* eslint-disable */
// @ts-ignore
import request from '@/app/http/vue-query';
import { CustomRequestOptions_ } from '@/app/http/types';

import * as API from './types';

/** 待签字数量统计 统计当前用户三种业务类型的待签字数量，数量为 0 也返回 GET /lims/app/sign/countByType */
export function limsAppSignCountByTypeUsingGet({
  options,
}: {
  options?: CustomRequestOptions_;
}) {
  return request<API.ResultListSignCountVO_>('/lims/app/sign/countByType', {
    method: 'GET',
    ...(options || {}),
  });
}

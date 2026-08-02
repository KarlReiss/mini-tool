/* eslint-disable */
// @ts-ignore
import request from '@/app/http/vue-query';
import { CustomRequestOptions_ } from '@/app/http/types';

import * as API from './types';

/** 用户列表 GET /user/listAll */
export function listAllUsingGet({
  options,
}: {
  options?: CustomRequestOptions_;
}) {
  return request<API.ListAllUsingGetResponse>('/user/listAll', {
    method: 'GET',
    ...(options || {}),
  });
}

/* eslint-disable */
// @ts-ignore
import request from '@/app/http/vue-query';
import { CustomRequestOptions_ } from '@/app/http/types';

import * as API from './types';

/** 注册接口 POST /sys/wxRegister */
export function sysWxRegisterUsingPost({
  body,
  options,
}: {
  body: API.SysWxRegisterUsingPostBody;
  options?: CustomRequestOptions_;
}) {
  return request<API.SysWxRegisterUsingPostResponse>('/sys/wxRegister', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  });
}

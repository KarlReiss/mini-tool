/* eslint-disable */
// @ts-ignore
import request from '@/app/http/vue-query';
import { CustomRequestOptions_ } from '@/app/http/types';

import * as API from './types';

/** 登录接口 POST /sys/wxLogin */
export function sysWxLoginUsingPost({
  body,
  options,
}: {
  body: API.SysWxLoginUsingPostBody;
  options?: CustomRequestOptions_;
}) {
  return request<API.SysWxLoginUsingPostResponse>('/sys/wxLogin', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  });
}

/* eslint-disable */
// @ts-ignore
import request from '@/app/http/vue-query';
import { CustomRequestOptions_ } from '@/app/http/types';

import * as API from './types';

/** 根据token获取用户信息 GET /third/user/getInfoByToken */
export function thirdUserGetInfoByTokenUsingGet({
  body,
  options,
}: {
  body: API.ThirdUserGetInfoByTokenUsingGetBody;
  options?: CustomRequestOptions_;
}) {
  return request<API.ThirdUserGetInfoByTokenUsingGetResponse>(
    '/third/user/getInfoByToken',
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      data: body,
      ...(options || {}),
    }
  );
}

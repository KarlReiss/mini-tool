/* eslint-disable */
// @ts-ignore
import request from '@/app/http/vue-query';
import { CustomRequestOptions_ } from '@/app/http/types';

import * as API from './types';

/** 根据code查询数据字典 GET /lims/app/dict/getDictItems/${param0} */
export function limsAppDictGetDictItemsDictCodeUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppDictGetDictItemsDictCodeUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  const { dictCode: param0, ...queryParams } = params;

  return request<API.LimsAppDictGetDictItemsDictCodeUsingGetResponse>(
    `/lims/app/dict/getDictItems/${param0}`,
    {
      method: 'GET',
      params: { ...queryParams },
      ...(options || {}),
    }
  );
}

/** 样本存储分页 GET /lims/app/framework/storage/page */
export function limsAppFrameworkStoragePageUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppFrameworkStoragePageUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppFrameworkStoragePageUsingGetResponse>(
    '/lims/app/framework/storage/page',
    {
      method: 'GET',
      params: {
        ...params,
      },
      ...(options || {}),
    }
  );
}

/** 电子实验记录本详情 GET /lims/app/labInfo/detail/${param0} */
export function limsAppLabInfoDetailIdUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppLabInfoDetailIdUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  const { id: param0, ...queryParams } = params;

  return request<API.LimsAppLabInfoDetailIdUsingGetResponse>(
    `/lims/app/labInfo/detail/${param0}`,
    {
      method: 'GET',
      params: { ...queryParams },
      ...(options || {}),
    }
  );
}

/** 通用保存签字 POST /lims/app/labInfo/doSign */
export function limsAppLabInfoDoSignUsingPost({
  body,
  options,
}: {
  body: API.LimsAppLabInfoDoSignUsingPostBody;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppLabInfoDoSignUsingPostResponse>(
    '/lims/app/labInfo/doSign',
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

/** 电子实验记录分页 GET /lims/app/labInfo/list */
export function limsAppLabInfoListUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppLabInfoListUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppLabInfoListUsingGetResponse>(
    '/lims/app/labInfo/list',
    {
      method: 'GET',
      params: {
        ...params,
      },
      ...(options || {}),
    }
  );
}

/** 通用所有签字列表 GET /lims/app/sign/allList */
export function limsAppSignAllListUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppSignAllListUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppSignAllListUsingGetResponse>(
    '/lims/app/sign/allList',
    {
      method: 'GET',
      params: {
        ...params,
      },
      ...(options || {}),
    }
  );
}

/** 通用获取签字详情 GET /lims/app/sign/detail */
export function limsAppSignDetailUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppSignDetailUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppSignDetailUsingGetResponse>(
    '/lims/app/sign/detail',
    {
      method: 'GET',
      params: {
        ...params,
      },
      ...(options || {}),
    }
  );
}

/** 通用待签字列表 GET /lims/app/sign/pendingList */
export function limsAppSignPendingListUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppSignPendingListUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppSignPendingListUsingGetResponse>(
    '/lims/app/sign/pendingList',
    {
      method: 'GET',
      params: {
        ...params,
      },
      ...(options || {}),
    }
  );
}

/** 修改用户名头像 POST /lims/app/user/editRealname */
export function limsAppUserEditRealnameUsingPost({
  body,
  options,
}: {
  body: API.LimsAppUserEditRealnameUsingPostBody;
  options?: CustomRequestOptions_;
}) {
  return request<API.LimsAppUserEditRealnameUsingPostResponse>(
    '/lims/app/user/editRealname',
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

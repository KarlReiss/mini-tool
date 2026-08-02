/* eslint-disable */
// @ts-ignore
import request from '@/app/http/vue-query';
import { CustomRequestOptions_ } from '@/app/http/types';

import * as API from './types';

/** 进入区域（实验室）列表 返回所有可用实验室区域，id + name 供下拉选择 GET /lims/app/laboratory/list */
export function limsAppLaboratoryListUsingGet({
  options,
}: {
  options?: CustomRequestOptions_;
}) {
  return request<API.ResultListLabSelect_>('/lims/app/laboratory/list', {
    method: 'GET',
    ...(options || {}),
  });
}

/** 安全须知列表 可选 labId 参数过滤该实验室关联的安全须知；不传则查所有已启用安全须知 GET /lims/app/safety/notice/list */
export function limsAppSafetyNoticeListUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppSafetyNoticeListUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  return request<API.ResultListSafetyNotice_>('/lims/app/safety/notice/list', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  });
}

/** 用户模糊搜索 申请人/陪同人输入时实时搜索，模糊匹配 username 和 realname，最多返回 20 条 GET /lims/app/user/search */
export function limsAppUserSearchUsingGet({
  params,
  options,
}: {
  // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
  params: API.LimsAppUserSearchUsingGetParams;
  options?: CustomRequestOptions_;
}) {
  return request<API.ResultListUserSearch_>('/lims/app/user/search', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  });
}

/** 提交来访申请（含自动提审） 一次性提交来访申请所有信息，内部自动：1. 申请记录入库2. 自动启动工作流（提交审核）3. 状态更新为「审核中」签名图片以 base64 字符串传入 signature 字段 POST /lims/app/visit/add */
export function limsAppVisitAddUsingPost({
  body,
  options,
}: {
  body: API.VisitRequestAddParam;
  options?: CustomRequestOptions_;
}) {
  return request<API.ResultAddVisit_>('/lims/app/visit/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  });
}

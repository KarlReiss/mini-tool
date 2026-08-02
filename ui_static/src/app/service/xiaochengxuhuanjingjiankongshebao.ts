
  /* eslint-disable */
  // @ts-ignore
import request from '@/app/http/vue-query';
 import { CustomRequestOptions_ } from '@/app/http/types';

  import * as API from './types';



    /** 获取设备远程控制列表（分页） 分页返回所有温控设备（is_temp_control=1）的实时状态信息，包含从仪器档案补齐的名称、编号、类型等展示字段。 GET /lims/app/env/device/list */
    export function limsAppEnvDeviceListUsingGet({
        params,
      options
    }: {
          // 叠加生成的Param类型 (非body参数openapi默认没有生成对象)
          params: API.LimsAppEnvDeviceListUsingGetParams
          ;
        options?: CustomRequestOptions_
      }) 
    {
      return request<API.ResultIPageEnvDeviceVO>('/lims/app/env/device/list', {
      method: 'GET',
          params: {
              // pageNo has a default value: 1
                'pageNo': '1',
              // pageSize has a default value: 10
                'pageSize': '10',...params,},
        ...(options || {}),
      });
    }
  

    /** 设备远程控制开关（小程序端） 远程开启/关闭指定温控设备的开关状态。操作记录会写入 tb_lims_env_device_log 表 POST /lims/app/env/device/remoteSwitch */
    export function limsAppEnvDeviceRemoteSwitchUsingPost({body
        ,
      options
    }: {
        body: API.RemoteSwitchRequest ;
        options?: CustomRequestOptions_
      }) 
    {
      return request<API.ResultString>('/lims/app/env/device/remoteSwitch', {
      method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          data: body,
        ...(options || {}),
      });
    }
  

/* eslint-disable */
// @ts-ignore

export enum ActionEnum {
  'on' = 'on',
  'off' = 'off',
}

export type IActionEnum = keyof typeof ActionEnum;

export type AiOcrApiRecognizeUsingPostBody = {
  /** 文件（jpg/jpeg/png/pdf），与 filePath 二选一 */
  image?: string;
  /** 上传接口返回的文件路径，如 ocr/xxx.pdf，与 image 二选一 */
  filePath?: string;
  fileName?: string;
};

export type AiOcrApiRecognizeUsingPostResponses = {
  /**
   * 识别成功
   */
  200: OcrRecognizeResponse;
};

export type AiOcrRecordDetailIdUsingGetParams = {
  /** 记录 ID */
  id: string;
};

export type AiOcrRecordDetailIdUsingGetResponses = {
  /**
   * 成功
   */
  200: OcrDetailResponse;
};

export type AiOcrRecordListUsingGetParams = {
  pageNo?: number;
  pageSize?: number;
  /** 文件名关键字模糊搜索 */
  keyword?: string;
  /** 筛选状态 */
  status?: 'success' | 'failed';
  /** 文件名精确搜索 */
  fileName?: string;
};

export type AiOcrRecordListUsingGetResponses = {
  /**
   * 成功
   */
  200: OcrListResponse;
};

export type AiOcrRecordOpenApiDeleteIdUsingDeleteParams = {
  /** 记录 ID */
  id: string;
};

export type AiOcrRecordOpenApiDeleteIdUsingDeleteResponse = {
  success?: boolean;
  message?: string;
};

export type AiOcrRecordOpenApiDeleteIdUsingDeleteResponses = {
  /**
   * 删除成功
   */
  200: AiOcrRecordOpenApiDeleteIdUsingDeleteResponse;
};

export type ApiResult = {
  /** 是否成功 */
  success?: boolean;
  /** 提示信息 */
  message?: string;
  /** 返回数据 */
  result?: Record<string, unknown>;
};

export type AppDeviceStorageInstrumentReserveReserveListUsingGetParams = {
  /** 页码 */
  pageNo?: unknown;
  /** 每页条数 */
  pageSize?: unknown;
};

export type AppDeviceStorageInstrumentReserveReserveListUsingGetResponse =
  Record<string, unknown>;

export type AppDeviceStorageInstrumentReserveReserveListUsingGetResponses = {
  200: AppDeviceStorageInstrumentReserveReserveListUsingGetResponse;
};

export type EnvDeviceVO = {
  /** 主键ID */
  id?: string;
  /** 关联仪器档案ID（tb_storage_device.id） */
  deviceId?: string;
  /** 设备SN编码 */
  sn?: string;
  /** 远程开关编号（调硬件时用） */
  remoteSwitchNo?: string;
  /** 设备编号（从仪器档案补齐） */
  deviceNo?: string;
  /** 设备名称（从仪器档案补齐） */
  deviceName?: string;
  /** 设备类型（从仪器档案补齐） */
  deviceType?: string;
  /** 生产厂商 */
  make?: string;
  /** 购置日期 */
  buyTime?: string;
  /** 安装位置 */
  address?: string;
  /** 责任人 */
  responsible?: string;
  /** 联系电话 */
  contact?: string;
  /** 在线状态（在线/离线） */
  onlineStatus?: string;
  /** 开关状态（开启/关闭） */
  switchStatus?: string;
  /** 运行状态（正常/故障） */
  runStatus?: string;
  /** 当前温度 */
  currentTemp?: number;
  /** 当前湿度 */
  currentHumidity?: number;
  /** 电量（0-4格电） */
  electricity?: string;
  /** 温度上限（预警阈值） */
  tempHigh?: number;
  /** 温度下限（预警阈值） */
  tempLow?: number;
  /** 上报间隔（分钟） */
  reportInterval?: number;
  /** 记录间隔（分钟） */
  recordInterval?: number;
  /** 累计运行时长（秒） */
  totalRunSeconds?: number;
  /** 当前是否在运行中 */
  isRunning?: boolean;
  /** 最后一次数据时间 */
  lastDataTime?: string;
  /** 更新时间 */
  updateTime?: string;
};

export type IPageEnvDeviceVO = {
  /** 数据列表 */
  records?: EnvDeviceVO[];
  /** 总记录数 */
  total?: number;
  /** 每页条数 */
  size?: number;
  /** 当前页码 */
  current?: number;
  /** 总页数 */
  pages?: number;
};

export type LabSelectItem = {
  /** 实验室ID */
  id?: string;
  /** 实验室名称 */
  name?: string;
};

export type LimsAppDictGetDictItemsDictCodeUsingGetParams = {
  dictCode: string;
};

export type LimsAppDictGetDictItemsDictCodeUsingGetResponse = Record<
  string,
  unknown
>;

export type LimsAppDictGetDictItemsDictCodeUsingGetResponses = {
  200: LimsAppDictGetDictItemsDictCodeUsingGetResponse;
};

export type LimsAppEnvDeviceListUsingGetParams = {
  /** 页码 */
  pageNo?: number;
  /** 每页条数 */
  pageSize?: number;
};

export type LimsAppEnvDeviceListUsingGetResponses = {
  /**
   * 成功
   */
  200: ResultIPageEnvDeviceVO;
};

export type LimsAppEnvDeviceRemoteSwitchUsingPostResponses = {
  /**
   * 操作成功
   */
  200: ResultString;
};

export type LimsAppFrameworkStoragePageUsingGetParams = {
  pageNo?: string;
  pageSize?: string;
};

export type LimsAppFrameworkStoragePageUsingGetResponse = Record<
  string,
  unknown
>;

export type LimsAppFrameworkStoragePageUsingGetResponses = {
  200: LimsAppFrameworkStoragePageUsingGetResponse;
};

export type LimsAppHazardousReceiveInboundUsingPostBody = {
  /** 采购单ID */
  id: string;
  /** 本次入库数量 */
  number: number;
  /** 批次号 */
  batchNumber?: string;
  /** 生产日期 yyyy-MM-dd */
  startTime?: string;
  /** 备注 */
  detail?: string;
  /** 危化品类型字典值 */
  hazardousType?: number;
  /** 包装方式字典值 */
  hazardousPackType?: number;
  /** 存放地点 */
  addressName?: string;
  /** 库存位置 */
  addressPosition?: string;
};

export type LimsAppHazardousReceiveInboundUsingPostResponse = Record<
  string,
  unknown
>;

export type LimsAppHazardousReceiveInboundUsingPostResponses = {
  /**
   * 成功
   */
  200: LimsAppHazardousReceiveInboundUsingPostResponse;
};

export type LimsAppHazardousReceiveListUsingGetParams = {
  /** 页码 */
  pageNo?: unknown;
  /** 每页条数 */
  pageSize?: unknown;
};

export type LimsAppHazardousReceiveListUsingGetResponse = Record<
  string,
  unknown
>;

export type LimsAppHazardousReceiveListUsingGetResponses = {
  /**
   * 成功
   */
  200: LimsAppHazardousReceiveListUsingGetResponse;
};

export type LimsAppHazardousReceiveScanBatchNumberUsingGetParams = {
  /** 批次号 */
  batchNumber: string;
};

export type LimsAppHazardousReceiveScanBatchNumberUsingGetResponse = Record<
  string,
  unknown
>;

export type LimsAppHazardousReceiveScanBatchNumberUsingGetResponses = {
  /**
   * 成功
   */
  200: LimsAppHazardousReceiveScanBatchNumberUsingGetResponse;
};

export type LimsAppHazardousRecordListUsingGetParams = {
  /** 页码 */
  pageNo?: unknown;
  /** 每页条数 */
  pageSize?: unknown;
};

export type LimsAppHazardousRecordListUsingGetResponse = Record<
  string,
  unknown
>;

export type LimsAppHazardousRecordListUsingGetResponses = {
  /**
   * 成功
   */
  200: LimsAppHazardousRecordListUsingGetResponse;
};

export type LimsAppHazardousRecordOutboundUsingPostBody = {
  /** 出库申请单ID */
  id: string;
  /** 扫描的物品条码列表 */
  codeList: string[];
};

export type LimsAppHazardousRecordOutboundUsingPostResponse = Record<
  string,
  unknown
>;

export type LimsAppHazardousRecordOutboundUsingPostResponses = {
  /**
   * 成功
   */
  200: LimsAppHazardousRecordOutboundUsingPostResponse;
};

export type LimsAppHazardousRecordScanCodeUsingGetParams = {
  /** 物品条码 */
  code: string;
};

export type LimsAppHazardousRecordScanCodeUsingGetResponse = Record<
  string,
  unknown
>;

export type LimsAppHazardousRecordScanCodeUsingGetResponses = {
  /**
   * 成功
   */
  200: LimsAppHazardousRecordScanCodeUsingGetResponse;
};

export type LimsAppLabInfoDetailIdUsingGetParams = {
  id: string;
};

export type LimsAppLabInfoDetailIdUsingGetResponse = Record<string, unknown>;

export type LimsAppLabInfoDetailIdUsingGetResponses = {
  200: LimsAppLabInfoDetailIdUsingGetResponse;
};

export type LimsAppLabInfoDoSignUsingPostBody = Record<string, unknown>;

export type LimsAppLabInfoDoSignUsingPostResponse = Record<string, unknown>;

export type LimsAppLabInfoDoSignUsingPostResponses = {
  200: LimsAppLabInfoDoSignUsingPostResponse;
};

export type LimsAppLabInfoListUsingGetParams = {
  pageNo?: unknown;
  pageSize?: unknown;
};

export type LimsAppLabInfoListUsingGetResponse = Record<string, unknown>;

export type LimsAppLabInfoListUsingGetResponses = {
  200: LimsAppLabInfoListUsingGetResponse;
};

export type LimsAppLaboratoryListUsingGetResponses = {
  /**
   * 成功
   */
  200: ResultListLabSelect_;
};

export type LimsAppReagentReceiveInboundUsingPostBody = {
  /** 采购单ID */
  id: string;
  /** 本次入库数量 */
  number: number;
  /** 批次号 */
  batchNumber?: string;
  /** 生产日期 yyyy-MM-dd */
  startTime?: string;
  /** 备注 */
  detail?: string;
};

export type LimsAppReagentReceiveInboundUsingPostResponse = Record<
  string,
  unknown
>;

export type LimsAppReagentReceiveInboundUsingPostResponses = {
  /**
   * 成功
   */
  200: LimsAppReagentReceiveInboundUsingPostResponse;
};

export type LimsAppReagentReceiveListUsingGetParams = {
  /** 页码 */
  pageNo?: unknown;
  /** 每页条数 */
  pageSize?: unknown;
};

export type LimsAppReagentReceiveListUsingGetResponse = Record<string, unknown>;

export type LimsAppReagentReceiveListUsingGetResponses = {
  /**
   * 成功
   */
  200: LimsAppReagentReceiveListUsingGetResponse;
};

export type LimsAppReagentReceiveScanBatchNumberUsingGetParams = {
  /** 批次号（如 B20260601） */
  batchNumber: string;
};

export type LimsAppReagentReceiveScanBatchNumberUsingGetResponse = Record<
  string,
  unknown
>;

export type LimsAppReagentReceiveScanBatchNumberUsingGetResponses = {
  /**
   * 成功
   */
  200: LimsAppReagentReceiveScanBatchNumberUsingGetResponse;
};

export type LimsAppReagentRecordListUsingGetParams = {
  /** 页码 */
  pageNo?: unknown;
  /** 每页条数 */
  pageSize?: unknown;
};

export type LimsAppReagentRecordListUsingGetResponse = Record<string, unknown>;

export type LimsAppReagentRecordListUsingGetResponses = {
  /**
   * 成功
   */
  200: LimsAppReagentRecordListUsingGetResponse;
};

export type LimsAppReagentRecordOutboundUsingPostBody = {
  /** 出库申请单ID */
  id: string;
  /** 扫描的物品条码列表 */
  codeList: string[];
};

export type LimsAppReagentRecordOutboundUsingPostResponse = Record<
  string,
  unknown
>;

export type LimsAppReagentRecordOutboundUsingPostResponses = {
  /**
   * 成功
   */
  200: LimsAppReagentRecordOutboundUsingPostResponse;
};

export type LimsAppReagentRecordScanCodeUsingGetParams = {
  /** 物品条码 */
  code: string;
};

export type LimsAppReagentRecordScanCodeUsingGetResponse = Record<
  string,
  unknown
>;

export type LimsAppReagentRecordScanCodeUsingGetResponses = {
  /**
   * 成功
   */
  200: LimsAppReagentRecordScanCodeUsingGetResponse;
};

export type LimsAppSafetyNoticeListUsingGetParams = {
  /** 实验室ID（可选，传了则只返回该实验室关联的安全须知） */
  labId?: string;
};

export type LimsAppSafetyNoticeListUsingGetResponses = {
  /**
   * 成功
   */
  200: ResultListSafetyNotice_;
};

export type LimsAppSignAllListUsingGetParams = {
  /** 页码 */
  pageNo?: unknown;
  /** 每页条数 */
  pageSize?: unknown;
  /** tb_lab_info（实验记录签字）, lims_visit_request（来访申请签字）, tb_lims_training_learn_record（学习记录签字） */
  type?: unknown;
};

export type LimsAppSignAllListUsingGetResponse = Record<string, unknown>;

export type LimsAppSignAllListUsingGetResponses = {
  200: LimsAppSignAllListUsingGetResponse;
};

export type LimsAppSignCountByTypeUsingGetResponses = {
  /**
   * 成功
   */
  200: ResultListSignCountVO_;
};

export type LimsAppSignDetailUsingGetParams = {
  /** tb_lab_info（实验记录签字）, lims_visit_request（来访申请签字）, tb_lims_training_learn_record（学习记录签字） */
  type?: unknown;
  /** 业务id */
  dataId?: string;
};

export type LimsAppSignDetailUsingGetResponse = Record<string, unknown>;

export type LimsAppSignDetailUsingGetResponses = {
  200: LimsAppSignDetailUsingGetResponse;
};

export type LimsAppSignPendingListUsingGetParams = {
  /** 页码 */
  pageNo?: unknown;
  /** 每页条数 */
  pageSize?: unknown;
  /** tb_lab_info（实验记录签字）, lims_visit_request（来访申请签字）, tb_lims_training_learn_record（学习记录签字） */
  type?: unknown;
};

export type LimsAppSignPendingListUsingGetResponse = Record<string, unknown>;

export type LimsAppSignPendingListUsingGetResponses = {
  200: LimsAppSignPendingListUsingGetResponse;
};

export type LimsAppUserEditRealnameUsingPostBody = Record<string, unknown>;

export type LimsAppUserEditRealnameUsingPostResponse = Record<string, unknown>;

export type LimsAppUserEditRealnameUsingPostResponses = {
  200: LimsAppUserEditRealnameUsingPostResponse;
};

export type LimsAppUserSearchUsingGetParams = {
  /** 搜索关键词 */
  keyword: string;
};

export type LimsAppUserSearchUsingGetResponses = {
  /**
   * 成功
   */
  200: ResultListUserSearch_;
};

export type LimsAppVisitAddUsingPostResponses = {
  /**
   * 成功
   */
  200: ResultAddVisit_;
};

export type OcrDetailResponse =
  // #/components/schemas/ApiResult
  ApiResult & {
    result?: {
      id?: string;
      fileName?: string;
      fileType?: string;
      fileSize?: number;
      filePath?: string;
      status?: string;
      avgConfidence?: number;
      blockCount?: number;
      tableCount?: number;
      pageCount?: number;
      /** 识别文本总字符数 */
      textLength?: number;
      ocrDurationMs?: number;
      /** 纯文本内容 */
      ocrParsedText?: string;
      /** 结构化解析块 JSON */
      ocrParsedBlocks?: string;
      /** OCR 原始 JSON */
      ocrRawResponse?: string;
      createTime?: string;
    };
  };

export type OcrListResponse =
  // #/components/schemas/ApiResult
  ApiResult & {
    result?: {
      records?: {
        id?: string;
        fileName?: string;
        fileType?: string;
        fileSize?: number;
        status?: string;
        avgConfidence?: number;
        blockCount?: number;
        tableCount?: number;
        ocrDurationMs?: number;
        createTime?: string;
      }[];
      /** 总记录数 */
      total?: number;
      /** 当前页码 */
      pageNo?: number;
      /** 每页条数 */
      pageSize?: number;
    };
  };

export type OcrRecognizeResponse =
  // #/components/schemas/ApiResult
  ApiResult & {
    result?: {
      /** 记录 ID（雪花算法） */
      id?: string;
      /** 原文件名 */
      fileName?: string;
      /** 文件类型: image/pdf */
      fileType?: string;
      /** 文件大小（字节） */
      fileSize?: number;
      /** 文件存储路径 */
      filePath?: string;
      /** 状态: success/failed */
      status?: 'success' | 'failed';
      /** 平均置信度 0~1 */
      avgConfidence?: number;
      /** 解析块数量 */
      blockCount?: number;
      /** 表格数量 */
      tableCount?: number;
      /** PDF 页数 */
      pageCount?: number;
      /** 识别耗时（毫秒） */
      ocrDurationMs?: number;
      /** 创建时间 */
      createTime?: string;
    };
  };

export type RemoteSwitchRequest = {
  /** 设备ID（主键） */
  deviceId: string;
  /** 操作类型：1 = 开启   0 = 关闭 */
  action: '1' | '0';
  /** 操作类型： 开启    关闭 */
  operator: '开启' | '关闭';
  /** 操作原因/说明（选填，会存入操作记录） */
  reason?: string;
};

export type ResultAddVisit_ = {
  success?: boolean;
  message?: string;
  code?: number;
  /** 来访申请记录ID */
  data?: string;
};

export type ResultIPageEnvDeviceVO = {
  /** 是否成功 */
  success?: boolean;
  /** 返回消息 */
  message?: string;
  /** 状态码 */
  code?: number;
  result?: IPageEnvDeviceVO;
  /** 时间戳 */
  timestamp?: number;
};

export type ResultListLabSelect_ = {
  success?: boolean;
  message?: string;
  code?: number;
  data?: LabSelectItem[];
};

export type ResultListSafetyNotice_ = {
  success?: boolean;
  message?: string;
  code?: number;
  data?: SafetyNotice[];
};

export type ResultListSignCountVO_ = {
  success?: boolean;
  message?: string;
  code?: number;
  data?: SignCountVO[];
};

export type ResultListUserSearch_ = {
  success?: boolean;
  message?: string;
  code?: number;
  data?: UserSearchItem[];
};

export type ResultString = {
  /** 是否成功 */
  success?: boolean;
  /** 返回消息 */
  message?: string;
  /** 状态码 */
  code?: number;
  /** 返回结果 */
  result?: unknown;
  /** 时间戳 */
  timestamp?: number;
};

export type SafetyNotice = {
  id?: string;
  /** 标题 */
  title?: string;
  /** 类型（数据字典 safety_notice_type） */
  type?: string;
  /** 内容（富文本HTML） */
  content?: string;
  /** 状态（1=启用 0=禁用） */
  status?: string;
  /** 附件路径 */
  filePath?: string;
  /** 发布人 */
  publisher?: string;
  /** 发布时间 */
  publishTime?: string;
};

export type SignCountVO = {
  /** 业务类型 */
  type?: string;
  /** 类型中文描述 */
  typeDesc?: string;
  /** 待签字数量 */
  count?: number;
};

export type SysWxLoginUsingPostBody = Record<string, unknown>;

export type SysWxLoginUsingPostResponse = Record<string, unknown>;

export type SysWxLoginUsingPostResponses = {
  200: SysWxLoginUsingPostResponse;
};

export type SysWxRegisterUsingPostBody = Record<string, unknown>;

export type SysWxRegisterUsingPostResponse = Record<string, unknown>;

export type SysWxRegisterUsingPostResponses = {
  200: SysWxRegisterUsingPostResponse;
};

export type ThirdUserGetInfoByTokenUsingGetBody = Record<string, unknown>;

export type ThirdUserGetInfoByTokenUsingGetResponse = Record<string, unknown>;

export type ThirdUserGetInfoByTokenUsingGetResponses = {
  200: ThirdUserGetInfoByTokenUsingGetResponse;
};

export type UserSearchItem = {
  /** 用户ID */
  id?: string;
  /** 用户真实姓名 */
  realname?: string;
};

export type VisitRequestAddParam = {
  /** 申请人姓名（不传则自动用当前用户真实姓名） */
  applicantName?: string;
  /** 手机号 */
  phone?: string;
  /** 证件类型（数据字典 id_type，如 '1'=身份证） */
  idType?: string;
  /** 证件号码 */
  idNumber?: string;
  /** 进入实验室ID（传了则自动补全 labName） */
  labId?: string;
  /** 来访开始时间 */
  visitStartTime?: string;
  /** 来访结束时间 */
  visitEndTime?: string;
  /** 来访事由 */
  reason?: string;
  /** 陪同人用户ID（传了则自动补全 escortName） */
  escortId?: string;
  /** 陪同人姓名 */
  escortName?: string;
  /** 签名图片 base64 字符串（不含 data:image prefix） */
  signature?: string;
};

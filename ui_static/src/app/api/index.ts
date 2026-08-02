import { upload } from '@/app/providers/upload'
import { http } from '@/app/http/http'

/* 获取字典 */ export const getDict = code => http.get(`/sys/dict/getDictItems/${code}`)
// eslint-disable-next-line style/max-statements-per-line
/* 上传文件进行OCR识别 @param {File} file - 图片或PDF文件 */
export function uploadRecognize(data) { 
    return upload({ url: '/ai/ocr/api/recognize',  name: 'image', filePath: data.filePath, formData: data?.formData, headers: { 'Content-Type': 'multipart/form-data' } })
}
// ========== 历史记录管理 ==========
/* 分页查询OCR记录 */ export const getRecordList = params => http.get(`/ai/ocr/record/list`, params)
/* 获取OCR记录详情（含原始JSON） */ export const getRecordDetail = id => http.get(`/ai/ocr/record/detail/${id}`)
/* 删除OCR记录 */ export const deleteRecord = id => http.delete(`/ai/ocr/record/delete/${id}`)

/* 轮播 */ export const swiperList = params => http.get('/generalcontent/carousel/carousel/carouselList', params)

/* 获取某个频道的消息列表 */ export const loadHisMsg = params => http.post('/im/imapi/message', params)
/* 同步最近会话 */ /* export const syncConversation = (params) => http.post('/im/im/syncMsg', params ) }
/* 设备列表 */ export const deleteConversion = params => http.post('/generalcontent/carousel/carousel/carouselList', params)
/* 删除某个频道的最近会话 */ export const registerIm = () => http.get('/im/im/registerUser')

/* 页面 上  预警 高温数量  预警低温数量 */ export const getDeviceTemperatureCount = params => http.get('/appDevice/storageInstrumentReserve/getDeviceTemperatureCount', params)
/* （deviceName, sn ,type[ydg,bx]） */ export const getTemperatureDevice = params => http.get('/appDevice/storageInstrumentReserve/getTemperatureDevice', params)
/* 温度设备数据曲线 */ export const getRealTimeCurve = sn => http.get(`/appDevice/storageInstrumentReserve/getRealTimeCurve${(sn ? `?sn=${sn}` : '')}`)

export const getSignFileList = (params) => http.get('/appDevice/storageInstrumentReserve/getSignList', params )
export const getSignDetail = (id) => http.get('/lims/app/sign/detail', { id })
export const appSignDataSubmit = (data) => http.post('/appDevice/storageInstrumentReserve/appSignDataSubmit', data )

// eslint-disable-next-line style/max-statements-per-line
/* 文件上传 */ export function ocrUploadFile(data) { return upload({ url: '/sys/common/upload', name: data.name, filePath: data.filePath }) }
/** */ export const saveOcrInfo = data => http.post('/appDevice/storageInstrumentReserve/saveOcrInfo', data)
/* 删除记录 */ export const delOcrInfo = ids => http.post('/appDevice/storageInstrumentReserve/delOcrInfo', { ids })
/* 解析出的内容 */ export const parseDoc = filePath => http.get('/appDevice/storageInstrumentReserve/parseDoc', { filePath })
/* 模糊查询使用 */ export const getOcrInfoList = params => http.get('/appDevice/storageInstrumentReserve/getOcrInfoList', params)

/** 设备 start */
export const getDeviceList = params => http.get('/appDevice/storageInstrumentReserve/deviceList', params)
export const deviceSubmit = data => http.post('/appDevice/storageInstrumentReserve/appDeviceReserveSubmit', data)
export const deviceDetail = id => http.get(`/appDevice/storageInstrumentReserve/deviceDetailById?instrumentId=${id}`)
export const reserveDetail = id => http.get(`/appDevice/storageInstrumentReserve/queryById?id=${id}`)
export const getReserveList = params => http.get(`/appDevice/storageInstrumentReserve/reserveList`, params)
export const appDeviceReserveExtend = data => http.post(`/appDevice/storageInstrumentReserve/appDeviceReserveExtend`, data)
export const getAllDayReserve = params => http.get(`/appDevice/storageInstrumentReserve/getDeviceReserveTimeV2List`, params)
export const getRejectDes = id => http.get(`/appDevice/storageInstrumentReserve/queryRejectComment?id=${id}`)
export const openDevice = id => http.get(`/appDevice/storageInstrumentReserve/powerOn?id=${id}`)
export const closeDevice = id => http.get(`/appDevice/storageInstrumentReserve/powerOff?id=${id}`)
export const getGroup = () => http.get(`/appDevice/storageInstrumentReserve/getParentProjectList`)
export const getTeacher = id => http.get(`/appDevice/storageInstrumentReserve/getTeamUsers?teamId=${id}`)
export const setCancelReserve = data => http.post(`/appDevice/storageInstrumentReserve/reserveCancel`, data)
/** 设备 end */

/** 操作手册 end */
/** 分页查询 */ export const getOperationManualList = (pageNum, pageSize) => http.get('/personalcenter/operationManual/list', { pageNum, pageSize })
/** 通过id查询 */ export const getOperationManualId = id => http.get(`/personalcenter/operationManual/selectId/${id}`)
export const getOperationManualType = type => http.get('/personalcenter/operationManual/selectType', { type })
/** 操作手册 end */

/* 发布社区新闻 */ export const publish = data => http.post('/community/communityNews/publish', data)
/* 检查图片敏感 */ export const checkImg = url => http.get(`/community/communityNews/checkImgUrl?imgUrl=${url}`)
/* 根据条件分类分页查询社区新闻 */ export const newsPage = data => http.post('/community/communityNews/newsPage', data)
/* 查询栏目列表 */ export const searchLink = () => http.get('/community/communityLink/list')
/* 根据id查询详情 */ export const getDetail = id => http.get(`/community/communityNews/${id}`)
/* 收藏/取消收藏 */ export const collect = params => http.post('/community/communityCollect/collect', params)
/* 点赞/取消点赞 */ export const like = params => http.post('/community/communityLike/like', params)
/* 关注/取消关注 */ export const concern = params => http.post('/community/communityConcern/concern', params)
/* 获取关注/粉丝数量 */ export const getConcernCount = params => http.post('/community/communityConcern/getConcernCount', params)
/* 获取关注列表/粉丝列表 */ export const selectConcernList = params => http.post('/community/communityConcern/select', params)
/* 获取关注人发送新闻动态列表 */ export const concernPage = data => http.post('/community/communityConcern/concernPage', data)
/* 获取关注列表/粉丝ID列表 */ export const selectConcernIds = params => http.post('/community/communityConcern/selectIds', params)
/* 获取关注人发送新闻动态列表 */ export const concernPeoplePage = data => http.post('/community/communityConcern/concernPeoplePage', data)
/* 获取我收藏的社区新闻 */ export const collectPage = data => http.post('/community/communityCollect/collectPage', data)
/* 获取用户信息（包括点赞数、粉丝数、关注数） */ export const getUserInformation = id => http.get(`/community/communityNews/getUser/${id}`)
/* 获取评论列表 */ export const getCommentList = data => http.post('/community/communityComment/commentPage', data)
/* 新增评论 */ export const addNewsComment = data => http.post('/community/communityComment/add', data)
/* 全文检索 */ export const searchKeyWord = params => http.post('/community/communityNews/searchKeyWord', params)
/* 删除社区新闻 */ export const deleteCircle = ids => http.delete(`/community/communityNews/remove/${ids}`)
/* 分享 */ export const shareCommunityNews = id => http.get(`/community/communityNews/shareNews/${id}`)
/* 删除评论 */ export const deleteCommentById = id => http.get(`/community/communityComment/remove/${id}`)

/** 试剂耗材 start */
export const getReagentList = params => http.get('/material/reagent/list', params)
export const getReagentDetail = id => http.get(`/material/reagent/detail/${id}`)
export const reagentInbound = data => http.post('/material/reagent/inbound', data)
export const reagentOutbound = data => http.post('/material/reagent/outbound', data)
/** 试剂耗材 end */

/** 试剂耗材入库(LIMS) start */
export const getReagentInboundList = params => http.get('/lims/app/reagentReceive/list', params)
/** 试剂耗材入库(LIMS) end */

/** 试剂耗材出库(LIMS) start */
export const getReagentOutboundList = params => http.get('/lims/app/reagentRecord/list', params)
/** 试剂耗材出库(LIMS) end */

/** 危化品 start */
export const getChemicalList = params => http.get('/material/chemical/list', params)
export const getChemicalDetail = id => http.get(`/material/chemical/detail/${id}`)
export const chemicalInbound = data => http.post('/material/chemical/inbound', data)
export const chemicalOutbound = data => http.post('/material/chemical/outbound', data)
/** 危化品 end */

/** 危化品入库(LIMS) start */
export const getChemicalInboundList = params => http.get('/lims/app/hazardousReceive/list', params)
/** 危化品入库(LIMS) end */

/** 危化品出库(LIMS) start */
export const getChemicalOutboundList = params => http.get('/lims/app/hazardousRecord/list', params)
/** 危化品出库(LIMS) end */

/** 实验记录 start */
export const getExperimentList = params => http.get('/lims/app/labInfo/list', params)
export const getExperimentDetail = id => http.get(`/experiment/record/detail/${id}`)
export const experimentSignSubmit = data => http.post('/experiment/record/sign', data)
/** 实验记录 end */

/** 学习记录 start */
export const getTrainingList = params => http.get('/training/record/list', params)
export const getTrainingDetail = id => http.get(`/training/record/detail/${id}`)
export const trainingSignSubmit = data => http.post('/training/record/sign', data)
/** 学习记录 end */

/** 来访申请 start */
export const getVisitList = params => http.get('/visit/apply/list', params)
export const getVisitDetail = id => http.get(`/visit/apply/detail/${id}`)
export const visitApplySubmit = data => http.post('/visit/apply/submit', data)
export const visitSignSubmit = data => http.post('/visit/apply/sign', data)
/** 来访申请 end */

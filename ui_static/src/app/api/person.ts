import { http } from '@/app/http/http'

/* 查询家庭成员数量 */
export const getRelationCount = () => http.get('/personalcenter/userRelationship/getRelationCount')
/* 编辑个人资料 */
export const updateUserInfo = data => http.post('/personalcenter/userInformation/updateUserInfo', data)
/* 查询家庭成员列表 */
export const getFamilyListByUserId = userId => http.get(`/personalcenter/userRelationship/userRelationshipList/${userId}`)
/* 添加家庭成员信息 */
export const addFamilyMember = (data, userId) => http.post(`/personalcenter/userRelationship/addUserRelationship/${userId}`, data)
/* 删除家庭成员信息 */
export const deleteFamily = id => http.get(`/personalcenter/userRelationship/removeUserRelationship/${id}`)
/* id查询收藏列表 */
export const getCollectList = (userId, title) => http.get('/generalcontent/newscollect/list', { userId, title })
/* 取消收藏 */
export const getEditList = (userId, newsId) => http.get('/generalcontent/newscollect/edit', { userId, newsId })
/* 报告解读统计 */
export const getExportList = userId => http.get('/hospitalrelated/reportAnalysisApply/countId', { userId })
/* 查询反馈 */
export const getFeedbackList = (userId, status) => http.get('/personalcenter/feedback/list', { userId, status })
/* 添加反馈 */
export const addFeedback = data => http.post('/personalcenter/feedback/add', data)
/* 查看feedback详情 */
export const getFeedbackDetail = id => http.get(`/personalcenter/feedback/getDetail/${id}`)
/* 健康档案信息 */
export const getUserHealthList = id => http.get(`/personalcenter/userRelationship/userHealthList/${id}`)
/* 健康档案_用户信息 */
export const getUserRelationship = id => http.get(`/personalcenter/userRelationship/getUser/${id}`)
/* 健康档案_患者信息 */
export const getRelation = id => http.get(`/personalcenter/userRelationship/getRelation/${id}`)
/* 患者信息新增 */
export const pcrInformationAdd = data => http.post('/hospitalrelated/pcrInformation/add', data)
/* 检测数量 */
export const getDetectionNum = () => http.get('/hospitalrelated/reportInformation/getDetectionNum')
/* 报告解读数量 */
export const getAnalysisCount = () => http.get('/hospitalrelated/reportAnalysisApply/getAnalysisCount')

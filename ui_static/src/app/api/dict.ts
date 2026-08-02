import { http } from '@/app/http/http'

/* 查询字典类型列表 */ export const listType = query => http.get('/system/dict/type/list', query)
/* 查询字典类型详细 */ export const getType = dictId => http.get(`/system/dict/type/${dictId}`)
/* 新增字典类型 */ export const addType = data => http.post('/system/dict/type', data)
/* 修改字典类型 */ export const updateType = data => http.put('/system/dict/type', data)
/* 删除字典类型 */ export const delType = dictId => http.delete(`/system/dict/type/${dictId}`)
/* 刷新字典缓存 */ export const refreshCache = () => http.delete('/system/dict/type/refreshCache')
/* 获取字典选择框列表 */ export const optionselec = () => http.get('/system/dict/type/optionselect')

/* 查询字典数据列表 */ export const listData = params => http.get('/system/dict/data/list', params)
/* 查询字典数据详细 */ export const getData = dictCode => http.get(`/system/dict/data/${dictCode}`)
/* 根据字典类型查询字典数据信息 */ export const getDictByType = dictType => http.get(`/system/dict/data/type/${dictType}`)
/* 删除字典数据 */ export const delData = dictCode => http.delete(`/system/dict/data/${dictCode}`)
/* 新增字典数据 */ export const addData = data => http.post('/system/dict/data', { data })
/* 修改字典数据 */ export const updateData = data => http.put('/system/dict/data', { data })

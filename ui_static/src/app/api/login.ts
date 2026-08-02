import type { IAuthLoginRes, ICaptcha, IDoubleTokenRes, IUpdateInfo, IUpdatePassword, IUserInfoRes } from './types/login'
import { http } from '@/app/http/http'

/* 登录表单 */ export interface ILoginForm { username: string; password: string }
/* 获取验证码 @returns ICaptcha 验证码 */ export function getCode() { return http.get<ICaptcha>('/user/getCode') }
/* 用户登录 @param loginForm 登录表单 */ export function login2(loginForm: ILoginForm) { return http.post<IAuthLoginRes>('/auth/login', loginForm) }
/* 刷新token * @param refreshToken 刷新token  */ export function refreshToken(refreshToken: string) { return http.post<IDoubleTokenRes>('/auth/refreshToken', { refreshToken }) }
/* 获取用户信息 */ export function getUserInfo() { return http.get<IUserInfoRes>('/user/info') }
/* 退出登录 */ export function logout2() { return http.get<void>('/auth/logout') }
/* 修改用户信息 */ export function updateInfo(data: IUpdateInfo) { return http.post('/user/updateInfo', data) }
/* 修改用户密码 */ export function updatePassword(data: IUpdatePassword) { return http.post('/user/updatePassword', data) }
/* 微信登录授权 */ export function wxMiniLogin(code: string) { return http.post(`/sys/wxLogin`, { code }) }
/* 微信注册登录授权 */ export function wxMiniRegister(code, phoneCode) { return http.post(`/sys/wxRegister`, { code, phoneCode }) }
/* 登录方法 */ export function login(username, password, code, uuid) { return http.post(`/auth/login`, { username, password, code, uuid }) }
/* 获取微信用户详细信息 */ export function getWxInfo(id) { return http.get(`/personalcenter/userInformation/getInfo/${id}`) }
/* 获取用户信息 */ export const getInfoByToken = () => http.get('/third/user/getInfoByToken')
/* 退出方法 */ export function logout() { return http.get(`/sys/logout`) }
/* 获取验证码 */ export function getCodeImg() { return http.get(`/code`) }
export function authWebLoginApi(uuid) { return http.get(`/auth/authToken/${uuid}`) }
/* 修改密码 */ export function editPassWord(data) { return http.post(`/auth/resetPassWord`, data) }

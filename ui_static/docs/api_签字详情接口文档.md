# 签字详情接口文档

## 接口信息

- **URL**: `/lims/app/sign/detail`
- **方法**: GET
- **功能**: 根据 `type` + `dataId` 返回对应业务的完整详情
- **认证**: 需要登录 token

---

## 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `type` | String | 是 | 业务类型：`tb_lab_info` / `tb_lims_training_learn_record` / `lims_visit_request` |
| `dataId` | String | 是 | 业务数据 ID（从列表接口返回的 `dataId` 字段获取） |

### 请求示例

```
GET /lims/app/sign/detail?type=lims_visit_request&dataId=xxx
```

---

## 返回参数

### 统一外层结构

| 字段 | 类型 | 说明 |
|------|------|------|
| `success` | boolean | 是否成功 |
| `message` | String | 提示消息 |
| `code` | int | 状态码（200=成功） |
| `result` | Object | 业务数据，详见下方按 type 分类 |

---

### 类型一：`tb_lab_info`（实验记录）

返回 `LabInfoVO` 对象：

| 字段名 | 类型 | 说明 |
|--------|------|------|
| `id` | String(Long) | 实验记录 ID（雪花ID，转字符串） |
| `title` | String | 实验名称 |
| `content` | String | 实验内容（富文本 HTML） |
| `description` | String | 实验描述 |
| `createTime` | String | 创建时间（`yyyy-MM-dd HH:mm:ss`） |
| `userId` | String | 创建人用户 ID |
| `realname` | String | 创建人真实姓名（联 sys_user 查询） |
| `username` | String | 创建人登录名 |
| `status` | Integer | 状态：1=AI生成中 2=已生成 |
| `signStatus` | Integer | 签字状态：0=未申请 1=已申请 2=已签名 |
| `signDataBase64` | String | 签名图片（base64 编码），无签名时为 null |
| `createPpt` | Integer | 是否从PPT/模板创建 |

#### 返回示例

```json
{
  "success": true,
  "code": 200,
  "result": {
    "id": "1701234567890123456",
    "title": "细胞培养实验记录",
    "content": "<p>实验步骤...</p>",
    "description": "本次实验主要观察细胞生长情况",
    "createTime": "2026-06-23 14:30:00",
    "userId": "user_001",
    "realname": "张三",
    "username": "zhangsan",
    "status": 2,
    "signStatus": 2,
    "signDataBase64": "data:image/png;base64,iVBORw0KGgo...",
    "createPpt": 0
  }
}
```

---

### 类型二：`tb_lims_training_learn_record`（培训学习签字详情）

返回 `TrainingLearnSignDetailVO` 对象：

| 字段名 | 类型 | 说明 |
|--------|------|------|
| `id` | String | 学习记录 ID |
| `materialId` | String | 培训资料 ID |
| `title` | String | 资料标题 |
| `category` | String | 资料分类（对应数据字典） |
| `type` | String | 资料类型（对应数据字典） |
| `coverPath` | String | 缩略图路径/URL |
| `progress` | Integer | 学习进度（0-100） |
| `learnStatus` | String | 学习状态：0=未开始 1=学习中 2=已完成 |
| `signStatus` | String | 签字状态：0=未签字 1=待签字 2=已签字 |
| `lastStudyTime` | String | 最近学习时间（`yyyy-MM-dd HH:mm:ss`） |
| `studyCount` | Integer | 学习次数 |
| `signData` | String | 签名图片（base64 编码），无签名时为 null |

#### 返回示例

```json
{
  "success": true,
  "code": 200,
  "result": {
    "id": "1701234567890123456",
    "materialId": "mat_001",
    "title": "实验室安全培训手册",
    "category": "安全培训",
    "type": "pdf",
    "coverPath": "/upload/cover/lab_safety.png",
    "progress": 100,
    "learnStatus": "2",
    "signStatus": "2",
    "lastStudyTime": "2026-06-22 10:30:00",
    "studyCount": 3,
    "signData": "data:image/png;base64,iVBORw0KGgo..."
  }
}
```

---

### 类型三：`lims_visit_request`（来访申请）

返回 `VisitRequest` 对象，与 PC 端详情接口 `/lims/safety/visit/queryById` 返回一致：

| 字段名 | 类型 | 说明 |
|--------|------|------|
| `id` | String | 来访申请 ID |
| `applicantName` | String | 申请人姓名 |
| `applicantId` | String | 申请人用户 ID |
| `phone` | String | 手机号 |
| `idType` | String | 证件类型（字典：`id_type`） |
| `idNumber` | String | 证件号码 |
| `labId` | String | 进入实验室 ID |
| `labName` | String | 进入实验室名称 |
| `visitStartTime` | String | 来访开始时间（`yyyy-MM-dd HH:mm:ss`） |
| `visitEndTime` | String | 来访结束时间（`yyyy-MM-dd HH:mm:ss`） |
| `reason` | String | 事由 |
| `escortName` | String | 陪同人姓名 |
| `escortId` | String | 陪同人用户 ID |
| `signStatus` | String | 签字状态（字典：`sign_status`）：0=未签名 1=文件签名已上传 2=手机签名待签署 3=手机签名已完成 |
| `signature` | String | 签名文件路径或 base64 |
| `status` | String | 审核状态（字典：`labSafety_visit_status`）：0=未提交 1=审核中 2=审核完成 3=审核拒绝 |
| `createBy` | String | 创建者 |
| `createTime` | String | 创建时间（`yyyy-MM-dd HH:mm:ss`） |
| `updateBy` | String | 更新者 |
| `updateTime` | String | 更新时间（`yyyy-MM-dd HH:mm:ss`） |
| `delFlag` | String | 删除标志（0=正常） |

#### 返回示例

```json
{
  "success": true,
  "code": 200,
  "result": {
    "id": "1701234567890123456",
    "applicantName": "李四",
    "applicantId": "user_002",
    "phone": "13800138000",
    "idType": "1",
    "idNumber": "440301199001011234",
    "labId": "lab_001",
    "labName": "分子生物学实验室",
    "visitStartTime": "2026-06-23 09:00:00",
    "visitEndTime": "2026-06-23 11:00:00",
    "reason": "使用流式细胞仪进行样品检测",
    "escortName": "王五",
    "escortId": "user_003",
    "signStatus": "3",
    "signature": "data:image/png;base64,iVBORw0KGgo...",
    "status": "2",
    "createBy": "lisi",
    "createTime": "2026-06-22 15:00:00",
    "updateBy": "admin",
    "updateTime": "2026-06-23 09:30:00",
    "delFlag": "0"
  }
}
```

---

## 错误响应

| 场景 | HTTP 状态码 | message |
|------|-------------|---------|
| type 不合法 | 200 (success=false) | `不支持的签字业务类型: xxxx` |
| 数据不存在 | 200 (success=false) | `未找到对应数据` |

### 错误示例

```json
{
  "success": false,
  "code": 500,
  "message": "不支持的签字业务类型: invalid_type",
  "result": null
}
```

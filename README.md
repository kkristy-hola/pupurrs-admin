# PUPURRS 后台管理端原型

基于 React + Vite + Tailwind CSS + shadcn/ui 的高保真前端原型，全部使用 Mock 数据，用于产品评审和需求说明。

## 快速开始

```bash
npm install
npm run dev
```

## 演示账号

| 账号 | 密码 | 角色 |
|------|------|------|
| admin | 123456 | 管理员 |
| cs | 123456 | 客服 |
| ops | 123456 | 运营 |

## 页面

- 登录页
- 数据概览（首页）
- 工单列表 / 工单详情
- 设备列表 / 设备详情
- 故障分类字典
- 操作日志

## 技术栈

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 4
- shadcn/ui 风格组件（Radix UI）
- React Router 7

## 内部告警说明

工单 P0 / P1 高优先级场景支持「内部告警」能力。原型中告警渠道 Mock 为**飞书群**，UI 层面统一称为「内部告警」，不绑定具体 IM 产品。后续接入时可替换为企业微信、短信、邮件等渠道，业务逻辑保持不变。

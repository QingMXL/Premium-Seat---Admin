<h1 align="center">🛠 臻选餐厅预订 · 平台端</h1>

<p align="center"><b>全局纵览，运营有数 · The whole platform, at a glance</b></p>
<p align="center"><i>「臻选餐厅预订」平台的运营管理端 —— 平台方统管餐厅、商家、订单、用户与内容运营的中枢后台</i></p>

<p align="center">
  <a href="./README.md"><img src="https://img.shields.io/badge/lang-简体中文-0E3D33?style=for-the-badge" alt="简体中文"></a>
  <a href="./README.en.md"><img src="https://img.shields.io/badge/lang-English-B8923F?style=for-the-badge" alt="English"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=fff&labelColor=20232A" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=fff" />
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=fff" />
  <img src="https://img.shields.io/badge/License-MIT-green" />
</p>

---

## 🖥 界面预览

<p align="center">
  <img src="screenshots/admin-dashboard.png" width="100%" alt="总览数据 · 平台大盘" />
</p>
<p align="center">
  <img src="screenshots/admin-restaurants.png" width="49.5%" alt="餐厅管理" />
  <img src="screenshots/admin-login.png" width="49.5%" alt="管理员登录" />
</p>
<p align="center"><sub>总览数据 · 餐厅管理 · 管理员登录（数据实时来自 Supabase）</sub></p>

## 🌟 项目简介

这是「**臻选餐厅预订**」三端平台中的**平台运营端**：用户端产生预订、商家端履约核销，全平台的经营全貌则汇聚在这里 —— 运营人员登录后，在总览大盘掌握入驻餐厅数、注册用户、订单量与累计营收，统一管理餐厅入驻信息（新增/编辑/上下架）、商家账户绑定、全平台订单与 C 端用户，并配置发现页的主题与榜单内容；三端共享同一 Supabase 数据库，平台端拥有最高数据视野，是整个预订业务的运营中枢。

## ✨ 核心功能

| 模块 | 页面 | 功能 |
|------|------|------|
| 概览 | 总览数据 | 餐厅/用户/订单/营收四大指标 + 最新预订列表 |
| 业务管理 | 餐厅管理 | 餐厅列表、搜索、新增/编辑、可预订状态 |
| 业务管理 | 商家账户 | 商家 ↔ 餐厅绑定关系管理 |
| 业务管理 | 全平台订单 | 跨餐厅订单查看与筛选 |
| 业务管理 | 用户管理 | C 端用户资料与积分 |
| 内容运营 | 内容管理 | 发现页主题集合 / 榜单配置 |
| 内容运营 | 平台分析 | 平台级经营数据分析 |

## 🚀 快速开始

```bash
npm install
cp .env.example .env      # 填入 Supabase URL 与 Key
npm run dev               # → http://localhost:5175
```

管理员账号由 `create_admin.mjs` 创建（写入 `platform_admins` 表），示例：`admin@platform.com`。

## 🔒 权限模型

- 管理员账号存于 `platform_admins` 表（关联 Supabase Auth）
- 数据库侧由 `is_platform_admin()` 函数 + RLS 策略授予全表读写视野
- 开发期数据客户端使用 service_role；生产环境应改用 anon key + 管理员登录态走 RLS

## 🛠 技术栈

React 18 · Vite 5 · React Router v6 · Supabase（PostgreSQL + PostgREST + Auth）· 纯 CSS 管理后台风格（无 UI 库）

## 🔗 同系列仓库

| 仓库 | 角色 |
|------|------|
| [premium-seat-booking-app](https://github.com/QingMXL/premium-seat-booking-app) | 用户端（C 端）：发现餐厅、平面图选座、定金锁座 |
| [premium-seat-merchant-app](https://github.com/QingMXL/premium-seat-merchant-app) | 商家端（B 端）：接单确认、到店核销、桌台菜品管理 |
| **本仓库** | 平台端：全平台运营管理 |

## 📄 License

MIT © 2026

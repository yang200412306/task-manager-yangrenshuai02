# 智能任务管理系统（练习二）

Node.js + Express + Supabase 全栈任务系统：Express 提供 API，Supabase 存储数据，浏览器页面操作。支持添加、完成切换、删除、按优先级筛选；刷新后数据不丢，多设备访问同一份数据。

- 署名：yangrenshuai02
- 本地端口：3000

## 功能

- 添加任务（标题 + 优先级：高 / 中 / 低）
- 勾选完成 / 取消完成
- 删除任务
- 按优先级筛选（全部 / 高 / 中 / 低）
- 完成数量统计

## 目录结构

```
task-manager/
├── server.js            # Express 服务器：API + 托管前端
├── package.json         # 依赖与启动脚本
├── vercel.json          # Vercel 部署路由
├── .env.example         # 环境变量模板（复制为 .env 填写）
├── supabase/
│   └── schema.sql        # 建表 + RLS 策略脚本
└── public/
    └── index.html        # 前端页面
```

## 本地运行

1. 复制 `.env.example` 为 `.env`，填入 Supabase 两项：
   - `SUPABASE_URL`：Project URL（`https://xxxxxx.supabase.co`）
   - `SUPABASE_ANON_KEY`：匿名公开密钥（旧版为 `eyJ` 开头的 anon key，新版为 `sb_publishable_` 开头的 publishable key，二者等价）
2. 安装依赖并启动：

```bash
npm install
npm start
```

浏览器打开 http://localhost:3000 ，添加几条任务后刷新，数据仍在即跑通。

## Supabase 建表

在 Supabase → SQL Editor → New query，粘贴 `supabase/schema.sql` 全部内容并 Run，生成 `tasks` 表（字段：`id`、`title`、`priority`、`completed`、`created_at`），并开启 RLS 与匿名增删改查策略。

## 部署到 Vercel

1. Import 本仓库，Framework 选 **Other**。
2. Environment Variables 逐条添加（与 `.env` 一致）：
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
3. Deploy 后得到 `task-manager-xxx.vercel.app` 网址。

## 常见问题

- 接口提示 500「尚未配置密钥」：检查 `.env` 或 Vercel 环境变量是否填写，并重新部署。
- 报 row-level security 错误：重新执行 `supabase/schema.sql` 的 RLS 策略。
- 部署成功但页面 404：确认 `vercel.json` 已提交到仓库根目录。

// ============================================================
// 练习二：智能任务管理系统（Node.js + Express + Supabase）
// 本地运行：npm install && npm start  →  http://localhost:3000
// Vercel 部署：本文件导出 app，由 vercel.json 接管路由
// 数据通过 Supabase REST API 存取，密钥走环境变量，不写进代码
// ============================================================
const express = require('express');
const path = require('path');

const app = express();

// ⭐ 页面署名，如需修改只改这里
const STUDENT_NAME = 'yangrenshuai02';

const PORT = process.env.PORT || 3000;
const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';

// 允许的优先级（存英文，前端显示中文）
const PRIORITIES = ['low', 'medium', 'high'];

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 密钥是否已配置
function isConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

// 统一的 Supabase REST 请求封装
async function supabaseFetch(endpoint, options = {}) {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    Prefer: options.prefer || 'return=representation'
  };
  const res = await fetch(`${SUPABASE_URL}/rest/v1${endpoint}`, {
    ...options,
    headers: { ...headers, ...(options.headers || {}) }
  });
  const text = await res.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch (e) {
    body = text;
  }
  if (!res.ok) {
    const err = new Error('Supabase 请求失败');
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

// 密钥缺失时的统一响应
function missingConfig(res) {
  return res.status(500).json({
    error: '尚未配置 Supabase 密钥（SUPABASE_URL / SUPABASE_ANON_KEY），请检查 .env 或 Vercel 环境变量后重新部署。'
  });
}

// ---------- 健康检查 ----------
app.get('/api/health', (req, res) => {
  res.json({ ok: true, student: STUDENT_NAME, configured: isConfigured() });
});

// ---------- 任务列表（可按优先级筛选） ----------
app.get('/api/tasks', async (req, res) => {
  if (!isConfigured()) return missingConfig(res);
  try {
    let endpoint = '/tasks?select=*&order=created_at.desc';
    const { priority } = req.query;
    if (priority && PRIORITIES.includes(priority)) {
      endpoint += `&priority=eq.${priority}`;
    }
    const tasks = await supabaseFetch(endpoint, { method: 'GET' });
    res.json(tasks);
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message, detail: e.body });
  }
});

// ---------- 新增任务 ----------
app.post('/api/tasks', async (req, res) => {
  if (!isConfigured()) return missingConfig(res);
  try {
    const title = (req.body.title || '').trim();
    if (!title) {
      return res.status(400).json({ error: '任务标题不能为空' });
    }
    let priority = (req.body.priority || 'medium').toLowerCase();
    if (!PRIORITIES.includes(priority)) priority = 'medium';
    const payload = [{ title, priority, completed: false }];
    const created = await supabaseFetch('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    res.status(201).json(Array.isArray(created) ? created[0] : created);
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message, detail: e.body });
  }
});

// ---------- 更新任务（切换完成 / 改标题 / 改优先级） ----------
app.patch('/api/tasks/:id', async (req, res) => {
  if (!isConfigured()) return missingConfig(res);
  try {
    const { id } = req.params;
    const update = {};
    if (typeof req.body.completed === 'boolean') update.completed = req.body.completed;
    if (typeof req.body.title === 'string' && req.body.title.trim()) update.title = req.body.title.trim();
    if (req.body.priority && PRIORITIES.includes(String(req.body.priority).toLowerCase())) {
      update.priority = String(req.body.priority).toLowerCase();
    }
    if (Object.keys(update).length === 0) {
      return res.status(400).json({ error: '没有可更新的字段' });
    }
    const updated = await supabaseFetch(`/tasks?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(update)
    });
    res.json(Array.isArray(updated) ? updated[0] : updated);
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message, detail: e.body });
  }
});

// ---------- 删除任务 ----------
app.delete('/api/tasks/:id', async (req, res) => {
  if (!isConfigured()) return missingConfig(res);
  try {
    const { id } = req.params;
    await supabaseFetch(`/tasks?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      prefer: 'return=representation'
    });
    res.json({ ok: true });
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message, detail: e.body });
  }
});

// 兜底：API 未命中返回 JSON，其他路径回退到前端页面
app.use('/api', (req, res) => {
  res.status(404).json({ error: '接口不存在' });
});

// 仅本地直接运行时监听端口；Vercel 导入本文件时不会执行这里
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`任务管理系统已启动：http://localhost:${PORT}`);
    console.log(`Supabase 已配置：${isConfigured() ? '是' : '否（请填写 .env）'}`);
  });
}

module.exports = app;

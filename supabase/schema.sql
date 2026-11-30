-- ============================================================
-- 练习二：智能任务管理系统 · Supabase 建表脚本（含 RLS 策略）
-- 在 Supabase → SQL Editor → New query 中粘贴全部内容，点击 Run
-- 看到 "Success. No rows returned" 即成功
-- ============================================================

-- 1. 创建 tasks 表（如已存在则跳过）
CREATE TABLE IF NOT EXISTS tasks (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title       text NOT NULL,
  priority    text NOT NULL DEFAULT 'medium'
              CHECK (priority IN ('low', 'medium', 'high')),
  completed   boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- 2. 开启行级安全（RLS）
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- 3. 课堂演示策略：允许匿名（anon）增 / 删 / 改 / 查
--    先删除旧策略（重复执行不报错），再重建
DROP POLICY IF EXISTS "tasks_anon_select" ON tasks;
DROP POLICY IF EXISTS "tasks_anon_insert" ON tasks;
DROP POLICY IF EXISTS "tasks_anon_update" ON tasks;
DROP POLICY IF EXISTS "tasks_anon_delete" ON tasks;

CREATE POLICY "tasks_anon_select" ON tasks
  FOR SELECT TO anon USING (true);

CREATE POLICY "tasks_anon_insert" ON tasks
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "tasks_anon_update" ON tasks
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "tasks_anon_delete" ON tasks
  FOR DELETE TO anon USING (true);

-- 4. 表级基础权限授予 anon（缺这步 REST 会报 42501 permission denied）
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tasks TO anon;

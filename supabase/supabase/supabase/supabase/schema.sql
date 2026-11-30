CREATE TABLE IF NOT EXISTS tasks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
    completed boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
  );
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "tasks_anon_select" ON tasks;
DROP POLICY IF EXISTS "tasks_anon_insert" ON tasks;
DROP POLICY IF EXISTS "tasks_anon_update" ON tasks;
DROP POLICY IF EXISTS "tasks_anon_delete" ON tasks;
CREATE POLICY "tasks_anon_select" ON tasks FOR SELECT TO anon USING (true);
CREATE POLICY "tasks_anon_insert" ON tasks FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "tasks_anon_update" ON tasks FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "tasks_anon_delete" ON tasks FOR DELETE TO anon USING (true);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tasks TO anon;

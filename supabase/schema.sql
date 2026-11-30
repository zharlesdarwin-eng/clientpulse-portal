-- Supabase Schema voor ClientPulse Portal (Hirschfeld Digital)
-- Enums voor strakke statuscontrole
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('admin', 'client');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE project_status AS ENUM ('intake', 'in_voorbereiding', 'in_uitvoering', 'review', 'opgeleverd');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE invoice_status AS ENUM ('concept', 'verzonden', 'betaald', 'verlopen');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 1. Profielen (gekoppeld aan auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  company_name TEXT,
  kvk_number TEXT,
  vat_number TEXT,
  role user_role NOT NULL DEFAULT 'client',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Projecten
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status project_status NOT NULL DEFAULT 'intake',
  budget_eur NUMERIC(10, 2) NOT NULL CHECK (budget_eur >= 0),
  deadline DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Milestones
CREATE TABLE IF NOT EXISTS milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  due_date DATE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Project-updates & berichten
CREATE TABLE IF NOT EXISTS project_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Bestandsreferenties (gekoppeld aan privé Supabase Storage bucket 'project-files')
CREATE TABLE IF NOT EXISTS project_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL UNIQUE,
  file_size_bytes BIGINT NOT NULL,
  mime_type TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Idempotency-log voor uitgaande notificaties
CREATE TABLE IF NOT EXISTS notification_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_key TEXT NOT NULL UNIQUE,
  payload JSONB NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Facturen (gekoppeld aan projecten)
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  amount_eur NUMERIC(10, 2) NOT NULL CHECK (amount_eur > 0),
  status invoice_status NOT NULL DEFAULT 'verzonden',
  due_date DATE,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Gestructureerde Activity Feed & Audit Log
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action_type TEXT NOT NULL,
  summary TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helperfunctie voor admin-check in RLS
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Trigger functie om automatisch een profiel aan te maken bij registratie
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, company_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'company_name',
    'client'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = CASE WHEN profiles.full_name IS NULL OR profiles.full_name = '' THEN EXCLUDED.full_name ELSE profiles.full_name END,
    company_name = COALESCE(profiles.company_name, EXCLUDED.company_name);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger op auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Row Level Security inschakelen
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_events ENABLE ROW LEVEL SECURITY;

-- Policies: Profiles
DROP POLICY IF EXISTS "Users read own profile or admin reads all" ON profiles;
CREATE POLICY "Users read own profile or admin reads all"
  ON profiles FOR SELECT USING (id = auth.uid() OR is_admin());

DROP POLICY IF EXISTS "Users update own profile" ON profiles;
CREATE POLICY "Users update own profile"
  ON profiles FOR UPDATE USING (id = auth.uid());

-- Policies: Projects
DROP POLICY IF EXISTS "Clients read own projects, admins read all" ON projects;
CREATE POLICY "Clients read own projects, admins read all"
  ON projects FOR SELECT USING (client_id = auth.uid() OR is_admin());

DROP POLICY IF EXISTS "Clients create intake projects for self" ON projects;
CREATE POLICY "Clients create intake projects for self"
  ON projects FOR INSERT WITH CHECK (client_id = auth.uid() AND status = 'intake');

DROP POLICY IF EXISTS "Admins update any project" ON projects;
CREATE POLICY "Admins update any project"
  ON projects FOR UPDATE USING (is_admin());

DROP POLICY IF EXISTS "Clients sign off own intake or review projects" ON projects;
CREATE POLICY "Clients sign off own intake or review projects"
  ON projects FOR UPDATE TO authenticated
  USING (client_id = auth.uid() AND status IN ('intake', 'review'))
  WITH CHECK (client_id = auth.uid() AND status IN ('in_voorbereiding', 'in_uitvoering', 'opgeleverd'));

-- Policies: Milestones
DROP POLICY IF EXISTS "Read milestones of accessible projects" ON milestones;
CREATE POLICY "Read milestones of accessible projects"
  ON milestones FOR SELECT USING (
    EXISTS (SELECT 1 FROM projects WHERE projects.id = milestones.project_id AND (projects.client_id = auth.uid() OR is_admin()))
  );

DROP POLICY IF EXISTS "Admins manage milestones" ON milestones;
CREATE POLICY "Admins manage milestones"
  ON milestones FOR ALL USING (is_admin());

-- Policies: Project Updates
DROP POLICY IF EXISTS "Read updates of accessible projects" ON project_updates;
CREATE POLICY "Read updates of accessible projects"
  ON project_updates FOR SELECT USING (
    EXISTS (SELECT 1 FROM projects WHERE projects.id = project_updates.project_id AND (projects.client_id = auth.uid() OR is_admin()))
  );

DROP POLICY IF EXISTS "Insert updates on accessible projects" ON project_updates;
CREATE POLICY "Insert updates on accessible projects"
  ON project_updates FOR INSERT WITH CHECK (
    author_id = auth.uid() AND
    EXISTS (SELECT 1 FROM projects WHERE projects.id = project_updates.project_id AND (projects.client_id = auth.uid() OR is_admin()))
  );

-- Policies: Project Files
DROP POLICY IF EXISTS "Read files of accessible projects" ON project_files;
CREATE POLICY "Read files of accessible projects"
  ON project_files FOR SELECT USING (
    EXISTS (SELECT 1 FROM projects WHERE projects.id = project_files.project_id AND (projects.client_id = auth.uid() OR is_admin()))
  );

DROP POLICY IF EXISTS "Insert files on accessible projects" ON project_files;
CREATE POLICY "Insert files on accessible projects"
  ON project_files FOR INSERT WITH CHECK (
    uploaded_by = auth.uid() AND
    EXISTS (SELECT 1 FROM projects WHERE projects.id = project_files.project_id AND (projects.client_id = auth.uid() OR is_admin()))
  );

-- Policies: Notification Events (uitsluitend admins)
DROP POLICY IF EXISTS "Admins view notifications" ON notification_events;
CREATE POLICY "Admins view notifications"
  ON notification_events FOR SELECT USING (is_admin());

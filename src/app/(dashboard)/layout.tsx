import { redirect } from 'next/navigation';
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server';
import { DashboardShell } from '@/components/ui/dashboard-shell';
import type { NotificationFeedItem } from '@/components/ui/notification-bell';
import type { CommandProjectItem } from '@/components/ui/command-palette';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile } = await getCurrentUserProfile();

  if (!user || !profile) {
    redirect('/login');
  }

  const supabase = await createClient();

  const [{ data: recentUpdates }, { data: paletteProjectsData }] =
    await Promise.all([
      supabase
        .from('project_updates')
        .select(
          `
          id,
          project_id,
          body,
          created_at,
          projects ( id, title ),
          profiles ( full_name, company_name )
        `
        )
        .order('created_at', { ascending: false })
        .limit(6),
      supabase
        .from('projects')
        .select('id, title, status')
        .order('updated_at', { ascending: false })
        .limit(30),
    ]);

  type RawFeedRow = {
    id: string;
    project_id: string;
    body: string;
    created_at: string;
    projects: { id: string; title: string } | null;
    profiles: { full_name: string; company_name: string | null } | null;
  };

  const feedItems: NotificationFeedItem[] = (
    (recentUpdates ?? []) as unknown as RawFeedRow[]
  ).map((row) => ({
    id: row.id,
    projectId: row.project_id,
    projectTitle: row.projects?.title ?? 'Project',
    authorName:
      row.profiles?.full_name || row.profiles?.company_name || 'Gebruiker',
    body: row.body,
    createdAt: row.created_at,
  }));

  const paletteProjects = (paletteProjectsData ?? []) as CommandProjectItem[];

  return (
    <DashboardShell
      profile={profile}
      feedItems={feedItems}
      paletteProjects={paletteProjects}
    >
      {children}
    </DashboardShell>
  );
}

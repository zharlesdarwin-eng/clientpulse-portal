import fs from 'node:fs';
import path from 'node:path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database, ProjectStatus, UserRole } from '../src/types/database';

/**
 * Laadt omgevingsvariabelen uit .env.local of .env indien nog niet aanwezig in process.env.
 */
function loadEnvFiles() {
  const envFiles = ['.env.local', '.env'];
  for (const fileName of envFiles) {
    const filePath = path.resolve(process.cwd(), fileName);
    if (!fs.existsSync(filePath)) continue;

    const content = fs.readFileSync(filePath, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIndex = line.indexOf('=');
      if (eqIndex === -1) continue;

      const key = line.slice(0, eqIndex).trim();
      let value = line.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      if (!(key in process.env)) {
        process.env[key] = value;
      }
    }
  }
}

const DEMO_PASSWORD = 'DemoClientPulse2026!';

interface DemoUserSeed {
  email: string;
  password: string;
  fullName: string;
  companyName: string;
  role: UserRole;
}

interface DemoMilestoneSeed {
  title: string;
  description: string;
  sortOrder: number;
  dueDate: string;
  completedAt: string | null;
}

interface DemoUpdateSeed {
  authorEmail: string;
  body: string;
}

interface DemoProjectSeed {
  title: string;
  description: string;
  status: ProjectStatus;
  budgetEur: number;
  deadline: string;
  milestones: DemoMilestoneSeed[];
  updates: DemoUpdateSeed[];
}

const DEMO_USERS: DemoUserSeed[] = [
  {
    email: 'admin@hirschfeld.demo',
    password: DEMO_PASSWORD,
    fullName: 'Zeno Hirschfeld',
    companyName: 'Hirschfeld Digital',
    role: 'admin',
  },
  {
    email: 'klant@studio-utrecht.demo',
    password: DEMO_PASSWORD,
    fullName: 'Sanne van den Berg',
    companyName: 'Inkt Hustlers Utrecht',
    role: 'client',
  },
];

const DEMO_PROJECTS: DemoProjectSeed[] = [
  {
    title: 'B2B Klantenportaal & Offerte-Configurator',
    description:
      'Ontwikkeling van een maatwerk B2B klantenportaal waarmee zakelijke opdrachtgevers van Inkt Hustlers Utrecht realtime drukwerk- en merchandise-offertes kunnen configureren, proefdrukken goedkeuren en herhaalorders kunnen plaatsen.',
    status: 'in_uitvoering',
    budgetEur: 8750,
    deadline: '2027-02-15',
    milestones: [
      {
        title: 'Kick-off & Informatiearchitectuur',
        description: 'Workshop scope, datamodel en gebruikersrollen vastleggen.',
        sortOrder: 0,
        dueDate: '2026-11-10',
        completedAt: '2026-11-09T14:30:00.000Z',
      },
      {
        title: 'UI/UX Design & Klikbaar Prototype',
        description: 'Interactieve wireframes en visueel ontwerp in huisstijl.',
        sortOrder: 1,
        dueDate: '2026-11-25',
        completedAt: '2026-11-24T16:15:00.000Z',
      },
      {
        title: 'Offerte-Configurator & Prijsmatrix Engine',
        description: 'Staffelberekening voor oplages, papiersoorten en afwerking.',
        sortOrder: 2,
        dueDate: '2026-12-18',
        completedAt: null,
      },
      {
        title: 'Acceptatietest & Livegang',
        description: 'Security-audit, performance-optimalisatie en productie-deploy.',
        sortOrder: 3,
        dueDate: '2027-02-10',
        completedAt: null,
      },
    ],
    updates: [
      {
        authorEmail: 'admin@hirschfeld.demo',
        body: 'Hoi Sanne, het UI/UX prototype is goedgekeurd en we zijn gestart met de bouw van de staffel-configurator. De eerste berekeningen voor textiel en zeefdruk draaien al op de staging-omgeving.',
      },
      {
        authorEmail: 'klant@studio-utrecht.demo',
        body: 'Top Zeno! Ziet er strak uit. Kunnen we bij de volgende sprint ook de BTW-verlegd optie voor Belgische B2B-klanten meenemen?',
      },
    ],
  },
  {
    title: 'Headless E-commerce Platform & ERP Koppeling',
    description:
      'Migratie van de huidige webshop naar een snelle Next.js storefront gekoppeld aan het voorraad- en facturatiesysteem, inclusief geautomatiseerde verzendlabels en realtime voorraadstatus.',
    status: 'review',
    budgetEur: 12400,
    deadline: '2026-12-20',
    milestones: [
      {
        title: 'API-koppeling ERP & Webhook Synchronisatie',
        description: 'Realtime voorraad- en orderflow tussen storefront en ERP.',
        sortOrder: 0,
        dueDate: '2026-10-20',
        completedAt: '2026-10-19T11:00:00.000Z',
      },
      {
        title: 'Next.js Storefront & Checkout Flow',
        description: 'Implementatie productcatalogus, winkelwagen en Mollie iDEAL/bancontact.',
        sortOrder: 1,
        dueDate: '2026-11-18',
        completedAt: '2026-11-17T17:45:00.000Z',
      },
      {
        title: 'Klantreview & Final QA',
        description: 'Laatste feedbackronde door team Inkt Hustlers Utrecht op staging.',
        sortOrder: 2,
        dueDate: '2026-12-05',
        completedAt: null,
      },
    ],
    updates: [
      {
        authorEmail: 'admin@hirschfeld.demo',
        body: 'De volledige checkout en ERP-koppeling staan klaar voor review op staging. Test gerust een aantal B2B-orders en laat weten of alle factuurvelden kloppen.',
      },
    ],
  },
  {
    title: 'Corporate Website & Studio Booking Engine',
    description:
      'Vernieuwde merksite voor Inkt Hustlers Utrecht met portfolio-showcase, interactieve offerte-aanvraag en directe afspraakplanner voor studio-bezoeken.',
    status: 'opgeleverd',
    budgetEur: 4950,
    deadline: '2026-10-01',
    milestones: [
      {
        title: 'Concept, Branding & Copywriting',
        description: 'Structuur, tone-of-voice en visuele richting.',
        sortOrder: 0,
        dueDate: '2026-08-20',
        completedAt: '2026-08-19T10:00:00.000Z',
      },
      {
        title: 'Development & CMS Inrichting',
        description: 'Responsieve bouw met geoptimaliseerde afbeeldingen en SEO.',
        sortOrder: 1,
        dueDate: '2026-09-15',
        completedAt: '2026-09-14T15:20:00.000Z',
      },
      {
        title: 'Oplevering & Productie Livegang',
        description: 'DNS-omzetting, SSL-controle en Google Analytics 4 koppeling.',
        sortOrder: 2,
        dueDate: '2026-09-30',
        completedAt: '2026-09-29T09:30:00.000Z',
      },
    ],
    updates: [
      {
        authorEmail: 'admin@hirschfeld.demo',
        body: 'De nieuwe website staat live! Alle redirects zijn gecontroleerd en de Lighthouse performance score is 99/100.',
      },
      {
        authorEmail: 'klant@studio-utrecht.demo',
        body: 'Ontzettend blij met het resultaat, we zien nu al meer aanvragen binnenkomen via de booking engine!',
      },
    ],
  },
];

async function upsertDemoUser(
  supabase: SupabaseClient<Database>,
  seed: DemoUserSeed
): Promise<string> {
  const { data: listData, error: listError } =
    await supabase.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });

  if (listError) {
    throw new Error(`Kon gebruikers niet ophalen: ${listError.message}`);
  }

  const existingUser = listData.users.find(
    (u) => u.email?.toLowerCase() === seed.email.toLowerCase()
  );

  let userId: string;

  if (existingUser) {
    const { data: updated, error: updateError } =
      await supabase.auth.admin.updateUserById(existingUser.id, {
        password: seed.password,
        email_confirm: true,
        user_metadata: {
          full_name: seed.fullName,
          company_name: seed.companyName,
        },
      });

    if (updateError || !updated.user) {
      throw new Error(
        `Kon gebruiker ${seed.email} niet bijwerken: ${updateError?.message}`
      );
    }
    userId = updated.user.id;
  } else {
    const { data: created, error: createError } =
      await supabase.auth.admin.createUser({
        email: seed.email,
        password: seed.password,
        email_confirm: true,
        user_metadata: {
          full_name: seed.fullName,
          company_name: seed.companyName,
        },
      });

    if (createError || !created.user) {
      throw new Error(
        `Kon gebruiker ${seed.email} niet aanmaken: ${createError?.message}`
      );
    }
    userId = created.user.id;
  }

  // Zorg dat profiel en rol exact overeenkomen (idempotent)
  const { error: profileError } = await supabase.from('profiles').upsert(
    {
      id: userId,
      email: seed.email,
      full_name: seed.fullName,
      company_name: seed.companyName,
      role: seed.role,
    },
    { onConflict: 'id' }
  );

  if (profileError) {
    throw new Error(
      `Kon profiel voor ${seed.email} niet opslaan: ${profileError.message}`
    );
  }

  return userId;
}

async function ensureStorageBucket(supabase: SupabaseClient<Database>) {
  const { data: bucket } = await supabase.storage.getBucket('project-files');
  if (!bucket) {
    const { error } = await supabase.storage.createBucket('project-files', {
      public: false,
      fileSizeLimit: 15 * 1024 * 1024,
    });
    if (error && !error.message.toLowerCase().includes('already exists')) {
      console.warn(
        `[Seed] Waarschuwing bij aanmaken bucket 'project-files': ${error.message}`
      );
    }
  }
}

async function seed() {
  loadEnvFiles();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      'Fout: NEXT_PUBLIC_SUPABASE_URL en SUPABASE_SERVICE_ROLE_KEY moeten ingesteld zijn om het seed-script uit te voeren.'
    );
    process.exit(1);
  }

  const supabase = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  console.log('Start idempotente database-seed voor ClientPulse Portal...');

  await ensureStorageBucket(supabase);

  const userIdsByEmail = new Map<string, string>();
  for (const userSeed of DEMO_USERS) {
    const id = await upsertDemoUser(supabase, userSeed);
    userIdsByEmail.set(userSeed.email, id);
    console.log(`✓ Demo-account gereed: ${userSeed.email} (${userSeed.role})`);
  }

  const clientId = userIdsByEmail.get('klant@studio-utrecht.demo');
  if (!clientId) {
    throw new Error('Klant-ID ontbreekt na aanmaken demo-accounts.');
  }

  for (const projSeed of DEMO_PROJECTS) {
    // Zoek bestaand project op titel + client_id
    const { data: existingProj } = await supabase
      .from('projects')
      .select('id')
      .eq('client_id', clientId)
      .eq('title', projSeed.title)
      .maybeSingle();

    let projectId: string;

    if (existingProj) {
      projectId = existingProj.id;
      const { error: updateErr } = await supabase
        .from('projects')
        .update({
          description: projSeed.description,
          status: projSeed.status,
          budget_eur: projSeed.budgetEur,
          deadline: projSeed.deadline,
        })
        .eq('id', projectId);

      if (updateErr) {
        throw new Error(
          `Fout bij bijwerken project '${projSeed.title}': ${updateErr.message}`
        );
      }
    } else {
      const { data: insertedProj, error: insertErr } = await supabase
        .from('projects')
        .insert({
          client_id: clientId,
          title: projSeed.title,
          description: projSeed.description,
          status: projSeed.status,
          budget_eur: projSeed.budgetEur,
          deadline: projSeed.deadline,
        })
        .select('id')
        .single();

      if (insertErr || !insertedProj) {
        throw new Error(
          `Fout bij aanmaken project '${projSeed.title}': ${insertErr?.message}`
        );
      }
      projectId = insertedProj.id;
    }

    // Idempotente milestones
    const { data: existingMilestones } = await supabase
      .from('milestones')
      .select('id, title')
      .eq('project_id', projectId);

    const existingMilestoneTitles = new Map(
      (existingMilestones ?? []).map((m) => [m.title, m.id])
    );

    for (const ms of projSeed.milestones) {
      const existingMsId = existingMilestoneTitles.get(ms.title);
      if (existingMsId) {
        await supabase
          .from('milestones')
          .update({
            description: ms.description,
            sort_order: ms.sortOrder,
            due_date: ms.dueDate,
            completed_at: ms.completedAt,
          })
          .eq('id', existingMsId);
      } else {
        await supabase.from('milestones').insert({
          project_id: projectId,
          title: ms.title,
          description: ms.description,
          sort_order: ms.sortOrder,
          due_date: ms.dueDate,
          completed_at: ms.completedAt,
        });
      }
    }

    // Idempotente project-updates
    const { data: existingUpdates } = await supabase
      .from('project_updates')
      .select('body')
      .eq('project_id', projectId);

    const existingBodies = new Set(
      (existingUpdates ?? []).map((u) => u.body)
    );

    for (const upd of projSeed.updates) {
      if (existingBodies.has(upd.body)) continue;
      const authorId = userIdsByEmail.get(upd.authorEmail);
      if (!authorId) continue;

      await supabase.from('project_updates').insert({
        project_id: projectId,
        author_id: authorId,
        body: upd.body,
      });
    }

    console.log(`✓ Project geseed: ${projSeed.title} (${projSeed.status})`);
  }

  console.log('Seed succesvol afgerond!');
}

seed().catch((err) => {
  console.error('Seed mislukt:', err);
  process.exit(1);
});

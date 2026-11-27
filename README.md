# ClientPulse Portal — Hirschfeld Digital

**ClientPulse Portal** is een B2B klantenportaal en project-intake applicatie voor webdevelopment agency **Hirschfeld Digital**. Opdrachtgevers kunnen nieuwe projecten aanvragen, real-time de voortgang via milestones volgen, direct communiceren met het projectteam en veilig bestanden uitwisselen. Beheerders (admins) beschikken over een centraal agency-dashboard voor omzetoverzicht, statusbeheer en milestone-planning.

---

## Architectuurdiagram

```mermaid
flowchart TD
    Client["Klant Browser (/portal/*)"] --> MW["Next.js 15 Middleware (RBAC & Sessie Refresh)"]
    Admin["Admin Browser (/admin/*)"] --> MW
    MW -->|Niet ingelogd| Login["/login (Wachtwoord, Magic Link & Demo Accounts)"]
    MW -->|Client -> /admin| Portal["/portal (Klant Dashboard)"]
    MW -->|Admin -> /portal| AdminDash["/admin (Agency Beheer)"]

    Portal --> SA["Next.js Server Actions (Zod Validatie)"]
    AdminDash --> SA

    SA -->|"@supabase/ssr"| Auth["Supabase Auth (JWT Cookies)"]
    SA -->|"@supabase/ssr + RLS"| DB[("PostgreSQL Database")]
    SA -->|"Private Bucket (60s Signed URLs)"| Storage[("Supabase Storage: project-files")]
    SA -->|"Idempotente event_key"| Notify["Notificatie Helper (src/lib/notifications.ts)"]

    Notify -->|"Log & Dedup"| Events[("notification_events")]
    Notify -->|"POST + X-Webhook-Secret"| N8N["n8n / E-mail Webhook"]
```

---

## Beveiligingsmodel: Row Level Security (RLS) & Signed URLs

### 1. Database-isolatie met PostgreSQL Row Level Security (RLS)
Alle tabellen (`profiles`, `projects`, `milestones`, `project_updates`, `project_files` en `notification_events`) zijn afgeschermd met PostgreSQL Row Level Security in [`supabase/schema.sql`](supabase/schema.sql). De applicatie vertrouwt dus niet alleen op UI- of middleware-checks, maar dwingt toegangsrechten ook op databaseniveau af:

- **`is_admin()` helper (`SECURITY DEFINER`)**: Controleert of `auth.uid()` de rol `admin` heeft in `profiles`.
- **Strikt eigenaarschap voor klanten (`client`)**:
  - `projects`: Klanten kunnen uitsluitend eigen projecten lezen (`client_id = auth.uid()`) en alleen nieuwe projecten aanmaken met startstatus `'intake'`.
  - `milestones`, `project_updates` & `project_files`: Alleen toegankelijk als het bovenliggende project van de ingelogde klant is (via `EXISTS` subquery op `projects`).
  - `notification_events`: Uitsluitend inzichtelijk voor beheerders (`is_admin()`).
- **Beheerderstoegang (`admin`)**: Mag alle projecten inzien, statussen wijzigen en milestones toevoegen, herordenen, afvinken of verwijderen.

### 2. Waarom tijdelijke Signed URLs (`project-files`)?
Bestanden die opdrachtgevers en het agency-team delen (contracten, offertes, ontwerpen, merkassets en ZIP-archieven) zijn vaak vertrouwelijk. Daarom is gekozen voor een **privé** Supabase Storage bucket (`project-files`):

- Bestanden worden opgeslagen onder `{project_id}/{uuid}-{veilige_bestandsnaam}` en **nooit** via een publieke URL geserveerd.
- Zowel client-side als server-side (`src/lib/validators/file.ts`) wordt gecontroleerd op toegestane MIME-types (`PDF`, `PNG`, `JPG`, `WEBP`, `ZIP`) en maximale bestandsgrootte (**15 MB**).
- Bij het downloaden controleert de Server Action `getSignedFileUrlAction` eerst of de gebruiker toegang heeft tot het project en vraagt vervolgens een **tijdelijke Signed URL (60 seconden geldig)** aan via `supabase.storage.from('project-files').createSignedUrl(..., 60)`. Na 60 seconden verloopt de link automatisch.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router, Server Components & Server Actions)
- **Taal**: TypeScript (`strict: true`, geen `any`)
- **Styling**: Tailwind CSS
- **Backend & Auth**: Supabase (`@supabase/ssr`, `@supabase/supabase-js`, PostgreSQL, Auth, Private Storage)
- **Validatie**: Zod (client- & server-side)
- **Notificaties**: Idempotente webhook-trigger met `X-Webhook-Secret` header

---

## Lokale Installatie-instructies

### 1. Repository clonen & dependencies installeren
```bash
npm install
```

### 2. Omgevingsvariabelen configureren
Kopieer `.env.example` naar `.env.local` en vul de gegevens van uw Supabase-project in:

```bash
cp .env.example .env.local
```

Overzicht van vereiste en optionele variabelen in `.env.example`:

| Variabele | Verplicht | Beschrijving |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Ja | De API URL van uw Supabase-project |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ja | De publieke `anon` key van Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Ja (voor seed & notificaties) | De geheime `service_role` key (nooit client-side gebruiken) |
| `N8N_WEBHOOK_URL` | Nee | Webhook URL (bijv. n8n) voor uitgaande projectnotificaties |
| `WEBHOOK_SECRET` | Nee | Geheim token meegestuurd in de `X-Webhook-Secret` header |

### 3. Database-schema & Storage aanmaken
Voer het volledige SQL-schema uit in de **Supabase SQL Editor**:
- Open [`supabase/schema.sql`](supabase/schema.sql) en voer dit uit in uw Supabase-project.
- Maak een privé Storage bucket aan met de naam `project-files` (dit wordt ook automatisch gecontroleerd door het seed-script).

### 4. Demo-data seeden (idempotent)
Voer het seed-script uit om de demo-accounts, 3 realistische Nederlandse projecten, milestones en berichten aan te maken:

```bash
npm run seed
```

Het seed-script is **idempotent**: u kunt het veilig meerdere keren uitvoeren zonder dubbele gebruikers, projecten of berichten aan te maken.

### 5. Applicatie lokaal starten
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in uw browser.

---

## Portfolio Demo Accounts

Op `/login` vindt u het blok **"Portfolio Demo Accounts"** waarmee u met één klik de gegevens van een van beide rollen kunt invullen:

| Rol | Naam / Bedrijf | E-mailadres | Wachtwoord |
| :--- | :--- | :--- | :--- |
| **Admin** | Zeno Hirschfeld (Hirschfeld Digital) | `admin@hirschfeld.demo` | `DemoClientPulse2026!` |
| **Klant** | Sanne van den Berg (Inkt Hustlers Utrecht) | `klant@studio-utrecht.demo` | `DemoClientPulse2026!` |

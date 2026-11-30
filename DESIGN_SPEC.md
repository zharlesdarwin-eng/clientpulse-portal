# DESIGN_SPEC.md — ClientPulse Portal ("Calm B2B Workspace")

## 1. Esthetische Principes
Geïnspireerd door **Attio**, **Linear** en **Dub.co**:
- **Minimale chroom**: Geen zware schaduwen, geen schreeuwerige gradients. Structuur ontstaat door witruimte en haarscherpe `1px solid #E2E8F0` randen.
- **Lichte, zakelijke basis**: `#F8FAFC` (`slate-50`) app-achtergrond met zuiver witte `#FFFFFF` kaarten en panelen.
- **Directe scanbaarheid**: Alle numerieke waarden (bedragen in `€`, datums, percentages, aantallen, factuurnummers) gebruiken verplicht `tabular-nums`.

---

## 2. Kleurenpalet

| Token / Rol | Hex | Tailwind Class | Gebruik |
| :--- | :--- | :--- | :--- |
| **App Background** | `#F8FAFC` | `bg-slate-50` | Hoofdachtergrond van portaal & pagina's |
| **Surface / Card** | `#FFFFFF` | `bg-white` | Kaarten, tabellen, modals, zijbalk & slide-overs |
| **Subtle Surface** | `#F1F5F9` | `bg-slate-100` | Hover states, tabelheaders, secundaire knoppen |
| **Border** | `#E2E8F0` | `border-slate-200` | Haarscherpe `1px` scheidingslijnen |
| **Primary Text** | `#0F172A` | `text-slate-900` | Koppen, titels, primaire waarden |
| **Secondary Text** | `#475569` | `text-slate-600` | Omschrijvingen, metadata, labels |
| **Muted Text** | `#64748B` | `text-slate-500` | Timestamps, placeholders, subtiele hints |
| **Primary Accent** | `#1D4ED8` | `bg-blue-700` / `text-blue-700` | Primaire CTA's (*Opslaan*, *Akkoord geven*, *Intake indienen*) |
| **Primary Hover** | `#1E40AF` | `hover:bg-blue-800` | Hover state voor primaire knoppen |

### Semantische Status-badges
- **Intake / Nieuw**: `bg-indigo-50 text-indigo-700 border-indigo-200` (dot: `bg-indigo-600`)
- **In voorbereiding**: `bg-blue-50 text-blue-700 border-blue-200` (dot: `bg-blue-600`)
- **In uitvoering**: `bg-cyan-50 text-cyan-800 border-cyan-200` (dot: `bg-cyan-600`)
- **Review / Actie vereist**: `bg-amber-50 text-amber-800 border-amber-200` (dot: `bg-amber-600`)
- **Opgeleverd / Betaald**: `bg-emerald-50 text-emerald-800 border-emerald-200` (dot: `bg-emerald-600`)
- **Verlopen / Fout**: `bg-red-50 text-red-700 border-red-200` (dot: `bg-red-600`)

---

## 3. Typografie & Geometrie
- **Font**: `Plus Jakarta Sans` (via `next/font/google`) met systeem-fallback.
- **Cijfers**: `font-variant-numeric: tabular-nums` (`.tabular-nums`).
- **Radius**:
  - `rounded-lg` (`8px`) voor buttons, inputs, selects en badges.
  - `rounded-xl` (`12px`) voor kaarten, tabellen, modals en slide-over panelen.

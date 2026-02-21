# RunBook Co-Pilot — Frontend App

AI-powered DevOps on-call assistant. Incident investigation, remediation suggestions, and automated postmortem generation.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS 3 + shadcn/ui components
- **Auth:** NextAuth.js v4 with Auth0 provider
- **Multi-tenancy:** `team_id` injected into JWT & session via Auth0 custom claim

## Project Structure

```
app/
├── app/
│   ├── layout.tsx              # Root layout (dark mode, font)
│   ├── page.tsx                # Landing page (hero, features, waitlist)
│   ├── globals.css             # Tailwind + CSS variables (shadcn theme)
│   ├── api/auth/[...nextauth]/ # NextAuth.js API route
│   └── dashboard/
│       ├── layout.tsx          # Dashboard shell (sidebar + header)
│       ├── page.tsx            # Dashboard overview
│       ├── incidents/page.tsx  # Incidents list
│       ├── runbooks/page.tsx   # Runbooks list
│       ├── postmortems/page.tsx # Postmortems list
│       └── settings/page.tsx   # Team & connector settings
├── components/
│   ├── ui/                     # shadcn/ui primitives (button, card, input, etc.)
│   ├── dashboard/              # Sidebar, Header
│   └── providers/              # NextAuth SessionProvider
├── lib/
│   ├── auth.ts                 # NextAuth config (Auth0 + team_id)
│   └── utils.ts                # cn() utility
├── types/
│   └── next-auth.d.ts          # Session type augmentation
├── tailwind.config.ts
├── components.json             # shadcn/ui config
└── .env.local.example          # Environment variable template
```

## Landing Page Updates (Feb 2026)

- **Marketing copy polish:** Expanded hero, benefit highlights, testimonials, pricing tiers, and multi-step CTAs to emphasize value for DevOps/SRE buyers.
- **SEO + Open Graph:** Added richer metadata plus a shareable preview image (`public/og-cover.png`). Update `app/app/layout.tsx` if you need to change canonical URLs or social copy.
- **Responsive styling:** Tweaked typography, spacing, card treatments, and added a subtle background gradient in `app/app/globals.css` for a cleaner mobile experience.
- **Waitlist workflow:** Upgraded the form/confirmation state and added supporting proof points so teams know what happens after they submit.

> Tip: All landing-page content lives in `app/app/page.tsx`. Section IDs (`#features`, `#testimonials`, `#pricing`, `#waitlist`) align with the navbar anchors if you need to plug into analytics or CMS tooling.


## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+
- An Auth0 tenant (or use placeholder values for local dev)

### Setup

```bash
# 1. Install dependencies
cd app
npm install

# 2. Copy env template and fill in values
cp .env.local.example .env.local

# 3. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the landing page.
Navigate to [http://localhost:3000/dashboard](http://localhost:3000/dashboard) for the dashboard.

### Environment Variables

| Variable | Description |
|---|---|
| `NEXTAUTH_URL` | Your app URL (http://localhost:3000 for local) |
| `NEXTAUTH_SECRET` | Random secret for JWT encryption |
| `AUTH0_CLIENT_ID` | Auth0 application client ID |
| `AUTH0_CLIENT_SECRET` | Auth0 application client secret |
| `AUTH0_ISSUER` | Auth0 domain (e.g. `https://your-tenant.auth0.com`) |
| `AUTH0_TEAM_ID_NAMESPACE` | *(optional)* Custom claim namespace for team_id |

### Auth0 Setup

1. Create a **Regular Web Application** in Auth0
2. Set **Allowed Callback URLs** to `http://localhost:3000/api/auth/callback/auth0`
3. Set **Allowed Logout URLs** to `http://localhost:3000`
4. Add a custom claim `team_id` via an Auth0 Action or Rule to inject into the ID token
5. Copy Client ID, Client Secret, and Domain into `.env.local`

## Multi-Tenancy

The `team_id` is extracted from the Auth0 JWT custom claim and injected into the NextAuth session. Every authenticated user has a `session.user.teamId` available for scoping data access.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Dark Mode

Dark mode is enabled by default via `<html className="dark">` in the root layout. The entire color palette is defined using CSS variables in `globals.css` with a dark-first approach.

# Dev Command Center

A high-performance developer dashboard that replaces your Chrome new tab page.

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy env template
cp .env.example .env.local
# Fill in your Supabase credentials

# 3. Run in development
npm run dev

# 4. Build static export for extension
npm run build
# Output is in the /out directory
```

## Loading as Chrome Extension

1. Run `npm run build` — this generates the `/out` folder
2. Open Chrome and navigate to `chrome://extensions`
3. Enable **Developer mode** (top right toggle)
4. Click **Load unpacked**
5. Select the `/out` folder
6. Open a new tab — your dashboard loads instantly

## Phase Status

- [x] **Phase 0** — Base config, Settings context, design system
- [ ] **Phase 1** — Extension setup, `manifest.json`, CSS variables (in layout.tsx)
- [ ] **Phase 2** — Widget grid, Pomodoro, Scratchpad, localStorage wiring
- [ ] **Phase 3** — Caching utility, GitHub API, Weather API, Google Calendar
- [ ] **Phase 4** — Supabase cloud sync with conflict resolution

## Architecture

```
src/
├── app/
│   ├── layout.tsx        # Root layout, font imports, providers
│   ├── page.tsx          # Dashboard shell
│   └── globals.css       # Design system CSS variables
├── components/
│   └── SettingsPanel.tsx # Tabbed settings modal
├── context/
│   └── SettingsContext.tsx # Global settings state + localStorage sync
├── lib/
│   ├── constants.ts      # DEFAULT_SETTINGS, STORAGE_KEYS
│   ├── storage.ts        # SSR-safe localStorage utility
│   └── utils.ts          # shadcn/ui cn() utility
└── types/
    └── settings.ts       # All TypeScript interfaces
```

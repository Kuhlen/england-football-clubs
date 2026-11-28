# England Football Clubs

Browse Premier League and Championship clubs. Each club has a profile, stadium details and a squad list. Favourite clubs are saved on the device and stay readable offline. The app is an installable PWA.

Deploy hand-off: rotate the football-data token, set `FOOTBALL_DATA_TOKEN` in Vercel, delete the old `VITE_*` variables, and set the framework preset to SvelteKit.

## Stack

- SvelteKit 3 with Svelte 5 runes
- Tailwind CSS 4
- Zod 4
- football-data.org v4 API
- adapter-vercel
- bun

## Environment

| Variable              | Required        | Default                            |
| --------------------- | --------------- | ---------------------------------- |
| `FOOTBALL_DATA_TOKEN` | yes, at runtime | none                               |
| `FOOTBALL_DATA_URL`   | no              | `https://api.football-data.org/v4` |

The schema lives in `src/env.ts`. The token is read on the server only and never reaches the browser. The build does not need it.

## Commands

```sh
bun install
bun dev
bun check
bun lint
bun format
bun run build
```

## Layout

```
src/
├── env.ts                      env schema (SvelteKit 3)
├── hooks.server.ts
├── routes/                     wiring only: load + page
├── service-worker/             offline shell and caching
└── lib/
    ├── components/
    │   ├── screens/            one folder per route
    │   └── snippets/           shared shell pieces
    ├── server/
    │   ├── domains/clubs/      service + football-data client
    │   └── shared/             env, logger
    ├── stores/                 favourites, theme (runes)
    ├── types/ utils/ validators/
```

Data flow: route `load` calls the clubs service, which calls the football-data client. Failures render as an error state, not a 500.

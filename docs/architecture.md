# Architecture

CampusHub is a production-ready monorepo with independent client and server workspaces.

## Repository Layout

```
CampusHub/
├── client/                 # React frontend
├── server/                 # Express backend
├── docs/                   # Project documentation
└── package.json            # npm workspaces root
```

## Frontend Architecture

The client follows a folder-first structure:

```
client/src/
├── app/                    # Root application shell
├── api/                    # Axios client and API utilities
├── assets/                 # Static assets
├── components/             # Shared UI components
├── features/               # Feature-specific modules
├── hooks/                  # Shared React hooks
├── layouts/                # Layout components
├── pages/                  # Route-level pages
├── providers/              # React context providers
├── routes/                 # React Router configuration
├── styles/                 # Global styles (Tailwind)
├── types/                  # Shared TypeScript types
└── utils/                  # Shared utilities
```

Providers are composed in `providers/AppProviders.tsx`. TanStack Query is configured via `providers/QueryProvider.tsx`.

## Backend Architecture

The server uses a feature-based module pattern:

```
server/src/
├── config/                 # Environment, logger, CORS, constants
├── modules/                # Feature modules (controller + routes)
├── routes.ts               # Central route registration
├── app.ts                  # Express app factory
└── index.ts                # Server entry point
```

Each module lives under `modules/<feature>/` with separate controller and route files.

## API Versioning

All API endpoints are versioned under `/api/v1`. The version constant is defined in `server/src/config/constants.ts`.

## Tooling

- **npm workspaces** — independent client/server packages with root orchestration
- **ESLint + Prettier** — linting and formatting
- **Husky + lint-staged** — pre-commit quality checks

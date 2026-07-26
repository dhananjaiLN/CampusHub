# CampusHub

CampusHub is a production-ready campus platform designed to connect students, faculty, and administrators in one unified experience.

## Project Vision

CampusHub aims to simplify day-to-day campus life by providing a single hub for academic resources, community engagement, and administrative workflows. The platform is built with scalability, maintainability, and developer experience in mind so it can grow from a focused MVP into a full campus ecosystem.

Long-term goals include:

- Centralized access to campus information and services
- Role-based experiences for students, faculty, and administrators
- A modular architecture that supports new features without major rewrites
- Clear documentation and predictable development workflows for contributors

## Planned Tech Stack

| Layer    | Technology                                                                                          |
| -------- | --------------------------------------------------------------------------------------------------- |
| Frontend | React 19, Vite, TypeScript, Tailwind CSS, React Router, TanStack Query, Axios, React Hook Form, Zod |
| Backend  | Node.js, Express, TypeScript, Prisma, Zod, Pino                                                     |
| Database | PostgreSQL                                                                                          |
| Tooling  | npm workspaces, ESLint, Prettier, Husky, lint-staged                                                |

## Monorepo Structure

```
CampusHub/
├── client/                 # React frontend application
├── server/                 # Express backend API
├── docs/                   # Architecture, API, and decision records
├── package.json            # npm workspaces root
└── README.md
```

See [docs/architecture.md](./docs/architecture.md) for detailed structure conventions.

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+
- PostgreSQL (for future database usage)

### Installation

```bash
npm install
```

### Environment Variables

Copy the example env files and adjust as needed:

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

**Client** (`client/.env`):

| Variable       | Description                                                    |
| -------------- | -------------------------------------------------------------- |
| `VITE_API_URL` | Backend API base URL (default: `http://localhost:3000/api/v1`) |

**Server** (`server/.env`):

| Variable       | Description                                       |
| -------------- | ------------------------------------------------- |
| `PORT`         | Server port (default: `3000`)                     |
| `NODE_ENV`     | Environment (`development`, `production`, `test`) |
| `LOG_LEVEL`    | Pino log level (default: `info`)                  |
| `DATABASE_URL` | PostgreSQL connection string                      |

### Development

```bash
# Run client and server together
npm run dev

# Run individually
npm run dev:client
npm run dev:server
```

- Client: http://localhost:5173
- Server: http://localhost:3000
- Health check: http://localhost:3000/api/v1/health

### Build & Lint

```bash
npm run build
npm run lint
npm run format
```

### Database (Prisma)

```bash
npm run db:generate -w server
npm run db:seed -w server
```

## Development Roadmap

### Phase 1 — Foundation

- [x] Initialize client and server applications
- [x] Configure TypeScript, linting, and formatting
- [x] Set up Prisma schema (no models yet)
- [x] Establish basic project documentation

### Phase 2 — Core Platform

- [ ] Implement authentication and role-based access
- [ ] Build essential user flows for students and faculty
- [ ] Create admin management capabilities
- [ ] Add API documentation and integration tests

### Phase 3 — Production Readiness

- [ ] Harden security, validation, and error handling
- [ ] Add CI/CD pipelines and deployment configuration
- [ ] Improve observability, logging, and monitoring
- [ ] Performance tuning and production documentation

## Documentation

- [Architecture](./docs/architecture.md)
- [API Reference](./docs/api.md)
- [Database](./docs/database.md)
- [ADR-0001: Monorepo Architecture](./docs/decisions/ADR-0001.md)

## License

License: TBD

Specify the project license here before public release (for example, MIT, Apache-2.0, or proprietary).

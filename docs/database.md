# Database

CampusHub uses PostgreSQL with Prisma ORM.

## Current State

The Prisma schema is initialized with a PostgreSQL datasource and client generator. **No models have been defined yet.**

```
server/prisma/
├── schema.prisma           # Datasource and generator configuration
└── seed.ts                 # Placeholder seed script
```

## Environment

Set `DATABASE_URL` in `server/.env` (see `server/.env.example`):

```
DATABASE_URL=postgresql://user:password@localhost:5432/campushub
```

## Commands

```bash
# Generate Prisma client
npm run db:generate -w server

# Run seed script (placeholder until models exist)
npm run db:seed -w server
```

## Next Steps

- Define Prisma models in `schema.prisma`
- Create and apply migrations with `npx prisma migrate dev`
- Implement seed data in `prisma/seed.ts`

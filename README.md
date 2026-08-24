# 🎓 CampusHub

> A modern, full-stack monorepo web platform connecting students, faculty, club leaders, and campus administrators into a unified digital ecosystem.

![Node.js](https://img.shields.io/badge/Node.js-v20%2B-339933?style=flat-square&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19.1-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.3-646CFF?style=flat-square&logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.1-000000?style=flat-square&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7.9-2D3748?style=flat-square&logo=prisma&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.1-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Architecture \& Tech Stack](#-architecture--tech-stack)
- [Monorepo Structure](#-monorepo-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Configuration](#environment-configuration)
  - [Database Setup \& Seeding](#database-setup--seeding)
  - [Running the Application](#running-the-application)
- [Available npm Scripts](#-available-npm-scripts)
- [API Reference Summary](#-api-reference-summary)
- [Database Schema](#-database-schema)
- [Code Quality \& Git Hooks](#-code-quality--git-hooks)
- [License](#-license)

---

## 🌟 Overview

**CampusHub** is built to address the fragmentation of campus engagement by providing a central platform for student organizations, campus events, announcements, and administrative workflows.

Designed as a modern TypeScript monorepo using **React 19**, **Vite**, **Express 5**, and **Prisma ORM with PostgreSQL**, CampusHub provides role-based experiences tailored to students, club organizers, and campus administrators.

---

## ✨ Key Features

### 👤 Authentication & Role-Based Access Control (RBAC)

- **Secure Auth Flow**: JWT-based authentication with encrypted password hashing via `bcrypt`.
- **Role Hierarchy**:
  - `STUDENT`: Join clubs, register for campus events, receive notifications, customize profiles.
  - `ADMIN`: Platform-wide administrative authority to approve/reject club requests, manage users, and review platform metrics.

### 🏛️ Club Management & Membership

- **Categorized Discovery**: Browse and filter clubs by categories (`TECHNOLOGY`, `SPORTS`, `CULTURAL`, `MUSIC`, `ROBOTICS`, `PHOTOGRAPHY`, `ENTREPRENEURSHIP`, etc.).
- **Club Application Workflow**: Students can submit club creation requests which enter a `PENDING` state until reviewed by an Admin (`APPROVED` / `REJECTED`).
- **Club Roles**: Distinction between `ADMIN` (Club Leader) and `MEMBER` within individual clubs.

### 📅 Events & Concurrency-Safe Registration

- **Lifecycle Management**: Events progress through statuses (`DRAFT` ➔ `PUBLISHED` ➔ `COMPLETED` / `CANCELLED`).
- **Capacity Control**: Concurrency-checked registration pipeline to ensure events never exceed seat capacity.
- **My Events Dashboard**: Track upcoming registered events and management actions for club leaders.

### 📢 Announcements & Real-Time Notifications

- **Club Broadcasts**: Club leaders can publish targeted announcements to members.
- **In-App Notification Center**: Instant notifications for club approvals, event updates, registration confirmations, member role changes, and new announcements.
- **Read / Unread Filtering**: Easily manage and clear active notifications.

### 🔍 Unified Search & Discovery

- **Global Search Engine**: Perform high-performance searches across Clubs, Events, and Announcements with category filtering, sorting, and pagination.

### 🛡️ Admin Management Portal

- **Application Review**: Approve or reject pending club creation submissions with optional feedback.
- **User & Platform Governance**: View users, promote user roles, and monitor system metrics.

---

## 🛠️ Architecture & Tech Stack

CampusHub follows a modular **Domain-Driven Monorepo** architecture designed for maximum type safety, maintainability, and clean separation of concerns.

```
┌─────────────────────────────────────────────────────────────────┐
│                     CampusHub Web Application                   │
└─────────────────────────────────────────────────────────────────┘
                │                                   │
                ▼                                   ▼
┌───────────────────────────────┐   ┌───────────────────────────────┐
│    Client (React 19 + Vite)   │   │  Server (Express 5 + Prisma)  │
│  ───────────────────────────  │   │  ───────────────────────────  │
│  • React Router v7            │   │  • TypeScript ESM Modules     │
│  • TanStack React Query v5    │   │  • Zod Input Validation       │
│  • Tailwind CSS v4            │   │  • Pino HTTP Logging          │
│  • React Hook Form + Zod      │   │  • JWT Authentication         │
└───────────────────────────────┘   └───────────────────────────────┘
                                                    │
                                                    ▼
                                    ┌───────────────────────────────┐
                                    │      PostgreSQL Database      │
                                    └───────────────────────────────┘
```

### Stack Breakdown

| Layer                    | Technology & Tools                                                                                                     |
| :----------------------- | :--------------------------------------------------------------------------------------------------------------------- |
| **Frontend Application** | React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, React Router v7, TanStack Query v5, Axios, React Hook Form, Zod     |
| **Backend API**          | Node.js (ESM), Express v5, TypeScript 5.8, Prisma ORM 7, PostgreSQL, Zod, JWT (`jsonwebtoken`), Pino Logging, `bcrypt` |
| **Monorepo & Tooling**   | npm workspaces, ESLint 9 (Flat Config), Prettier, Husky, lint-staged, Concurrently                                     |

---

## 📂 Monorepo Structure

```
CampusHub/
├── client/                     # React 19 Frontend Application
│   ├── src/
│   │   ├── api/                # Global Axios client & query keys
│   │   ├── components/         # Reusable UI components (Buttons, Inputs, Cards, Badges)
│   │   ├── features/           # Feature modules (auth, clubs, events, notifications, search)
│   │   ├── hooks/              # Custom React hooks
│   │   ├── layouts/            # Root, Auth, and Protected layout wrappers
│   │   ├── pages/              # Top-level route pages (Home, Dashboard, Admin, Search, etc.)
│   │   ├── routes/             # React Router config
│   │   └── styles/             # Tailwind CSS & global styles
│   ├── package.json
│   └── vite.config.ts
├── server/                     # Express 5 Backend API
│   ├── prisma/                 # Prisma schema & seed scripts
│   │   ├── migrations/         # Database migrations
│   │   └── schema.prisma       # Database data models & enums
│   ├── src/
│   │   ├── middleware/         # Auth, error handling, logging, Zod validation
│   │   ├── modules/            # Feature modules (user, club, event, announcement, notification, search)
│   │   │   ├── controller.ts   # Request/response handlers
│   │   │   ├── routes.ts       # Endpoint definitions
│   │   │   ├── service.ts      # Business logic & Prisma database interactions
│   │   │   └── types.ts        # DTO schemas & TypeScript interfaces
│   │   ├── config/             # Environment & logger configuration
│   │   └── index.ts            # Server entrypoint
│   └── package.json
├── docs/                       # Project documentation & ADRs
│   ├── api.md
│   ├── architecture.md
│   └── database.md
├── package.json                # npm Workspaces root configuration
└── README.md                   # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed locally:

- **Node.js**: `v20.0.0` or higher
- **npm**: `v10.0.0` or higher
- **PostgreSQL**: `v14` or higher (running locally or remotely)

### Installation

Clone the repository and install dependencies at the monorepo root:

```bash
git clone https://github.com/your-username/CampusHub.git
cd CampusHub
npm install
```

### Environment Configuration

Copy the example environment files for both `client` and `server`:

```bash
# Copy client env configuration
cp client/.env.example client/.env

# Copy server env configuration
cp server/.env.example server/.env
```

#### Client Environment Variables (`client/.env`)

```env
VITE_API_URL=http://localhost:3000/api/v1
```

#### Server Environment Variables (`server/.env`)

```env
PORT=3000
NODE_ENV=development
LOG_LEVEL=info
DATABASE_URL=postgresql://postgres:password@localhost:5432/campushub?schema=public
JWT_SECRET=your_super_secret_jwt_key_change_in_production
```

### Database Setup & Seeding

Generate the Prisma Client, run migrations, and seed the initial database:

```bash
# Generate Prisma Client
npm run db:generate -w server

# Run database migrations (or push schema in dev)
npx prisma db push --schema=server/prisma/schema.prisma

# Seed database with initial sample data
npm run db:seed -w server
```

### Running the Application

Run both frontend and backend concurrently in development mode:

```bash
npm run dev
```

Alternatively, run them in separate terminals:

```bash
# Run Client only (http://localhost:5173)
npm run dev:client

# Run Server only (http://localhost:3000)
npm run dev:server
```

Access points:

- 🌐 **Frontend App**: `http://localhost:5173`
- ⚙️ **Backend API**: `http://localhost:3000`
- 🟢 **API Health Check**: `http://localhost:3000/api/v1/health`

---

## 📜 Available npm Scripts

Commands runnable from the root directory:

| Command                | Description                                             |
| :--------------------- | :------------------------------------------------------ |
| `npm run dev`          | Runs client and server concurrently in development mode |
| `npm run dev:client`   | Runs the Vite client dev server                         |
| `npm run dev:server`   | Runs the Express server using `tsx watch`               |
| `npm run build`        | Builds production artifacts for both client and server  |
| `npm run lint`         | Runs ESLint across client and server packages           |
| `npm run format`       | Formats all files using Prettier                        |
| `npm run format:check` | Checks formatting across all workspace files            |

---

## 🔌 API Reference Summary

All API endpoints are prefixed with `/api/v1`.

### 🔑 Authentication & User

- `POST /api/v1/users/register` - Create a new user account
- `POST /api/v1/users/login` - Authenticate and obtain JWT token
- `GET /api/v1/users/me` - Fetch currently authenticated user profile
- `PUT /api/v1/users/me` - Update user profile information

### 🏛️ Clubs

- `GET /api/v1/clubs` - List & search clubs (supports status, category, query params)
- `POST /api/v1/clubs` - Submit a new club application (`PENDING` state)
- `GET /api/v1/clubs/:id` - Fetch detailed club information
- `PATCH /api/v1/clubs/:id/status` - Admin approval/rejection of club requests
- `POST /api/v1/clubs/:id/members` - Join a club / add member
- `DELETE /api/v1/clubs/:id/members/:userId` - Leave club / remove member

### 📅 Events

- `GET /api/v1/events` - Fetch published/accessible events
- `POST /api/v1/events` - Create a club event (Club Admins)
- `GET /api/v1/events/:id` - Fetch event details
- `POST /api/v1/events/:id/register` - Register for an event (capacity-checked)
- `DELETE /api/v1/events/:id/register` - Cancel event registration

### 📢 Announcements & Notifications

- `GET /api/v1/announcements` - Fetch club announcements
- `POST /api/v1/announcements` - Create club announcement
- `GET /api/v1/notifications` - Fetch user notifications (with unread count)
- `PATCH /api/v1/notifications/:id/read` - Mark notification as read

### 🔍 Search & System

- `GET /api/v1/search` - Unified search across clubs, events, and announcements
- `GET /api/v1/health` - API server health status

---

## 🗄️ Database Schema

The platform database models and relations defined in Prisma schema:

- **`User`**: Account identity, credentials, roles (`STUDENT`, `ADMIN`), profile data.
- **`Club`**: Organization details, status (`PENDING`, `APPROVED`, `REJECTED`), categories, owner relation.
- **`ClubMember`**: Junction entity managing user roles (`ADMIN`, `MEMBER`) within clubs.
- **`Event`**: Campus activities with dates, capacities, location, and status (`DRAFT`, `PUBLISHED`, `CANCELLED`, `COMPLETED`).
- **`EventRegistration`**: Concurrency-safe event attendance records.
- **`Announcement`**: Published updates linked to clubs and authors.
- **`Notification`**: Typed system notifications (`CLUB_APPROVED`, `EVENT_PUBLISHED`, `REGISTRATION_CONFIRMED`, etc.).

---

## 🧹 Code Quality & Git Hooks

This codebase enforces strict linting, type safety, and formatting standards:

- **ESLint 9** configured for React hooks, TypeScript ESM standards, and modern syntax.
- **Prettier** for automated code formatting.
- **Husky** & **lint-staged** running pre-commit hooks to prevent formatting or lint errors from entering version control.

To manually format and lint:

```bash
npm run lint
npm run format
```

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤️ for campus communities.
</p>

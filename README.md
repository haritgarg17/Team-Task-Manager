# Team Task Manager

A full-stack web application built for managing projects, assigning tasks, and tracking team progress with role-based access control.

## Features

- **Authentication System**: Secure signup/login with JWT edge-compatible tokens.
- **Role-based Access Control**: 
  - **Admin**: Can create projects, add tasks, delete projects/tasks.
  - **Member**: Can view projects and update task statuses.
- **Dashboard**: High-level metrics for total tasks, in-progress, completed, and overdue tasks.
- **Project Management**: Create, view, and organize projects.
- **Task Tracking**: Assign tasks to users, set due dates, and update statuses (TODO, IN_PROGRESS, DONE).
- **Premium UI**: Modern glassmorphism design with responsive vanilla CSS and dynamic animations.

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React, Vanilla CSS.
- **Backend**: Next.js API Routes.
- **Database**: Prisma ORM, SQLite (easily swappable to PostgreSQL).
- **Authentication**: `jose` (Edge-compatible JWT), `bcryptjs`.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Push Prisma schema to the database (SQLite):
   ```bash
   npx prisma db push
   ```
   *(Note: This creates `dev.db` locally)*

3. Start the development server:
   ```bash
   npm run dev
   ```

## Railway Deployment Instructions

1. Connect your GitHub repository to Railway.
2. In Railway, ensure the Build Command is set to `npm run build` (Railway will automatically run `npm install`, which will trigger `prisma generate` via the `postinstall` script).
3. Ensure the Start Command is set to `npm start`.
4. **Environment Variables**:
   Add the following environment variables in your Railway project settings:
   - `JWT_SECRET`: A secure random string for JWT signing.
   - `DATABASE_URL`: `file:./dev.db`
5. **Persistent Storage (Crucial for SQLite)**:
   - By default, Railway's ephemeral file system will delete your SQLite database on every deployment/restart.
   - To fix this, add a **Volume** in Railway settings.
   - Mount the volume to `/app/data`.
   - Update your `DATABASE_URL` to: `file:/app/data/dev.db`
6. Alternatively, add a Postgres database plugin in Railway, and change your Prisma provider in `prisma/schema.prisma` from `"sqlite"` to `"postgresql"`. Update the `DATABASE_URL` to the Postgres connection string provided by Railway.

## Submission Details

- **Live URL**: [To be added after deployment]
- **GitHub Repo**: [To be added after push]
- **Demo Video**: [To be added]

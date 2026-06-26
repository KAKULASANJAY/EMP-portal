# Mentneo Enterprise Management Platform

Mentneo is a centralized Enterprise Management Platform (ERP + HRMS + CRM + ATS + Project Management Platform) designed to coordinate all organizational departments from a single dashboard.

It supports complete corporate workflows, role-based access control, file versioning, automated payroll disbursal, grievances compliance, offboarding audits, secure internal email, and team calendars.

---

## Technical Stack & Architecture

### Frontend
- **React (Vite)** with **TypeScript**
- **Tailwind CSS** for a responsive, high-fidelity dark-mode interface
- **Recharts** for analytics and data visualization
- **Firebase Auth** Client SDK for token-based session management

### Backend
- **Node.js** with **Express.js** & **TypeScript**
- **Prisma ORM** for PostgreSQL connection handling
- **Firebase Admin SDK** for secure token authentication middleware
- **Cloudinary SDK** for secure CDN-based PDF document storage

### Database & Storage
- **Neon PostgreSQL** as the core relational database
- **Cloudinary Storage**: Raw PDF assets are stored in Cloudinary, returning public secure CDN URLs saved in the database
- **Mock Mode**: Pre-seeded in-memory database fallback to allow instant execution without direct database configurations

---

## Directory Structure

```
/mentneo-platform
  ├── package.json           # Root concurrent execution orchestrator
  ├── README.md              # Project documentation
  ├── enterprise_workflow_guide.md # Complete workflows & RBAC guide
  ├── backend/               # Express + Node Server
  │     ├── prisma/          # Prisma database schema and migrations
  │     ├── src/             # TypeScript source code
  │     └── .env.example     # Environment template
  └── frontend/              # React + Vite Client
        ├── src/             # Component layouts, contexts, and pages
        └── tailwind.config  # Styling layout configuration
```

---

## Environment Setup

We have provided `.env.example` templates in the respective directories.

### 1. Database Connection (Neon)
Set the `DATABASE_URL` in `backend/.env` to point to your Neon PostgreSQL instance:
```env
DATABASE_URL="postgresql://user:password@ep-something.us-east-2.aws.neon.tech/neondb?sslmode=require"
```
Once configured, generate client libraries and push the schema:
```bash
cd backend
npx prisma generate
npx prisma db push
```

### 2. Authentication (Firebase)
Generate service account credentials from the Firebase Console (Project Settings -> Service accounts) and configure the variables in `backend/.env`:
```env
FIREBASE_PROJECT_ID="your-project-id"
FIREBASE_CLIENT_EMAIL="your-client-email"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour-key\n-----END PRIVATE KEY-----\n"
```

Configure your client-side config keys in the React client `.env`:
```env
VITE_FIREBASE_API_KEY="your-api-key"
VITE_FIREBASE_PROJECT_ID="your-project-id"
```

### 3. Media & Storage (Cloudinary)
Configure your Cloudinary credentials inside `backend/.env` for uploading PDFs:
```env
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```
If these are left blank, the platform automatically stores PDFs as base64 Data URLs directly in Neon PostgreSQL.

---

## Developer Mock Mode (Instant Test)

If you launch the application without providing database and Firebase keys, the system **automatically falls back to Mock Mode**:
1. **Mock Authentication**: You can select any enterprise role (CEO, HR, Sales, Intern, etc.) on the login page and instantly log in without typing a password.
2. **Pre-seeded In-memory Database**: The system pre-populates rich, sample records (employees, candidates, tasks, leads, financial invoices) to display immediately.
3. **AI Simulations**: The AI tools (Resume Screener, Interview Architect, Report Generator) run on local NLP simulators returning matching mock analysis and reports.

This allows immediate testing of the complete platform.

---

## Running the Platform

1. **Install all dependencies** from the root folder:
   ```bash
   npm run install:all
   ```

2. **Start the application** in concurrent developer mode (runs server on `5000` and client on `3000`):
   ```bash
   npm run dev
   ```

3. Open your browser and navigate to **`http://localhost:3000`**.

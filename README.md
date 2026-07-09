# Digital Asset Manager — Client

A React 18 frontend for a comprehensive digital asset management platform. Upload, organize, and collaborate on assets with team workflows, approval processes, version control, commenting, and secure public share links.

## Tech Stack

- **Framework**: React 18.3 + Vite 5.4
- **Styling**: Tailwind CSS 3.4 + Radix UI components
- **Language**: TypeScript 5.6
- **State Management**: React Query 5.60 + Zustand 5.0
- **Forms**: React Hook Form 7.55 + Zod 4.1 validation
- **Authentication**: Firebase 12.9
- **UI Components**: shadcn/ui, Lucide React icons, Framer Motion
- **File Upload**: React Dropzone 14.3
- **Routing**: Wouter 3.3
- **Charts**: Recharts 2.15

## Prerequisites

- Node.js 18+ and npm
- A running Digital Asset Manager server instance (see separate `/server` repo)
- Firebase project with web app configuration

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   Fill in Firebase credentials and backend server URLs.

3. **Start development server:**
   ```bash
   npm run dev
   ```
   Frontend runs on `http://localhost:5173` by default.

## Available Scripts

- `npm run dev` — Development mode with hot reload
- `npm run build` — Production build
- `npm run preview` — Preview production build locally

## Environment Variables

Key variables from `.env.example`:
- `VITE_BASE_URL` — Backend API endpoint (e.g., `http://localhost:3071/api`)
- `VITE_SERVER_URL` — Backend server base URL (e.g., `http://localhost:3071`)
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID` — Firebase web config (public, sent to browser)

## Project Status

This is an **archived, no-longer-maintained** project published as a reference implementation and showcase.

**Known Limitations:**
- No automated test suite
- No pagination on list endpoints

**External Services Required:**
- Running backend server (separate `/server` repository)
- Firebase for authentication

See the separate backend repository (`/server`) for setup and deployment instructions.

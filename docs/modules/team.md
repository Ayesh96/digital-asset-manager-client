# Team Module

## Overview
The Team module allows team owners and admins to manage their team. It provides functionality to invite new members via email and remove existing members.

## Page
- **Path**: `src/pages/team.tsx`
- **Component**: `TeamPage`
- **Route**: `/team`
- **Access Control**: Restricted to Owners and Admins (enforced by `Navigation` and likely API).

## Components
The module consists of the following components located in `src/components/team`:

### `TeamHeader`
- **File**: `team-header.tsx`
- **Description**: Displays the page title ("Team Management") and subtitle.

### `TeamPage` (Main Component)
- **Description**: The main page component that orchestrates team management.
- **Features**:
    - **Invite Form**: (Owner only) A form to invite new users by email and assign a role (Member/Admin).
    - **Member List**: A table displaying current team members with their names and roles.
    - **Remove Member**: Allows removing members from the team (Owner/Admin).

## API Integration
- **Fetch Members**: Uses `useAuth` hook (which likely fetches `/team-members`).
- **Invite User**: `inviteUserMutation` (POST `/team-invitations`).
- **Remove Member**: `removeTeamMemberMutation` (DELETE `/team-members/:userId`).

## Dependencies
- **Libraries**: `react-hook-form`, `zod`, `@tanstack/react-table`.
- **UI Components**: `Button`, `Input`, `Select`, `Form`, `DataTable` (from `@/components/ui`).
- **Auth**: Uses `useAuth` for user context and mutations.

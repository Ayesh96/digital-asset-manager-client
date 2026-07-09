# Auth Module

## Overview
The Auth module handles user authentication, including login, registration, password management, and team invitation acceptance.

## Pages
- **Auth Page**: `src/pages/auth-page.tsx`
    - Route: `/auth`
    - Description: The main entry point for authentication, displaying the `AuthHero` and `AuthForm`.
- **Accept Invitation Page**: `src/pages/accept-invitation-page.tsx`
    - Route: `/accept-invitation`
    - Description: Processes team invitation tokens. Redirects to Set Password or Auth page based on user status.
- **Set Password Page**: `src/pages/set-password-page.tsx`
    - Route: `/set-password`
    - Description: Allows users to set their password, typically after accepting an invitation.

## Components
The module consists of the following components located in `src/components/auth`:

### `AuthHero`
- **File**: `auth-hero.tsx`
- **Description**: Displays the application branding and key features (Team Collaboration, Fast Approval, etc.) on the auth page.

### `AuthForm`
- **File**: `auth-form.tsx`
- **Description**: A tabbed container switching between `LoginForm` and `RegisterForm`.

### `LoginForm`
- **File**: `login-form.tsx`
- **Description**: A form for user login.
- **Fields**: Email, Password.
- **Action**: Calls `loginMutation` from `useAuth`.

### `RegisterForm`
- **File**: `register-form.tsx`
- **Description**: A form for new user registration.
- **Fields**: Full Name, Email, Username, Password.
- **Action**: Calls `registerMutation` from `useAuth`.

## API Integration
- **Authentication**: Uses `useAuth` hook (likely wrapping API calls to `/api/login`, `/api/register`, `/api/logout`).
- **Invitations**:
    - `POST /team-invitations/:token/accept`: Accepts an invitation.
- **Password**:
    - `POST /set-password`: Sets the user's password.

## Dependencies
- **Libraries**: `react-hook-form`, `zod`, `wouter`, `lucide-react`, `@tanstack/react-query`.
- **UI Components**: `Card`, `Button`, `Input`, `Label`, `Tabs`, `Form` (from `@/components/ui`).

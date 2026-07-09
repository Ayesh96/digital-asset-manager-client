# Strict Design Token System: DEVS_README

## Overview
We have implemented a **Strict Design Token System** to ensure consistency across the application. All design values (colors, spacing, shadows, typography, radius) are centralized in a single source of truth and enforced via Tailwind configuration.

**Reference File:** `client/src/theme/design-tokens.ts`

---

## 🎨 The "Logic" of Our Design
- **Primary Actions**: Use `bg-primary` text-primary-foreground`.
- **Containers**: Use `bg-card` with `border` and `rounded-lg` (which maps to our strict radius token).
- **Typography**: Header sizes are mathematically scaled. Do not use arbitrary pixel values for font sizes.
- **Micro-interactions**: Interactive elements should have hover states (`hover:bg-accent`) and focus rings (`focus-visible:ring-ring`).

---

## 🏛️ Page Architecture & Uniformity

To maintain a consistent look across the app, all pages must follow this structure:

### 1. The Global Layout
Wrap every page in the `<Layout>` component.
- Use `maxWidth="7xl"` (default) for standard pages.
- Use `maxWidth="full"` for data-heavy dashboard/analytics pages.

### 2. The Page Header
Every page should start with a `<PageHeader>`.
- **Title**: Clear and concise.
- **Description**: Brief context of what the user can do on this page.
- **Actions**: Use this for primary buttons (e.g., "Upload Asset", "Save Changes").
- **Breadcrumbs**: Use for nested navigation logic.

### 3. Content Grouping
- Use `<Card>` components for primary content areas.
- Maintain consistent padding using Tailwind's standard scales (e.g., `p-6` or `p-8` for major sections).
- Use `Grid` layouts (`grid-cols-1 lg:grid-cols-2`) for responsive side-by-side content.

---

## ✅ DO's

### 1. Use Semantic Colors
Always use the semantic color names provided by the theme.
- **Good:** `text-muted-foreground`, `bg-destructive`
- **Bad:** `text-[#64748b]`, `bg-red-500`

### 2. Use the Typography Scale
We have defined strict classes for headers and body text.
- **Good:** `text-h1`, `text-body`, `text-small`
- **Bad:** `text-[32px]`, `text-xl` (unless explicitly needed and consistent)

### 3. Use Strict Spacing
Stick to the 4px grid system provided by Tailwind (which we have preserved).
- **Good:** `p-4` (16px), `m-2` (8px), `gap-6` (24px)
- **Bad:** `p-[13px]`, `m-[7px]`

### 4. Use Tokenized Shadows and Radius
- **Good:** `shadow-md`, `rounded-lg`
- **Bad:** `shadow-[0_4px_10px_rgba(0,0,0,0.1)]`, `rounded-[10px]`

---

## ❌ DON'Ts

1. **Do NOT hardcode hex values.** This breaks dark mode and theming.
2. **Do NOT add new colors to `tailwind.config.ts` manually.** Add them to `src/theme/design-tokens.ts` first if absolutely necessary.
3. **Do NOT override theme values inline** (e.g., `style={{ borderRadius: '8px' }}`).
4. **Do NOT mix radius sizes.** Our UI uses a consistent `1.3rem` radius (mapped to `rounded-lg`).

---

## How to Extend
If you need a new token (e.g., a new specific gray for a chart), update `client/src/theme/design-tokens.ts`. The Tailwind config automatically consumes values from there.

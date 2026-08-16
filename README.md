# Anupam Apartment - Frontend

This is the frontend application for the Anupam Apartment Society Management System. It is a premium, mobile-first, and highly responsive web application designed for comprehensive society management.

## Tech Stack
- **Framework**: React via [Vite](https://vitejs.dev/)
- **Routing**: [TanStack Router](https://tanstack.com/router/latest)
- **Styling**: Tailwind CSS & Vanilla CSS (with custom tokens)
- **Icons**: Lucide React
- **Internationalization (i18n)**: `react-i18next` (Supports English & Hindi)
- **API Communication**: Axios

## Features & Dashboards
The application supports multiple distinct roles, each with custom dashboards and permissions:
1. **Super Admin / Admin**: Full society control (Flats, Residents, Guards, Approvals, Tickets, Activity Logs).
2. **Supervisor**: Managing guards, viewing activities, handling operational tickets.
3. **Guard**: Search desk for residents and vehicles, managing visitor entries.
4. **Broker**: Registering tenants and managing viewing permissions.
5. **Owner & Tenant**: Viewing flats, family members, vehicles, and raising tickets.

## Scripts

In the project directory, you can run:

### `npm install`
Installs all required dependencies.

### `npm run dev`
Runs the app in development mode using Vite. Open [http://localhost:8080](http://localhost:8080) to view it in your browser.

### `npm run build`
Builds the app for production to the `dist` folder. It correctly bundles React in production mode and optimizes the build for the best performance.

## Environment Variables
The application relies on a `.env` file for configuration. Example:
```env
VITE_API_URL=http://localhost:5001/api
```

## Internal Architecture
- **`/src/routes`**: All page components and layouts utilizing TanStack Router for file-based routing.
- **`/src/components`**: Reusable UI components (like Buttons, Dialogs, Cards) and layout shells (`AppShell`).
- **`/src/lib`**: Global utilities, API configuration (`api.ts`), i18n setup (`i18n.ts`), and global store (`store.ts`).
- **`/src/locales`**: Language dictionaries for English (`en`) and Hindi (`hi`).

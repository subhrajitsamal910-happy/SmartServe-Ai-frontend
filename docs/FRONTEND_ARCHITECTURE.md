# SmartServe AI Frontend Architecture

## Application Structure

- `src/assets`: images, icons, illustrations, and fonts.
- `src/components/common`: reusable shared components.
- `src/components/layout`: application layout components.
- `src/features`: feature-based modules.
- `src/features/auth`: starter files reserved for future authentication work.
- `src/services/api`: future HTTP client and endpoint definitions.
- `src/services/storage`: future browser storage utilities.
- `src/config`: environment configuration.
- `src/constants`: shared application constants.
- `src/routes`: application routing.
- `src/styles`: global application styles.
- `src/utils`: general utility functions.

## Current Entry Point

`App.jsx` configures React Router and renders `AppRoutes`. `AppRoutes` currently provides a temporary placeholder and redirects unknown paths to `/`.

## Pending Implementation

Login UI, login validation, password visibility, authentication context, JWT handling, protected routes, role mapping, and login API integration have intentionally not been implemented.

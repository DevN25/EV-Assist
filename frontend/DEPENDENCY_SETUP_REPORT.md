# DEPENDENCY SETUP REPORT (Phase 3B)

The frontend environment has been successfully bootstrapped with the following packages:

## Core Framework
- **`react` (^18.x.x):** The core UI library.
- **`react-dom` (^18.x.x):** DOM rendering for React.
- **`vite` (^5.x.x):** The incredibly fast build tool and dev server replacing Create React App.

## Routing & State
- **`react-router-dom` (^6.x.x):** Handles client-side navigation between our 10 primary views.
- **`zustand` (^4.x.x):** A small, fast, and scalable bearbones state-management solution mapping perfectly to our API constraints. Chosen specifically over Redux to reduce boilerplate.

## API & Networking
- **`axios` (^1.x.x):** Handles asynchronous HTTP requests to our Node.js backend. Will be configured with global interceptors.

## Mapping & Visualization
- **`leaflet` (^1.x.x) & `react-leaflet` (^4.x.x):** Chosen explicitly to satisfy the requirement of avoiding Google Maps SDK on the client side. This open-source mapping engine will render our massive backend-generated trip polylines flawlessly.

## Styling
- **`tailwindcss` (^3.x.x):** The utility-first CSS framework.
- **`postcss` & `autoprefixer`:** Processing engines for Tailwind.

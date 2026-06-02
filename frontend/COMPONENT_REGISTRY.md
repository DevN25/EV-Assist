# COMPONENT REGISTRY

A centralized list of all planned reusable UI components to ensure consistency across pages.

## Layout Components
- **`Sidebar`**: Left-side navigation menu. Used globally.
- **`TopNav`**: Top header containing User Profile and Theme Toggle. Used globally.
- **`MobileTabBar`**: Sticky bottom navigation for small screens. Used globally.

## Cards
- **`RouteCard`**: Displays Origin, Destination, Distance, and Total Time. Used on `DashboardPage` and `RouteResultsPage`.
- **`ChargerCard`**: Displays Station Name, Max kW, Status (Online/Offline), and Plug types. Used on `RouteResultsPage`.
- **`TourismCard`**: Displays POI Name, Rating, and Category. Used on `TourismPage` and `RouteResultsPage`.
- **`MetricCard`**: A small Bento-box style card displaying a single statistic (e.g., "Average RAI: 12"). Used heavily on `AnalyticsPage`.

## Forms & Inputs
- **`PrimaryButton`**: The main call-to-action button (e.g., "Plan Trip"). Highly reusable.
- **`TextInput`**: Standardized text input with label and error state handling.
- **`LocationAutocomplete`**: A specialized input wrapping Mapbox/Nominatim geolocation searching.

## Feedback
- **`LoadingSpinner`**: A centered SVG animation for API waits.
- **`SkeletonLoader`**: Pulse-animated rectangles used before Cards render.
- **`ToastNotification`**: A floating alert component tied to an error/success state context.

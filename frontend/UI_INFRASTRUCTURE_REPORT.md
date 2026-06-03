# UI INFRASTRUCTURE REPORT (Phase 3C.5)

## 1. Store Responsibilities
- **`useUIStore.js`:** The single source of truth for global frontend overlays. It exposes atomic functions (`showLoading`, `openModal`, `showToast`) that can be imported and executed instantly from any nested child component without prop-drilling or context providers.
- **`useThemeStore.js`:** Currently locked to the "Premium Dark" aesthetic by default, with built-in Zustand `persist` middleware to save the user's choice to `localStorage`.

## 2. Modal Architecture
- **`GlobalModal.jsx`:** Mounted securely inside the React Router context. It uses a robust Switch statement designed to map string constants (e.g., `'DELETE_VEHICLE'`) to specific React components dynamically. It enforces our Glassmorphism UI directive using `backdrop-blur-md` and `bg-black/60`.

## 3. Toast Architecture
- **`ToastContainer.jsx`:** Mounted permanently in the top right corner. 
- The system supports auto-dismissal (3 seconds by default).
- Dynamic Tailwind styling is injected based on the payload type (`success`, `error`, `info`, `warning`), reducing UI fragmentation.

## 4. Error Handling Architecture
- **`AppErrorBoundary.jsx`:** A rigid Class Component interceptor. If a developer pushes a bad hook or a null pointer exception occurs anywhere in the React tree, this boundary intercepts the crash, blocks the default white screen, and renders `ErrorFallback.jsx` giving the user a sleek button to reload the application cleanly.

## 5. Theme Persistence Strategy
The `useThemeStore` leverages the `zustand/middleware` `persist` utility. This ensures that the `"ev_assist_theme"` key in `localStorage` is perpetually synchronized with the React state cycle without manually writing `useEffect` hooks.

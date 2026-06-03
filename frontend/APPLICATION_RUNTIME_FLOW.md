# APPLICATION RUNTIME FLOW

## 1. App Startup Flow
1. User lands on `http://localhost:5173/`.
2. `main.jsx` initializes `AppErrorBoundary`.
3. `AppRouter` mounts.
4. The `useThemeStore` immediately reads `localStorage` and applies the theme.
5. The `useAuthStore` fires `checkSession()`.
6. If the session validates, `usePreferenceStore` fires `loadPreferences()`.
7. `AppRouter` evaluates the authentication boolean and routes to either `/dashboard` or `/login`.

## 2. Modal Flow
1. User is on `/vehicles` and clicks the "Delete" button next to their Tesla.
2. The component calls `openModal('CONFIRM_DELETE', { vehicleId: 123 })`.
3. Zustand updates `useUIStore.activeModal`.
4. The globally mounted `<GlobalModal />` detects the state change and renders the overlay, dimming the rest of the app.
5. User clicks "Confirm". The API fires.
6. The component calls `closeModal()`. Overlay vanishes.

## 3. Toast Flow
1. The Axios Interceptor receives a `401 Unauthorized` error from the backend.
2. The interceptor executes `useUIStore.getState().showToast('Session Expired', 'error')`.
3. `<ToastContainer />` detects the new array item and renders a Red Glassmorphic notification in the top right corner.
4. After 3000ms, the `useEffect` timer inside the Toast component fires `clearToast()`, destroying itself.

## 4. Error Recovery Flow
1. A deeply nested component attempts to render `user.address.street` but `address` is undefined.
2. React crashes internally.
3. The `<AppErrorBoundary />` in `main.jsx` catches the exception via `componentDidCatch`.
4. It sets internal state `hasError = true`.
5. The entire application unmounts and is replaced by `<ErrorFallback />`.
6. The user clicks "Reload Application", which forces a hard refresh via `window.location.href = '/'`.

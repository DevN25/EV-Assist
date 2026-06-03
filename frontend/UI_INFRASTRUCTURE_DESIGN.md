# UI INFRASTRUCTURE DESIGN SPECIFICATION

## 1. Store Structure (`useUIStore.js`)
To decouple business logic from rendering logic, all global UI interactions will be centralized.

```javascript
import { create } from 'zustand';

export const useUIStore = create((set) => ({
  // Global Loading
  isGlobalLoading: false,
  globalLoadingText: '',
  setGlobalLoading: (isLoading, text = '') => set({ isGlobalLoading: isLoading, globalLoadingText: text }),

  // Notification (Toast) System
  notifications: [], // { id, type: 'success'|'error'|'info', message, duration }
  addNotification: (notification) => set((state) => ({
    notifications: [...state.notifications, { ...notification, id: Date.now() }]
  })),
  removeNotification: (id) => set((state) => ({
    notifications: state.notifications.filter(n => n.id !== id)
  })),

  // Modal System
  activeModal: null, // String identifier e.g., 'DELETE_VEHICLE_MODAL'
  modalProps: {}, // Data to pass into the modal
  openModal: (modalName, props = {}) => set({ activeModal: modalName, modalProps: props }),
  closeModal: () => set({ activeModal: null, modalProps: {} })
}));
```

## 2. Store Structure (`useThemeStore.js`)
Manages the Premium Dark / Light theme toggling and persists to localStorage.

```javascript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useThemeStore = create(
  persist(
    (set) => ({
      theme: 'dark', // EV-Assist defaults to Premium Dark
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      setTheme: (theme) => set({ theme })
    }),
    { name: 'ev_assist_theme' }
  )
);
```

## 3. Notification Architecture
- **Component (`ToastContainer.jsx`):** Mounted once at the very top of `App.jsx`. It loops through `useUIStore.getState().notifications` and renders floating `Toast` components using Tailwind absolute positioning (`top-4 right-4`).
- **Auto-Dismiss:** When `addNotification` is called, a `setTimeout` will automatically call `removeNotification` after X seconds.
- **Integration:** Axios Interceptors can automatically dispatch `addNotification({ type: 'error', message: '...' })` upon 500s or 401s, ensuring users are always informed without touching the view layer.

## 4. Modal Architecture
- **Component (`GlobalModal.jsx`):** Mounted once in `App.jsx`. It acts as a Switch statement listening to `useUIStore.getState().activeModal`.
- **Flow:** If a component calls `openModal('CONFIRM_DELETE', { vehicleId: 123 })`, `GlobalModal.jsx` will intercept this and render the `<ConfirmDeleteModal vehicleId={123} />` wrapped in a glassmorphism backdrop.

## 5. Error Boundary Strategy
- **`ErrorBoundary.jsx`:** A class component wrapping the main router. If an unforeseen React crash occurs, it catches the error and renders a `<CrashFallback />` UI featuring a "Reload App" button, preventing the catastrophic "white screen of death".

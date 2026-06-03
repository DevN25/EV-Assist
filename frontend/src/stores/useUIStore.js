import { create } from 'zustand';

export const useUIStore = create((set) => ({
  // Global Loading
  isLoading: false,
  loadingText: '',
  showLoading: (text = '') => set({ isLoading: true, loadingText: text }),
  hideLoading: () => set({ isLoading: false, loadingText: '' }),

  // Modal State
  activeModal: null,
  modalProps: {},
  openModal: (modalName, props = {}) => set({ activeModal: modalName, modalProps: props }),
  closeModal: () => set({ activeModal: null, modalProps: {} }),

  // Toast Notifications
  toasts: [],
  showToast: (message, type = 'info', duration = 3000) => set((state) => {
    const id = Date.now();
    return {
      toasts: [...state.toasts, { id, message, type, duration }]
    };
  }),
  clearToast: (id) => set((state) => ({
    toasts: state.toasts.filter(t => t.id !== id)
  })),

  // Global Error
  globalError: null,
  setGlobalError: (error) => set({ globalError: error }),
  clearGlobalError: () => set({ globalError: null })
}));

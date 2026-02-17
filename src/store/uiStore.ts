import { create } from 'zustand';

interface Toast {
    id: string;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    duration?: number;
}

interface UIState {
    // Loading states
    isLoading: boolean;
    loadingMessage: string;

    // Errors
    error: string | null;

    // Toasts
    toasts: Toast[];

    // Modals
    activeModal: string | null;

    // Sidebar
    sidebarOpen: boolean;

    // Actions
    setLoading: (loading: boolean, message?: string) => void;
    setError: (error: string | null) => void;
    clearError: () => void;
    addToast: (message: string, type: Toast['type'], duration?: number) => void;
    removeToast: (id: string) => void;
    openModal: (modalId: string) => void;
    closeModal: () => void;
    toggleSidebar: () => void;
    setSidebarOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
    // Initial state
    isLoading: false,
    loadingMessage: '',
    error: null,
    toasts: [],
    activeModal: null,
    sidebarOpen: true,

    // Actions
    setLoading: (loading, message = '') =>
        set({ isLoading: loading, loadingMessage: message }),

    setError: (error) =>
        set({ error }),

    clearError: () =>
        set({ error: null }),

    addToast: (message, type, duration = 5000) =>
        set((state) => ({
            toasts: [
                ...state.toasts,
                {
                    id: Math.random().toString(36).substr(2, 9),
                    message,
                    type,
                    duration,
                },
            ],
        })),

    removeToast: (id) =>
        set((state) => ({
            toasts: state.toasts.filter((toast) => toast.id !== id),
        })),

    openModal: (modalId) =>
        set({ activeModal: modalId }),

    closeModal: () =>
        set({ activeModal: null }),

    toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),

    setSidebarOpen: (open) =>
        set({ sidebarOpen: open }),
}));

import { useEffect } from 'react';
import { usePollutionStore } from '@/store/pollutionStore';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import ErrorBoundary from '@/components/shared/ErrorBoundary';
import Toast from '@/components/shared/Toast';

function App() {
    const darkMode = usePollutionStore((state) => state.darkMode);

    useEffect(() => {
        // Apply dark mode class to document
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [darkMode]);

    useEffect(() => {
        // Register service worker for PWA
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker
                .register('/sw.js')
                .then((registration) => {
                    console.log('Service Worker registered:', registration);
                })
                .catch((error) => {
                    console.error('Service Worker registration failed:', error);
                });
        }
    }, []);

    return (
        <ErrorBoundary>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
                <DashboardLayout />
                <Toast />
            </div>
        </ErrorBoundary>
    );
}

export default App;

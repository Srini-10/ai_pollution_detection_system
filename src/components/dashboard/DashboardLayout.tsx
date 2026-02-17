import { useState } from 'react';
import { Menu, X, Moon, Sun, MapPin, Map as MapIcon } from 'lucide-react';
import { usePollutionStore } from '@/store/pollutionStore';
import { useUIStore } from '@/store/uiStore';
import clsx from 'clsx';

import Dashboard from './Dashboard';
import PollutionMap from '@/components/map/PollutionMap';

const DashboardLayout = () => {
    const [activeView, setActiveView] = useState<'dashboard' | 'map'>('dashboard');
    const darkMode = usePollutionStore((state) => state.darkMode);
    const toggleDarkMode = usePollutionStore((state) => state.toggleDarkMode);
    const sidebarOpen = useUIStore((state) => state.sidebarOpen);
    const toggleSidebar = useUIStore((state) => state.toggleSidebar);

    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: MapPin },
        { id: 'map', label: 'Map', icon: MapIcon },
    ];

    return (
        <div className="flex h-screen overflow-hidden">
            {/* Sidebar */}
            <aside
                className={clsx(
                    'bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300',
                    sidebarOpen ? 'w-64' : 'w-0 md:w-16'
                )}
            >
                <div className="flex flex-col h-full">
                    {/* Header */}
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                        {sidebarOpen && (
                            <h1 className="text-xl font-bold bg-gradient-to-r from-brand-500 to-brand-700 bg-clip-text text-transparent">
                                AirGuard
                            </h1>
                        )}
                        <button
                            onClick={toggleSidebar}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            aria-label="Toggle sidebar"
                        >
                            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-4 space-y-2">
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveView(item.id as any)}
                                    className={clsx(
                                        'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
                                        activeView === item.id
                                            ? 'bg-brand-500 text-white'
                                            : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                    )}
                                >
                                    <Icon className="w-5 h-5 flex-shrink-0" />
                                    {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
                                </button>
                            );
                        })}
                    </nav>

                    {/* Footer */}
                    <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
                        <button
                            onClick={toggleDarkMode}
                            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            aria-label="Toggle dark mode"
                        >
                            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                            {sidebarOpen && (
                                <span className="text-sm font-medium">
                                    {darkMode ? 'Light Mode' : 'Dark Mode'}
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                {activeView === 'dashboard' && <Dashboard />}
                {activeView === 'map' && <PollutionMap />}
            </main>
        </div>
    );
};

export default DashboardLayout;

import { useEffect } from 'react';
import { MapPin, Navigation, RefreshCw } from 'lucide-react';
import { usePollutionData } from '@/hooks/usePollutionData';
import { useGeolocation } from '@/hooks/useGeolocation';
import { usePollutionStore } from '@/store/pollutionStore';
import { useUIStore } from '@/store/uiStore';
import { LoadingSkeleton } from '@/components/shared/LoadingSkeleton';
import AQICard from './AQICard';
import PollutantGrid from './PollutantGrid';
import TrendChart from '@/components/charts/TrendChart';
import PredictionPanel from './PredictionPanel';

const Dashboard = () => {
    const currentLocation = usePollutionStore((state) => state.currentLocation);
    const currentLocationName = usePollutionStore((state) => state.currentLocationName);
    const { detectLocation, isLoading: geoLoading, error: geoError } = useGeolocation();
    const { reading, isLoading, refresh } = usePollutionData(currentLocation);
    const addToast = useUIStore((state) => state.addToast);

    // Auto-detect location on mount
    useEffect(() => {
        if (!currentLocation) {
            detectLocation().catch((err) => {
                console.error('Geolocation error:', err);
                addToast('Location access denied. Please enable location services.', 'warning');
            });
        }
    }, [currentLocation]);

    const handleRefresh = async () => {
        await refresh();
        addToast('Data refreshed successfully', 'success');
    };

    const handleLocationDetect = async () => {
        try {
            await detectLocation();
            addToast('Location detected successfully!', 'success');
        } catch (err) {
            addToast('Failed to detect location. Please check browser permissions.', 'error');
        }
    };

    if (geoLoading || isLoading) {
        return (
            <div className="p-8">
                <LoadingSkeleton />
            </div>
        );
    }

    // Show location prompt only if we don't have a location set
    if (!currentLocation && !reading) {
        return (
            <div className="p-8 flex flex-col items-center justify-center min-h-screen">
                <MapPin className="w-16 h-16 text-gray-400 mb-4" />
                <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
                    No Location Selected
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Please enable location access to see air quality data
                </p>
                <button
                    onClick={handleLocationDetect}
                    className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white px-6 py-3 rounded-lg transition-colors"
                    disabled={geoLoading}
                >
                    <Navigation className="w-5 h-5" />
                    {geoLoading ? 'Detecting...' : 'Detect My Location'}
                </button>
                {geoError && (
                    <p className="text-red-500 text-sm mt-2">
                        {geoError}
                    </p>
                )}
            </div>
        );
    }

    // If we have location but no reading yet, show loading
    if (!reading) {
        return (
            <div className="p-8">
                <LoadingSkeleton />
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Air Quality Dashboard
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        {currentLocationName || 'Current Location'}
                    </p>
                </div>
                <button
                    onClick={handleRefresh}
                    className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    aria-label="Refresh data"
                >
                    <RefreshCw className="w-5 h-5" />
                    <span className="hidden md:inline">Refresh</span>
                </button>
            </div>

            {/* Main AQI Card */}
            <AQICard reading={reading} />

            {/* Pollutant Grid */}
            <PollutantGrid pollutants={reading.pollutants} />

            {/* Trend Chart */}
            <TrendChart />

            {/* AI Predictions */}
            <PredictionPanel />

            {/* Additional Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
                    <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                        Last Updated
                    </h3>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {new Date(reading.timestamp).toLocaleString()}
                    </p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
                    <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                        Data Source
                    </h3>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white uppercase">
                        {reading.source}
                    </p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
                    <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                        Coordinates
                    </h3>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {reading.coordinates.lat.toFixed(4)}, {reading.coordinates.lon.toFixed(4)}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

import { useState } from 'react';
import { getCurrentLocation, reverseGeocode } from '@/services/geocoding';
import { usePollutionStore } from '@/store/pollutionStore';

/**
 * Custom hook for geolocation
 */
export function useGeolocation() {
    const [coordinates, setCoordinates] = useState<{ lat: number; lon: number } | null>(null);
    const [locationName, setLocationName] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const setCurrentLocation = usePollutionStore((state: { setCurrentLocation: any; }) => state.setCurrentLocation);
    const setCurrentLocationName = usePollutionStore((state: { setCurrentLocationName: any; }) => state.setCurrentLocationName);

    const detectLocation = async (): Promise<void> => {
        setIsLoading(true);
        setError(null); // Clear any previous errors

        try {
            const coords = await getCurrentLocation();
            setCoordinates(coords);
            setCurrentLocation(coords);

            // Reverse geocode to get location name
            const name = await reverseGeocode(coords);
            setLocationName(name);
            setCurrentLocationName(name);

            // Clear error on success
            setError(null);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to get location';
            setError(errorMessage);
            console.error('Geolocation error:', err);
            // Re-throw the error so the caller can handle it
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    return {
        coordinates,
        locationName,
        isLoading,
        error,
        detectLocation,
    };
}

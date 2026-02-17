import useSWR from 'swr';
import { useState, useEffect } from 'react';
import { fetchPollutionData, fetchHistoricalPollution } from '@/services/pollutionAPI';
import { usePollutionStore } from '@/store/pollutionStore';
import { dbHelpers } from '@/db/database';
import type { PollutionReading } from '@/types/pollution.types';

/**
 * Custom hook for fetching and caching pollution data
 */
export function usePollutionData(location: string | { lat: number; lon: number } | null) {
    const refreshInterval = usePollutionStore((state) => state.refreshInterval);
    const autoRefresh = usePollutionStore((state) => state.autoRefresh);
    const setCurrentReading = usePollutionStore((state) => state.setCurrentReading);

    const {
        data: reading,
        error,
        isLoading,
        mutate,
    } = useSWR<PollutionReading | null>(
        location ? JSON.stringify(location) : null,
        async () => {
            if (!location) return null;

            const data = await fetchPollutionData(location);

            // Save to IndexedDB
            if (data) {
                await dbHelpers.addReading(data);
                setCurrentReading(data);
            }

            return data;
        },
        {
            refreshInterval: autoRefresh ? refreshInterval * 60 * 1000 : 0,
            revalidateOnFocus: false,
            dedupingInterval: 5 * 60 * 1000, // 5 minutes
        }
    );

    return {
        reading,
        error,
        isLoading,
        refresh: mutate,
    };
}

/**
 * Hook for loading historical pollution data
 * Fetches from API and combines with local IndexedDB data
 */
export function useHistoricalData(
    location: string | { lat: number; lon: number } | null,
    days: number = 7
) {
    const [data, setData] = useState<PollutionReading[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            if (!location) {
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            try {
                // First, try to get data from IndexedDB
                const locationKey = typeof location === 'string' ? location : `${location.lat},${location.lon}`;
                const endDate = new Date();
                const startDate = new Date();
                startDate.setDate(startDate.getDate() - days);

                const localData = await dbHelpers.getReadingsByDateRange(
                    locationKey,
                    startDate,
                    endDate
                );

                // If we have enough local data, use it
                if (localData && localData.length >= days) {
                    setData(localData.slice(-days)); // Get the last N days
                } else {
                    // Otherwise, fetch from API
                    console.log('Fetching historical data from API...');
                    const apiData = await fetchHistoricalPollution(location, days);

                    // Save to IndexedDB for future use
                    if (apiData && apiData.length > 0) {
                        for (const reading of apiData) {
                            await dbHelpers.addReading(reading);
                        }
                    }

                    setData(apiData);
                }
            } catch (error) {
                console.error('Error loading historical data:', error);
                setData([]);
            } finally {
                setIsLoading(false);
            }
        }

        loadData();
    }, [location, days]);

    return { data, isLoading };
}

import { useEffect, useState } from 'react';
import { generatePrediction } from '@/services/aiAnalysis';
import { useHistoricalData } from './usePollutionData';
import type { PredictionData } from '@/types/pollution.types';

/**
 * Custom hook for AI predictions
 */
export function useAIPredictions(
    location: string,
    coordinates: { lat: number; lon: number } | null
) {
    const [prediction, setPrediction] = useState<PredictionData | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Use coordinates for historical data if available, otherwise use location string
    const locationParam = coordinates || location;
    const { data: historicalData } = useHistoricalData(locationParam, 30);

    useEffect(() => {
        async function loadPrediction() {
            // Need at least some historical data and coordinates for prediction
            if (!coordinates || historicalData.length === 0) {
                setPrediction(null);
                return;
            }

            setIsLoading(true);
            try {
                const predictionData = await generatePrediction(
                    location,
                    coordinates,
                    historicalData
                );
                setPrediction(predictionData);
            } catch (error) {
                console.error('Error generating prediction:', error);
                setPrediction(null);
            } finally {
                setIsLoading(false);
            }
        }

        loadPrediction();
    }, [location, coordinates, historicalData.length]);

    return { prediction, isLoading };
}

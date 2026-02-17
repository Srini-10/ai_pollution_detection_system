import { usePollutionStore } from '@/store/pollutionStore';
import { useAIPredictions } from '@/hooks/useAIPredictions';
import { TrendingUp, Calendar, AlertCircle } from 'lucide-react';
import { LoadingSkeleton } from '@/components/shared/LoadingSkeleton';
import { getAQIColor } from '@/utils/aqiCalculator';
import { format } from 'date-fns';

const PredictionPanel = () => {
    const currentLocation = usePollutionStore((state: { currentLocation: any; }) => state.currentLocation);
    const currentLocationName = usePollutionStore((state: { currentLocationName: any; }) => state.currentLocationName);
    const { prediction, isLoading } = useAIPredictions(
        currentLocationName,
        currentLocation
    );

    if (isLoading) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
                <LoadingSkeleton />
            </div>
        );
    }

    if (!prediction) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
                <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="w-5 h-5 text-brand-500" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        AI Predictions
                    </h3>
                </div>
                <div className="text-center py-8">
                    <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500 dark:text-gray-400">
                        Not enough data for predictions yet. Data will be collected over time.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Explanation */}
            <div className="bg-gradient-to-br from-brand-500 to-brand-700 rounded-lg p-6 shadow-lg text-white">
                <div className="flex items-center gap-2 mb-3">
                    <TrendingUp className="w-6 h-6" />
                    <h3 className="text-xl font-semibold">AI Forecast</h3>
                </div>
                <p className="text-white/90 leading-relaxed">{prediction.explanation}</p>
                <div className="mt-4 flex items-center gap-2 text-sm text-white/75">
                    <AlertCircle className="w-4 h-4" />
                    <span>Confidence: {Math.round(prediction.confidence * 100)}%</span>
                </div>
            </div>

            {/* 24-Hour Forecast */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
                <div className="flex items-center gap-2 mb-4">
                    <Calendar className="w-5 h-5 text-brand-500" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        24-Hour Forecast
                    </h3>
                </div>
                <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                    {prediction.hourly.slice(0, 24).map((hour, index) => {
                        const color = getAQIColor(hour.predictedAQI);
                        return (
                            <div
                                key={index}
                                className="flex flex-col items-center p-2 rounded-lg bg-gray-50 dark:bg-gray-700"
                            >
                                <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                                    {format(new Date(hour.timestamp), 'ha')}
                                </div>
                                <div
                                    className="text-xl font-bold mb-1"
                                    style={{ color }}
                                >
                                    {hour.predictedAQI}
                                </div>
                                {hour.temperature && (
                                    <div className="text-xs text-gray-500">
                                        {Math.round(hour.temperature)}°C
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 7-Day Forecast */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    7-Day Forecast
                </h3>
                <div className="space-y-3">
                    {prediction.daily.map((day, index) => {
                        const avgColor = getAQIColor(day.avgAQI);
                        return (
                            <div
                                key={index}
                                className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-gray-700"
                            >
                                <div className="flex-1">
                                    <div className="font-medium text-gray-900 dark:text-white">
                                        {format(new Date(day.date), 'EEEE, MMM d')}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">
                                        Best time: {day.bestTimeForOutdoor}
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-right">
                                        <div className="text-sm text-gray-500">Range</div>
                                        <div className="text-xs text-gray-600 dark:text-gray-400">
                                            {day.minAQI} - {day.maxAQI}
                                        </div>
                                    </div>
                                    <div
                                        className="text-3xl font-bold"
                                        style={{ color: avgColor }}
                                    >
                                        {day.avgAQI}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Patterns */}
            {prediction.patterns.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Detected Patterns
                    </h3>
                    <div className="space-y-3">
                        {prediction.patterns.map((pattern, index) => (
                            <div
                                key={index}
                                className="flex items-start gap-3 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800"
                            >
                                <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <div className="font-medium text-gray-900 dark:text-white capitalize">
                                        {pattern.type.replace('-', ' ')}
                                    </div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                        {pattern.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PredictionPanel;

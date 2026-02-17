import type { PollutionReading } from '@/types/pollution.types';
import { getAQILevel, getActivityRecommendation } from '@/utils/aqiCalculator';
import { Wind, Heart, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';

interface AQICardProps {
    reading: PollutionReading;
}

const AQICard = ({ reading }: AQICardProps) => {
    const aqiLevel = getAQILevel(reading.aqi);
    const recommendation = getActivityRecommendation(reading.aqi);

    return (
        <div
            className="relative overflow-hidden rounded-2xl p-8 shadow-2xl"
            style={{ backgroundColor: aqiLevel.color }}
        >
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32"></div>

            <div className="relative z-10">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <h2 className="text-lg font-medium opacity-90 mb-1" style={{ color: aqiLevel.textColor }}>
                            Air Quality Index
                        </h2>
                        <p className="text-sm opacity-75" style={{ color: aqiLevel.textColor }}>
                            {aqiLevel.description}
                        </p>
                    </div>
                    <Wind className="w-8 h-8 opacity-75" style={{ color: aqiLevel.textColor }} />
                </div>

                {/* AQI Value */}
                <div className="mb-6">
                    <div className="text-7xl md:text-8xl font-bold mb-2" style={{ color: aqiLevel.textColor }}>
                        {reading.aqi}
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-lg font-medium opacity-90" style={{ color: aqiLevel.textColor }}>
                            {aqiLevel.description}
                        </span>
                    </div>
                </div>

                {/* Health Message */}
                <div className="bg-black/20 backdrop-blur-sm rounded-lg p-4 mb-4">
                    <div className="flex items-start gap-3">
                        <Heart className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: aqiLevel.textColor }} />
                        <p className="text-sm leading-relaxed" style={{ color: aqiLevel.textColor }}>
                            {aqiLevel.healthMessage}
                        </p>
                    </div>
                </div>

                {/* Activity Recommendation */}
                <div className="flex items-center gap-2 text-sm" style={{ color: aqiLevel.textColor }}>
                    {recommendation.maskNeeded && (
                        <div className="flex items-center gap-2 bg-black/20 backdrop-blur-sm px-3 py-1.5 rounded-full">
                            <AlertTriangle className="w-4 h-4" />
                            <span>Mask Recommended</span>
                        </div>
                    )}
                    <div
                        className={clsx(
                            'px-3 py-1.5 rounded-full bg-black/20 backdrop-blur-sm',
                            recommendation.outdoor === 'safe' && 'border-2 border-white/40'
                        )}
                    >
                        {recommendation.message}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AQICard;

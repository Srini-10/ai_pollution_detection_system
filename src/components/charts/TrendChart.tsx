import { usePollutionStore } from '@/store/pollutionStore';
import { useHistoricalData } from '@/hooks/usePollutionData';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { getAQIChartColor } from '@/utils/colorScales';
import { ChartSkeleton } from '@/components/shared/LoadingSkeleton';
import { Activity } from 'lucide-react';

interface TrendChartProps {
    location?: string;
}

const TrendChart = ({ location }: TrendChartProps) => {
    const currentLocation = usePollutionStore((state) => state.currentLocation);
    const currentLocationName = usePollutionStore((state) => state.currentLocationName);

    // Use either passed location or current location
    const locationToUse = location || currentLocation;
    const { data, isLoading } = useHistoricalData(locationToUse, 7);

    if (isLoading) {
        return <ChartSkeleton />;
    }

    if (!data || data.length === 0) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
                <div className="flex items-center gap-2 mb-4">
                    <Activity className="w-5 h-5 text-brand-500" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        7-Day Trend
                    </h3>
                </div>
                <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                    No historical data available yet. Data will appear as it's collected.
                </p>
            </div>
        );
    }

    const chartData = data.map((reading) => ({
        time: new Date(reading.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        aqi: reading.aqi,
        pm25: reading.pollutants.pm25,
        o3: reading.pollutants.o3,
    }));

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <div className="flex items-center gap-2 mb-6">
                <Activity className="w-5 h-5 text-brand-500" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    7-Day AQI Trend
                </h3>
            </div>

            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                    <XAxis
                        dataKey="time"
                        className="text-xs"
                        stroke="currentColor"
                    />
                    <YAxis
                        className="text-xs"
                        stroke="currentColor"
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(255, 255, 255, 0.95)',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                        }}
                    />
                    <Legend />
                    <Line
                        type="monotone"
                        dataKey="aqi"
                        stroke="#0ea5e9"
                        strokeWidth={3}
                        dot={{ fill: '#0ea5e9', r: 4 }}
                        activeDot={{ r: 6 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default TrendChart;

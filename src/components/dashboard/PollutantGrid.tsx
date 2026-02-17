import { getPollutantColor } from '@/utils/colorScales';

interface PollutantGridProps {
    pollutants: {
        pm25: number;
        pm10: number;
        o3: number;
        no2: number;
        so2: number;
        co: number;
    };
}

const pollutantInfo = {
    pm25: { name: 'PM2.5', unit: 'µg/m³', description: 'Fine Particulate Matter' },
    pm10: { name: 'PM10', unit: 'µg/m³', description: 'Coarse Particulate Matter' },
    o3: { name: 'O₃', unit: 'ppb', description: 'Ozone' },
    no2: { name: 'NO₂', unit: 'ppb', description: 'Nitrogen Dioxide' },
    so2: { name: 'SO₂', unit: 'ppb', description: 'Sulfur Dioxide' },
    co: { name: 'CO', unit: 'ppm', description: 'Carbon Monoxide' },
};

const PollutantGrid = ({ pollutants }: PollutantGridProps) => {
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Object.entries(pollutants).map(([key, value]) => {
                const info = pollutantInfo[key as keyof typeof pollutantInfo];
                const color = getPollutantColor(key);

                return (
                    <div
                        key={key}
                        className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-lg hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                {info.name}
                            </span>
                            <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: color }}
                            ></div>
                        </div>

                        <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                            {value.toFixed(1)}
                        </div>

                        <div className="text-xs text-gray-500 dark:text-gray-500">
                            {info.unit}
                        </div>

                        <div className="text-xs text-gray-400 dark:text-gray-600 mt-2">
                            {info.description}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default PollutantGrid;

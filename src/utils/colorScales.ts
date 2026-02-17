import type { AQICategory } from '@/types/pollution.types';

/**
 * Get gradient color scale for heat maps
 */
export function getHeatMapGradient(): { [key: number]: string } {
    return {
        0: '#00E400',    // Good
        0.2: '#FFFF00',  // Moderate
        0.4: '#FF7E00',  // Unhealthy for Sensitive
        0.6: '#FF0000',  // Unhealthy
        0.8: '#8F3F97',  // Very Unhealthy
        1: '#7E0023',    // Hazardous
    };
}

/**
 * Get color array for charts
 */
export function getChartColors(): string[] {
    return [
        '#00E400', // Good
        '#FFFF00', // Moderate
        '#FF7E00', // Unhealthy for Sensitive
        '#FF0000', // Unhealthy
        '#8F3F97', // Very Unhealthy
        '#7E0023', // Hazardous
    ];
}

/**
 * Get color for specific AQI value (for charts)
 */
export function getAQIChartColor(aqi: number): string {
    if (aqi <= 50) return '#00E400';
    if (aqi <= 100) return '#FFFF00';
    if (aqi <= 150) return '#FF7E00';
    if (aqi <= 200) return '#FF0000';
    if (aqi <= 300) return '#8F3F97';
    return '#7E0023';
}

/**
 * Get categorical color map
 */
export function getCategoryColorMap(): Record<AQICategory, string> {
    return {
        'good': '#00E400',
        'moderate': '#FFFF00',
        'unhealthy-sensitive': '#FF7E00',
        'unhealthy': '#FF0000',
        'very-unhealthy': '#8F3F97',
        'hazardous': '#7E0023',
    };
}

/**
 * Interpolate color between two AQI values
 */
export function interpolateColor(aqi: number): string {
    const colors = getChartColors();
    const ranges = [50, 100, 150, 200, 300, 500];

    for (let i = 0; i < ranges.length; i++) {
        if (aqi <= ranges[i]) {
            return colors[i];
        }
    }

    return colors[colors.length - 1];
}

/**
 * Get pollutant-specific colors
 */
export function getPollutantColor(pollutant: string): string {
    const colors: Record<string, string> = {
        pm25: '#ef4444',   // red-500
        pm10: '#f97316',   // orange-500
        o3: '#06b6d4',     // cyan-500
        no2: '#8b5cf6',    // violet-500
        so2: '#eab308',    // yellow-500
        co: '#6366f1',     // indigo-500
    };

    return colors[pollutant.toLowerCase()] || '#64748b'; // slate-500 as default
}

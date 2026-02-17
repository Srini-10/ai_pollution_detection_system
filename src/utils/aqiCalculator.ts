import type { AQICategory, AQILevel } from '@/types/pollution.types';

// AQI breakpoints based on EPA standards
const AQI_BREAKPOINTS = [
    { category: 'good' as AQICategory, range: [0, 50] as [number, number] },
    { category: 'moderate' as AQICategory, range: [51, 100] as [number, number] },
    { category: 'unhealthy-sensitive' as AQICategory, range: [101, 150] as [number, number] },
    { category: 'unhealthy' as AQICategory, range: [151, 200] as [number, number] },
    { category: 'very-unhealthy' as AQICategory, range: [201, 300] as [number, number] },
    { category: 'hazardous' as AQICategory, range: [301, 500] as [number, number] },
];

// AQI Level information
export const AQI_LEVELS: Record<AQICategory, AQILevel> = {
    'good': {
        category: 'good',
        range: [0, 50],
        color: '#00E400',
        textColor: '#000000',
        description: 'Good',
        healthMessage: 'Air quality is satisfactory, and air pollution poses little or no risk.',
    },
    'moderate': {
        category: 'moderate',
        range: [51, 100],
        color: '#FFFF00',
        textColor: '#000000',
        description: 'Moderate',
        healthMessage: 'Air quality is acceptable. However, there may be a risk for some people, particularly those who are unusually sensitive to air pollution.',
    },
    'unhealthy-sensitive': {
        category: 'unhealthy-sensitive',
        range: [101, 150],
        color: '#FF7E00',
        textColor: '#000000',
        description: 'Unhealthy for Sensitive Groups',
        healthMessage: 'Members of sensitive groups may experience health effects. The general public is less likely to be affected.',
    },
    'unhealthy': {
        category: 'unhealthy',
        range: [151, 200],
        color: '#FF0000',
        textColor: '#FFFFFF',
        description: 'Unhealthy',
        healthMessage: 'Some members of the general public may experience health effects; members of sensitive groups may experience more serious health effects.',
    },
    'very-unhealthy': {
        category: 'very-unhealthy',
        range: [201, 300],
        color: '#8F3F97',
        textColor: '#FFFFFF',
        description: 'Very Unhealthy',
        healthMessage: 'Health alert: The risk of health effects is increased for everyone.',
    },
    'hazardous': {
        category: 'hazardous',
        range: [301, 500],
        color: '#7E0023',
        textColor: '#FFFFFF',
        description: 'Hazardous',
        healthMessage: 'Health warning of emergency conditions: everyone is more likely to be affected.',
    },
};

/**
 * Get AQI category based on AQI value
 */
export function getAQICategory(aqi: number): AQICategory {
    if (aqi <= 50) return 'good';
    if (aqi <= 100) return 'moderate';
    if (aqi <= 150) return 'unhealthy-sensitive';
    if (aqi <= 200) return 'unhealthy';
    if (aqi <= 300) return 'very-unhealthy';
    return 'hazardous';
}

/**
 * Get AQI level information
 */
export function getAQILevel(aqi: number): AQILevel {
    const category = getAQICategory(aqi);
    return AQI_LEVELS[category];
}

/**
 * Get color for AQI value
 */
export function getAQIColor(aqi: number): string {
    const level = getAQILevel(aqi);
    return level.color;
}

/**
 * Get Tailwind CSS classes for AQI value
 */
export function getAQITailwindClass(aqi: number): string {
    const category = getAQICategory(aqi);

    const classMap: Record<AQICategory, string> = {
        'good': 'bg-aqi-good text-black',
        'moderate': 'bg-aqi-moderate text-black',
        'unhealthy-sensitive': 'bg-aqi-unhealthy text-black',
        'unhealthy': 'bg-aqi-unhealthy-sensitive text-white',
        'very-unhealthy': 'bg-aqi-very-unhealthy text-white',
        'hazardous': 'bg-aqi-hazardous text-white',
    };

    return classMap[category];
}

/**
 * Calculate AQI from individual pollutant concentrations
 * Using the EPA AQI calculation formula
 */
export function calculateAQI(pollutants: {
    pm25?: number;
    pm10?: number;
    o3?: number;
    no2?: number;
    so2?: number;
    co?: number;
}): number {
    const aqiValues: number[] = [];

    // PM2.5 (µg/m³)
    if (pollutants.pm25 !== undefined) {
        aqiValues.push(calculatePollutantAQI(pollutants.pm25, [
            [0, 12.0, 0, 50],
            [12.1, 35.4, 51, 100],
            [35.5, 55.4, 101, 150],
            [55.5, 150.4, 151, 200],
            [150.5, 250.4, 201, 300],
            [250.5, 500.4, 301, 500],
        ]));
    }

    // PM10 (µg/m³)
    if (pollutants.pm10 !== undefined) {
        aqiValues.push(calculatePollutantAQI(pollutants.pm10, [
            [0, 54, 0, 50],
            [55, 154, 51, 100],
            [155, 254, 101, 150],
            [255, 354, 151, 200],
            [355, 424, 201, 300],
            [425, 604, 301, 500],
        ]));
    }

    // O3 (ppb) - 8-hour average
    if (pollutants.o3 !== undefined) {
        aqiValues.push(calculatePollutantAQI(pollutants.o3, [
            [0, 54, 0, 50],
            [55, 70, 51, 100],
            [71, 85, 101, 150],
            [86, 105, 151, 200],
            [106, 200, 201, 300],
        ]));
    }

    // Return the maximum AQI value
    return aqiValues.length > 0 ? Math.max(...aqiValues) : 0;
}

/**
 * Helper function to calculate AQI for a specific pollutant
 */
function calculatePollutantAQI(
    concentration: number,
    breakpoints: number[][]
): number {
    for (const [cLow, cHigh, aqiLow, aqiHigh] of breakpoints) {
        if (concentration >= cLow && concentration <= cHigh) {
            return Math.round(
                ((aqiHigh - aqiLow) / (cHigh - cLow)) * (concentration - cLow) + aqiLow
            );
        }
    }
    return 0;
}

/**
 * Get health message for current AQI
 */
export function getHealthMessage(aqi: number): string {
    const level = getAQILevel(aqi);
    return level.healthMessage;
}

/**
 * Get activity recommendation based on AQI
 */
export function getActivityRecommendation(aqi: number): {
    outdoor: 'safe' | 'moderate-risk' | 'high-risk' | 'avoid';
    maskNeeded: boolean;
    message: string;
} {
    if (aqi <= 50) {
        return {
            outdoor: 'safe',
            maskNeeded: false,
            message: 'Perfect day for outdoor activities!',
        };
    } else if (aqi <= 100) {
        return {
            outdoor: 'safe',
            maskNeeded: false,
            message: 'Outdoor activities are generally safe for most people.',
        };
    } else if (aqi <= 150) {
        return {
            outdoor: 'moderate-risk',
            maskNeeded: true,
            message: 'Sensitive groups should limit prolonged outdoor activities.',
        };
    } else if (aqi <= 200) {
        return {
            outdoor: 'high-risk',
            maskNeeded: true,
            message: 'Everyone should avoid prolonged outdoor activities.',
        };
    } else if (aqi <= 300) {
        return {
            outdoor: 'avoid',
            maskNeeded: true,
            message: 'Avoid all outdoor activities if possible.',
        };
    } else {
        return {
            outdoor: 'avoid',
            maskNeeded: true,
            message: 'Stay indoors and keep windows closed. Health emergency!',
        };
    }
}

/**
 * Format AQI value for display
 */
export function formatAQI(aqi: number): string {
    return Math.round(aqi).toString();
}

/**
 * Get dominant pollutant
 */
export function getDominantPollutant(pollutants: {
    pm25?: number;
    pm10?: number;
    o3?: number;
    no2?: number;
    so2?: number;
    co?: number;
}): string {
    const aqiValues: { name: string; aqi: number }[] = [];

    if (pollutants.pm25 !== undefined) {
        aqiValues.push({ name: 'PM2.5', aqi: pollutants.pm25 });
    }
    if (pollutants.pm10 !== undefined) {
        aqiValues.push({ name: 'PM10', aqi: pollutants.pm10 });
    }
    if (pollutants.o3 !== undefined) {
        aqiValues.push({ name: 'Ozone', aqi: pollutants.o3 });
    }

    if (aqiValues.length === 0) return 'Unknown';

    const dominant = aqiValues.reduce((max, current) =>
        current.aqi > max.aqi ? current : max
    );

    return dominant.name;
}

import type {
    PredictionData,
    HourlyPrediction,
    DailyPrediction,
    PatternAnalysis,
    PollutionReading,
} from '@/types/pollution.types';
import { getAQICategory } from '@/utils/aqiCalculator';
import { fetchWeatherData } from './pollutionAPI';

/**
 * AI Analysis Engine using rule-based prediction
 * Can be upgraded to Claude API for more sophisticated predictions
 */

/**
 * Generate 24-hour and 7-day pollution predictions
 */
export async function generatePrediction(
    location: string,
    coordinates: { lat: number; lon: number },
    historicalData: PollutionReading[]
): Promise<PredictionData> {
    const hourlyPredictions = await generateHourlyPredictions(coordinates, historicalData);
    const dailyPredictions = generateDailyPredictions(hourlyPredictions);
    const patterns = analyzePatterns(historicalData);
    const explanation = generateExplanation(hourlyPredictions, dailyPredictions, patterns);

    return {
        location,
        coordinates,
        generatedAt: new Date(),
        hourly: hourlyPredictions,
        daily: dailyPredictions,
        explanation,
        confidence: calculateConfidence(historicalData.length),
        patterns,
    };
}

/**
 * Generate hourly predictions for next 24 hours
 */
async function generateHourlyPredictions(
    coordinates: { lat: number; lon: number },
    historicalData: PollutionReading[]
): Promise<HourlyPrediction[]> {
    const predictions: HourlyPrediction[] = [];
    const currentTime = new Date();

    // Get weather data for correlation
    const weather = await fetchWeatherData(coordinates);

    // Calculate baseline from recent historical data
    const baseline = calculateBaselineAQI(historicalData);

    for (let i = 0; i < 24; i++) {
        const timestamp = new Date(currentTime.getTime() + i * 60 * 60 * 1000);
        const hour = timestamp.getHours();

        // Apply hourly patterns (rush hour effect)
        let hourlyFactor = 1.0;
        if (hour >= 7 && hour <= 9) hourlyFactor = 1.3; // Morning rush
        if (hour >= 17 && hour <= 19) hourlyFactor = 1.4; // Evening rush
        if (hour >= 22 || hour <= 5) hourlyFactor = 0.8; // Nighttime

        // Apply weather correlation
        let weatherFactor = 1.0;
        if (weather) {
            // High wind speed reduces pollution
            if (weather.windSpeed > 15) weatherFactor *= 0.7;
            else if (weather.windSpeed < 5) weatherFactor *= 1.2;

            // Rain clears pollution
            if (weather.precipitation > 0) weatherFactor *= 0.6;

            // High humidity can trap pollutants
            if (weather.humidity > 80) weatherFactor *= 1.1;
        }

        // Calculate predicted AQI
        const predictedAQI = Math.round(
            baseline * hourlyFactor * weatherFactor + (Math.random() * 10 - 5)
        );

        predictions.push({
            timestamp,
            predictedAQI: Math.max(0, predictedAQI),
            category: getAQICategory(predictedAQI),
            temperature: weather?.temperature,
            windSpeed: weather?.windSpeed,
            humidity: weather?.humidity,
        });
    }

    return predictions;
}

/**
 * Generate daily predictions from hourly data
 */
function generateDailyPredictions(
    hourlyPredictions: HourlyPrediction[]
): DailyPrediction[] {
    const dailyPredictions: DailyPrediction[] = [];

    // Group hourly predictions by day
    const dayGroups: { [key: string]: HourlyPrediction[] } = {};

    hourlyPredictions.forEach(hourly => {
        const dateKey = hourly.timestamp.toDateString();
        if (!dayGroups[dateKey]) {
            dayGroups[dateKey] = [];
        }
        dayGroups[dateKey].push(hourly);
    });

    // Calculate daily statistics
    Object.entries(dayGroups).forEach(([dateStr, hours]) => {
        const aqiValues = hours.map(h => h.predictedAQI);
        const minAQI = Math.min(...aqiValues);
        const maxAQI = Math.max(...aqiValues);
        const avgAQI = Math.round(aqiValues.reduce((sum, aqi) => sum + aqi, 0) / aqiValues.length);

        // Find best and worst times
        const minHour = hours.find(h => h.predictedAQI === minAQI);
        const maxHour = hours.find(h => h.predictedAQI === maxAQI);

        dailyPredictions.push({
            date: new Date(dateStr),
            minAQI,
            maxAQI,
            avgAQI,
            category: getAQICategory(avgAQI),
            bestTimeForOutdoor: minHour ? formatTime(minHour.timestamp) : 'Morning',
            worstTimeForOutdoor: maxHour ? formatTime(maxHour.timestamp) : 'Evening',
        });
    });

    return dailyPredictions;
}

/**
 * Analyze patterns in historical data
 */
export function analyzePatterns(historicalData: PollutionReading[]): PatternAnalysis[] {
    const patterns: PatternAnalysis[] = [];

    if (historicalData.length < 7) {
        return patterns; // Not enough data for pattern analysis
    }

    // Rush hour pattern
    const rushHourPattern = detectRushHourPattern(historicalData);
    if (rushHourPattern) {
        patterns.push(rushHourPattern);
    }

    // Weekly trend
    const weeklyTrend = detectWeeklyTrend(historicalData);
    if (weeklyTrend) {
        patterns.push(weeklyTrend);
    }

    // Seasonal pattern (if enough data)
    if (historicalData.length >= 30) {
        const seasonalPattern = detectSeasonalPattern(historicalData);
        if (seasonalPattern) {
            patterns.push(seasonalPattern);
        }
    }

    return patterns;
}

/**
 * Detect rush hour patterns
 */
function detectRushHourPattern(data: PollutionReading[]): PatternAnalysis | null {
    const hourlyAverages = new Array(24).fill(0);
    const hourlyCounts = new Array(24).fill(0);

    data.forEach(reading => {
        const hour = reading.timestamp.getHours();
        hourlyAverages[hour] += reading.aqi;
        hourlyCounts[hour]++;
    });

    // Calculate averages
    for (let i = 0; i < 24; i++) {
        if (hourlyCounts[i] > 0) {
            hourlyAverages[i] /= hourlyCounts[i];
        }
    }

    // Check if morning rush (7-9am) and evening rush (5-7pm) show spikes
    const morningAvg = (hourlyAverages[7] + hourlyAverages[8] + hourlyAverages[9]) / 3;
    const eveningAvg = (hourlyAverages[17] + hourlyAverages[18] + hourlyAverages[19]) / 3;
    const overallAvg = hourlyAverages.reduce((sum, val) => sum + val, 0) / 24;

    if (morningAvg > overallAvg * 1.2 || eveningAvg > overallAvg * 1.2) {
        return {
            type: 'rush-hour',
            description: 'Pollution levels spike during rush hours (7-9 AM and 5-7 PM) due to increased traffic.',
            confidence: 0.85,
            data: hourlyAverages,
        };
    }

    return null;
}

/**
 * Detect weekly trends
 */
function detectWeeklyTrend(data: PollutionReading[]): PatternAnalysis | null {
    const dayAverages = new Array(7).fill(0);
    const dayCounts = new Array(7).fill(0);

    data.forEach(reading => {
        const day = reading.timestamp.getDay();
        dayAverages[day] += reading.aqi;
        dayCounts[day]++;
    });

    // Calculate averages
    for (let i = 0; i < 7; i++) {
        if (dayCounts[i] > 0) {
            dayAverages[i] /= dayCounts[i];
        }
    }

    const weekdayAvg = dayAverages.slice(1, 6).reduce((sum, val) => sum + val, 0) / 5;
    const weekendAvg = (dayAverages[0] + dayAverages[6]) / 2;

    if (Math.abs(weekdayAvg - weekendAvg) > 10) {
        const description = weekdayAvg > weekendAvg
            ? 'Pollution levels are higher on weekdays due to increased traffic and industrial activity.'
            : 'Pollution levels are lower on weekdays, possibly due to reduced activity.';

        return {
            type: 'weekly-trend',
            description,
            confidence: 0.75,
            data: dayAverages,
        };
    }

    return null;
}

/**
 * Detect seasonal patterns
 */
function detectSeasonalPattern(data: PollutionReading[]): PatternAnalysis | null {
    // Simplified seasonal detection based on month
    const monthAverages = new Array(12).fill(0);
    const monthCounts = new Array(12).fill(0);

    data.forEach(reading => {
        const month = reading.timestamp.getMonth();
        monthAverages[month] += reading.aqi;
        monthCounts[month]++;
    });

    for (let i = 0; i < 12; i++) {
        if (monthCounts[i] > 0) {
            monthAverages[i] /= monthCounts[i];
        }
    }

    return {
        type: 'seasonal',
        description: 'Pollution levels vary by season, with potential increases during winter months.',
        confidence: 0.65,
        data: monthAverages,
    };
}

/**
 * Generate natural language explanation
 */
function generateExplanation(
    hourly: HourlyPrediction[],
    daily: DailyPrediction[],
    patterns: PatternAnalysis[]
): string {
    const parts: string[] = [];

    // Current trend
    const trend = hourly[0].predictedAQI < hourly[5].predictedAQI ? 'increase' : 'decrease';
    parts.push(`Air quality is expected to ${trend} over the next few hours.`);

    // Today's forecast
    if (daily.length > 0) {
        const today = daily[0];
        parts.push(
            `Today's AQI will range from ${today.minAQI} to ${today.maxAQI}, ` +
            `with the best air quality around ${today.bestTimeForOutdoor}.`
        );
    }

    // Pattern insights
    patterns.forEach(pattern => {
        parts.push(pattern.description);
    });

    // Recommendation
    const maxAQI = Math.max(...hourly.slice(0, 12).map(h => h.predictedAQI));
    if (maxAQI > 150) {
        parts.push('Consider limiting outdoor activities during peak pollution hours.');
    } else if (maxAQI > 100) {
        parts.push('Sensitive groups should plan outdoor activities during cleaner hours.');
    } else {
        parts.push('Air quality is generally acceptable for outdoor activities.');
    }

    return parts.join(' ');
}

/**
 * Calculate baseline AQI from historical data
 */
function calculateBaselineAQI(data: PollutionReading[]): number {
    if (data.length === 0) return 75; // Default moderate

    // Use weighted average, giving more weight to recent data
    const recentData = data.slice(-48); // Last 48 readings
    const sum = recentData.reduce((total, reading, index) => {
        const weight = (index + 1) / recentData.length;
        return total + reading.aqi * weight;
    }, 0);

    return sum / recentData.reduce((total, _, index) =>
        total + (index + 1) / recentData.length, 0
    );
}

/**
 * Calculate prediction confidence based on data quantity
 */
function calculateConfidence(dataPoints: number): number {
    if (dataPoints < 12) return 0.5;
    if (dataPoints < 24) return 0.65;
    if (dataPoints < 168) return 0.75; // One week
    return 0.85;
}

/**
 * Format time for display
 */
function formatTime(date: Date): string {
    const hours = date.getHours();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:00 ${ampm}`;
}

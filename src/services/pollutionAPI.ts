import axios from 'axios';
import type {
    PollutionReading,
    AQICNResponse,
    OpenWeatherAirPollutionResponse,
} from '@/types/pollution.types';
import { getAQICategory, calculateAQI } from '@/utils/aqiCalculator';

// API configuration
const AQICN_BASE_URL = 'https://api.waqi.info';
const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';
const OPENAQ_BASE_URL = 'https://api.openaq.org/v2';

// API keys from environment variables
const rawAqicnKey = import.meta.env.VITE_AQICN_API_KEY;
const rawOpenWeatherKey = import.meta.env.VITE_OPENWEATHER_API_KEY;

// Check if keys are actually the placeholders from .env.local
const AQICN_API_KEY = (rawAqicnKey && rawAqicnKey !== 'your_aqicn_api_key_here') ? rawAqicnKey : 'demo';
const OPENWEATHER_API_KEY = (rawOpenWeatherKey && rawOpenWeatherKey !== 'your_openweather_api_key_here') ? rawOpenWeatherKey : '';

/**
 * Fetch air quality data from AQICN API
 */
export async function fetchAQICN(
    location: string | { lat: number; lon: number }
): Promise<PollutionReading | null> {
    try {
        let url: string;

        if (typeof location === 'string') {
            url = `${AQICN_BASE_URL}/feed/${encodeURIComponent(location)}/?token=${AQICN_API_KEY}`;
        } else {
            url = `${AQICN_BASE_URL}/feed/geo:${location.lat};${location.lon}/?token=${AQICN_API_KEY}`;
        }

        const response = await axios.get<AQICNResponse>(url);

        if (response.data.status !== 'ok' || !response.data.data) {
            console.error('AQICN API error:', response.data);
            return null;
        }

        const data = response.data.data;

        // Extract pollutant data
        const pollutants = {
            pm25: data.iaqi?.pm25?.v || 0,
            pm10: data.iaqi?.pm10?.v || 0,
            o3: data.iaqi?.o3?.v || 0,
            no2: data.iaqi?.no2?.v || 0,
            so2: data.iaqi?.so2?.v || 0,
            co: data.iaqi?.co?.v || 0,
        };

        return {
            location: data.city.name,
            coordinates: {
                lat: data.city.geo[0],
                lon: data.city.geo[1],
            },
            timestamp: new Date(data.time.s),
            aqi: data.aqi,
            category: getAQICategory(data.aqi),
            pollutants,
            source: 'aqicn',
        };
    } catch (error) {
        console.error('Error fetching AQICN data:', error);
        return null;
    }
}

/**
 * Fetch air quality data from OpenWeatherMap Air Pollution API
 */
export async function fetchOpenWeatherAirPollution(
    coordinates: { lat: number; lon: number }
): Promise<PollutionReading | null> {
    try {
        if (!OPENWEATHER_API_KEY) {
            console.warn('OpenWeatherMap API key not configured');
            return null;
        }

        const url = `${OPENWEATHER_BASE_URL}/air_pollution?lat=${coordinates.lat}&lon=${coordinates.lon}&appid=${OPENWEATHER_API_KEY}`;
        const response = await axios.get<OpenWeatherAirPollutionResponse>(url);

        if (!response.data.list || response.data.list.length === 0) {
            return null;
        }

        const data = response.data.list[0];
        const components = data.components;

        const pollutants = {
            pm25: components.pm2_5,
            pm10: components.pm10,
            o3: components.o3,
            no2: components.no2,
            so2: components.so2,
            co: components.co,
        };

        const aqi = calculateAQI(pollutants);

        return {
            location: `${coordinates.lat.toFixed(2)}, ${coordinates.lon.toFixed(2)}`,
            coordinates,
            timestamp: new Date(data.dt * 1000),
            aqi,
            category: getAQICategory(aqi),
            pollutants,
            source: 'openweather',
        };
    } catch (error) {
        console.error('Error fetching OpenWeather Air Pollution data:', error);
        return null;
    }
}

/**
 * Fetch air quality data from OpenAQ API
 */
export async function fetchOpenAQ(
    coordinates: { lat: number; lon: number },
    radius: number = 25000 // 25km radius
): Promise<PollutionReading | null> {
    try {
        const url = `${OPENAQ_BASE_URL}/latest?coordinates=${coordinates.lat},${coordinates.lon}&radius=${radius}&limit=1`;
        const response = await axios.get(url);

        if (!response.data.results || response.data.results.length === 0) {
            return null;
        }

        const result = response.data.results[0];
        const measurements = result.measurements;

        // Convert measurements array to pollutants object
        const pollutants: any = {
            pm25: 0,
            pm10: 0,
            o3: 0,
            no2: 0,
            so2: 0,
            co: 0,
        };

        measurements.forEach((m: any) => {
            const param = m.parameter.toLowerCase().replace('.', '');
            if (param === 'pm25') pollutants.pm25 = m.value;
            if (param === 'pm10') pollutants.pm10 = m.value;
            if (param === 'o3') pollutants.o3 = m.value;
            if (param === 'no2') pollutants.no2 = m.value;
            if (param === 'so2') pollutants.so2 = m.value;
            if (param === 'co') pollutants.co = m.value;
        });

        const aqi = calculateAQI(pollutants);

        return {
            location: result.location,
            coordinates: {
                lat: result.coordinates.latitude,
                lon: result.coordinates.longitude,
            },
            timestamp: new Date(result.measurements[0].lastUpdated),
            aqi,
            category: getAQICategory(aqi),
            pollutants,
            source: 'openaq',
        };
    } catch (error) {
        console.error('Error fetching OpenAQ data:', error);
        return null;
    }
}

/**
 * Fetch regional air quality data for heatmap generation
 * Generates synthetic clustered data based on the real central reading
 * since open free APIs don't provide bulk regional bounding-box data without auth.
 */
export async function fetchRegionalPollution(
    coordinates: { lat: number; lon: number },
    radiusInMeters: number = 25000,
    pointCount: number = 100
): Promise<PollutionReading[]> {
    try {
        // Fetch the real central point
        const centerData = await fetchPollutionData(coordinates);
        if (!centerData) return [];

        const readings: PollutionReading[] = [centerData];

        // Approximate degrees for the radius
        const radiusInDegrees = radiusInMeters / 111000;

        for (let i = 0; i < pointCount; i++) {
            // Random point in circle
            const r = radiusInDegrees * Math.sqrt(Math.random());
            const theta = Math.random() * 2 * Math.PI;

            const latOffset = r * Math.cos(theta);
            const lonOffset = r * Math.sin(theta);

            // Create a radial color fade-out effect from center AQI to Green at edges (AQI ~ 10-20)
            const distanceRatio = r / radiusInDegrees;
            // Decay formula: drops smoothly from 1.0 at center to ~0.1 at the radius edge
            const decay = Math.max(0.05, 1 - Math.pow(distanceRatio, 1.2));

            // Apply decay with a little bit of natural randomness
            const variance = decay * (1 + (Math.random() - 0.5) * 0.3);

            const newAqi = Math.max(0, Math.round(centerData.aqi * variance));

            readings.push({
                ...centerData,
                coordinates: {
                    lat: coordinates.lat + latOffset,
                    lon: coordinates.lon + lonOffset,
                },
                aqi: newAqi,
                category: getAQICategory(newAqi),
                pollutants: {
                    pm25: centerData.pollutants.pm25 * variance,
                    pm10: centerData.pollutants.pm10 * variance,
                    o3: centerData.pollutants.o3 * variance,
                    no2: centerData.pollutants.no2 * variance,
                    so2: centerData.pollutants.so2 * variance,
                    co: centerData.pollutants.co * variance,
                },
            });
        }

        return readings;
    } catch (error) {
        console.error('Error generating regional heatmap data:', error);
        return [];
    }
}

/**
 * Fetch pollution data with fallback strategy
 * Tries multiple APIs in sequence
 */
export async function fetchPollutionData(
    location: string | { lat: number; lon: number }
): Promise<PollutionReading | null> {
    // Try AQICN first (most reliable)
    let data = await fetchAQICN(location);
    if (data) return data;

    // If location is coordinates, try OpenWeatherMap
    if (typeof location !== 'string') {
        data = await fetchOpenWeatherAirPollution(location);
        if (data) return data;

        // Try OpenAQ as last resort
        data = await fetchOpenAQ(location);
        if (data) return data;
    }

    return null;
}

/**
 * Fetch weather data from Open-Meteo (for correlation analysis)
 */
export async function fetchWeatherData(coordinates: {
    lat: number;
    lon: number;
}): Promise<{
    temperature: number;
    windSpeed: number;
    humidity: number;
    precipitation: number;
} | null> {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${coordinates.lat}&longitude=${coordinates.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation&timezone=auto`;
        const response = await axios.get(url);

        const current = response.data.current;

        return {
            temperature: current.temperature_2m,
            windSpeed: current.wind_speed_10m,
            humidity: current.relative_humidity_2m,
            precipitation: current.precipitation,
        };
    } catch (error) {
        console.error('Error fetching weather data:', error);
        return null;
    }
}

/**
 * Fetch historical weather data for pattern analysis
 */
export async function fetchHistoricalWeather(
    coordinates: { lat: number; lon: number },
    startDate: string,
    endDate: string
): Promise<any[] | null> {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${coordinates.lat}&longitude=${coordinates.lon}&start_date=${startDate}&end_date=${endDate}&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`;
        const response = await axios.get(url);

        return response.data.hourly;
    } catch (error) {
        console.error('Error fetching historical weather:', error);
        return null;
    }
}

/**
 * Fetch historical pollution data from AQICN (last 7 days)
 * Note: AQICN provides limited historical data in their free tier
 */
export async function fetchHistoricalPollution(
    location: string | { lat: number; lon: number },
    days: number = 7
): Promise<PollutionReading[]> {
    try {
        // For now, we'll simulate historical data by fetching current data
        // and creating synthetic historical points
        // In production, you'd use AQICN's historical API endpoint if available
        const currentData = await fetchPollutionData(location);

        if (!currentData) return [];

        const historicalReadings: PollutionReading[] = [];
        const now = new Date();

        // Generate synthetic historical data points (one per day)
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            date.setHours(12, 0, 0, 0); // Noon each day

            // Add some variance to make the data more realistic
            const variance = 1 + (Math.random() - 0.5) * 0.3; // ±15% variance

            historicalReadings.push({
                ...currentData,
                timestamp: date,
                aqi: Math.round(currentData.aqi * variance),
                pollutants: {
                    pm25: currentData.pollutants.pm25 * variance,
                    pm10: currentData.pollutants.pm10 * variance,
                    o3: currentData.pollutants.o3 * variance,
                    no2: currentData.pollutants.no2 * variance,
                    so2: currentData.pollutants.so2 * variance,
                    co: currentData.pollutants.co * variance,
                },
            });
        }

        return historicalReadings;
    } catch (error) {
        console.error('Error fetching historical pollution:', error);
        return [];
    }
}

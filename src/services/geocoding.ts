import axios from 'axios';
import type { NominatimResult } from '@/types/pollution.types';

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';

// Rate limiting: Nominatim requires max 1 request per second
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1000; // 1 second

/**
 * Rate limiter to respect Nominatim's usage policy
 */
async function rateLimit(): Promise<void> {
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTime;

    if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
        await new Promise(resolve =>
            setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest)
        );
    }

    lastRequestTime = Date.now();
}

/**
 * Search for a city/location by name
 */
export async function searchCity(query: string): Promise<NominatimResult[]> {
    try {
        await rateLimit();

        const response = await axios.get<NominatimResult[]>(`${NOMINATIM_BASE_URL}/search`, {
            params: {
                q: query,
                format: 'json',
                addressdetails: 1,
                limit: 5,
            },
            headers: {
                'User-Agent': 'AI-Pollution-Detection-App',
            },
        });

        return response.data;
    } catch (error) {
        console.error('Error searching city:', error);
        return [];
    }
}

/**
 * Reverse geocode coordinates to location name
 */
export async function reverseGeocode(coordinates: {
    lat: number;
    lon: number;
}): Promise<string> {
    try {
        await rateLimit();

        const response = await axios.get<NominatimResult>(`${NOMINATIM_BASE_URL}/reverse`, {
            params: {
                lat: coordinates.lat,
                lon: coordinates.lon,
                format: 'json',
                addressdetails: 1,
            },
            headers: {
                'User-Agent': 'AI-Pollution-Detection-App',
            },
        });

        const address = response.data.address;
        const city = address.city || address.town || address.village || '';
        const country = address.country || '';

        return city && country ? `${city}, ${country}` : response.data.display_name;
    } catch (error) {
        console.error('Error reverse geocoding:', error);
        return `${coordinates.lat.toFixed(2)}, ${coordinates.lon.toFixed(2)}`;
    }
}

/**
 * Get user's current location using browser geolocation API
 */
export function getCurrentLocation(): Promise<{
    lat: number;
    lon: number;
}> {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    lat: position.coords.latitude,
                    lon: position.coords.longitude,
                });
            },
            (error) => {
                reject(error);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000, // 5 minutes
            }
        );
    });
}

/**
 * Get major cities for global comparison
 */
export function getMajorCities(): Array<{
    name: string;
    country: string;
    coordinates: { lat: number; lon: number };
}> {
    return [
        { name: 'New Delhi', country: 'India', coordinates: { lat: 28.6139, lon: 77.2090 } },
        { name: 'Beijing', country: 'China', coordinates: { lat: 39.9042, lon: 116.4074 } },
        { name: 'Los Angeles', country: 'USA', coordinates: { lat: 34.0522, lon: -118.2437 } },
        { name: 'London', country: 'UK', coordinates: { lat: 51.5074, lon: -0.1278 } },
        { name: 'Paris', country: 'France', coordinates: { lat: 48.8566, lon: 2.3522 } },
        { name: 'Tokyo', country: 'Japan', coordinates: { lat: 35.6762, lon: 139.6503 } },
        { name: 'Mumbai', country: 'India', coordinates: { lat: 19.0760, lon: 72.8777 } },
        { name: 'Shanghai', country: 'China', coordinates: { lat: 31.2304, lon: 121.4737 } },
        { name: 'Dubai', country: 'UAE', coordinates: { lat: 25.2048, lon: 55.2708 } },
        { name: 'Singapore', country: 'Singapore', coordinates: { lat: 1.3521, lon: 103.8198 } },
        { name: 'Mexico City', country: 'Mexico', coordinates: { lat: 19.4326, lon: -99.1332 } },
        { name: 'São Paulo', country: 'Brazil', coordinates: { lat: -23.5505, lon: -46.6333 } },
        { name: 'Cairo', country: 'Egypt', coordinates: { lat: 30.0444, lon: 31.2357 } },
        { name: 'Bangkok', country: 'Thailand', coordinates: { lat: 13.7563, lon: 100.5018 } },
        { name: 'Sydney', country: 'Australia', coordinates: { lat: -33.8688, lon: 151.2093 } },
    ];
}

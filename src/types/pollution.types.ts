// Core pollution data types
export interface PollutionReading {
    id?: number;
    location: string;
    coordinates: {
        lat: number;
        lon: number;
    };
    timestamp: Date;
    aqi: number;
    category: AQICategory;
    pollutants: {
        pm25: number;
        pm10: number;
        o3: number;
        no2: number;
        so2: number;
        co: number;
    };
    source: 'aqicn' | 'openweather' | 'openaq';
}

// AQI Categories based on EPA standards
export type AQICategory =
    | 'good'
    | 'moderate'
    | 'unhealthy-sensitive'
    | 'unhealthy'
    | 'very-unhealthy'
    | 'hazardous';

export interface AQILevel {
    category: AQICategory;
    range: [number, number];
    color: string;
    textColor: string;
    description: string;
    healthMessage: string;
}

// User saved locations
export interface SavedLocation {
    id?: number;
    name: string;
    coordinates: {
        lat: number;
        lon: number;
    };
    alertThreshold: number;
    notificationsEnabled: boolean;
    isFavorite: boolean;
    addedAt: Date;
}

// AI Prediction types
export interface PredictionData {
    id?: number;
    location: string;
    coordinates: {
        lat: number;
        lon: number;
    };
    generatedAt: Date;
    hourly: HourlyPrediction[];
    daily: DailyPrediction[];
    explanation: string;
    confidence: number;
    patterns: PatternAnalysis[];
}

export interface HourlyPrediction {
    timestamp: Date;
    predictedAQI: number;
    category: AQICategory;
    temperature?: number;
    windSpeed?: number;
    humidity?: number;
}

export interface DailyPrediction {
    date: Date;
    minAQI: number;
    maxAQI: number;
    avgAQI: number;
    category: AQICategory;
    bestTimeForOutdoor: string;
    worstTimeForOutdoor: string;
}

export interface PatternAnalysis {
    type: 'rush-hour' | 'seasonal' | 'weather-correlation' | 'weekly-trend';
    description: string;
    confidence: number;
    data: number[];
}

// Health recommendations
export interface HealthRecommendation {
    id?: number;
    aqi: number;
    category: AQICategory;
    generalAdvice: string;
    outdoorActivity: 'safe' | 'moderate-risk' | 'high-risk' | 'avoid';
    maskRecommendation: boolean;
    vulnerableGroups: string[];
    activitySuggestions: ActivitySuggestion[];
}

export interface ActivitySuggestion {
    activity: string;
    timeOfDay: string;
    safety: 'safe' | 'caution' | 'avoid';
    reason: string;
}

// Gamification
export interface Achievement {
    id: string;
    name: string;
    description: string;
    icon: string;
    unlockedAt?: Date;
    progress: number;
    maxProgress: number;
}

export interface UserStats {
    totalDaysTracked: number;
    currentStreak: number;
    longestStreak: number;
    citiesTracked: number;
    totalDataPoints: number;
    achievements: Achievement[];
}

// API Response types
export interface AQICNResponse {
    status: string;
    data: {
        aqi: number;
        idx: number;
        city: {
            name: string;
            geo: [number, number];
        };
        iaqi: {
            pm25?: { v: number };
            pm10?: { v: number };
            o3?: { v: number };
            no2?: { v: number };
            so2?: { v: number };
            co?: { v: number };
        };
        time: {
            s: string;
            tz: string;
        };
    };
}

export interface OpenWeatherAirPollutionResponse {
    coord: {
        lon: number;
        lat: number;
    };
    list: Array<{
        main: {
            aqi: number;
        };
        components: {
            co: number;
            no: number;
            no2: number;
            o3: number;
            so2: number;
            pm2_5: number;
            pm10: number;
            nh3: number;
        };
        dt: number;
    }>;
}

export interface NominatimResult {
    place_id: number;
    lat: string;
    lon: string;
    display_name: string;
    address: {
        city?: string;
        town?: string;
        village?: string;
        county?: string;
        state?: string;
        country?: string;
    };
}

// Notification types
export interface NotificationSettings {
    enabled: boolean;
    dailySummary: boolean;
    spikeAlerts: boolean;
    thresholdExceeded: boolean;
    preferredTime: string;
}

export interface PollutionAlert {
    id?: number;
    location: string;
    aqi: number;
    threshold: number;
    timestamp: Date;
    read: boolean;
    type: 'spike' | 'threshold' | 'daily-summary';
}

// Image analysis
export interface ImageAnalysisResult {
    id?: number;
    imageUrl: string;
    uploadedAt: Date;
    detectedPollution: string[];
    severity: 'low' | 'medium' | 'high';
    sources: string[];
    educationalContent: string;
    recommendations: string[];
}

// Global comparison
export interface CityComparison {
    cityName: string;
    country: string;
    coordinates: {
        lat: number;
        lon: number;
    };
    currentAQI: number;
    category: AQICategory;
    rank: number;
    population?: number;
}

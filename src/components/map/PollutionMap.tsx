import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { usePollutionStore } from '@/store/pollutionStore';
import { usePollutionData } from '@/hooks/usePollutionData';
import { getAQIColor } from '@/utils/aqiCalculator';
import { Search, Navigation, Crosshair } from 'lucide-react';
import { searchCity } from '@/services/geocoding';
import HeatmapLayer from './HeatmapLayer';

// Fix for default marker icon
const icon = new Icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

const PollutionMap = () => {
    const currentLocation = usePollutionStore((state) => state.currentLocation);
    const setCurrentLocation = usePollutionStore((state) => state.setCurrentLocation);
    const [searchQuery, setSearchQuery] = useState('');
    const [mapCenter, setMapCenter] = useState<[number, number]>([40.7128, -74.0060]); // NY default

    useEffect(() => {
        if (currentLocation) {
            setMapCenter([currentLocation.lat, currentLocation.lon]);
        }
    }, [currentLocation]);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;

        const results = await searchCity(searchQuery);
        if (results.length > 0) {
            const first = results[0];
            const coords = {
                lat: parseFloat(first.lat),
                lon: parseFloat(first.lon),
            };
            setCurrentLocation(coords);
            setMapCenter([coords.lat, coords.lon]);
        }
    };

    const handleLocateMe = () => {
        const handleFallbackIPLocation = async (errorMessage: string) => {
            try {
                // Fallback to IP-based location if browser blocks GPS (common in Brave/Firefox)
                console.log('Native geolocation failed, falling back to IP location...');
                const response = await fetch('https://get.geojs.io/v1/ip/geo.json');
                if (!response.ok) throw new Error('IP Geolocation failed');

                const data = await response.json();
                const coords = {
                    lat: parseFloat(data.latitude),
                    lon: parseFloat(data.longitude),
                };

                setCurrentLocation(coords);
                setMapCenter([coords.lat, coords.lon]);
                // Optional: we can alert the user that it's an approximate IP location, or remain silent for seamless UX
                // alert(`Using approximate IP location. ${errorMessage}`);
            } catch (fallbackError) {
                console.error('IP Location fallback also failed:', fallbackError);
                alert(errorMessage); // Show original error if both methods fail
            }
        };

        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const coords = {
                        lat: position.coords.latitude,
                        lon: position.coords.longitude,
                    };
                    setCurrentLocation(coords);
                    setMapCenter([coords.lat, coords.lon]);
                },
                (error) => {
                    console.error('Error getting native location:', error);
                    let errorMessage = 'Could not get your exact location.';
                    switch (error.code) {
                        case error.PERMISSION_DENIED:
                            errorMessage = 'Location permission was denied by standard browser settings.';
                            break;
                        case error.POSITION_UNAVAILABLE:
                            errorMessage = 'Exact GPS information is unavailable right now.';
                            break;
                        case error.TIMEOUT:
                            errorMessage = 'The request to get your exact location timed out.';
                            break;
                    }
                    // Trigger the fallback
                    handleFallbackIPLocation(errorMessage);
                },
                {
                    enableHighAccuracy: false, // Desktop browsers often timeout when this is true
                    timeout: 8000,             // Lower timeout so the fallback triggers faster
                    maximumAge: 300000         // Allow up to 5 min old cached native location
                }
            );
        } else {
            handleFallbackIPLocation('Geolocation is not supported by your browser.');
        }
    };

    return (
        <div className="h-screen flex flex-col">
            {/* Search Bar */}
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
                <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search for a city..."
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                        />
                        <button
                            type="button"
                            onClick={handleLocateMe}
                            className="absolute right-24 top-1/2 -translate-y-1/2 p-2 text-gray-500 hover:text-brand-500 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-md transition-colors"
                            title="Locate Me"
                        >
                            <Navigation className="w-5 h-5" />
                        </button>
                        <button
                            type="submit"
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-brand-500 hover:bg-brand-600 text-white px-4 py-1.5 rounded-md transition-colors"
                        >
                            Search
                        </button>
                    </div>
                </form>
            </div>

            {/* Map */}
            <div className="flex-1">
                <MapContainer
                    center={mapCenter}
                    zoom={10}
                    style={{ height: '100%', width: '100%' }}
                    className="z-0"
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        zIndex={1}
                    />
                    <MapUpdater center={mapCenter} />

                    <HeatmapLayer show={true} />

                    {currentLocation && (
                        <Marker
                            position={[currentLocation.lat, currentLocation.lon]}
                            icon={icon}
                        >
                            <PopupContent coordinates={currentLocation} />
                        </Marker>
                    )}
                </MapContainer>

                {/* Floating Locate Me Button */}
                <button
                    onClick={handleLocateMe}
                    className="absolute bottom-6 left-6 z-[1000] bg-white dark:bg-gray-800 p-3 rounded-full shadow-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:text-brand-500 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                    title="Go to My Location"
                >
                    <Crosshair className="w-6 h-6" />
                </button>

                {/* Heatmap Legend */}
                <div className="absolute bottom-6 right-6 z-[1000] bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    <h4 className="font-semibold text-sm mb-2 text-gray-900 dark:text-gray-100">Thermal View AQI</h4>
                    <div className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300">
                        <div className="w-32 h-3 rounded-full bg-gradient-to-r from-[#00e400] via-[#ffff00] via-[#ff7e00] via-[#ff0000] to-[#8f3f97]"></div>
                    </div>
                    <div className="flex justify-between text-[10px] mt-1 text-gray-500 dark:text-gray-400">
                        <span>0 (Good)</span>
                        <span>300+ (Hazardous)</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Helper component to update map center
const MapUpdater = ({ center }: { center: [number, number] }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, map.getZoom());
    }, [center, map]);
    return null;
};

// Popup content component
const PopupContent = ({ coordinates }: { coordinates: { lat: number; lon: number } }) => {
    const { reading } = usePollutionData(coordinates);

    if (!reading) {
        return <Popup>Loading...</Popup>;
    }

    const color = getAQIColor(reading.aqi);

    return (
        <Popup>
            <div className="p-2">
                <div className="font-bold text-lg mb-2">{reading.location}</div>
                <div
                    className="text-3xl font-bold mb-2"
                    style={{ color }}
                >
                    AQI: {reading.aqi}
                </div>
                <div className="text-sm space-y-1">
                    <div>PM2.5: {reading.pollutants.pm25.toFixed(1)} µg/m³</div>
                    <div>PM10: {reading.pollutants.pm10.toFixed(1)} µg/m³</div>
                    <div>O3: {reading.pollutants.o3.toFixed(1)} ppb</div>
                </div>
            </div>
        </Popup>
    );
};

export default PollutionMap;

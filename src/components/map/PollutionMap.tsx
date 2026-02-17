import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { usePollutionStore } from '@/store/pollutionStore';
import { usePollutionData } from '@/hooks/usePollutionData';
import { getAQIColor, getAQICategory } from '@/utils/aqiCalculator';
import { Search, Navigation } from 'lucide-react';
import { searchCity } from '@/services/geocoding';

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
                    />
                    <MapUpdater center={mapCenter} />

                    {currentLocation && (
                        <Marker
                            position={[currentLocation.lat, currentLocation.lon]}
                            icon={icon}
                        >
                            <PopupContent coordinates={currentLocation} />
                        </Marker>
                    )}
                </MapContainer>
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

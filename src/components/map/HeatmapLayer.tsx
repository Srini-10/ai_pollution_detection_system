import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';
import { usePollutionStore } from '@/store/pollutionStore';
import { fetchRegionalPollution } from '@/services/pollutionAPI';

interface HeatmapLayerProps {
    show: boolean;
}

const HeatmapLayer = ({ show }: HeatmapLayerProps) => {
    const map = useMap();
    const heatLayerRef = useRef<any>(null);
    const currentLocation = usePollutionStore((state) => state.currentLocation);

    useEffect(() => {
        let isMounted = true;

        const loadHeatmapData = async () => {
            if (!show || !currentLocation) {
                if (heatLayerRef.current) {
                    map.removeLayer(heatLayerRef.current);
                    heatLayerRef.current = null;
                }
                return;
            }

            try {
                // Fetch regional data (currently uses synthetic fallback in API due to token issues)
                const readings = await fetchRegionalPollution(currentLocation, 50000, 150);

                if (!isMounted) return;

                // Format data for leaflet.heat: [lat, lng, intensity]
                const heatData = readings.map((r) => [
                    r.coordinates.lat,
                    r.coordinates.lon,
                    r.aqi, // Use true AQI intensity without artificially magnifying it
                ]);

                // Remove existing layer if any
                if (heatLayerRef.current) {
                    map.removeLayer(heatLayerRef.current);
                }

                // Configuration for the heatmap
                const heatOptions = {
                    radius: 60, // Increased radius for smoother gradient blending
                    blur: 40,
                    maxZoom: 14,
                    max: 500, // Adjusted max ceiling to show the full Good -> Hazardous spectrum cleanly
                    gradient: {
                        0.0: '#00e400', // Good (Green)
                        0.1: '#ffff00', // Moderate (Yellow)
                        0.3: '#ff7e00', // Unhealthy Sensitive (Orange)
                        0.5: '#ff0000', // Unhealthy (Red)
                        1.0: '#8f3f97', // Hazardous (Purple)
                    },
                };

                // Create and add the new heat layer
                // @ts-ignore - leaflet.heat types might be missing
                heatLayerRef.current = L.heatLayer(heatData, heatOptions).addTo(map);

            } catch (error) {
                console.error('Error rendering heatmap:', error);
            }
        };

        loadHeatmapData();

        return () => {
            isMounted = false;
            if (heatLayerRef.current) {
                map.removeLayer(heatLayerRef.current);
                heatLayerRef.current = null;
            }
        };
    }, [map, show, currentLocation]);

    return null;
};

export default HeatmapLayer;

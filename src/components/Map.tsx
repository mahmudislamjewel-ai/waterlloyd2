import { MapContainer, TileLayer, Circle, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';

// Fix for leaflet marker icons if needed, but we are using CircleMarker here
import L from 'leaflet';
L.Icon.Default.imagePath = 'https://unpkg.com/leaflet@1.9.4/dist/images/';

interface MapProps {
  data: any[];
}

function Recenter({ data }: { data: any[] }) {
  const map = useMap();
  useEffect(() => {
    if (data.length > 0) {
      // Find average lat/lon to center
      const avgLat = data.reduce((acc, curr) => acc + curr.lat, 0) / data.length;
      const avgLon = data.reduce((acc, curr) => acc + curr.lon, 0) / data.length;
      map.setView([avgLat, avgLon], map.getZoom());
    }
  }, [data, map]);
  return null;
}

export default function WorldMap({ data }: MapProps) {
  const getColor = (score: number) => {
    if (score < 34) return '#ef4444'; // Red mapping
    if (score < 67) return '#eab308'; // Yellow mapping
    return '#3b82f6'; // Blue mapping
  };

  return (
    <div className="w-full h-full rounded-[4px] overflow-hidden z-0 bg-[#f8f9fa]">
      <MapContainer center={[23.6850, 90.3563]} zoom={7} scrollWheelZoom={false} className="w-full h-full z-0 relative">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <Recenter data={data} />
        {data.map((point) => (
          <div key={point.id}>
             {/* Base fuzzy layer for heatmap feeling */}
             <Circle
               center={[point.lat, point.lon]}
               radius={250} // 250 meters outer glow
               pathOptions={{ stroke: false, fillColor: getColor(point.qualityScore), fillOpacity: 0.15 }}
             />
             <Circle
               center={[point.lat, point.lon]}
               radius={100} // 100 meters middle glow
               pathOptions={{ stroke: false, fillColor: getColor(point.qualityScore), fillOpacity: 0.3 }}
             />
             {/* Center core layer with exact 20m precision */}
             <Circle
               center={[point.lat, point.lon]}
               radius={20} // 20m exact precision
               pathOptions={{ stroke: false, fillColor: getColor(point.qualityScore), fillOpacity: 0.8 }}
             >
              <Popup>
                <div className="text-charcoal font-sans">
                  <p className="font-bold opacity-80 text-xl font-anton">User: {point.username}</p>
                  <p>Quality Score: {point.qualityScore}</p>
                  <p>pH: {point.ph}</p>
                  <p>TDS: {point.tds} ppm</p>
                  <p>Turbidity: {point.turbidity} NTU</p>
                  <p>Date: {new Date(point.timestamp).toLocaleString()}</p>
                </div>
              </Popup>
            </Circle>
          </div>
        ))}
      </MapContainer>
    </div>
  );
}

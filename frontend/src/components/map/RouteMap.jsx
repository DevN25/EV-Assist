import React, { useMemo } from 'react';
import Card from '../common/Card';
import { Navigation } from 'lucide-react';
import { MapContainer, TileLayer, Polyline, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Simple polyline decoder
const decodePolyline = (str, precision = 5) => {
  if (!str) return [];
  let index = 0, lat = 0, lng = 0, coordinates = [];
  let shift = 0, result = 0, byte = null;
  let latitude_change, longitude_change, factor = Math.pow(10, precision || 5);
  while (index < str.length) {
    byte = null; shift = 0; result = 0;
    do {
      byte = str.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    latitude_change = ((result & 1) ? ~(result >> 1) : (result >> 1));
    shift = result = 0;
    do {
      byte = str.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    longitude_change = ((result & 1) ? ~(result >> 1) : (result >> 1));
    lat += latitude_change;
    lng += longitude_change;
    coordinates.push([lat / factor, lng / factor]);
  }
  return coordinates;
};

// Create custom icons for origin/destination
const createDotIcon = (color) => L.divIcon({
  className: 'custom-map-icon',
  html: `<div style="width:12px;height:12px;background-color:${color};border-radius:50%;border:2px solid #050505;box-shadow:0 0 10px ${color}"></div>`,
  iconSize: [12, 12],
  iconAnchor: [6, 6]
});

const RouteMap = ({ routeData }) => {
  const decodedPath = useMemo(() => {
    return decodePolyline(routeData?.route?.overview_polyline?.points);
  }, [routeData]);

  const bounds = useMemo(() => {
    if (!routeData?.route?.bounds) return null;
    const { northeast, southwest } = routeData.route.bounds;
    return [[southwest.lat, southwest.lng], [northeast.lat, northeast.lng]];
  }, [routeData]);

  const originPos = decodedPath.length > 0 ? decodedPath[0] : null;
  const destPos = decodedPath.length > 0 ? decodedPath[decodedPath.length - 1] : null;

  return (
    <Card noPadding className="h-full min-h-[400px] bg-[#050505] relative overflow-hidden group border border-gray-800/50 rounded-xl shadow-[inset_0_0_80px_rgba(0,0,0,0.9)]">
      {/* Map Background Base */}
      <div className="absolute inset-0 bg-[#050505]"></div>
      
      {/* Leaflet Map Injection */}
      <div className="absolute inset-0 z-10 opacity-80 mix-blend-screen group-hover:opacity-100 transition-opacity duration-500">
        {bounds && decodedPath.length > 0 && (
          <MapContainer bounds={bounds} zoomControl={false} dragging={true} scrollWheelZoom={true} style={{ height: '100%', width: '100%', background: 'transparent' }}>
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://carto.com/">CartoDB</a>'
            />
            <Polyline positions={decodedPath} pathOptions={{ color: '#3B82F6', weight: 4, opacity: 0.8 }} />
            
            {originPos && <Marker position={originPos} icon={createDotIcon('#D1D5DB')} />}
            {destPos && <Marker position={destPos} icon={createDotIcon('#3B82F6')} />}
          </MapContainer>
        )}
      </div>

      <div className="absolute bottom-5 left-5 right-5 flex justify-between pointer-events-none z-20">
        <div className="bg-[#050505]/90 backdrop-blur-xl border border-gray-800/80 px-4 py-2.5 rounded shadow-2xl">
           <p className="text-[8px] text-gray-500 uppercase tracking-widest font-bold mb-0.5">Telemetry Status</p>
           <p className="text-white text-[10px] font-bold flex items-center tracking-wide"><Navigation size={10} className="text-primary mr-1.5" /> Intelligence Engine Online</p>
        </div>
      </div>
    </Card>
  );
};

export default RouteMap;

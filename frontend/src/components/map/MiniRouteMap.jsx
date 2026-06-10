import React, { useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const ResizeMap = () => {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 250);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
};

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
  html: `<div style="width:8px;height:8px;background-color:${color};border-radius:50%;border:1.5px solid #050505;box-shadow:0 0 8px ${color}"></div>`,
  iconSize: [8, 8],
  iconAnchor: [4, 4]
});

const MiniRouteMap = ({ route, summary }) => {
  const decodedPath = useMemo(() => {
    return decodePolyline(route?.overview_polyline?.points);
  }, [route]);

  const bounds = useMemo(() => {
    if (!route?.bounds) return null;
    const { northeast, southwest } = route.bounds;
    return [[southwest.lat, southwest.lng], [northeast.lat, northeast.lng]];
  }, [route]);

  const originPos = decodedPath.length > 0 ? decodedPath[0] : null;
  const destPos = decodedPath.length > 0 ? decodedPath[decodedPath.length - 1] : null;

  return (
    <div 
      className="relative w-full h-32 rounded-xl overflow-hidden border border-white/5 bg-[#0a0a0a] group-hover:border-primary/30 transition-colors"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      {/* Map Background Base */}
      <div className="absolute inset-0 bg-[#0a0a0a]"></div>
      
      {/* Leaflet Map Injection */}
      <div className="absolute inset-0 z-10 opacity-70 group-hover:opacity-100 transition-opacity duration-500">
        {bounds && decodedPath.length > 0 && (
          <MapContainer bounds={bounds} zoomControl={false} attributionControl={false} dragging={true} scrollWheelZoom={true} style={{ height: '100%', width: '100%', background: 'transparent' }}>
            <ResizeMap />
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png"
            />
            <Polyline positions={decodedPath} pathOptions={{ color: '#3B82F6', weight: 3, opacity: 0.9 }} />
            
            {originPos && <Marker position={originPos} icon={createDotIcon('#D1D5DB')} />}
            {destPos && <Marker position={destPos} icon={createDotIcon('#3B82F6')} />}
          </MapContainer>
        )}
      </div>

      {/* Glassy Floating Element for Summary (e.g. NH 44) */}
      <div className="absolute top-2 left-2 z-20 pointer-events-none">
        <div className="bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-lg shadow-lg">
           <p className="text-white text-xs font-bold tracking-wide truncate max-w-[200px]">{summary}</p>
        </div>
      </div>

    </div>
  );
};

export default MiniRouteMap;

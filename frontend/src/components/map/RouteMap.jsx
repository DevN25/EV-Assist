import React, { useMemo } from 'react';
import Card from '../common/Card';
import { Navigation, ExternalLink } from 'lucide-react';
import { MapContainer, TileLayer, Polyline, Marker, GeoJSON, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { openInGoogleMaps } from '../../utils/googleMapsUrl';
import indiaStates from '../../assets/india_states.json';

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

// Create custom icon for charging stops
const createChargerIcon = () => L.divIcon({
  className: 'custom-map-icon',
  html: `<div style="width:20px;height:20px;background:#F59E0B;border-radius:50%;border:2px solid #050505;box-shadow:0 0 12px rgba(245,158,11,0.8);display:flex;align-items:center;justify-content:center;color:#050505;font-size:11px;font-weight:900;">⚡</div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

// Create custom icon for activity stops (Coffee, Meal, Hotel, Rest)
const createActivityIcon = (type) => {
  const emoji = (type === 'COFFEE' || type === 'CAFE') ? '☕' : 
                (type === 'MEAL' || type === 'RESTAURANT') ? '🍽️' : 
                (type === 'HOTEL') ? '🏨' : '📍';
  return L.divIcon({
    className: 'custom-map-icon',
    html: `<div style="width:24px;height:24px;background:#3B82F6;border-radius:50%;border:2px solid #FFFFFF;box-shadow:0 0 14px rgba(59,130,246,0.9);display:flex;align-items:center;justify-content:center;font-size:12px;cursor:pointer;">${emoji}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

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

  // Extract all intermediate stops (charging + activities like coffee/meals)
  const mapStops = useMemo(() => {
    if (!routeData?.journey_plan) return [];
    return routeData.journey_plan
      .filter(s => s.stop_type !== 'START' && s.stop_type !== 'DESTINATION' && s.stop_type !== 'DRIVE')
      .map(s => {
        const lat = s.location?.latitude ?? s.location?.lat ?? s.charger?.location?.coordinates?.[1] ?? s.charger?.latitude ?? s.charger?.AddressInfo?.Latitude;
        const lng = s.location?.longitude ?? s.location?.lng ?? s.charger?.location?.coordinates?.[0] ?? s.charger?.longitude ?? s.charger?.AddressInfo?.Longitude;

        if (typeof lat === 'number' && typeof lng === 'number' && !isNaN(lat) && !isNaN(lng)) {
          const isActivity = s.stop_type !== 'CHARGING';
          const name = s.venue_name || s.reason || s.charger?.name || s.charger?.AddressInfo?.Title || 'Waypoint Stop';
          return {
            name,
            pos: [lat, lng],
            type: s.stop_type,
            isActivity,
            power: s.charger?.max_power_kw || s.charger?.power_capacity,
            duration: s.duration_minutes || s.charging_duration_minutes,
            step: s.step_number
          };
        }
        return null;
      })
      .filter(Boolean);
  }, [routeData]);

  return (
    <Card noPadding className="h-full min-h-[400px] bg-[#050505] relative overflow-hidden group border border-gray-800/50 rounded-xl shadow-[inset_0_0_80px_rgba(0,0,0,0.9)]">
      {/* Map Background Base */}
      <div className="absolute inset-0 bg-[#050505]"></div>
      
      {/* Leaflet Map Injection */}
      <div className="absolute inset-0 z-10 opacity-90 group-hover:opacity-100 transition-opacity duration-500">
        {bounds && decodedPath.length > 0 && (
          <MapContainer bounds={bounds} zoomControl={false} dragging={true} scrollWheelZoom={true} style={{ height: '100%', width: '100%', background: '#0a0a0a' }}>
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
              maxZoom={16}
              attribution='&copy; Esri &mdash; Esri, DeLorme, NAVTEQ'
            />
            {/* India State Borders */}
            <GeoJSON
              data={indiaStates}
              style={() => ({
                color: '#94A3B8',
                weight: 1.2,
                opacity: 0.65,
                dashArray: '4, 4',
                fillOpacity: 0
              })}
              interactive={false}
            />
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
              maxZoom={16}
            />
            <Polyline positions={decodedPath} pathOptions={{ color: '#3B82F6', weight: 4, opacity: 0.9 }} />
            
            {/* Stops along route (charging + activities) */}
            {mapStops.map((stop, idx) => (
              <Marker 
                key={idx} 
                position={stop.pos} 
                icon={stop.isActivity ? createActivityIcon(stop.type) : createChargerIcon()}
              >
                <Tooltip direction="top" offset={[0, -10]} opacity={0.95}>
                  <div className="bg-gray-900 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded shadow-lg border border-amber-500/40">
                    {stop.isActivity ? (
                      <div>
                        <span className="text-amber-400 font-bold block">
                          {stop.type === 'COFFEE' || stop.type === 'CAFE' ? '☕ Coffee Break' : 
                           stop.type === 'MEAL' ? '🍽️ Meal Stop' : '📍 Planned Stop'}
                        </span>
                        <span>{stop.name} {stop.duration ? `(${stop.duration}m)` : ''}</span>
                        {stop.power ? <span className="text-green-400 block text-[10px] mt-0.5">⚡ {stop.power} kW Charger</span> : null}
                      </div>
                    ) : (
                      <span>⚡ Charging Stop: {stop.name} {stop.power ? `(${stop.power} kW)` : ''}</span>
                    )}
                  </div>
                </Tooltip>
              </Marker>
            ))}

            {originPos && <Marker position={originPos} icon={createDotIcon('#D1D5DB')} />}
            {destPos && <Marker position={destPos} icon={createDotIcon('#3B82F6')} />}
          </MapContainer>
        )}
      </div>

      <div className="absolute bottom-5 left-5 right-5 flex justify-between items-center pointer-events-none z-20">
        <div className="bg-[#050505]/90 backdrop-blur-xl border border-gray-800/80 px-4 py-2.5 rounded shadow-2xl">
           <p className="text-[8px] text-gray-500 uppercase tracking-widest font-bold mb-0.5">Telemetry Status</p>
           <p className="text-white text-[10px] font-bold flex items-center tracking-wide"><Navigation size={10} className="text-primary mr-1.5" /> Intelligence Engine Online</p>
        </div>
        <button
           onClick={() => openInGoogleMaps(routeData)}
           className="pointer-events-auto bg-blue-600/90 hover:bg-blue-500 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center shadow-lg transition-transform active:scale-95"
           title="Open route in Google Maps"
        >
           <ExternalLink size={13} className="mr-1.5" /> Google Maps ↗
        </button>
      </div>
    </Card>
  );
};

export default RouteMap;

import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, CircleMarker, Tooltip, useMap } from 'react-leaflet';
import { locationsAPI, pathsAPI, savedRoutesAPI } from '../services/api';
import toast from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Search, MapPin, Navigation, ArrowRightLeft, X, ChevronUp, ChevronDown, Crosshair, Footprints, Clock, Save } from 'lucide-react';
import './pages.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

const pinSvg = (color, letter) => `<div style="position:relative;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.35));"><svg width="34" height="44" viewBox="0 0 34 44"><path d="M17 0C7.6 0 0 7.6 0 17c0 12 17 27 17 27s17-15 17-27C34 7.6 26.4 0 17 0z" fill="${color}"/><circle cx="17" cy="17" r="6" fill="white"/></svg><span style="position:absolute;top:9px;left:0;right:0;text-align:center;font-size:10px;font-weight:700;color:${color};">${letter}</span></div>`;

const startIcon = L.divIcon({ html: pinSvg('#16a34a', 'A'), iconSize: [34, 44], iconAnchor: [17, 44], popupAnchor: [0, -40] });
const endIcon = L.divIcon({ html: pinSvg('#dc2626', 'B'), iconSize: [34, 44], iconAnchor: [17, 44], popupAnchor: [0, -40] });
const userIcon = L.divIcon({ html: '<div style="width:20px;height:20px;background:#1d8eff;border-radius:50%;border:3px solid white;"></div>', iconSize: [20, 20], iconAnchor: [10, 10] });

const catColor = (type) => {
  const t = (type || '').toLowerCase();
  if (t.includes('hostel')) return '#db2777'; if (t.includes('medical')) return '#dc2626';
  if (t.includes('mosque') || t.includes('auditorium')) return '#7c3aed';
  if (t.includes('sports') || t.includes('ground')) return '#16a34a';
  if (t.includes('cafeteria') || t.includes('bank')) return '#2563eb';
  if (t.includes('gate') || t.includes('parking')) return '#f59e0b';
  if (t.includes('department') || t.includes('faculty') || t.includes('library')) return '#0891b2';
  if (t.includes('admin')) return '#6366f1'; return '#64748b';
};

const FitRoute = ({ route }) => {
  const map = useMap();
  useEffect(() => { if (route?.path?.length > 1) map.fitBounds(L.latLngBounds(route.path.map(p => [p.latitude, p.longitude])), { padding: [60, 60] }); }, [route, map]);
  return null;
};

export default function MapPage() {
  const [locations, setLocations] = useState([]);
  const [startId, setStartId] = useState('');
  const [endId, setEndId] = useState('');
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(false);
  const [userLoc, setUserLoc] = useState(null);
  const [minimized, setMinimized] = useState(false);
  const [startSearch, setStartSearch] = useState('');
  const [endSearch, setEndSearch] = useState('');
  const [startOpen, setStartOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);

  useEffect(() => { locationsAPI.getAll().then(r => setLocations(r.data.map(l => ({ ...l, poi_id: l.id, lat: l.latitude, lng: l.longitude, type: l.category })))).catch(() => toast.error('Cannot load locations')); }, []);

  const visible = useMemo(() => locations.filter(l => l.type !== 'junction'), [locations]);
  const startSuggestions = useMemo(() => startSearch ? visible.filter(l => l.name.toLowerCase().includes(startSearch.toLowerCase())).slice(0, 5) : [], [startSearch, visible]);
  const endSuggestions = useMemo(() => endSearch ? visible.filter(l => l.name.toLowerCase().includes(endSearch.toLowerCase())).slice(0, 5) : [], [endSearch, visible]);

  const startLoc = locations.find(l => l.id == startId);
  const endLoc = locations.find(l => l.id == endId);
  const polyline = useMemo(() => route?.path?.map(p => [p.latitude, p.longitude]) || [], [route]);
  const center = useMemo(() => userLoc ? [userLoc.lat, userLoc.lng] : [29.3780, 71.7550], [userLoc]);

  const handleRoute = async () => {
    if (!startId || !endId) return toast.error('Select both points');
    if (startId === endId) return toast.error('Start and destination must be different');
    setLoading(true); setRoute(null);
    try { const res = await pathsAPI.calculateRoute(startId, endId); setRoute(res.data)
     if (res.data?.path?.length > 1) {
      const map = document.querySelector('.leaflet-container')?._leaflet_id_;
      if (map) {
        const leafletMap = Object.values(window).find(v => v?._container?.classList?.contains('leaflet-container'));
        if (leafletMap) {
          leafletMap.fitBounds(
            L.latLngBounds(res.data.path.map(p => [p.latitude, p.longitude])), 
            { padding: [60, 60], animate: true, duration: 0.8 }
          );
        }
      }
    }
  }
  catch (err) { toast.error(err.response?.data?.error || 'Route failed'); }
  finally { setLoading(false); }
};

  const swapPoints = () => { const t = startId; setStartId(endId); setEndId(t); const ts = startSearch; setStartSearch(endSearch); setEndSearch(ts); };
  const saveRoute = async () => { if (!route) return; try { await savedRoutesAPI.create({ start_location: route.start_location?.id, end_location: route.end_location?.id, route_data: route }); toast.success('Route saved!'); } catch { toast.error('Save failed'); } };
  const locateMe = () => { navigator.geolocation?.getCurrentPosition(pos => setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy }), () => toast.error('Cannot access location'), { enableHighAccuracy: true }); };

  const selectStart = (p) => { setStartId(p.id); setStartSearch(p.name); setStartOpen(false); };
  const selectEnd = (p) => { setEndId(p.id); setEndSearch(p.name); setEndOpen(false); };

  return (
    <div className="map-wrapper">
      <MapContainer center={center} zoom={16} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
        <TileLayer url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}" attribution="&copy; Google" maxZoom={20} />

        {visible.map(p => (
          <CircleMarker key={p.id} center={[p.lat, p.lng]} radius={7} pathOptions={{ color: '#fff', weight: 2, fillColor: catColor(p.type), fillOpacity: 1 }}
            eventHandlers={{ click: () => { if (!startId) selectStart(p); else if (!endId && p.id != startId) selectEnd(p); } }}>
            <Tooltip direction="top" offset={[0, -8]} opacity={0.95}>
              <span style={{ color: catColor(p.type), fontWeight: 700, fontSize: 12 }}>{p.name}</span>
            </Tooltip>
            <Popup>
              <div className="map-popup">
                <div className="map-popup-name">{p.name}</div>
                <div className="map-popup-type">{p.type}</div>
                <div className="map-popup-actions">
                  <button className="map-popup-btn map-popup-btn-start" onClick={() => selectStart(p)}>Set Start</button>
                  <button className="map-popup-btn map-popup-btn-end" onClick={() => selectEnd(p)}>Set End</button>
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {startLoc && <Marker position={[startLoc.lat, startLoc.lng]} icon={startIcon}><Popup>START: {startLoc.name}</Popup></Marker>}
        {endLoc && <Marker position={[endLoc.lat, endLoc.lng]} icon={endIcon}><Popup>END: {endLoc.name}</Popup></Marker>}
{polyline.length > 1 && (
  <Polyline 
    positions={polyline} 
    pathOptions={{ 
      color: '#08b252', 
      weight: 5, 
      opacity: 0.9,
      className: 'animate-route route-glow'
    }} 
  />
)}        {userLoc && <><Circle center={[userLoc.lat, userLoc.lng]} radius={userLoc.accuracy} pathOptions={{ color: '#1d8eff', fillColor: '#1d8eff', fillOpacity: 0.1 }} /><Marker position={[userLoc.lat, userLoc.lng]} icon={userIcon} /></>}
        <FitRoute route={route} />
      </MapContainer>

      {/* SIDEBAR */}
      <div className={`map-sidebar ${minimized ? 'minimized' : ''}`}>
        <div className="map-sidebar-header" onClick={() => setMinimized(!minimized)}>
          <div className="map-sidebar-header-left">
            <div className="map-sidebar-icon"><Navigation size={18} /></div>
            <div className="map-sidebar-title">Plan Route</div>
          </div>
          <button className="map-sidebar-toggle">{minimized ? <ChevronDown size={16} /> : <ChevronUp size={16} />}</button>
        </div>
        <div className="map-sidebar-body">
          {/* Start field */}
          <div className="map-field">
            <div className="map-field-icon"><MapPin size={16} color="#16a34a" /></div>
            <input className="map-field-input" placeholder="Choose start point..." value={startSearch} onChange={e => { setStartSearch(e.target.value); setStartOpen(true); }} onFocus={() => setStartOpen(true)} onBlur={() => setTimeout(() => setStartOpen(false), 200)} />
            {startSearch && <button className="map-field-clear" onClick={() => { setStartId(''); setStartSearch(''); }}><X size={14} /></button>}
            {startOpen && startSuggestions.length > 0 && (
              <div className="map-suggestions">
                {startSuggestions.map(p => (
                  <div key={p.id} className="map-suggestion-item" onMouseDown={() => selectStart(p)}>
                    <div className="map-suggestion-dot" style={{ background: catColor(p.type) }} />
                    <div><div className="map-suggestion-name">{p.name}</div><div className="map-suggestion-type">{p.type}</div></div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Swap */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button className="map-btn-swap" onClick={swapPoints}><ArrowRightLeft size={16} /></button>
          </div>

          {/* End field */}
          <div className="map-field">
            <div className="map-field-icon"><MapPin size={16} color="#dc2626" /></div>
            <input className="map-field-input" placeholder="Choose destination..." value={endSearch} onChange={e => { setEndSearch(e.target.value); setEndOpen(true); }} onFocus={() => setEndOpen(true)} onBlur={() => setTimeout(() => setEndOpen(false), 200)} />
            {endSearch && <button className="map-field-clear" onClick={() => { setEndId(''); setEndSearch(''); }}><X size={14} /></button>}
            {endOpen && endSuggestions.length > 0 && (
              <div className="map-suggestions">
                {endSuggestions.map(p => (
                  <div key={p.id} className="map-suggestion-item" onMouseDown={() => selectEnd(p)}>
                    <div className="map-suggestion-dot" style={{ background: catColor(p.type) }} />
                    <div><div className="map-suggestion-name">{p.name}</div><div className="map-suggestion-type">{p.type}</div></div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="map-actions">
            <button className="map-btn map-btn-primary" onClick={handleRoute} disabled={loading}>
              <Search size={16} /> {loading ? 'Finding...' : 'Find Route'}
            </button>
          </div>

          {/* Route Result */}
          {route && (
            <div className="map-route-card">
              <div className="map-route-card-header">
                <span className="map-route-card-title">Route Found</span>
                <button className="map-route-save-btn" onClick={saveRoute}><Save size={12} /> Save</button>
              </div>
              <div className="map-route-stats">
                <div className="map-route-stat">
                  <div className="map-route-stat-label"><Footprints size={12} /> Distance</div>
                  <div className="map-route-stat-value">{route.total_distance}m</div>
                </div>
                <div className="map-route-stat">
                  <div className="map-route-stat-label"><Clock size={12} /> Walking</div>
                  <div className="map-route-stat-value">{route.estimated_time}</div>
                </div>
              </div>
              <div className="map-route-path">
                <MapPin size={14} color="#059669" /> {route.start_location?.name}
                <span style={{ margin: '0 4px' }}>→</span>
                <MapPin size={14} color="#dc2626" /> {route.end_location?.name}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* GPS button */}
      <button className="map-gps-btn" onClick={locateMe} title="My Location">
        <Crosshair size={20} />
      </button>

      {/* Bottom bar (when minimized) */}
      {route && minimized && (
        <div className="map-route-bar-bottom">
          <span>📏 <strong>{route.total_distance}m</strong></span>
          <span>⏱️ <strong>{route.estimated_time}</strong></span>
          <span>{route.start_location?.name} → {route.end_location?.name}</span>
        </div>
      )}
    </div>
  );
}
// src/components/maps/MapTab.jsx
import { useEffect, useRef, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { useTripStore } from '../../lib/store';
import { Hotel, Utensils, Landmark, MapPin, X } from 'lucide-react';

const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const LAYER_CONFIGS = {
  hotels: { type: 'lodging', label: 'Hotels', icon: Hotel, color: '#d4853a', emoji: '🏨' },
  restaurants: { type: 'restaurant', label: 'Restaurants', icon: Utensils, color: '#38bdf8', emoji: '🍽️' },
  attractions: { type: 'tourist_attraction', label: 'Attractions', icon: Landmark, color: '#a855f7', emoji: '🏛️' },
};

const isDemo = !GOOGLE_KEY || GOOGLE_KEY === 'your_google_maps_api_key';

export default function MapTab({ trip }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const [activeLayer, setActiveLayer] = useState('hotels');
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const { selectedPlace } = useTripStore();

  useEffect(() => {
    if (isDemo) return;
    initMap();
  }, []);

  useEffect(() => {
    if (selectedPlace && mapInstanceRef.current) {
      const loc = selectedPlace.geometry?.location;
      if (loc) mapInstanceRef.current.panTo(loc);
    }
  }, [selectedPlace]);

  const initMap = async () => {
    try {
      const loader = new Loader({ apiKey: GOOGLE_KEY, version: 'weekly', libraries: ['places'] });
      await loader.load();

      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ address: trip.destination }, (results, status) => {
        if (status !== 'OK') return;
        const loc = results[0].geometry.location;

        const map = new window.google.maps.Map(mapRef.current, {
          center: loc, zoom: 13,
          styles: DARK_MAP_STYLE,
          disableDefaultUI: false,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });
        mapInstanceRef.current = map;
        loadLayer('hotels', map, loc);
      });
    } catch (e) {
      console.error('Map init failed:', e);
    }
  };

  const loadLayer = (layer, map, center) => {
    setLoading(true);
    clearMarkers();
    const config = LAYER_CONFIGS[layer];
    const service = new window.google.maps.places.PlacesService(map || mapInstanceRef.current);

    const loc = center || mapInstanceRef.current?.getCenter();
    service.nearbySearch({ location: loc, radius: 5000, type: config.type }, (results, status) => {
      setLoading(false);
      if (status !== 'OK') return;
      setPlaces(results.slice(0, 20));

      results.slice(0, 20).forEach(place => {
        const marker = new window.google.maps.Marker({
          position: place.geometry.location,
          map: map || mapInstanceRef.current,
          title: place.name,
          icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: config.color,
            fillOpacity: 0.9,
            strokeColor: '#fff',
            strokeWeight: 2,
          },
        });
        marker.addListener('click', () => setSelected(place));
        markersRef.current.push(marker);
      });
    });
  };

  const clearMarkers = () => {
    markersRef.current.forEach(m => m.setMap(null));
    markersRef.current = [];
    setPlaces([]);
    setSelected(null);
  };

  const handleLayerChange = (layer) => {
    setActiveLayer(layer);
    if (mapInstanceRef.current) loadLayer(layer);
  };

  if (isDemo) {
    return (
      <div className="glass rounded-2xl border border-white/5 overflow-hidden">
        <div className="p-4 border-b border-white/5 glass-warm">
          <p className="text-sand-300 text-sm">
            🗺️ <strong>Map Preview — Demo Mode</strong><br />
            Add your <code className="bg-white/10 px-1 rounded">VITE_GOOGLE_MAPS_API_KEY</code> to enable live interactive maps with real hotel, restaurant, and attraction markers.
          </p>
        </div>
        <div className="h-[500px] flex items-center justify-center bg-gradient-to-br from-ocean-900/20 to-sand-900/20 relative">
          <div className="text-center">
            <div className="text-6xl mb-4 animate-float">🗺️</div>
            <p className="text-white font-display text-xl font-bold">{trip.destination}</p>
            <p className="text-white/50 text-sm mt-1">Interactive map coming soon with your API key</p>
          </div>
          {/* Fake markers */}
          {[{ top: '30%', left: '40%', emoji: '🏨' }, { top: '50%', left: '60%', emoji: '🍽️' }, { top: '45%', left: '35%', emoji: '🏛️' }].map((m, i) => (
            <div key={i} className="absolute" style={{ top: m.top, left: m.left }}>
              <div className="w-10 h-10 rounded-full glass border border-white/20 flex items-center justify-center text-xl animate-float" style={{ animationDelay: `${i * 0.8}s` }}>
                {m.emoji}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Layer Selector */}
      <div className="flex gap-2">
        {Object.entries(LAYER_CONFIGS).map(([key, config]) => (
          <button
            key={key}
            onClick={() => handleLayerChange(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
              activeLayer === key
                ? 'text-white border-transparent'
                : 'glass text-white/60 border-white/10 hover:text-white'
            }`}
            style={activeLayer === key ? { background: config.color + '30', borderColor: config.color + '50' } : {}}
          >
            <config.icon className="w-4 h-4" style={activeLayer === key ? { color: config.color } : {}} />
            {config.label}
            {loading && activeLayer === key && <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Map */}
        <div className="lg:col-span-2">
          <div ref={mapRef} className="w-full h-[500px] rounded-2xl overflow-hidden border border-white/5" />
        </div>

        {/* Place List */}
        <div className="space-y-2 max-h-[500px] overflow-y-auto">
          {places.map((place, i) => (
            <button
              key={place.place_id || i}
              onClick={() => {
                setSelected(place);
                if (mapInstanceRef.current) {
                  mapInstanceRef.current.panTo(place.geometry.location);
                  mapInstanceRef.current.setZoom(16);
                }
              }}
              className={`w-full text-left glass rounded-xl p-3 border transition-all hover:border-sand-500/30 ${
                selected?.place_id === place.place_id ? 'border-sand-500/50 bg-sand-500/5' : 'border-white/5'
              }`}
            >
              <div className="font-medium text-white text-sm line-clamp-1">{place.name}</div>
              {place.rating && (
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-amber-400 text-xs">★ {place.rating}</span>
                  <span className="text-white/30 text-xs">({place.user_ratings_total})</span>
                </div>
              )}
              <div className="flex items-center gap-1 mt-1 text-white/40 text-xs">
                <MapPin className="w-3 h-3" />
                <span className="line-clamp-1">{place.vicinity}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Selected Place Info */}
      {selected && (
        <div className="glass rounded-2xl p-4 border border-sand-500/20 flex items-start justify-between gap-4">
          <div>
            <h3 className="font-semibold text-white">{selected.name}</h3>
            <p className="text-white/50 text-sm mt-0.5">{selected.vicinity}</p>
            {selected.rating && (
              <div className="flex items-center gap-2 mt-2">
                <span className="text-amber-400 text-sm">★ {selected.rating}</span>
                {selected.price_level !== undefined && (
                  <span className="text-white/50 text-sm">{'$'.repeat(selected.price_level || 1)}</span>
                )}
              </div>
            )}
          </div>
          <button onClick={() => setSelected(null)} className="text-white/30 hover:text-white mt-1">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}

const DARK_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#1a1a2e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1a1a2e' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0e2240' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2d2d44' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#212a37' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#1d1d2e' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#2f3948' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#2d2d44' }] },
  { featureType: 'administrative.country', elementType: 'labels.text.fill', stylers: [{ color: '#9e9e9e' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#bdbdbd' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#153418' }] },
  { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#3C7A3D' }] },
];

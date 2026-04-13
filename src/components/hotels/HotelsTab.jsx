// src/components/hotels/HotelsTab.jsx
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader } from '@googlemaps/js-api-loader';
import { useTripStore } from '../../lib/store';
import { saveHotel, removeSavedHotel, getSavedHotels } from '../../lib/firestore';
import { useAuth } from '../../context/AuthContext';
import {
  Star, MapPin, Heart, HeartOff, Phone, Globe, Clock,
  ChevronDown, ChevronUp, Filter, SlidersHorizontal, DollarSign, Search, X
} from 'lucide-react';
import toast from 'react-hot-toast';

const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const PRICE_LABELS = ['Free', '$', '$$', '$$$', '$$$$'];
const PRICE_COLORS = ['text-white', 'text-forest-400', 'text-sand-400', 'text-orange-400', 'text-red-400'];

function StarRating({ rating, count }) {
  const stars = Math.round(rating * 2) / 2;
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map(i => (
          <Star
            key={i}
            className={`w-3.5 h-3.5 ${i <= Math.floor(stars) ? 'text-amber-400 fill-amber-400' : i - 0.5 === stars ? 'text-amber-400 fill-amber-400 opacity-60' : 'text-white/20'}`}
          />
        ))}
      </div>
      <span className="text-white/60 text-xs">({count?.toLocaleString() || '0'})</span>
    </div>
  );
}

function HotelCard({ hotel, isSaved, onToggleSave, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  const photo = hotel.photos?.[0]?.getUrl({ maxWidth: 400 });

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl overflow-hidden border border-white/5 hover:border-sand-500/20 transition-all card-hover"
    >
      {/* Image */}
      <div className="relative h-44 bg-gradient-to-br from-sand-900 to-ocean-900 overflow-hidden">
        {photo ? (
          <img src={photo} alt={hotel.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-5xl">🏨</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Price badge */}
        {hotel.price_level !== undefined && (
          <div className={`absolute top-3 left-3 glass px-2 py-1 rounded-lg text-xs font-bold ${PRICE_COLORS[hotel.price_level]}`}>
            {PRICE_LABELS[hotel.price_level]}
          </div>
        )}

        {/* Save button */}
        <button
          onClick={() => onToggleSave(hotel)}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            isSaved ? 'bg-red-500 text-white' : 'glass text-white/60 hover:text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
        </button>

        {/* Rating overlay */}
        {hotel.rating && (
          <div className="absolute bottom-3 left-3">
            <div className="flex items-center gap-1.5 glass px-2 py-1 rounded-lg">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="text-white text-sm font-bold">{hotel.rating}</span>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-white text-base leading-snug mb-1 line-clamp-2">{hotel.name}</h3>

        {hotel.rating && <StarRating rating={hotel.rating} count={hotel.user_ratings_total} />}

        <div className="flex items-start gap-1.5 mt-2 text-white/50 text-xs">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-sand-400" />
          <span className="line-clamp-2">{hotel.vicinity || hotel.formatted_address}</span>
        </div>

        {/* Expand */}
        <button
          onClick={() => setExpanded(v => !v)}
          className="mt-3 flex items-center gap-1 text-sand-400 text-xs font-medium hover:text-sand-300 transition-colors"
        >
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {expanded ? 'Less info' : 'More info'}
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-3 space-y-2 text-xs text-white/50 border-t border-white/5 pt-3">
                {hotel.formatted_phone_number && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-sand-400" />
                    <a href={`tel:${hotel.formatted_phone_number}`} className="hover:text-sand-400 transition-colors">
                      {hotel.formatted_phone_number}
                    </a>
                  </div>
                )}
                {hotel.website && (
                  <div className="flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-ocean-400" />
                    <a href={hotel.website} target="_blank" rel="noopener noreferrer" className="hover:text-ocean-400 transition-colors truncate">
                      {hotel.website.replace(/^https?:\/\//, '').split('/')[0]}
                    </a>
                  </div>
                )}
                {hotel.opening_hours && (
                  <div className="flex items-start gap-2">
                    <Clock className="w-3.5 h-3.5 text-forest-400 mt-0.5" />
                    <span className={hotel.opening_hours.open_now ? 'text-forest-400' : 'text-red-400'}>
                      {hotel.opening_hours.open_now ? 'Open now' : 'Closed'}
                    </span>
                  </div>
                )}
                {hotel.reviews?.[0] && (
                  <div className="mt-2 p-2 glass rounded-xl">
                    <p className="text-white/60 text-xs italic line-clamp-3">"{hotel.reviews[0].text}"</p>
                    <p className="text-white/30 text-xs mt-1">— {hotel.reviews[0].author_name}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => onSelect(hotel)}
          className="mt-3 w-full bg-sand-500/20 hover:bg-sand-500/30 text-sand-400 py-2 rounded-xl text-sm font-medium transition-all border border-sand-500/20"
        >
          View on Map
        </button>
      </div>
    </motion.div>
  );
}

export default function HotelsTab({ trip }) {
  const { user } = useAuth();
  const { hotels, setHotels, savedHotels, toggleSavedHotel, setMapCenter, setSelectedPlace } = useTripStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState({ minRating: 0, maxPrice: 4, search: '' });
  const [sortBy, setSortBy] = useState('rating');
  const [radius, setRadius] = useState(5000);
  const [savedList, setSavedList] = useState([]);
  const mapDivRef = useRef(null);
  const mapRef = useRef(null);

  const isDemo = !GOOGLE_KEY || GOOGLE_KEY === 'your_google_maps_api_key';

  useEffect(() => {
    if (user && trip?.id) {
      getSavedHotels(user.uid, trip.id).then(setSavedList);
    }
  }, [user, trip?.id]);

  const loadHotels = async () => {
    if (isDemo) {
      setHotels(DEMO_HOTELS);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const loader = new Loader({ apiKey: GOOGLE_KEY, version: 'weekly', libraries: ['places'] });
      await loader.load();

      if (!mapDivRef.current) return;
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ address: trip.destination }, (results, status) => {
        if (status !== 'OK') { setError('Could not locate destination'); setLoading(false); return; }
        const loc = results[0].geometry.location;
        setMapCenter({ lat: loc.lat(), lng: loc.lng() });

        const map = new window.google.maps.Map(mapDivRef.current, { center: loc, zoom: 13 });
        mapRef.current = map;

        const service = new window.google.maps.places.PlacesService(map);
        service.nearbySearch({ location: loc, radius, type: 'lodging' }, (results, status) => {
          setLoading(false);
          if (status === 'OK') {
            const detailed = results.slice(0, 20);
            // Get details for top 5
            const withDetails = [];
            let count = 0;
            detailed.slice(0, 5).forEach(place => {
              service.getDetails({
                placeId: place.place_id,
                fields: ['name', 'rating', 'photos', 'price_level', 'formatted_address',
                  'vicinity', 'website', 'formatted_phone_number', 'opening_hours',
                  'reviews', 'user_ratings_total', 'geometry', 'types']
              }, (detail, dStatus) => {
                withDetails.push(dStatus === 'OK' ? { ...place, ...detail } : place);
                count++;
                if (count === Math.min(5, detailed.length)) {
                  setHotels([...withDetails, ...detailed.slice(5)]);
                }
              });
            });
            if (detailed.length <= 5) setHotels(detailed);
          } else {
            setError('No hotels found. Try expanding the search radius.');
          }
        });
      });
    } catch (e) {
      setError('Failed to load hotels: ' + e.message);
      setLoading(false);
    }
  };

  useEffect(() => { loadHotels(); }, [trip?.destination]);

  const handleToggleSave = async (hotel) => {
    const isSaved = savedList.some(h => h.place_id === hotel.place_id);
    if (isSaved) {
      await removeSavedHotel(user.uid, trip.id, hotel.place_id);
      setSavedList(l => l.filter(h => h.place_id !== hotel.place_id));
      toast.success('Removed from saved');
    } else {
      await saveHotel(user.uid, trip.id, hotel);
      setSavedList(l => [...l, hotel]);
      toast.success('Hotel saved! ❤️');
    }
  };

  const filtered = hotels
    .filter(h => {
      if (filter.minRating && h.rating < filter.minRating) return false;
      if (h.price_level !== undefined && h.price_level > filter.maxPrice) return false;
      if (filter.search && !h.name?.toLowerCase().includes(filter.search.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      if (sortBy === 'price_asc') return (a.price_level || 0) - (b.price_level || 0);
      if (sortBy === 'price_desc') return (b.price_level || 0) - (a.price_level || 0);
      return 0;
    });

  return (
    <div>
      {isDemo && (
        <div className="glass-warm rounded-2xl p-4 border border-sand-500/20 mb-6 text-sm text-sand-300">
          ⚠️ <strong>Demo Mode:</strong> Add your <code className="bg-white/10 px-1 rounded">VITE_GOOGLE_MAPS_API_KEY</code> to <code className="bg-white/10 px-1 rounded">.env.local</code> to load real hotels for {trip.destination}.
        </div>
      )}

      {/* Filters */}
      <div className="glass rounded-2xl p-4 border border-white/5 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              value={filter.search}
              onChange={e => setFilter(f => ({ ...f, search: e.target.value }))}
              placeholder="Search hotels..."
              className="input-field pl-9 py-2 text-sm"
            />
          </div>

          <select
            value={filter.minRating}
            onChange={e => setFilter(f => ({ ...f, minRating: Number(e.target.value) }))}
            className="input-field w-36 py-2 text-sm"
          >
            <option value={0}>Any Rating</option>
            <option value={3}>3+ Stars</option>
            <option value={4}>4+ Stars</option>
            <option value={4.5}>4.5+ Stars</option>
          </select>

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="input-field w-36 py-2 text-sm"
          >
            <option value="rating">Top Rated</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
          </select>

          <select
            value={radius}
            onChange={e => { setRadius(Number(e.target.value)); loadHotels(); }}
            className="input-field w-36 py-2 text-sm"
          >
            <option value={2000}>2 km radius</option>
            <option value={5000}>5 km radius</option>
            <option value={10000}>10 km radius</option>
            <option value={20000}>20 km radius</option>
          </select>
        </div>
      </div>

      {/* Hidden map div for Places API */}
      <div ref={mapDivRef} className="hidden" />

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="glass rounded-2xl overflow-hidden border border-white/5">
              <div className="h-44 shimmer" />
              <div className="p-4 space-y-2">
                <div className="h-4 shimmer rounded" />
                <div className="h-3 shimmer rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="text-center py-12">
          <div className="text-4xl mb-3">🏨</div>
          <p className="text-white/50 mb-4">{error}</p>
          <button onClick={loadHotels} className="bg-sand-500 hover:bg-sand-600 text-white px-4 py-2 rounded-xl text-sm">
            Retry
          </button>
        </div>
      )}

      {/* Results */}
      {!loading && !error && (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-white/50 text-sm">{filtered.length} hotels found near {trip.destination}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((hotel, i) => (
              <HotelCard
                key={hotel.place_id || i}
                hotel={hotel}
                isSaved={savedList.some(h => h.place_id === hotel.place_id)}
                onToggleSave={handleToggleSave}
                onSelect={(h) => setSelectedPlace(h)}
              />
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-white/40">No hotels match your filters</div>
          )}
        </>
      )}
    </div>
  );
}

// Demo data when no API key
const DEMO_HOTELS = [
  { place_id: '1', name: 'The Grand Palace Hotel', rating: 4.8, user_ratings_total: 2341, price_level: 3, vicinity: 'City Centre, near main attractions', photos: [], opening_hours: { open_now: true } },
  { place_id: '2', name: 'Sunset Beach Resort', rating: 4.6, user_ratings_total: 1876, price_level: 4, vicinity: 'Beachfront Boulevard', photos: [], opening_hours: { open_now: true } },
  { place_id: '3', name: 'Budget Inn Express', rating: 3.9, user_ratings_total: 654, price_level: 1, vicinity: 'Downtown District', photos: [], opening_hours: { open_now: true } },
  { place_id: '4', name: 'Boutique Garden Hotel', rating: 4.5, user_ratings_total: 987, price_level: 2, vicinity: 'Old Town Quarter', photos: [], opening_hours: { open_now: false } },
  { place_id: '5', name: 'Sky Tower Suites', rating: 4.7, user_ratings_total: 3210, price_level: 4, vicinity: 'Business District, Floor 40+', photos: [], opening_hours: { open_now: true } },
  { place_id: '6', name: 'Hostel & Co.', rating: 4.2, user_ratings_total: 432, price_level: 0, vicinity: 'Backpacker Lane, Cultural Quarter', photos: [], opening_hours: { open_now: true } },
  { place_id: '7', name: 'Heritage Manor', rating: 4.4, user_ratings_total: 765, price_level: 3, vicinity: 'Historic District', photos: [], opening_hours: { open_now: true } },
  { place_id: '8', name: 'Eco Lodge & Spa', rating: 4.6, user_ratings_total: 543, price_level: 2, vicinity: 'Nature Reserve Entrance', photos: [], opening_hours: { open_now: true } },
];

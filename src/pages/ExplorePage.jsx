// src/pages/ExplorePage.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { POPULAR_DESTINATIONS } from '../lib/api';
import { Search, Compass, ArrowRight, Filter, Globe } from 'lucide-react';

const TAGS = ['All', 'Beach', 'Culture', 'Adventure', 'Romance', 'City', 'Island', 'Nature', 'Luxury', 'History'];

const DEST_IMAGES = {
  Paris: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=600&q=80',
  Tokyo: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=80',
  Bali: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80',
  'New York': 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=600&q=80',
  Santorini: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=600&q=80',
  Dubai: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80',
  Maldives: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600&q=80',
  Rome: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&q=80',
  Bangkok: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=600&q=80',
  'Cape Town': 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=600&q=80',
  Goa: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80',
  Kyoto: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600&q=80',
};

export default function ExplorePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('All');

  const filtered = POPULAR_DESTINATIONS.filter(d => {
    const matchSearch = !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.country.toLowerCase().includes(search.toLowerCase());
    const matchTag = activeTag === 'All' || d.tag === activeTag;
    return matchSearch && matchTag;
  });

  const handlePlan = (dest) => {
    if (user) {
      navigate(`/plan?dest=${dest.name}`);
    } else {
      navigate(`/auth?mode=signup&redirect=/plan&dest=${dest.name}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d1a]">
      <div className="noise-overlay" />

      {/* Header */}
      <div className={`sticky top-0 z-40 glass border-b border-white/5 px-6 py-4 ${user ? 'pt-20' : ''}`}>
        {!user && (
          <div className="flex items-center justify-between mb-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sand-400 to-sand-600 flex items-center justify-center">
                <Compass className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-lg gradient-text">Wanderlust</span>
            </Link>
            <Link to="/auth" className="bg-sand-500 hover:bg-sand-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all">
              Sign In
            </Link>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search destinations..."
              className="input-field pl-9"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
            {TAGS.map(tag => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag)}
                className={`px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  activeTag === tag
                    ? 'bg-sand-500 text-white'
                    : 'glass text-white/60 hover:text-white border border-white/10'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-3xl font-bold text-white flex items-center gap-2">
            <Globe className="w-7 h-7 text-sand-400" />
            Explore Destinations
          </h1>
          <span className="text-white/40 text-sm">{filtered.length} places</span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((dest, i) => (
            <motion.div
              key={dest.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="group glass rounded-2xl overflow-hidden border border-white/5 card-hover"
            >
              {/* Image */}
              <div className="relative h-48 overflow-hidden">
                {DEST_IMAGES[dest.name] ? (
                  <img
                    src={DEST_IMAGES[dest.name]}
                    alt={dest.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-sand-900 to-ocean-900">
                    <span className="text-6xl">{dest.emoji}</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-4">
                  <h2 className="font-display text-xl font-bold text-white">{dest.name}</h2>
                  <p className="text-white/60 text-sm">{dest.country}</p>
                </div>
                <div className="absolute top-3 right-3">
                  <span className="badge glass border border-white/20 text-white text-xs">{dest.tag}</span>
                </div>
              </div>

              {/* Action */}
              <div className="p-4 flex items-center justify-between">
                <div className="text-2xl">{dest.emoji}</div>
                <button
                  onClick={() => handlePlan(dest)}
                  className="flex items-center gap-1.5 bg-sand-500/20 hover:bg-sand-500 text-sand-400 hover:text-white px-4 py-2 rounded-xl text-sm font-medium transition-all border border-sand-500/30 hover:border-transparent"
                >
                  Plan Trip <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16">
            <div className="text-5xl mb-3">🌍</div>
            <p className="text-white/50">No destinations match your search</p>
          </div>
        )}
      </div>
    </div>
  );
}

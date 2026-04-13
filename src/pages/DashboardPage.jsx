// src/pages/DashboardPage.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { subscribeToTrips, deleteTrip } from '../lib/firestore';
import {
  Plus, Map, Calendar, Users, DollarSign, Trash2,
  ArrowRight, Globe, Clock, CheckCircle2, Plane
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUS_CONFIG = {
  planning: { label: 'Planning', color: 'text-sand-400 bg-sand-400/10 border-sand-400/30' },
  booked: { label: 'Booked', color: 'text-ocean-400 bg-ocean-400/10 border-ocean-400/30' },
  completed: { label: 'Completed', color: 'text-forest-400 bg-forest-400/10 border-forest-400/30' },
};

const JOURNEY_EMOJIS = {
  adventure: '🏔️', relaxation: '🌴', cultural: '🏛️',
  honeymoon: '💑', family: '👨‍👩‍👧‍👦', business: '💼', solo: '🧳'
};

export default function DashboardPage() {
  const { user, userProfile } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToTrips(user.uid, (data) => {
      setTrips(data);
      setLoading(false);
    });
    return unsub;
  }, [user]);

  const handleDelete = async (tripId, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this trip?')) return;
    await deleteTrip(tripId);
    toast.success('Trip deleted');
  };

  const upcoming = trips.filter(t => t.status !== 'completed');
  const completed = trips.filter(t => t.status === 'completed');
  const totalBudget = trips.reduce((s, t) => s + (Number(t.budget) || 0), 0);

  const stats = [
    { label: 'Total Trips', value: trips.length, icon: Globe, color: 'from-sand-400 to-sand-600' },
    { label: 'Upcoming', value: upcoming.length, icon: Plane, color: 'from-ocean-400 to-ocean-600' },
    { label: 'Completed', value: completed.length, icon: CheckCircle2, color: 'from-forest-400 to-forest-600' },
    { label: 'Total Budget', value: `$${totalBudget.toLocaleString()}`, icon: DollarSign, color: 'from-dusk-400 to-dusk-600' },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="min-h-screen pt-16 bg-[#0d0d1a]">
      <div className="noise-overlay" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-display text-4xl font-bold text-white">
            {greeting}, {user?.displayName?.split(' ')[0] || 'Explorer'} 👋
          </h1>
          <p className="text-white/50 mt-1">Where are you heading next?</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-5 border border-white/5 card-hover"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <div className="font-display text-2xl font-bold text-white">{stat.value}</div>
              <div className="text-white/50 text-sm mt-0.5">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Plan new trip CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-warm rounded-2xl p-6 mb-8 border border-sand-500/20 flex items-center justify-between"
        >
          <div>
            <h2 className="text-white font-semibold text-lg">Ready for your next adventure?</h2>
            <p className="text-white/50 text-sm mt-0.5">Plan a new trip in minutes with our smart planner</p>
          </div>
          <Link
            to="/plan"
            className="flex items-center gap-2 bg-sand-500 hover:bg-sand-600 text-white px-5 py-3 rounded-xl font-semibold transition-all hover:scale-105 flex-shrink-0"
          >
            <Plus className="w-4 h-4" /> New Trip
          </Link>
        </motion.div>

        {/* Trips */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="glass rounded-2xl h-48 shimmer" />
            ))}
          </div>
        ) : trips.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="text-6xl mb-4">🗺️</div>
            <h3 className="font-display text-2xl text-white mb-2">No trips yet</h3>
            <p className="text-white/50 mb-6">Start planning your first adventure!</p>
            <Link
              to="/plan"
              className="inline-flex items-center gap-2 bg-sand-500 hover:bg-sand-600 text-white px-6 py-3 rounded-xl font-semibold transition-all"
            >
              <Plus className="w-4 h-4" /> Plan Your First Trip
            </Link>
          </motion.div>
        ) : (
          <>
            {upcoming.length > 0 && (
              <>
                <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
                  <Plane className="w-5 h-5 text-sand-400" /> Upcoming Trips
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                  {upcoming.map((trip, i) => (
                    <TripCard key={trip.id} trip={trip} i={i} onDelete={handleDelete} navigate={navigate} />
                  ))}
                </div>
              </>
            )}

            {completed.length > 0 && (
              <>
                <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-forest-400" /> Past Trips
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {completed.map((trip, i) => (
                    <TripCard key={trip.id} trip={trip} i={i} onDelete={handleDelete} navigate={navigate} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function TripCard({ trip, i, onDelete, navigate }) {
  const cfg = STATUS_CONFIG[trip.status] || STATUS_CONFIG.planning;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.05 }}
      onClick={() => navigate(`/trip/${trip.id}`)}
      className="glass rounded-2xl overflow-hidden border border-white/5 card-hover cursor-pointer group"
    >
      {/* Image/Header */}
      <div className="relative h-36 bg-gradient-to-br from-sand-900 to-ocean-900 flex items-center justify-center overflow-hidden">
        {trip.coverImage ? (
          <img src={trip.coverImage} alt="" className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
        ) : (
          <div className="text-5xl">{JOURNEY_EMOJIS[trip.journeyType] || '✈️'}</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute top-3 right-3 flex gap-2">
          <span className={`badge border ${cfg.color} text-xs`}>{cfg.label}</span>
        </div>
        <div className="absolute bottom-3 left-4">
          <h3 className="font-display text-lg font-bold text-white">{trip.destination}</h3>
          <p className="text-white/60 text-xs">{trip.country || ''}</p>
        </div>
      </div>

      {/* Details */}
      <div className="p-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-white/60">
            <Calendar className="w-3.5 h-3.5 text-sand-400 flex-shrink-0" />
            <span className="truncate">
              {trip.startDate ? format(new Date(trip.startDate), 'MMM d') : '—'}
              {trip.days ? ` · ${trip.days}d` : ''}
            </span>
          </div>
          <div className="flex items-center gap-2 text-white/60">
            <Users className="w-3.5 h-3.5 text-ocean-400 flex-shrink-0" />
            <span className="truncate capitalize">{trip.groupType || '—'}</span>
          </div>
          <div className="flex items-center gap-2 text-white/60">
            <DollarSign className="w-3.5 h-3.5 text-forest-400 flex-shrink-0" />
            <span>${Number(trip.budget || 0).toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2 text-white/60">
            <Map className="w-3.5 h-3.5 text-dusk-400 flex-shrink-0" />
            <span className="capitalize truncate">{trip.journeyType || '—'}</span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
          <button
            onClick={(e) => onDelete(trip.id, e)}
            className="text-white/20 hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <span className="flex items-center gap-1 text-sand-400 text-xs font-medium group-hover:gap-2 transition-all">
            View Details <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </motion.div>
  );
}

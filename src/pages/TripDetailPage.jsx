// src/pages/TripDetailPage.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getTripById, updateTrip } from '../lib/firestore';
import { useTripStore } from '../lib/store';
import {
  Map, Calendar, DollarSign, Package, Cloud, Star,
  Edit, ArrowLeft, Hotel, Utensils, Landmark, CheckSquare
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import HotelsTab from '../components/hotels/HotelsTab';
import ItineraryTab from '../components/planner/ItineraryTab';
import BudgetTab from '../components/dashboard/BudgetTab';
import PackingTab from '../components/dashboard/PackingTab';
import WeatherTab from '../components/weather/WeatherTab';
import MapTab from '../components/maps/MapTab';

const TABS = [
  { id: 'hotels', label: 'Hotels', icon: Hotel },
  { id: 'map', label: 'Map', icon: Map },
  { id: 'itinerary', label: 'Itinerary', icon: Calendar },
  { id: 'budget', label: 'Budget', icon: DollarSign },
  { id: 'packing', label: 'Packing', icon: Package },
  { id: 'weather', label: 'Weather', icon: Cloud },
];

const STATUS_OPTIONS = ['planning', 'booked', 'completed'];
const JOURNEY_EMOJIS = {
  adventure: '🏔️', relaxation: '🌴', cultural: '🏛️', honeymoon: '💑',
  foodie: '🍜', wildlife: '🦁', city: '🏙️', luxury: '✨', business: '💼', solo: '🧳'
};

export default function TripDetailPage() {
  const { tripId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('hotels');
  const { setCurrentTrip } = useTripStore();

  useEffect(() => {
    getTripById(tripId).then(data => {
      if (!data || data.userId !== user?.uid) {
        navigate('/dashboard');
        return;
      }
      setTrip(data);
      setCurrentTrip(data);
      setLoading(false);
    });
  }, [tripId]);

  const handleStatusChange = async (status) => {
    await updateTrip(tripId, { status });
    setTrip(t => ({ ...t, status }));
    toast.success(`Trip marked as ${status}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center bg-[#0d0d1a]">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-sand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/50">Loading your trip...</p>
        </div>
      </div>
    );
  }

  const startDate = trip.startDate ? new Date(trip.startDate) : null;
  const endDate = trip.endDate ? new Date(trip.endDate) : null;
  const emoji = JOURNEY_EMOJIS[trip.journeyType] || '✈️';

  const statusColors = {
    planning: 'text-sand-400 bg-sand-400/10 border-sand-400/20',
    booked: 'text-ocean-400 bg-ocean-400/10 border-ocean-400/20',
    completed: 'text-forest-400 bg-forest-400/10 border-forest-400/20',
  };

  return (
    <div className="min-h-screen pt-16 bg-[#0d0d1a]">
      <div className="noise-overlay" />

      {/* Hero Header */}
      <div className="relative bg-gradient-to-b from-sand-900/30 to-transparent border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          {/* Top row */}
          <div className="flex items-center justify-between mb-4">
            <Link to="/dashboard" className="flex items-center gap-2 text-white/50 hover:text-white text-sm transition-colors">
              <ArrowLeft className="w-4 h-4" /> Dashboard
            </Link>
            <div className="flex items-center gap-3">
              {/* Status Selector */}
              <select
                value={trip.status || 'planning'}
                onChange={e => handleStatusChange(e.target.value)}
                className={`glass border rounded-xl px-3 py-1.5 text-sm font-medium capitalize cursor-pointer outline-none ${statusColors[trip.status] || statusColors.planning}`}
              >
                {STATUS_OPTIONS.map(s => (
                  <option key={s} value={s} className="bg-[#1a1a35] text-white capitalize">{s}</option>
                ))}
              </select>
              <Link
                to={`/plan/${tripId}`}
                className="flex items-center gap-2 glass hover:glass-warm border border-white/10 hover:border-sand-500/30 px-3 py-1.5 rounded-xl text-sm text-white/70 hover:text-white transition-all"
              >
                <Edit className="w-3.5 h-3.5" /> Edit
              </Link>
            </div>
          </div>

          {/* Trip Info */}
          <div className="flex items-start gap-4">
            <div className="text-5xl">{emoji}</div>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
                {trip.destination}
              </h1>
              <div className="flex flex-wrap items-center gap-4 mt-2">
                {startDate && (
                  <span className="flex items-center gap-1.5 text-white/50 text-sm">
                    <Calendar className="w-3.5 h-3.5 text-sand-400" />
                    {format(startDate, 'MMM d')} – {endDate ? format(endDate, 'MMM d, yyyy') : '?'}
                  </span>
                )}
                {trip.days > 0 && (
                  <span className="text-sand-400 text-sm font-medium">{trip.days} days</span>
                )}
                {trip.groupType && (
                  <span className="text-white/50 text-sm capitalize">{trip.groupType}</span>
                )}
                {trip.budget && (
                  <span className="flex items-center gap-1 text-forest-400 text-sm">
                    <DollarSign className="w-3.5 h-3.5" />
                    {trip.currency || 'USD'} {Number(trip.budget).toLocaleString()} budget
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-16 z-30 bg-[#0d0d1a]/95 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex gap-1 overflow-x-auto scrollbar-none py-1">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-sand-500/20 text-sand-400 border border-sand-500/30'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'hotels' && <HotelsTab trip={trip} />}
          {activeTab === 'map' && <MapTab trip={trip} />}
          {activeTab === 'itinerary' && <ItineraryTab trip={trip} />}
          {activeTab === 'budget' && <BudgetTab trip={trip} />}
          {activeTab === 'packing' && <PackingTab trip={trip} />}
          {activeTab === 'weather' && <WeatherTab trip={trip} />}
        </motion.div>
      </div>
    </div>
  );
}

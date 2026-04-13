// src/components/planner/ItineraryTab.jsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTripStore } from '../../lib/store';
import { saveItinerary, getItinerary } from '../../lib/firestore';
import {
  Plus, Trash2, Save, Clock, MapPin, Camera, Utensils,
  Hotel, Landmark, ShoppingBag, Car, Sun, Moon, Edit3, Check, X
} from 'lucide-react';
import toast from 'react-hot-toast';

const ACTIVITY_TYPES = [
  { value: 'sightseeing', label: 'Sightseeing', icon: Camera, color: 'text-sand-400' },
  { value: 'food', label: 'Food & Dining', icon: Utensils, color: 'text-orange-400' },
  { value: 'hotel', label: 'Accommodation', icon: Hotel, color: 'text-ocean-400' },
  { value: 'attraction', label: 'Attraction', icon: Landmark, color: 'text-dusk-400' },
  { value: 'shopping', label: 'Shopping', icon: ShoppingBag, color: 'text-forest-400' },
  { value: 'transport', label: 'Transport', icon: Car, color: 'text-white/60' },
  { value: 'other', label: 'Other', icon: Sun, color: 'text-yellow-400' },
];

const TIMES_OF_DAY = ['Morning', 'Afternoon', 'Evening', 'Night'];

function ActivityIcon({ type, className }) {
  const config = ACTIVITY_TYPES.find(a => a.value === type) || ACTIVITY_TYPES[0];
  return <config.icon className={`${className} ${config.color}`} />;
}

function ActivityItem({ activity, dayIndex, actIndex, onRemove }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(activity.name);
  const { itinerary, setItinerary } = useTripStore();

  const save = () => {
    const updated = itinerary.map((day, di) => {
      if (di !== dayIndex) return day;
      return {
        ...day,
        activities: day.activities.map((a, ai) =>
          ai === actIndex ? { ...a, name: val } : a
        )
      };
    });
    setItinerary(updated);
    setEditing(false);
  };

  const typeConfig = ACTIVITY_TYPES.find(a => a.value === activity.type) || ACTIVITY_TYPES[0];

  return (
    <div className="flex items-start gap-3 group p-3 glass rounded-xl border border-white/5 hover:border-white/10 transition-all">
      <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center ${typeConfig.color.replace('text-', 'bg-').replace('400', '400/10')}`}>
        <typeConfig.icon className={`w-4 h-4 ${typeConfig.color}`} />
      </div>

      <div className="flex-1 min-w-0">
        {editing ? (
          <div className="flex gap-2">
            <input
              value={val}
              onChange={e => setVal(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && save()}
              className="input-field text-sm py-1 flex-1"
              autoFocus
            />
            <button onClick={save} className="text-forest-400 hover:text-forest-300"><Check className="w-4 h-4" /></button>
            <button onClick={() => setEditing(false)} className="text-red-400 hover:text-red-300"><X className="w-4 h-4" /></button>
          </div>
        ) : (
          <>
            <p className="text-white text-sm font-medium">{activity.name}</p>
            {activity.time && <p className="text-white/40 text-xs mt-0.5">{activity.time}</p>}
            {activity.notes && <p className="text-white/50 text-xs mt-1 italic">{activity.notes}</p>}
          </>
        )}
      </div>

      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        {!editing && (
          <button onClick={() => setEditing(true)} className="text-white/30 hover:text-white p-1">
            <Edit3 className="w-3.5 h-3.5" />
          </button>
        )}
        <button onClick={() => onRemove(dayIndex, actIndex)} className="text-white/30 hover:text-red-400 p-1">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

function AddActivityForm({ dayIndex, onClose }) {
  const { addActivityToDay } = useTripStore();
  const [form, setForm] = useState({ name: '', type: 'sightseeing', time: '', notes: '' });

  const handleAdd = () => {
    if (!form.name.trim()) { toast.error('Enter an activity name'); return; }
    addActivityToDay(dayIndex, form);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="glass-warm rounded-xl p-4 border border-sand-500/20 space-y-3"
    >
      <input
        value={form.name}
        onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
        placeholder="Activity name (e.g. Visit Eiffel Tower)"
        className="input-field text-sm"
        autoFocus
      />
      <div className="grid grid-cols-2 gap-2">
        <select
          value={form.type}
          onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
          className="input-field text-sm py-2"
        >
          {ACTIVITY_TYPES.map(t => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        <select
          value={form.time}
          onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
          className="input-field text-sm py-2"
        >
          <option value="">Time of day</option>
          {TIMES_OF_DAY.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <input
        value={form.notes}
        onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
        placeholder="Notes (optional)"
        className="input-field text-sm"
      />
      <div className="flex gap-2">
        <button onClick={handleAdd} className="flex-1 bg-sand-500 hover:bg-sand-600 text-white py-2 rounded-xl text-sm font-medium transition-all">
          Add Activity
        </button>
        <button onClick={onClose} className="px-4 py-2 glass rounded-xl text-white/60 text-sm hover:text-white border border-white/10">
          Cancel
        </button>
      </div>
    </motion.div>
  );
}

export default function ItineraryTab({ trip }) {
  const { itinerary, setItinerary, removeActivityFromDay } = useTripStore();
  const [addingDay, setAddingDay] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getItinerary(trip.id).then(data => {
      if (data?.days?.length) {
        setItinerary(data.days);
      } else {
        // Generate empty days
        const days = Array.from({ length: trip.days || 3 }, (_, i) => ({
          dayNum: i + 1,
          title: `Day ${i + 1}`,
          theme: '',
          activities: [],
        }));
        setItinerary(days);
      }
      setLoading(false);
    });
  }, [trip.id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveItinerary(trip.id, itinerary);
      toast.success('Itinerary saved! 📋');
    } catch (e) {
      toast.error('Failed to save: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  const updateDayTitle = (i, val) => {
    const updated = itinerary.map((d, di) => di === i ? { ...d, title: val } : d);
    setItinerary(updated);
  };

  const updateDayTheme = (i, val) => {
    const updated = itinerary.map((d, di) => di === i ? { ...d, theme: val } : d);
    setItinerary(updated);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => <div key={i} className="glass rounded-2xl h-32 shimmer" />)}
      </div>
    );
  }

  const totalActivities = itinerary.reduce((s, d) => s + (d.activities?.length || 0), 0);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-white font-semibold">Day-by-Day Itinerary</h2>
          <p className="text-white/40 text-sm mt-0.5">{trip.days || 0} days · {totalActivities} activities planned</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-sand-500 hover:bg-sand-600 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>

      {/* Days */}
      <div className="space-y-4">
        {itinerary.map((day, dayIndex) => (
          <motion.div
            key={dayIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: dayIndex * 0.05 }}
            className="glass rounded-2xl border border-white/5 overflow-hidden"
          >
            {/* Day Header */}
            <div className="p-4 border-b border-white/5 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-sand-500/20 border border-sand-500/30 flex items-center justify-center text-sand-400 font-display font-bold text-sm flex-shrink-0">
                {day.dayNum}
              </div>
              <div className="flex-1">
                <input
                  value={day.title}
                  onChange={e => updateDayTitle(dayIndex, e.target.value)}
                  className="bg-transparent text-white font-semibold text-base outline-none w-full placeholder-white/20"
                  placeholder={`Day ${day.dayNum}`}
                />
                <input
                  value={day.theme}
                  onChange={e => updateDayTheme(dayIndex, e.target.value)}
                  className="bg-transparent text-white/40 text-sm outline-none w-full mt-0.5 placeholder-white/20"
                  placeholder="Add a theme or focus for this day..."
                />
              </div>
              <div className="flex items-center gap-1 text-white/30 text-xs flex-shrink-0">
                <Clock className="w-3.5 h-3.5" />
                {day.activities?.length || 0} activities
              </div>
            </div>

            {/* Activities */}
            <div className="p-4 space-y-2">
              {day.activities?.length === 0 && addingDay !== dayIndex && (
                <p className="text-white/20 text-sm text-center py-4">No activities yet — add your first one!</p>
              )}

              {day.activities?.map((activity, actIndex) => (
                <ActivityItem
                  key={actIndex}
                  activity={activity}
                  dayIndex={dayIndex}
                  actIndex={actIndex}
                  onRemove={removeActivityFromDay}
                />
              ))}

              <AnimatePresence>
                {addingDay === dayIndex && (
                  <AddActivityForm dayIndex={dayIndex} onClose={() => setAddingDay(null)} />
                )}
              </AnimatePresence>

              {addingDay !== dayIndex && (
                <button
                  onClick={() => setAddingDay(dayIndex)}
                  className="w-full flex items-center justify-center gap-2 py-2 glass rounded-xl text-white/40 hover:text-sand-400 text-sm transition-all border border-dashed border-white/10 hover:border-sand-500/30"
                >
                  <Plus className="w-4 h-4" /> Add Activity
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add Day */}
      <button
        onClick={() => {
          const newDay = { dayNum: itinerary.length + 1, title: `Day ${itinerary.length + 1}`, theme: '', activities: [] };
          setItinerary([...itinerary, newDay]);
        }}
        className="mt-4 w-full flex items-center justify-center gap-2 py-3 glass rounded-2xl text-white/40 hover:text-white text-sm transition-all border border-dashed border-white/10 hover:border-white/20"
      >
        <Plus className="w-4 h-4" /> Add Another Day
      </button>
    </div>
  );
}

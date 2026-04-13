// src/pages/ProfilePage.jsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { updateUserProfile } from '../lib/firestore';
import { User, Mail, Globe, Settings, Save, Camera, Award, Map } from 'lucide-react';
import toast from 'react-hot-toast';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AUD', 'CAD', 'SGD', 'AED'];

export default function ProfilePage() {
  const { user, userProfile, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    displayName: user?.displayName || '',
    bio: userProfile?.bio || '',
    homeCity: userProfile?.homeCity || '',
    currency: userProfile?.preferences?.currency || 'USD',
    unitSystem: userProfile?.preferences?.unitSystem || 'metric',
  });
  const [saving, setSaving] = useState(false);

  const update = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateUserProfile(user.uid, {
        displayName: form.displayName,
        bio: form.bio,
        homeCity: form.homeCity,
        preferences: { currency: form.currency, unitSystem: form.unitSystem },
      });
      await refreshProfile();
      toast.success('Profile updated!');
    } catch (e) {
      toast.error('Failed to update: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  const initials = (user?.displayName || user?.email || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="min-h-screen pt-16 bg-[#0d0d1a]">
      <div className="noise-overlay" />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-4xl font-bold text-white mb-8">Your Profile</h1>

          {/* Avatar */}
          <div className="glass rounded-3xl p-8 border border-white/5 mb-6 flex items-center gap-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-sand-400 to-sand-700 flex items-center justify-center text-white font-display font-bold text-2xl overflow-hidden">
                {user?.photoURL
                  ? <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
                  : initials
                }
              </div>
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">{user?.displayName || 'Explorer'}</h2>
              <p className="text-white/50 text-sm">{user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <Award className="w-4 h-4 text-sand-400" />
                <span className="text-sand-400 text-sm font-medium">Wanderlust Member</span>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="glass rounded-3xl p-6 border border-white/5 space-y-5">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <User className="w-4 h-4 text-sand-400" /> Personal Info
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-white/50 text-xs uppercase tracking-wider mb-2">Display Name</label>
                <input value={form.displayName} onChange={update('displayName')} className="input-field" placeholder="Your name" />
              </div>
              <div>
                <label className="block text-white/50 text-xs uppercase tracking-wider mb-2">Home City</label>
                <input value={form.homeCity} onChange={update('homeCity')} className="input-field" placeholder="Where are you from?" />
              </div>
            </div>

            <div>
              <label className="block text-white/50 text-xs uppercase tracking-wider mb-2">Bio</label>
              <textarea value={form.bio} onChange={update('bio')} rows={3} className="input-field resize-none" placeholder="Tell us about yourself as a traveller..." />
            </div>

            <div className="border-t border-white/5 pt-5">
              <h3 className="text-white font-semibold flex items-center gap-2 mb-4">
                <Settings className="w-4 h-4 text-ocean-400" /> Preferences
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white/50 text-xs uppercase tracking-wider mb-2">Currency</label>
                  <select value={form.currency} onChange={update('currency')} className="input-field">
                    {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-white/50 text-xs uppercase tracking-wider mb-2">Unit System</label>
                  <select value={form.unitSystem} onChange={update('unitSystem')} className="input-field">
                    <option value="metric">Metric (km, °C)</option>
                    <option value="imperial">Imperial (mi, °F)</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 bg-sand-500 hover:bg-sand-600 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-semibold transition-all hover:scale-105"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>

          {/* Account info */}
          <div className="glass rounded-3xl p-6 border border-white/5 mt-6">
            <h3 className="text-white font-semibold flex items-center gap-2 mb-4">
              <Mail className="w-4 h-4 text-dusk-400" /> Account
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-3 border-b border-white/5">
                <span className="text-white/60 text-sm">Email</span>
                <span className="text-white text-sm">{user?.email}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-white/5">
                <span className="text-white/60 text-sm">Sign-in method</span>
                <span className="text-white text-sm capitalize">
                  {user?.providerData?.[0]?.providerId === 'google.com' ? '🔵 Google' : '📧 Email'}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-white/60 text-sm">Account created</span>
                <span className="text-white text-sm">
                  {user?.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : '—'}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

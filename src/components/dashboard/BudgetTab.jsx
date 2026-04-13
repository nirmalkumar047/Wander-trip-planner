// src/components/dashboard/BudgetTab.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTripStore } from '../../lib/store';
import { saveBudgetEntries, getBudgetEntries } from '../../lib/firestore';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Plus, Trash2, Save, DollarSign, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { value: 'accommodation', label: 'Accommodation', color: '#d4853a', emoji: '🏨' },
  { value: 'food', label: 'Food & Dining', color: '#f59e0b', emoji: '🍽️' },
  { value: 'transport', label: 'Transport', color: '#38bdf8', emoji: '✈️' },
  { value: 'activities', label: 'Activities', color: '#a855f7', emoji: '🎡' },
  { value: 'shopping', label: 'Shopping', color: '#ec4899', emoji: '🛍️' },
  { value: 'health', label: 'Health & Safety', color: '#22c55e', emoji: '💊' },
  { value: 'visa', label: 'Visa & Fees', color: '#6366f1', emoji: '📄' },
  { value: 'other', label: 'Other', color: '#94a3b8', emoji: '📦' },
];

const ENTRY_TYPES = [{ value: 'expense', label: 'Expense' }, { value: 'planned', label: 'Planned' }];

export default function BudgetTab({ trip }) {
  const { budgetEntries, setBudgetEntries, addBudgetEntry, removeBudgetEntry } = useTripStore();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', amount: '', category: 'accommodation', type: 'expense', currency: trip.currency || 'USD' });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    getBudgetEntries(trip.id).then(entries => setBudgetEntries(entries || []));
  }, [trip.id]);

  const totalBudget = Number(trip.budget) || 0;
  const totalSpent = budgetEntries.filter(e => e.type === 'expense').reduce((s, e) => s + Number(e.amount), 0);
  const totalPlanned = budgetEntries.filter(e => e.type === 'planned').reduce((s, e) => s + Number(e.amount), 0);
  const remaining = totalBudget - totalSpent;
  const overBudget = remaining < 0;

  const chartData = CATEGORIES.map(cat => {
    const total = budgetEntries.filter(e => e.category === cat.value).reduce((s, e) => s + Number(e.amount), 0);
    return { name: cat.label, value: total, color: cat.color, emoji: cat.emoji };
  }).filter(d => d.value > 0);

  const handleAdd = () => {
    const amountNum = parseFloat(form.amount);
    if (!form.name.trim() || isNaN(amountNum) || amountNum <= 0) { 
      toast.error('Enter valid name and positive amount'); 
      return; 
    }
    addBudgetEntry({ ...form, amount: amountNum.toString() });
    setForm({ name: '', amount: '', category: 'accommodation', type: 'expense', currency: trip.currency || 'USD' });
    setShowForm(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveBudgetEntries(trip.id, budgetEntries);
      toast.success('Budget saved! 💰');
    } catch (e) {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const pct = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Budget', value: `${trip.currency || '$'}${totalBudget.toLocaleString()}`, icon: DollarSign, color: 'from-sand-400 to-sand-600' },
          { label: 'Spent', value: `${trip.currency || '$'}${totalSpent.toLocaleString()}`, icon: TrendingDown, color: 'from-red-400 to-red-600' },
          { label: 'Remaining', value: `${trip.currency || '$'}${Math.abs(remaining).toLocaleString()}`, icon: overBudget ? AlertCircle : TrendingUp, color: overBudget ? 'from-red-600 to-red-800' : 'from-forest-400 to-forest-600' },
          { label: 'Planned', value: `${trip.currency || '$'}${totalPlanned.toLocaleString()}`, icon: DollarSign, color: 'from-ocean-400 to-ocean-600' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-2xl p-4 border border-white/5"
          >
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center mb-2`}>
              <stat.icon className="w-4 h-4 text-white" />
            </div>
            <div className="text-white font-bold text-lg">{stat.value}</div>
            <div className="text-white/40 text-xs">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Progress Bar */}
      {totalBudget > 0 && (
        <div className="glass rounded-2xl p-4 border border-white/5">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-white/60">Budget Usage</span>
            <span className={overBudget ? 'text-red-400 font-semibold' : 'text-white/60'}>
              {overBudget ? '⚠️ Over budget!' : `${Math.round(pct)}% used`}
            </span>
          </div>
          <div className="h-3 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className={`h-full rounded-full ${overBudget ? 'bg-gradient-to-r from-red-500 to-red-700' : 'bg-gradient-to-r from-sand-400 to-sand-600'}`}
            />
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        {chartData.length > 0 && (
          <div className="glass rounded-2xl p-4 border border-white/5">
            <h3 className="text-white font-semibold mb-3 text-sm">Spending by Category</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={chartData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => [`${trip.currency || '$'}${val.toLocaleString()}`, '']}
                  contentStyle={{ background: '#1a1a35', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }}
                />
                <Legend formatter={(val) => <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>{val}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Entries List */}
        <div className="glass rounded-2xl border border-white/5 overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-white/5">
            <h3 className="text-white font-semibold text-sm">Expenses</h3>
            <div className="flex gap-2">
              <button onClick={handleSave} disabled={saving} className="text-xs text-sand-400 hover:text-sand-300 flex items-center gap-1">
                <Save className="w-3 h-3" /> Save
              </button>
              <button
                onClick={() => setShowForm(v => !v)}
                className="text-xs bg-sand-500/20 hover:bg-sand-500/30 text-sand-400 px-2 py-1 rounded-lg flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
          </div>

          {showForm && (
            <div className="p-4 border-b border-white/5 space-y-3 bg-sand-500/5">
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Description (e.g. Hotel booking)"
                className="input-field text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={form.amount}
                  onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                  placeholder="Amount"
                  className="input-field text-sm"
                />
                <select
                  value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  className="input-field text-sm"
                >
                  {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
                </select>
              </div>
              <div className="flex gap-2">
                {ENTRY_TYPES.map(t => (
                  <button
                    key={t.value}
                    onClick={() => setForm(f => ({ ...f, type: t.value }))}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${form.type === t.value ? 'bg-sand-500 text-white' : 'glass text-white/60 border border-white/10'}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button onClick={handleAdd} className="w-full bg-sand-500 hover:bg-sand-600 text-white py-2 rounded-xl text-sm font-medium">
                Add Entry
              </button>
            </div>
          )}

          <div className="max-h-64 overflow-y-auto">
            {budgetEntries.length === 0 ? (
              <p className="text-white/30 text-sm text-center py-8">No expenses yet</p>
            ) : (
              budgetEntries.map((entry, i) => {
                const cat = CATEGORIES.find(c => c.value === entry.category) || CATEGORIES[0];
                return (
                  <div key={entry.id || i} className="flex items-center gap-3 px-4 py-3 border-b border-white/5 hover:bg-white/2 group transition-colors">
                    <span className="text-xl flex-shrink-0">{cat.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{entry.name}</p>
                      <p className="text-white/40 text-xs">{cat.label} · {entry.type}</p>
                    </div>
                    <span className={`text-sm font-semibold flex-shrink-0 ${entry.type === 'expense' ? 'text-red-400' : 'text-sand-400'}`}>
                      {entry.type === 'expense' ? '-' : '~'}{trip.currency || '$'}{Number(entry.amount).toLocaleString()}
                    </span>
                    <button
                      onClick={() => removeBudgetEntry(entry.id)}
                      className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 ml-2 transition-all flex-shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

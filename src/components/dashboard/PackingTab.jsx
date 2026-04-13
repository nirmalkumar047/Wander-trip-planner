// src/components/dashboard/PackingTab.jsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTripStore } from '../../lib/store';
import { savePackingList, getPackingList } from '../../lib/firestore';
import { Plus, Trash2, Save, Package, CheckSquare, Square } from 'lucide-react';
import toast from 'react-hot-toast';

const PACKING_TEMPLATES = {
  adventure: ['Hiking boots', 'Trekking poles', 'First aid kit', 'Water bottle', 'Backpack', 'Rain jacket', 'Sunscreen SPF50', 'Headlamp', 'Energy bars', 'Multi-tool'],
  relaxation: ['Sunscreen', 'Beach towel', 'Swimwear', 'Flip flops', 'Sunglasses', 'Beach bag', 'Novel/Kindle', 'Light clothing', 'Hat', 'Aloe vera gel'],
  cultural: ['Comfortable walking shoes', 'Modest clothing', 'Guidebook', 'Notebook', 'Camera', 'Adapter plug', 'Local phrasebook', 'Reusable bag', 'Umbrella', 'Portable charger'],
  business: ['Formal attire', 'Business cards', 'Laptop', 'Laptop charger', 'Noise-cancelling headphones', 'Power bank', 'Portable mouse', 'Documents folder', 'Smart shoes', 'Iron/steamer'],
  honeymoon: ['Formal outfits', 'Swimwear', 'Romantic accessories', 'Fragrance', 'Skincare', 'Camera', 'Travel adapter', 'Evening wear', 'Comfortable shoes', 'Jewellery'],
  default: ['Passport & documents', 'Travel insurance', 'Phone charger', 'Adapter', 'Medications', 'Toiletries', 'Underwear', 'Socks', 'T-shirts', 'Trousers/Jeans'],
};

const CATEGORIES = [
  { value: 'documents', label: '📄 Documents', color: 'text-sand-400' },
  { value: 'clothing', label: '👕 Clothing', color: 'text-ocean-400' },
  { value: 'toiletries', label: '🧴 Toiletries', color: 'text-dusk-400' },
  { value: 'electronics', label: '🔌 Electronics', color: 'text-forest-400' },
  { value: 'health', label: '💊 Health', color: 'text-red-400' },
  { value: 'accessories', label: '👜 Accessories', color: 'text-yellow-400' },
  { value: 'other', label: '📦 Other', color: 'text-white/60' },
];

export default function PackingTab({ trip }) {
  const { packingItems, setPackingItems, addPackingItem, togglePackingItem, removePackingItem } = useTripStore();
  const [saving, setSaving] = useState(false);
  const [newItem, setNewItem] = useState('');
  const [newCategory, setNewCategory] = useState('other');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    getPackingList(trip.id).then(items => {
      if (items && items.length > 0) {
        setPackingItems(items);
      } else {
        // Auto-load template
        const template = PACKING_TEMPLATES[trip.journeyType] || PACKING_TEMPLATES.default;
        const items = template.map((name, i) => ({ id: i + 1, name, category: 'other', checked: false }));
        setPackingItems(items);
      }
    });
  }, [trip.id]);

  const handleAdd = () => {
    if (!newItem.trim()) return;
    addPackingItem({ name: newItem.trim(), category: newCategory });
    setNewItem('');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await savePackingList(trip.id, packingItems);
      toast.success('Packing list saved! 🧳');
    } catch (e) {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const loadTemplate = (type) => {
    const template = PACKING_TEMPLATES[type] || PACKING_TEMPLATES.default;
    const existing = packingItems.map(i => i.name.toLowerCase());
    const newItems = template
      .filter(name => !existing.includes(name.toLowerCase()))
      .map((name, i) => ({ id: Date.now() + i, name, category: 'other', checked: false }));
    setPackingItems([...packingItems, ...newItems]);
    toast.success(`Added ${newItems.length} items from ${type} template`);
  };

  const checkedCount = packingItems.filter(i => i.checked).length;
  const total = packingItems.length;
  const pct = total > 0 ? (checkedCount / total) * 100 : 0;

  const filtered = filter === 'all' ? packingItems
    : filter === 'packed' ? packingItems.filter(i => i.checked)
    : filter === 'unpacked' ? packingItems.filter(i => !i.checked)
    : packingItems.filter(i => i.category === filter);

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-white font-semibold">Packing Progress</h3>
            <p className="text-white/40 text-sm">{checkedCount} of {total} items packed</p>
          </div>
          <div className="font-display text-3xl font-bold gradient-text">{Math.round(pct)}%</div>
        </div>
        <div className="h-2.5 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.6 }}
            className="h-full bg-gradient-to-r from-forest-400 to-forest-600 rounded-full"
          />
        </div>
      </div>

      {/* Quick templates */}
      <div className="glass rounded-2xl p-4 border border-white/5">
        <h3 className="text-white/60 text-xs uppercase tracking-wider mb-3">Load Template</h3>
        <div className="flex flex-wrap gap-2">
          {Object.keys(PACKING_TEMPLATES).map(type => (
            <button
              key={type}
              onClick={() => loadTemplate(type)}
              className="glass hover:glass-warm border border-white/5 hover:border-sand-500/30 px-3 py-1.5 rounded-lg text-xs text-white/60 hover:text-sand-300 capitalize transition-all"
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Add Item */}
      <div className="glass rounded-2xl p-4 border border-white/5">
        <div className="flex gap-2">
          <input
            value={newItem}
            onChange={e => setNewItem(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            placeholder="Add item to pack..."
            className="input-field flex-1 text-sm"
          />
          <select
            value={newCategory}
            onChange={e => setNewCategory(e.target.value)}
            className="input-field w-32 text-sm"
          >
            {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <button
            onClick={handleAdd}
            className="bg-sand-500 hover:bg-sand-600 text-white px-4 rounded-xl transition-all"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter + List */}
      <div className="glass rounded-2xl border border-white/5 overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-white/5">
          <div className="flex gap-1 overflow-x-auto">
            {['all', 'packed', 'unpacked'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all whitespace-nowrap ${filter === f ? 'bg-sand-500/20 text-sand-400 border border-sand-500/30' : 'text-white/40 hover:text-white'}`}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1 text-xs text-sand-400 hover:text-sand-300 flex-shrink-0"
          >
            <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save'}
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-white/5">
          {filtered.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-8">No items here</p>
          ) : (
            filtered.map(item => (
              <motion.div
                key={item.id}
                layout
                className="flex items-center gap-3 px-4 py-3 hover:bg-white/2 group transition-colors"
              >
                <button onClick={() => togglePackingItem(item.id)} className="flex-shrink-0">
                  {item.checked
                    ? <CheckSquare className="w-5 h-5 text-forest-400" />
                    : <Square className="w-5 h-5 text-white/20 hover:text-white/40 transition-colors" />
                  }
                </button>
                <span className={`flex-1 text-sm transition-all ${item.checked ? 'line-through text-white/30' : 'text-white'}`}>
                  {item.name}
                </span>
                <span className="text-white/20 text-xs capitalize">{item.category}</span>
                <button
                  onClick={() => removePackingItem(item.id)}
                  className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-red-400 transition-all ml-1 flex-shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

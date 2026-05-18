/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { db } from '../services/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { 
  Zap, Heart, Lightbulb, Calculator, Bot, 
  Skull, ShieldAlert, Sparkles, ShoppingCart, 
  TrendingUp, Star
} from 'lucide-react';
import { motion } from 'motion/react';

const SHOP_ITEMS = [
  { id: 'revive', name: 'Kartu Revive', desc: 'Hidupkan kembali diri sendiri/teman.', cost: 50, category: 'Kartu', icon: <Heart className="text-red-500" /> },
  { id: 'hint', name: 'Hint Logic', desc: 'Dapatkan perkiraan jawaban (Akurasi 60%).', cost: 20, category: 'Tools', icon: <Lightbulb className="text-yellow-400" /> },
  { id: 'calc', name: 'Kalkulator Pro', desc: 'Analisis jawaban kuis (Akurasi 85%).', cost: 35, category: 'Tools', icon: <Calculator className="text-blue-400" /> },
  { id: 'ai_ans', name: 'AI Expert', desc: 'Jawaban realistis dari AI (Akurasi 95%).', cost: 100, category: 'Tools', icon: <Bot className="text-purple-400" /> },
  { id: 'cheat_1', name: 'Ultra Speed', desc: 'Cheat: Kecepatan lari/respon 2x lipat.', cost: 500, category: 'Alat', icon: <Zap className="text-orange-500" /> },
  { id: 'cheat_2', name: 'Ghost Mode', desc: 'Cheat: Tembus rintangan selama 10 detik.', cost: 750, category: 'Alat', icon: <Skull className="text-zinc-400" /> },
  { id: 'cheat_3', name: 'Instant Win', desc: 'Cheat: Selesaikan level seketika (Koin dikurangi).', cost: 1500, category: 'Alat', icon: <Star className="text-yellow-500" /> },
];

export default function Shop({ profile }: { profile: any }) {
  const [filter, setFilter] = useState('Semua');

  const buyItem = async (item: any) => {
    if (!profile) return;
    if ((profile?.coins || 0) < item.cost) {
      alert("Koin tidak cukup! Mainkan game kuis untuk dapat lebih banyak.");
      return;
    }

    try {
      const userRef = doc(db, 'users', profile.userId);
      const inventory = profile.inventory || [];
      
      if (inventory.includes(item.id)) {
        alert("Kamu sudah memiliki item ini!");
        return;
      }

      await updateDoc(userRef, {
        coins: increment(-item.cost),
        inventory: [...inventory, item.id]
      });
      alert(`Berhasil membeli ${item.name}! Item sekarang ada di koleksimu.`);
    } catch (e) {
      console.error(e);
      alert("Sistem Error: Penjagaan AI menolak transaksi.");
    }
  };

  const filteredItems = filter === 'Semua' ? SHOP_ITEMS : SHOP_ITEMS.filter(i => i.category === filter);

  return (
    <div className="p-4 space-y-6 pb-12 overflow-y-auto h-full">
      <header className="flex flex-col gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-black tracking-tighter uppercase italic">Pasar Gelap</h2>
          <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest">Gunakan koinmu untuk keuntungan tak adil.</p>
        </div>
        <div className="flex gap-1.5 p-1 bg-zinc-900 rounded-xl overflow-x-auto whitespace-nowrap scrollbar-hide">
          {['Semua', 'Kartu', 'Tools', 'Alat'].map(cat => (
            <button 
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filter === cat ? 'bg-yellow-400 text-black' : 'text-zinc-500 hover:text-white'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-8">
        {filteredItems.map((item) => (
          <motion.div
            layout
            key={item.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900 border border-white/5 rounded-2xl p-4 flex flex-col justify-between hover:border-white/20 transition-all group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-2.5 bg-white/5 rounded-xl group-hover:bg-yellow-400 group-hover:text-black transition-colors">
                  {React.cloneElement(item.icon as any, { className: 'w-5 h-5' })}
                </div>
                <div className="text-[8px] uppercase font-mono tracking-widest text-zinc-500 bg-black px-2 py-0.5 rounded-md border border-white/5">
                  {item.category}
                </div>
              </div>
              <div className="space-y-0.5">
                <h3 className="font-bold text-sm tracking-tight">{item.name}</h3>
                <p className="text-[10px] text-zinc-500 italic leading-snug">{item.desc}</p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-black text-yellow-400 text-sm">{item.cost}</span>
              </div>
              <button 
                onClick={() => buyItem(item)}
                className="px-4 py-2 bg-white text-black font-black rounded-lg text-[10px] uppercase tracking-tighter hover:bg-yellow-400 transition-colors active:scale-95"
              >
                Beli
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

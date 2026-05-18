/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Trophy, HelpCircle, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { db, handleFirestoreError } from '../../services/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';

export default function TebakGambar({ userId, onClose }: { userId: string, onClose: () => void }) {
  const [target, setTarget] = useState<any>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [blur, setBlur] = useState(25);
  const [hintsUsed, setHintsUsed] = useState(0);

  const fetchImage = async () => {
    setLoading(true);
    setBlur(25);
    setHintsUsed(0);
    setInput('');
    try {
      const objects = ['Gajah', 'Kucing', 'Mobil', 'Sepeda', 'Apel', 'Jeruk', 'Buku', 'Komputer', 'Menara'];
      const obj = objects[Math.floor(Math.random() * objects.length)];
      const imgUrl = `https://pollinations.ai/p/${encodeURIComponent(obj)}?width=400&height=400&seed=${Math.floor(Math.random()*1000)}`;
      setTarget({ name: obj, image: imgUrl });
    } catch (e) {
      setTarget({ name: 'Kucing', image: 'https://placekitten.com/400/400' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImage();
  }, []);

  const checkAnswer = async () => {
    if (!target) return;
    if (input.toLowerCase().trim() === target.name.toLowerCase().trim()) {
      confetti();
      const userRef = doc(db, 'users', userId);
      try {
        await updateDoc(userRef, { coins: increment(15), xp: increment(30) });
      } catch (e) { handleFirestoreError(e, 'UPDATE', 'users/' + userId); }
      fetchImage();
    } else {
      alert("Salah! Periksa lagi gambarnya.");
    }
  };

  const useHint = () => {
    if (blur > 0) {
      setBlur(prev => Math.max(0, prev - 8));
      setHintsUsed(h => h + 1);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center justify-center p-6 font-sans">
      <header className="w-full max-w-sm flex items-center justify-between mb-8">
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl"><X className="w-5 h-5" /></button>
        <div className="text-center">
          <h2 className="text-xl font-black italic uppercase tracking-tighter">Vision Hack</h2>
          <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Neural Image Defogging</p>
        </div>
        <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1 rounded-full text-yellow-400">
          <Trophy className="w-4 h-4" />
          <span className="font-mono text-sm font-bold">{blur === 0 ? 'HD' : 'Blur'}</span>
        </div>
      </header>

      <div className="w-full max-w-sm space-y-6">
        <div className="aspect-square bg-zinc-900 rounded-[48px] overflow-hidden border-4 border-white/5 relative group">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div key="loader" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                 <Sparkles className="w-12 h-12 text-yellow-400 animate-pulse" />
                 <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Generating Pattern...</p>
              </motion.div>
            ) : (
              <motion.img 
                key="image"
                initial={{filter:`blur(25px)`, scale:1.1}}
                animate={{filter:`blur(${blur}px)`, scale:1}}
                src={target?.image}
                className="w-full h-full object-cover transition-all duration-700"
                referrerPolicy="no-referrer"
              />
            )}
          </AnimatePresence>
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
        </div>

        <div className="grid grid-cols-2 gap-2">
           <button 
             onClick={useHint} 
             disabled={blur === 0 || loading}
             className="p-4 bg-zinc-900 border border-white/10 rounded-2xl flex flex-col items-center gap-1 group active:scale-95 transition-all disabled:opacity-50"
           >
             <HelpCircle className="w-5 h-5 text-yellow-400 group-hover:rotate-12 transition-transform" />
             <span className="text-[10px] uppercase font-black tracking-tighter">Use Hint</span>
             <span className="text-[8px] text-zinc-600 uppercase font-bold">-5 Koin</span>
           </button>
           <button 
             onClick={fetchImage}
             disabled={loading}
             className="p-4 bg-zinc-900 border border-white/10 rounded-2xl flex flex-col items-center gap-1 group active:scale-95 transition-all"
           >
             <AlertCircle className="w-5 h-5 text-zinc-400 group-hover:scale-110 transition-transform" />
             <span className="text-[10px] uppercase font-black tracking-tighter">Skip Level</span>
             <span className="text-[8px] text-zinc-600 uppercase font-bold">New Mission</span>
           </button>
        </div>

        <div className="space-y-3">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && checkAnswer()}
            placeholder="Apa nama benda ini?"
            className="w-full bg-zinc-950 border border-white/5 rounded-2xl p-5 text-center text-xl font-black uppercase tracking-tighter outline-none focus:border-yellow-400 transition-all"
          />
          <button 
            onClick={checkAnswer}
            disabled={loading}
            className="w-full py-5 bg-yellow-400 text-black font-black rounded-2xl shadow-xl shadow-yellow-400/20 active:scale-[0.98] transition-all uppercase tracking-tighter"
          >
            CONFIRM OBJECT
          </button>
        </div>
      </div>
    </div>
  );
}

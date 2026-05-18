/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, RefreshCw, Trophy, Brain } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { db, handleFirestoreError } from '../../services/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';

const ICONS = ['🔥', '⚡', '🌈', '💎', '🍀', '🍎', '🍕', '🚗', '🚀', '🎸', '⚽', '🎮'];

export default function MemoryGame({ userId, onClose }: { userId: string, onClose: () => void }) {
  const [cards, setCards] = useState<any[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [completed, setCompleted] = useState(false);

  const initGame = () => {
    const deck = [...ICONS, ...ICONS]
      .sort(() => Math.random() - 0.5)
      .map((icon, id) => ({ id, icon }));
    setCards(deck);
    setMatched([]);
    setFlipped([]);
    setMoves(0);
    setCompleted(false);
  };

  useEffect(() => {
    initGame();
  }, []);

  useEffect(() => {
    if (flipped.length === 2) {
      const [first, second] = flipped;
      if (cards[first].icon === cards[second].icon) {
        setMatched([...matched, first, second]);
        setFlipped([]);
      } else {
        const timer = setTimeout(() => setFlipped([]), 1000);
        return () => clearTimeout(timer);
      }
      setMoves(m => m + 1);
    }
  }, [flipped]);

  useEffect(() => {
    if (matched.length === cards.length && cards.length > 0) {
      handleWin();
    }
  }, [matched]);

  const handleWin = async () => {
    setCompleted(true);
    confetti();
    const userRef = doc(db, 'users', userId);
    try {
      await updateDoc(userRef, {
        coins: increment(30),
        xp: increment(60)
      });
    } catch (e) {
      handleFirestoreError(e, 'UPDATE', 'users/' + userId);
    }
  };

  const handleFlip = (index: number) => {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(index)) return;
    setFlipped([...flipped, index]);
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center justify-center p-4 font-sans overflow-y-auto">
      <header className="w-full max-w-md flex items-center justify-between mb-8">
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl"><X className="w-5 h-5" /></button>
        <div className="text-center">
          <h2 className="text-xl font-black italic uppercase tracking-tighter">Memori AI</h2>
          <p className="text-[8px] text-zinc-500 uppercase tracking-widest">Sinkronisasi Saraf</p>
        </div>
        <div className="px-4 py-1 bg-zinc-900 rounded-full border border-white/5 font-mono text-xs">
          Moves: {moves}
        </div>
      </header>

      <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 max-w-2xl w-full">
        {cards.map((card, i) => {
          const isFlipped = flipped.includes(i) || matched.includes(i);
          return (
            <motion.button
              key={i}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleFlip(i)}
              className={`aspect-square rounded-2xl flex items-center justify-center text-3xl transition-all duration-500 preserve-3d group ${isFlipped ? 'bg-zinc-800 rotate-y-180' : 'bg-yellow-400 rotate-y-0'}`}
            >
              {isFlipped ? (
                <span className="rotate-y-180">{card.icon}</span>
              ) : (
                <Brain className="text-black/20 w-8 h-8 group-hover:scale-110 transition-transform" />
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-12">
        <button onClick={initGame} className="flex items-center gap-2 px-8 py-3 bg-zinc-900 text-white font-bold rounded-2xl border border-white/10 hover:bg-zinc-800 transition-all">
          <RefreshCw className="w-5 h-5" />
          Reset Game
        </button>
      </div>

      <AnimatePresence>
        {completed && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[300] p-6">
            <div className="bg-zinc-900 p-10 rounded-[40px] border border-yellow-400/20 text-center space-y-4">
              <Trophy className="w-16 h-16 text-yellow-400 mx-auto" />
              <h3 className="text-3xl font-black italic uppercase">BRAIN SYNCED!</h3>
              <p className="text-zinc-500 text-sm italic">+30 Koin & +60 XP</p>
              <button onClick={onClose} className="w-full py-4 bg-yellow-400 text-black font-bold rounded-2xl">Dashboard</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

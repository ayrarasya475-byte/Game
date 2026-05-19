/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { X, Trophy, Zap, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { CoinManager } from '../../services/coinManager';

export default function TapRace({ userId, onClose }: { userId: string, onClose: () => void }) {
  const [numbers, setNumbers] = useState<number[]>([]);
  const [target, setTarget] = useState(1);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [bestTime, setBestTime] = useState<number | null>(null);

  const initGame = () => {
    const arr = Array.from({ length: 20 }, (_, i) => i + 1);
    setNumbers(arr.sort(() => Math.random() - 0.5));
    setTarget(1);
    setStartTime(null);
    setGameOver(false);
  };

  useEffect(() => {
    initGame();
  }, []);

  const handleTap = (n: number) => {
    if (gameOver) return;
    if (n === target) {
      if (target === 1) setStartTime(Date.now());
      if (target === 20) {
        handleWin();
      } else {
        setTarget(t => t + 1);
      }
    }
  };

  const handleWin = async () => {
    setGameOver(true);
    const end = Date.now();
    const time = (end - (startTime || end)) / 1000;
    confetti();
    
    await CoinManager.addCoins(userId, Math.max(5, Math.floor(30 - time)));
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center justify-center p-6 font-sans">
      <header className="w-full max-w-sm flex items-center justify-between mb-8">
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl"><X /></button>
        <div className="text-center">
          <h2 className="text-xl font-black italic uppercase tracking-tighter">Tap Race</h2>
          <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold italic">Neural Reflex Test</p>
        </div>
        <div className="w-10">
          <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1 rounded-full border border-white/5">
            <Zap className="w-3 h-3 text-yellow-400" />
            <span className="font-mono text-sm font-bold">{target - 1}</span>
          </div>
        </div>
      </header>

      <div className="w-full max-w-sm">
        <div className="grid grid-cols-4 gap-2 mb-8">
          {numbers.map((n) => (
            <motion.button
              key={n}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleTap(n)}
              className={`aspect-square rounded-2xl flex items-center justify-center text-xl font-black transition-all border-4 ${
                n < target 
                  ? 'bg-zinc-900 border-zinc-800 text-zinc-700' 
                  : n === target 
                  ? 'bg-yellow-400 border-yellow-300 text-black shadow-lg shadow-yellow-400/20 animate-pulse' 
                  : 'bg-zinc-800 border-zinc-700 text-white'
              }`}
            >
              {n}
            </motion.button>
          ))}
        </div>

        <div className="p-6 bg-zinc-900 rounded-3xl border border-white/5 text-center space-y-2">
           <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Next Target</p>
           <h3 className="text-4xl font-black italic text-yellow-400">{target}</h3>
        </div>
      </div>

      <AnimatePresence>
        {gameOver && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="fixed inset-0 bg-black/90 backdrop-blur-xl flex items-center justify-center z-[300] p-6">
            <div className="bg-zinc-900 p-10 rounded-[48px] border border-yellow-500/20 text-center space-y-6 max-w-xs w-full">
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-3xl font-black italic uppercase">FINISH!</h3>
                <p className="text-zinc-500 text-sm font-bold">Reflex Speed Secured</p>
              </div>
              <button 
                onClick={initGame}
                className="w-full py-4 bg-white text-black font-black rounded-2xl text-sm"
              >
                RESTART RACE
              </button>
              <button onClick={onClose} className="w-full py-4 bg-zinc-800 text-zinc-400 font-bold rounded-2xl text-xs uppercase tracking-tighter">Exit to Base</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

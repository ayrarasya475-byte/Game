/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Dice5, Trophy, User, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { CoinManager } from '../../services/coinManager';

const SNAKES: Record<number, number> = { 98: 78, 95: 75, 93: 73, 87: 24, 64: 60, 62: 19, 56: 53, 49: 11, 48: 26, 16: 6 };
const LADDERS: Record<number, number> = { 1: 38, 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 100 };

export default function SnakesLadders({ userId, onClose }: { userId: string, onClose: () => void }) {
  const [pos, setPos] = useState(1);
  const [cpuPos, setCpuPos] = useState(1);
  const [turn, setTurn] = useState('player');
  const [dice, setDice] = useState(1);
  const [rolling, setRolling] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  const rollDice = () => {
    if (rolling || winner) return;
    setRolling(true);
    setTimeout(() => {
      const val = Math.floor(Math.random() * 6) + 1;
      setDice(val);
      setRolling(false);
      move(turn === 'player' ? pos : cpuPos, val);
    }, 600);
  };

  const move = (current: number, steps: number) => {
    let next = current + steps;
    if (next > 100) next = 100;
    
    // Check Snakes/Ladders
    if (SNAKES[next]) next = SNAKES[next];
    if (LADDERS[next]) next = LADDERS[next];

    if (turn === 'player') {
      setPos(next);
      if (next === 100) handleWin('You');
      else setTurn('cpu');
    } else {
      setCpuPos(next);
      if (next === 100) setWinner('CPU');
      else setTurn('player');
    }
  };

  const handleWin = async (w: string) => {
    setWinner(w);
    confetti();
    await CoinManager.addCoins(userId, 100);
  };

  useEffect(() => {
    if (turn === 'cpu' && !winner) {
      setTimeout(rollDice, 1500);
    }
  }, [turn]);

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center justify-center p-4 font-sans overflow-hidden">
      <header className="w-full max-w-lg flex items-center justify-between mb-4">
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl"><X /></button>
        <div className="text-center">
          <h2 className="text-xl font-black italic uppercase tracking-tighter text-emerald-400">Snake & Ladder</h2>
          <p className="text-[8px] text-emerald-900 uppercase tracking-widest font-black">8K Ultra Geometry Board</p>
        </div>
        <div className="w-10" />
      </header>

      <div className="relative w-full max-w-sm aspect-square bg-zinc-900 border-8 border-zinc-800 rounded-3xl grid grid-cols-10 overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        {Array.from({ length: 100 }).map((_, i) => {
          const row = Math.floor(i / 10);
          const col = i % 10;
          const num = row % 2 === 0 ? (9 - row) * 10 + col + 1 : (9 - row) * 10 + (9 - col) + 1;
          const isLadder = LADDERS[num];
          const isSnake = SNAKES[num];
          
          return (
            <div key={i} className={`relative flex items-center justify-center border border-white/5 text-[8px] font-mono font-bold ${num % 2 === 0 ? 'bg-zinc-800/50' : 'bg-zinc-900/50'} ${num === pos ? 'ring-2 ring-emerald-500 ring-inset' : ''}`}>
              <span className="opacity-10">{num}</span>
              {isLadder && <ArrowUpRight className="absolute text-blue-500 w-4 h-4 opacity-50" />}
              {isSnake && <ArrowDownRight className="absolute text-red-500 w-4 h-4 opacity-50" />}
              
              {num === pos && (
                <motion.div layoutId="player" className="absolute z-20 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white shadow-lg" />
              )}
              {num === cpuPos && (
                <motion.div layoutId="cpu" className="absolute z-10 w-5 h-5 bg-red-500 rounded-full border-2 border-white shadow-lg opacity-80" />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-8 w-full max-w-sm grid grid-cols-3 gap-2">
        <div className={`p-4 rounded-3xl border flex flex-col items-center justify-center ${turn === 'player' ? 'bg-emerald-500/10 border-emerald-500/50' : 'bg-zinc-900 border-white/5'}`}>
          <User className="text-emerald-500 mb-1" />
          <span className="text-[8px] font-black uppercase text-zinc-500">You</span>
          <span className="text-lg font-black">{pos}</span>
        </div>

        <button 
          onClick={rollDice}
          disabled={turn !== 'player' || rolling || !!winner}
          className={`p-4 aspect-square rounded-3xl flex flex-col items-center justify-center transition-all ${rolling ? 'animate-spin bg-zinc-800' : 'bg-yellow-400 text-black shadow-xl active:scale-95'}`}
        >
          {rolling ? <Dice5 className="w-8 h-8" /> : <span className="text-3xl font-black">{dice}</span>}
          {!rolling && <span className="text-[7px] font-black uppercase">Roll</span>}
        </button>

        <div className={`p-4 rounded-3xl border flex flex-col items-center justify-center ${turn === 'cpu' ? 'bg-red-500/10 border-red-500/50' : 'bg-zinc-900 border-white/5'}`}>
          <User className="text-red-500 mb-1" />
          <span className="text-[8px] font-black uppercase text-zinc-500">CPU</span>
          <span className="text-lg font-black">{cpuPos}</span>
        </div>
      </div>

      <AnimatePresence>
        {winner && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="fixed inset-0 bg-black/95 flex items-center justify-center z-[300] p-6 backdrop-blur-xl">
            <div className="text-center space-y-6">
              <Trophy className={`w-24 h-24 mx-auto ${winner === 'You' ? 'text-yellow-400' : 'text-zinc-500'}`} />
              <h3 className="text-4xl font-black italic tracking-tighter uppercase">{winner === 'You' ? 'Victory!' : 'Defeat'}</h3>
              <p className="text-zinc-500 uppercase text-[10px] font-bold tracking-widest">{winner === 'You' ? 'Poin ditambahkan ke profil' : 'Coba lain kali'}</p>
              <button onClick={onClose} className="w-full py-4 bg-white text-black font-black rounded-2xl">Return to Hub</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

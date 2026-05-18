/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Dice5, Trophy, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

const BOARD_SIZE = 15;
const PLAYERS = [
  { id: 'p1', name: 'You', color: 'bg-red-500', start: 0, path: [0, 1, 2, 3, 4, 15, 30, 45, 60, 75, 76, 77, 78, 79, 80, 95, 110, 125, 140, 155, 170, 171, 186, 201, 216, 217, 218, 219, 220, 221, 222, 223, 224, 209, 194, 179, 164, 149, 148, 147, 146, 145, 144, 129, 114, 99, 84, 69, 54, 39, 24, 9, 8, 7, 6, 5] },
  { id: 'p2', name: 'AI Bot', color: 'bg-blue-500', start: 14, path: [14, 29, 44, 59, 74, 89, 104, 119, 134, 149, 148, 147, 146, 145, 144, 129, 114, 99, 84, 69, 54, 39, 24, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 15, 30, 45, 60, 75, 76, 77, 78, 79, 80, 95, 110, 125, 140, 155, 170, 171, 186, 201, 216, 217, 202, 187] }
];

export default function LudoGame({ onClose }: { onClose: () => void }) {
  const [positions, setPositions] = useState({ p1: 0, p2: 0 });
  const [turn, setTurn] = useState('p1');
  const [dice, setDice] = useState(1);
  const [isRolling, setIsRolling] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  const rollDice = () => {
    if (isRolling || winner) return;
    setIsRolling(true);
    
    // Dice animation simulation
    setTimeout(() => {
      const val = Math.floor(Math.random() * 6) + 1;
      setDice(val);
      setIsRolling(false);
      movePlayer(turn, val);
    }, 600);
  };

  const movePlayer = (playerId: string, steps: number) => {
    setPositions(prev => {
      const newPos = prev[playerId as keyof typeof prev] + steps;
      if (newPos >= 50) {
        setWinner(playerId === 'p1' ? 'You' : 'AI Bot');
        confetti();
        return { ...prev, [playerId]: 50 };
      }
      return { ...prev, [playerId]: newPos };
    });

    if (steps !== 6) {
      setTurn(turn === 'p1' ? 'p2' : 'p1');
    }
  };

  // AI Logic
  useEffect(() => {
    if (turn === 'p2' && !winner) {
      setTimeout(rollDice, 1500);
    }
  }, [turn]);

  return (
    <div className="fixed inset-0 bg-zinc-950 z-[200] flex flex-col items-center justify-center p-4">
      <header className="w-full max-w-lg flex items-center justify-between mb-6">
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl hover:bg-zinc-800 transition-colors"><X /></button>
        <h2 className="text-2xl font-black italic uppercase tracking-tighter">Ludo HD</h2>
        <div className="w-10" />
      </header>

      <div className="relative w-full max-w-sm aspect-square bg-zinc-900 rounded-3xl border-4 border-zinc-800 p-2 grid grid-cols-15 gap-0.5">
        {Array.from({ length: 225 }).map((_, i) => (
          <div key={i} className={`rounded-sm flex items-center justify-center transition-colors ${
            positions.p1 === i % 50 && turn === 'p1' ? 'bg-red-500/20' : ''
          } ${
            (i < 6 * 15 && i % 15 < 6) ? 'bg-red-900/10' : 
            (i < 6 * 15 && i % 15 > 8) ? 'bg-blue-900/10' :
            (i > 8 * 15 && i % 15 < 6) ? 'bg-green-900/10' :
            (i > 8 * 15 && i % 15 > 8) ? 'bg-yellow-900/10' : 'bg-white/5'
          }`}>
            {i === 112 && <Trophy className="w-4 h-4 text-yellow-400 opacity-20" />}
          </div>
        ))}

        {/* Player Token Simulation */}
        <motion.div 
          animate={{ x: (positions.p1 % 15) * 20, y: Math.floor(positions.p1 / 15) * 20 }}
          className="absolute w-6 h-6 bg-red-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center z-10"
        >
          <User className="w-3 h-3 text-white" />
        </motion.div>
      </div>

      <div className="mt-12 w-full max-w-sm flex items-center justify-between px-6 py-8 bg-zinc-900 rounded-[40px] border border-white/5 relative overflow-hidden">
        <div className={`absolute top-0 left-0 w-1/2 h-1 bg-red-500 transition-opacity ${turn === 'p1' ? 'opacity-100' : 'opacity-0'}`} />
        <div className={`absolute top-0 right-0 w-1/2 h-1 bg-blue-500 transition-opacity ${turn === 'p2' ? 'opacity-100' : 'opacity-0'}`} />
        
        <div className="text-center font-bold">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest leading-none mb-1">P1 (YOU)</p>
          <p className="text-xl">Red</p>
        </div>

        <button 
          onClick={rollDice}
          disabled={turn !== 'p1' || isRolling || !!winner}
          className={`w-20 h-20 rounded-3xl flex items-center justify-center shadow-2xl transition-all active:scale-90 ${isRolling ? 'animate-spin bg-zinc-800' : 'bg-yellow-400 text-black hover:bg-yellow-300'}`}
        >
          {isRolling ? <Dice5 className="w-10 h-10" /> : <span className="text-4xl font-black">{dice}</span>}
        </button>

        <div className="text-center font-bold">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest leading-none mb-1">P2 (BOT)</p>
          <p className="text-xl text-blue-400">Blue</p>
        </div>
      </div>

      <AnimatePresence>
        {winner && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-[300] backdrop-blur-md"
          >
            <div className="bg-zinc-900 border border-yellow-400/20 p-12 rounded-[50px] text-center space-y-6">
              <Trophy className="w-20 h-20 text-yellow-400 mx-auto" />
              <h3 className="text-4xl font-black">{winner} WIN!</h3>
              <button 
                onClick={() => { setWinner(null); setPositions({ p1: 0, p2: 0 }); }}
                className="px-10 py-4 bg-yellow-400 text-black font-bold rounded-2xl uppercase tracking-tighter"
              >
                Play Again
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

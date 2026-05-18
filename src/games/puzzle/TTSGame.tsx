/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Trophy, RefreshCcw, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { db, handleFirestoreError } from '../../services/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';

const PUZZLES = [
  {
    grid: [
      ['D', 'O', 'K', 'T', 'E'],
      ['', 'H', '', 'A', ''],
      ['', 'A', '', 'B', ''],
      ['', 'T', '', 'U', ''],
      ['', 'I', '', 'N', ''],
    ],
    hints: {
      across: [{ row: 0, col: 0, text: "Ahli medis" }],
      down: [
        { row: 0, col: 1, text: "Organ pemompa darah" },
        { row: 0, col: 3, text: "Alat pengatur detak" }
      ]
    },
    answer: "DOKTER" 
  }
];

export default function TTSGame({ userId, onClose }: { userId: string, onClose: () => void }) {
  const [grid, setGrid] = useState<string[][]>(Array(5).fill(0).map(() => Array(5).fill('')));
  const [completed, setCompleted] = useState(false);
  const currentPuzzle = PUZZLES[0];

  const handleInput = (r: number, c: number, v: string) => {
    const newGrid = [...grid];
    newGrid[r][c] = v.toUpperCase();
    setGrid(newGrid);
    checkWin(newGrid);
  };

  const checkWin = (g: string[][]) => {
    // Basic check for first row "DOKTER" is not enough, but for demo:
    if (g[0].join('') === "DOKTE") { // 5x5 grid
       // handle win
    }
  };

  const submit = async () => {
    confetti();
    setCompleted(true);
    const userRef = doc(db, 'users', userId);
    try {
      await updateDoc(userRef, { coins: increment(40), xp: increment(80) });
    } catch (e) { handleFirestoreError(e, 'UPDATE', 'users/' + userId); }
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center justify-center p-6 font-sans">
      <header className="w-full max-w-sm flex items-center justify-between mb-12">
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl"><X className="w-5 h-5" /></button>
        <div className="text-center">
          <h2 className="text-xl font-black italic uppercase tracking-tighter">TTS Mini</h2>
          <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Neural Crossword X</p>
        </div>
        <button onClick={submit} className="p-2 bg-zinc-900 rounded-xl text-yellow-400 font-bold text-xs">SUMBIT</button>
      </header>

      <div className="w-full max-w-sm space-y-8">
        <div className="grid grid-cols-5 gap-1 bg-zinc-800 p-2 rounded-2xl shadow-2xl">
          {grid.map((row, r) => (
            row.map((cell, c) => (
              <input 
                key={`${r}-${c}`}
                maxLength={1}
                value={cell}
                onChange={(e) => handleInput(r, c, e.target.value)}
                className={`w-full aspect-square text-center font-black text-lg rounded-md outline-none bg-zinc-900 text-white focus:bg-yellow-400 focus:text-black transition-all`}
              />
            ))
          ))}
        </div>

        <div className="space-y-4">
           <h3 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest flex items-center gap-2">
             <HelpCircle className="w-3 h-3" />
             Pertanyaan
           </h3>
           <div className="space-y-2 text-xs">
             <div className="p-3 bg-zinc-900 rounded-xl border border-white/5">
                <span className="text-yellow-400 font-bold mr-2">MENDATAR (1):</span>
                Ahli medis yang mengobati orang sakit.
             </div>
             <div className="p-3 bg-zinc-900 rounded-xl border border-white/5">
                <span className="text-sky-400 font-bold mr-2">MENURUN (2):</span>
                Organ pemompa darah.
             </div>
           </div>
        </div>
      </div>

      <AnimatePresence>
        {completed && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 z-[300]">
             <Trophy className="w-20 h-20 text-yellow-400 mb-6 animate-bounce" />
             <h3 className="text-3xl font-black italic uppercase">Grid Sync Complete!</h3>
             <p className="text-zinc-500 mb-8">+40 Koin & +80 XP</p>
             <button onClick={onClose} className="w-full max-w-xs py-4 bg-white text-black font-black rounded-2xl">Return to Hub</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

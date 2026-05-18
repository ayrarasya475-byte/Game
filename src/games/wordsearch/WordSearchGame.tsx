/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Search as SearchIcon, CheckCircle2, RotateCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { db, handleFirestoreError } from '../../services/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';

const WORDS = ['GAMESEHAT', 'FIREBASE', 'REACT', 'GEMINI', 'CATUR', 'LUXURY', 'DEFENSE', 'AIZONE'];
const GRID_SIZE = 10;

const generateGrid = () => {
  const grid = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(''));
  const placedWords: string[] = [];

  // Very basic placement logic for demo
  WORDS.forEach(word => {
    const row = Math.floor(Math.random() * GRID_SIZE);
    if (word.length <= GRID_SIZE) {
      for(let i=0; i<word.length; i++) {
        grid[row][i] = word[i];
      }
      placedWords.push(word);
    }
  });

  // Fill randoms
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for(let r=0; r<GRID_SIZE; r++) {
    for(let c=0; c<GRID_SIZE; c++) {
      if(grid[r][c] === '') grid[r][c] = chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return { grid, placedWords };
};

export default function WordSearchGame({ userId, onClose }: { userId: string, onClose: () => void }) {
  const [gridData, setGridData] = useState<string[][]>([]);
  const [targetWords, setTargetWords] = useState<string[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [selection, setSelection] = useState<{r:number, c:number}[]>([]);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const { grid, placedWords } = generateGrid();
    setGridData(grid);
    setTargetWords(placedWords);
  }, []);

  const handleCellClick = (r: number, c: number) => {
    const exists = selection.find(s => s.r === r && s.c === c);
    if (exists) {
      setSelection(selection.filter(s => !(s.r === r && s.c === c)));
    } else {
      setSelection([...selection, {r, c}]);
    }
  };

  useEffect(() => {
    const selectedText = selection.map(s => gridData[s.r][s.c]).join('');
    const reversedText = selectedText.split('').reverse().join('');
    
    const word = targetWords.find(w => w === selectedText || w === reversedText);
    if (word && !foundWords.includes(word)) {
      setFoundWords([...foundWords, word]);
      setSelection([]);
      if (foundWords.length + 1 === targetWords.length) {
        handleWin();
      }
    }
  }, [selection]);

  const handleWin = async () => {
    setCompleted(true);
    confetti();
    const userRef = doc(db, 'users', userId);
    try {
      await updateDoc(userRef, {
        coins: increment(50),
        xp: increment(100)
      });
    } catch (e) {
      handleFirestoreError(e, 'UPDATE', 'users/' + userId);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center p-4 font-sans overflow-hidden">
      <header className="w-full max-w-xl flex items-center justify-between mb-6">
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl"><X className="w-5 h-5" /></button>
        <div className="text-center">
          <h2 className="text-xl font-black italic uppercase tracking-tighter">Cari Kata</h2>
          <p className="text-[8px] text-zinc-500 uppercase tracking-widest italic">Sistem Scrape Visual</p>
        </div>
        <button onClick={() => { const {grid, placedWords} = generateGrid(); setGridData(grid); setTargetWords(placedWords); setFoundWords([]); setSelection([]); }} className="p-2 bg-zinc-900 rounded-xl"><RotateCw className="w-5 h-5" /></button>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center gap-8 w-full">
        <div className="grid grid-cols-10 gap-1 bg-zinc-900 p-2 rounded-2xl border border-white/5">
          {gridData.map((row, ri) => row.map((char, ci) => {
            const isSelected = selection.some(s => s.r === ri && s.c === ci);
            return (
              <button
                key={`${ri}-${ci}`}
                onClick={() => handleCellClick(ri, ci)}
                className={`w-8 h-8 sm:w-10 sm:h-10 text-xs sm:text-sm font-bold rounded-lg transition-all ${isSelected ? 'bg-yellow-400 text-black' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}
              >
                {char}
              </button>
            );
          }))}
        </div>

        <div className="w-full max-w-xl bg-zinc-950 p-6 rounded-3xl border border-white/5 space-y-4">
          <h3 className="text-[10px] uppercase font-black tracking-widest text-zinc-500 text-center">Daftar Kata</h3>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {targetWords.map(word => (
              <span key={word} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${foundWords.includes(word) ? 'bg-green-500 text-white line-through opacity-40' : 'bg-zinc-800 text-zinc-400'}`}>
                {word}
              </span>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {completed && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[300] p-6">
            <div className="bg-zinc-900 p-10 rounded-[40px] border border-yellow-400/20 text-center space-y-4">
              <CheckCircle2 className="w-16 h-16 text-yellow-400 mx-auto" />
              <h3 className="text-3xl font-black italic uppercase">DATA EXTRACTED!</h3>
              <p className="text-zinc-500 text-sm italic">+50 Koin & +100 XP</p>
              <button onClick={onClose} className="w-full py-4 bg-yellow-400 text-black font-bold rounded-2xl">Dashboard</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

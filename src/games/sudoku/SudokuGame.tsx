/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, RotateCcw, CheckCircle2, LayoutGrid, Brain } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { db, handleFirestoreError } from '../../services/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';

// Basic Sudoku Generator/Solver Logic (Simplified for web performance)
const generateSudoku = () => {
  const board = Array(81).fill(0);
  // Simulating a board for now, in production this would use a library or stronger algorithm
  const solved = [
    5,3,4,6,7,8,9,1,2,
    6,7,2,1,9,5,3,4,8,
    1,9,8,3,4,2,5,6,7,
    8,5,9,7,6,1,4,2,3,
    4,2,6,8,5,3,7,9,1,
    7,1,3,9,2,4,8,5,6,
    9,6,1,5,3,7,2,8,4,
    2,8,7,4,1,9,6,3,5,
    3,4,5,2,8,6,1,7,9
  ];
  const masked = [...solved].map(v => (Math.random() > 0.4 ? v : 0));
  return { solved, masked };
};

export default function SudokuGame({ userId, onClose }: { userId: string, onClose: () => void }) {
  const [initial, setInitial] = useState<number[]>([]);
  const [board, setBoard] = useState<number[]>([]);
  const [solvedBoard, setSolvedBoard] = useState<number[]>([]);
  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const [errors, setErrors] = useState<number[]>([]);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const { solved, masked } = generateSudoku();
    setInitial(masked);
    setBoard([...masked]);
    setSolvedBoard(solved);
  }, []);

  const handleCellClick = (index: number) => {
    if (initial[index] !== 0) return;
    setSelectedCell(index);
  };

  const handleInput = (num: number) => {
    if (selectedCell === null || initial[selectedCell] !== 0) return;
    const newBoard = [...board];
    newBoard[selectedCell] = num;
    setBoard(newBoard);

    // Immediate validation
    if (num !== solvedBoard[selectedCell]) {
      setErrors(prev => [...prev, selectedCell!]);
    } else {
      setErrors(prev => prev.filter(i => i !== selectedCell));
    }

    // Check Win
    if (!newBoard.includes(0) && newBoard.every((v, i) => v === solvedBoard[i])) {
      handleWin();
    }
  };

  const handleWin = async () => {
    setCompleted(true);
    confetti();
    const userRef = doc(db, 'users', userId);
    try {
      await updateDoc(userRef, {
        coins: increment(40),
        xp: increment(80)
      });
    } catch (e) {
      handleFirestoreError(e, 'UPDATE', 'users/' + userId);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center justify-center p-4 font-sans">
      <header className="w-full max-w-sm flex items-center justify-between mb-8">
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl"><X className="w-5 h-5" /></button>
        <div className="text-center">
          <h2 className="text-xl font-black italic uppercase tracking-tighter">Sudoku Zen</h2>
          <p className="text-[8px] text-zinc-500 uppercase tracking-widest">Latih Logika AI-mu</p>
        </div>
        <button onClick={() => { const {solved, masked} = generateSudoku(); setInitial(masked); setBoard([...masked]); setSolvedBoard(solved); setErrors([]); }} className="p-2 bg-zinc-900 rounded-xl"><RotateCcw className="w-5 h-5" /></button>
      </header>

      <div className="w-full max-w-xs aspect-square grid grid-cols-9 gap-1 bg-zinc-800 p-1 rounded-2xl border-4 border-zinc-900">
        {board.map((val, i) => {
          const isInitial = initial[i] !== 0;
          const isSelected = selectedCell === i;
          const isError = errors.includes(i);
          const col = i % 9;
          const row = Math.floor(i / 9);
          const isThickRight = col === 2 || col === 5;
          const isThickBottom = row === 2 || row === 5;

          return (
            <button
              key={i}
              onClick={() => handleCellClick(i)}
              className={`
                aspect-square flex items-center justify-center text-lg font-bold transition-all
                ${isInitial ? 'bg-zinc-700 text-zinc-400' : 'bg-zinc-900 text-white'}
                ${isSelected ? 'ring-2 ring-yellow-400 z-10' : ''}
                ${isError ? 'text-red-500' : ''}
                ${isThickRight ? 'mr-0.5' : ''}
                ${isThickBottom ? 'mb-0.5' : ''}
                hover:opacity-80
              `}
            >
              {val !== 0 ? val : ''}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-5 gap-2 w-full max-w-xs">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
          <button 
            key={num}
            onClick={() => handleInput(num)}
            className="h-12 bg-zinc-900 border border-white/5 rounded-xl font-mono font-bold hover:bg-yellow-400 hover:text-black transition-all active:scale-90"
          >
            {num}
          </button>
        ))}
        <button onClick={() => { if(selectedCell !== null) { const nb = [...board]; nb[selectedCell] = 0; setBoard(nb); setErrors(prev => prev.filter(e => e !== selectedCell)); } }} className="h-12 bg-zinc-800 rounded-xl flex items-center justify-center"><X className="w-5 h-5" /></button>
      </div>

      <AnimatePresence>
        {completed && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[300] p-6">
            <div className="bg-zinc-900 p-10 rounded-[40px] border border-yellow-400/20 text-center space-y-4">
              <CheckCircle2 className="w-16 h-16 text-yellow-400 mx-auto" />
              <h3 className="text-3xl font-black italic">SUDOKU CLEAR!</h3>
              <p className="text-zinc-500 text-sm italic">+40 Koin & +80 XP</p>
              <button onClick={onClose} className="w-full py-4 bg-yellow-400 text-black font-bold rounded-2xl">Dashboard</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

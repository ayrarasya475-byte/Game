/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, RefreshCcw, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { db, handleFirestoreError } from '../../services/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';

const WORDS = ['KESEHATAN', 'OLAHRAGA', 'NUTRISI', 'DOKTER', 'APOTEK', 'VITAMIN', 'JANTUNG', 'OXIGEN'];

export default function WordScramble({ userId, onClose }: { userId: string, onClose: () => void }) {
  const [word, setWord] = useState('');
  const [scrambled, setScrambled] = useState<string[]>([]);
  const [input, setInput] = useState<string[]>([]);
  const [completed, setCompleted] = useState(false);

  const initGame = () => {
    const freshWord = WORDS[Math.floor(Math.random() * WORDS.length)];
    setWord(freshWord);
    setScrambled(freshWord.split('').sort(() => Math.random() - 0.5));
    setInput([]);
    setCompleted(false);
  };

  useEffect(() => {
    initGame();
  }, []);

  const addLetter = (char: string, index: number) => {
    setInput([...input, char]);
    const newScrambled = [...scrambled];
    newScrambled.splice(index, 1);
    setScrambled(newScrambled);
  };

  const resetInput = () => {
    setScrambled(word.split('').sort(() => Math.random() - 0.5));
    setInput([]);
  };

  useEffect(() => {
    if (input.join('') === word && word !== '') {
      handleWin();
    }
  }, [input]);

  const handleWin = async () => {
    setCompleted(true);
    confetti();
    const userRef = doc(db, 'users', userId);
    try {
      await updateDoc(userRef, {
        coins: increment(35),
        xp: increment(70)
      });
    } catch (e) {
      handleFirestoreError(e, 'UPDATE', 'users/' + userId);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center justify-center p-6 font-sans">
      <header className="w-full max-w-sm flex items-center justify-between mb-12">
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl"><X className="w-5 h-5" /></button>
        <div className="text-center">
          <h2 className="text-xl font-black italic uppercase tracking-tighter">Susun Kata</h2>
          <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Resonansi Fonetik AI</p>
        </div>
        <button onClick={initGame} className="p-2 bg-zinc-900 rounded-xl"><RefreshCcw className="w-5 h-5" /></button>
      </header>

      <div className="w-full max-w-sm space-y-8">
        <div className="flex flex-wrap justify-center gap-2 min-h-[60px] p-4 bg-zinc-900/50 rounded-[32px] border border-white/5">
          {input.map((char, i) => (
            <motion.div 
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              key={i} className="w-10 h-10 flex items-center justify-center bg-yellow-400 text-black font-black text-lg rounded-xl shadow-lg shadow-yellow-400/10"
            >
              {char}
            </motion.div>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {scrambled.map((char, i) => (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              key={i}
              onClick={() => addLetter(char, i)}
              className="w-12 h-12 flex items-center justify-center bg-zinc-900 border border-white/10 rounded-2xl font-bold text-xl hover:bg-zinc-800 transition-all"
            >
              {char}
            </motion.button>
          ))}
        </div>

        <button 
          onClick={resetInput}
          className="w-full py-4 bg-zinc-950 text-zinc-500 font-bold rounded-2xl border border-white/5 hover:text-white transition-all text-xs uppercase tracking-widest"
        >
          Reset Jawaban
        </button>
      </div>

      <AnimatePresence>
        {completed && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-[300] p-6">
            <div className="bg-zinc-900 p-10 rounded-[48px] border border-green-500/20 text-center space-y-4">
              <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto" />
              <h3 className="text-3xl font-black italic uppercase">WORD SYNCED!</h3>
              <p className="text-zinc-500 text-sm">+35 Koin & +70 XP</p>
              <button onClick={onClose} className="w-full py-4 bg-white text-black font-black rounded-2xl">Dashboard</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

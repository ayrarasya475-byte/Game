/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Trophy, Skull, RotateCcw, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { CoinManager } from '../../services/coinManager';

const WORDS = ["SEHAT", "OLAHRAGA", "NUTRISI", "JANTUNG", "VITAMIN", "PRODUKTIF", "DISIPLIN", "ISTIRAHAT", "KEBUGARAN", "HIDRASI"];

export default function Hangman({ userId, onClose }: { userId: string, onClose: () => void }) {
  const [word, setWord] = useState("");
  const [guessed, setGuessed] = useState<string[]>([]);
  const [wrongCount, setWrongCount] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  const initGame = () => {
    setWord(WORDS[Math.floor(Math.random() * WORDS.length)]);
    setGuessed([]);
    setWrongCount(0);
    setGameOver(false);
    setWon(false);
  };

  useEffect(() => {
    initGame();
  }, []);

  const handleGuess = (char: string) => {
    if (gameOver || guessed.includes(char)) return;
    setGuessed([...guessed, char]);
    if (!word.includes(char)) {
      setWrongCount(w => w + 1);
    }
  };

  useEffect(() => {
    if (wrongCount >= 6) {
      setGameOver(true);
      setWon(false);
    }
    if (word && word.split('').every(char => guessed.includes(char))) {
      setGameOver(true);
      setWon(true);
      confetti();
      CoinManager.addCoins(userId, 30);
    }
  }, [guessed, wrongCount, word]);

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center justify-center p-6 font-sans">
      <header className="w-full max-w-sm flex items-center justify-between mb-8">
        <button onClick={onClose} className="p-3 bg-zinc-900 rounded-2xl"><X /></button>
        <div className="text-center">
          <h2 className="text-2xl font-black italic uppercase tracking-tighter">Hangman AI</h2>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-black text-rose-500">Kesalahan: {wrongCount}/6</p>
        </div>
        <button onClick={initGame} className="p-3 bg-zinc-900 rounded-2xl"><RotateCcw /></button>
      </header>

      <div className="w-full max-w-sm bg-zinc-900 aspect-video rounded-[40px] border border-white/5 mb-8 flex flex-col items-center justify-center p-8">
        {/* Simple Stickman ASCII or Visual */}
        <div className="text-xs font-mono text-zinc-500 mb-4 whitespace-pre">
          {wrongCount > 0 ? "  O " : ""}
          {wrongCount > 1 ? "\n /" : ""}{wrongCount > 2 ? "|" : ""}{wrongCount > 3 ? "\\" : ""}
          {wrongCount > 4 ? "\n / " : ""}{wrongCount > 5 ? "\\ " : ""}
        </div>

        <div className="flex gap-2 flex-wrap justify-center">
          {word.split('').map((char, i) => (
            <div key={i} className="w-8 h-12 border-b-4 border-white/20 flex items-center justify-center text-2xl font-black italic">
              {guessed.includes(char) ? char : ""}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 w-full max-w-sm">
        {alphabet.map((char) => (
          <button
            key={char}
            disabled={guessed.includes(char) || gameOver}
            onClick={() => handleGuess(char)}
            className={`aspect-square rounded-xl flex items-center justify-center text-sm font-black transition-all ${
              guessed.includes(char) 
                ? (word.includes(char) ? 'bg-emerald-500/20 text-emerald-500' : 'bg-rose-500/20 text-rose-500 opacity-30') 
                : 'bg-zinc-800 hover:bg-zinc-700'
            }`}
          >
            {char}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {gameOver && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="fixed inset-0 bg-black/95 flex items-center justify-center z-[300] backdrop-blur-3xl p-6">
            <div className="text-center space-y-8">
              {won ? <Trophy className="w-32 h-32 text-yellow-500 mx-auto" /> : <Skull className="w-32 h-32 text-rose-500 mx-auto" />}
              <div className="space-y-2">
                <h3 className="text-6xl font-black italic uppercase tracking-tighter">
                  {won ? 'BERHASIL!' : 'GAGAL!'}
                </h3>
                <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">
                  Kata: <span className="text-white">{word}</span>
                </p>
              </div>
              <button onClick={initGame} className="w-full py-5 bg-white text-black font-black rounded-3xl uppercase tracking-tighter">Luncurkan Kata Baru</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

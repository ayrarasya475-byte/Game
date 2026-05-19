/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Trophy, RotateCcw, User, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { CoinManager } from '../../services/coinManager';

export default function TicTacToe({ userId, onClose }: { userId: string, onClose: () => void }) {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);
  const [isDraw, setIsDraw] = useState(false);

  const checkWinner = (squares: (string | null)[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return null;
  };

  const handleClick = (i: number) => {
    if (winner || board[i] || !isXNext) return;
    const newBoard = [...board];
    newBoard[i] = 'X';
    setBoard(newBoard);
    setIsXNext(false);
  };

  useEffect(() => {
    const win = checkWinner(board);
    if (win) {
      setWinner(win);
      if (win === 'X') {
        confetti();
        CoinManager.addCoins(userId, 20);
      }
    } else if (board.every(s => s !== null)) {
      setIsDraw(true);
    } else if (!isXNext) {
      setTimeout(makeAiMove, 500);
    }
  }, [board, isXNext]);

  const makeAiMove = () => {
    const newBoard = [...board];
    const available = newBoard.map((s, i) => s === null ? i : null).filter(i => i !== null) as number[];
    if (available.length > 0) {
      // Basic AI: look for win, or block player, or random
      const winMove = available.find(i => {
        const test = [...newBoard]; test[i] = 'O'; return checkWinner(test) === 'O';
      });
      const blockMove = available.find(i => {
        const test = [...newBoard]; test[i] = 'X'; return checkWinner(test) === 'X';
      });
      
      const move = winMove ?? blockMove ?? available[Math.floor(Math.random() * available.length)];
      newBoard[move] = 'O';
      setBoard(newBoard);
      setIsXNext(true);
    }
  };

  const reset = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setIsDraw(false);
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center justify-center p-6 font-sans">
      <header className="w-full max-w-sm flex items-center justify-between mb-12">
        <button onClick={onClose} className="p-3 bg-zinc-900 rounded-2xl"><X /></button>
        <div className="text-center">
          <h2 className="text-2xl font-black italic uppercase tracking-tighter">Tic Tac Toe</h2>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">AI Neural Logic</p>
        </div>
        <button onClick={reset} className="p-3 bg-zinc-900 rounded-2xl"><RotateCcw /></button>
      </header>

      <div className="grid grid-cols-3 gap-3 w-full max-w-sm aspect-square p-4 bg-zinc-900 rounded-[40px] border border-white/5">
        {board.map((cell, i) => (
          <motion.button
            key={i}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleClick(i)}
            className={`aspect-square rounded-3xl flex items-center justify-center text-5xl font-black transition-all ${
              cell === 'X' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' : 
              cell === 'O' ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20' : 
              'bg-white/5 hover:bg-white/10'
            }`}
          >
            {cell}
          </motion.button>
        ))}
      </div>

      <div className="mt-12 w-full max-w-sm grid grid-cols-2 gap-4">
        <div className={`p-6 rounded-3xl border transition-all ${isXNext ? 'bg-blue-500/10 border-blue-500/50 scale-105' : 'bg-zinc-900 border-white/5 opacity-50'}`}>
          <User className="text-blue-500 mb-2" />
          <p className="text-[10px] uppercase font-black text-zinc-500">Anda (X)</p>
          <p className="text-xl font-black uppercase">Giliran</p>
        </div>
        <div className={`p-6 rounded-3xl border transition-all ${!isXNext ? 'bg-rose-500/10 border-rose-500/50 scale-105' : 'bg-zinc-900 border-white/5 opacity-50'}`}>
          <Bot className="text-rose-500 mb-2" />
          <p className="text-[10px] uppercase font-black text-zinc-500">Bot AI (O)</p>
          <p className="text-xl font-black uppercase">Berpikir</p>
        </div>
      </div>

      <AnimatePresence>
        {(winner || isDraw) && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="fixed inset-0 bg-black/95 flex items-center justify-center z-[300] backdrop-blur-3xl p-6">
            <div className="text-center space-y-8">
              <Trophy className={`w-32 h-32 mx-auto ${winner === 'X' ? 'text-blue-500' : winner === 'O' ? 'text-rose-500' : 'text-zinc-500'}`} />
              <div className="space-y-2">
                <h3 className="text-6xl font-black italic uppercase tracking-tighter">
                  {winner === 'X' ? 'MENANG!' : winner === 'O' ? 'KALAH!' : 'SERI!'}
                </h3>
                <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">
                  {winner === 'X' ? 'Koin +20 Berhasil Diamankan' : 'Coba Strategi Lain'}
                </p>
              </div>
              <div className="flex gap-4">
                 <button onClick={reset} className="flex-1 py-5 bg-white text-black font-black rounded-3xl uppercase tracking-tighter">Main Lagi</button>
                 <button onClick={onClose} className="px-8 py-5 bg-zinc-800 text-zinc-400 font-black rounded-3xl"><X /></button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

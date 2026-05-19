/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Dice5, Trophy, User, Home, Goal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { CoinManager } from '../../services/coinManager';

const RED_PATH = [
  /* 0: Base */ null,
  /* 1-51: Common loop starting at RED start */
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  [0, 7], [0, 8],
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [6, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  [7, 14], [8, 14],
  [8, 13], [8, 12], [8, 11], [8, 10], [8, 9], [8, 8],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  [14, 7], [14, 6],
  [13, 6], [12, 6], [11, 6], [10, 6], [9, 6], [8, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  /* 52-56: Home stretch */
  [7, 1], [7, 2], [7, 3], [7, 4], [7, 5],
  /* 57: Goal */
  [7, 7]
];

const BLUE_PATH = [
  null,
  /* Blue loop - offset from RED path */
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [6, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  [7, 14], [8, 14],
  [8, 13], [8, 12], [8, 11], [8, 10], [8, 9], [8, 8],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  [14, 7], [14, 6],
  [13, 6], [12, 6], [11, 6], [10, 6], [9, 6], [8, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  [7, 0], [6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  /* Home stretch */
  [1, 7], [2, 7], [3, 7], [4, 7], [5, 7],
  [7, 7]
];

const getCoords = (color: 'red' | 'blue', step: number, pieceIdx: number) => {
  if (step === 0) {
    if (color === 'red') return { r: 1 + Math.floor(pieceIdx/2)*3, c: 1 + (pieceIdx%2)*3 };
    if (color === 'blue') return { r: 1 + Math.floor(pieceIdx/2)*3, c: 10 + (pieceIdx%2)*3 };
  }
  const path = color === 'red' ? RED_PATH : BLUE_PATH;
  const coords = path[step];
  return { r: coords[0], c: coords[1] };
};

export default function LudoGame({ userId, onClose }: { userId: string, onClose: () => void }) {
  const [turn, setTurn] = useState<'red' | 'blue'>('red');
  const [dice, setDice] = useState(1);
  const [rolling, setRolling] = useState(false);
  const [pieces, setPieces] = useState<{red: number[], blue: number[]}>({
    red: [0, 0, 0, 0],
    blue: [0, 0, 0, 0]
  });
  const [history, setHistory] = useState<string[]>(["Game started. Red's turn."]);
  const [winner, setWinner] = useState<string | null>(null);

  const rollDice = () => {
    if (rolling || winner) return;
    setRolling(true);
    setTimeout(() => {
      const val = Math.floor(Math.random() * 6) + 1;
      setDice(val);
      setRolling(false);
      
      const movablePieces = pieces[turn].map((pos, i) => {
        if (pos === 0 && val === 6) return i;
        if (pos > 0 && pos + val <= 57) return i;
        return -1;
      }).filter(i => i !== -1);

      if (movablePieces.length === 0) {
        setHistory(h => [`${turn.toUpperCase()} rolled ${val} - No moves.`, ...h.slice(0, 4)]);
        setTurn(t => t === 'red' ? 'blue' : 'red');
      } else {
        if (turn === 'blue') {
           const bestIdx = movablePieces.sort((a, b) => pieces.blue[b] - pieces.blue[a])[0];
           setTimeout(() => movePiece(bestIdx, val), 600);
        } else {
           setHistory(h => [`Pilih bidak untuk jalan ${val} langkah`, ...h.slice(0, 4)]);
        }
      }
    }, 600);
  };

  const movePiece = (index: number, steps: number) => {
    setPieces(prev => {
      const currentPieces = [...prev[turn]];
      let nextPos = currentPieces[index];
      if (nextPos === 0) nextPos = 1;
      else nextPos += steps;

      const newPieces = { ...prev, [turn]: currentPieces.map((p, i) => i === index ? nextPos : p) };
      
      // Capturing
      if (nextPos > 0 && nextPos < 52) {
          const coords = getCoords(turn, nextPos, index);
          const opponent = turn === 'red' ? 'blue' : 'red';
          const updatedOpponentPieces = newPieces[opponent].map((p, i) => {
              if (p > 0 && p < 52) {
                  const oppCoords = getCoords(opponent, p, i);
                  if (oppCoords.r === coords.r && oppCoords.c === coords.c) return 0;
              }
              return p;
          });
          newPieces[opponent] = updatedOpponentPieces;
      }

      if (newPieces[turn].every(p => p === 57)) handleWin(turn);
      return newPieces;
    });

    setHistory(h => [`${turn.toUpperCase()} jalan ke langkah ${pieces[turn][index] + steps}`, ...h.slice(0, 4)]);
    if (steps !== 6) setTurn(t => t === 'red' ? 'blue' : 'red');
  };

  const handleWin = async (color: string) => {
    setWinner(color);
    confetti();
    await CoinManager.addCoins(userId, 200);
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center justify-center p-4 font-sans overflow-hidden">
      <header className="w-full max-w-lg flex items-center justify-between mb-4">
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl"><X /></button>
        <div className="text-center">
          <h2 className="text-xl font-black italic uppercase tracking-tighter text-yellow-400">LUDO PRO X</h2>
          <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-black">Strategic Neural Board 8K</p>
        </div>
        <div className="w-10" />
      </header>

      <div className="relative w-full max-w-md aspect-square bg-white border-[12px] border-zinc-900 rounded-[40px] overflow-hidden grid grid-cols-15 shadow-2xl">
        {Array.from({ length: 225 }).map((_, i) => {
          const r = Math.floor(i / 15);
          const c = i % 15;
          const isRedBase = r < 6 && c < 6;
          const isBlueBase = r < 6 && c > 8;
          const isGreenBase = r > 8 && c < 6;
          const isYellowBase = r > 8 && c > 8;
          const isCenter = r >= 6 && r <= 8 && c >= 6 && c <= 8;
          const isRedHome = r === 7 && c > 0 && c < 7;
          const isBlueHome = c === 7 && r > 0 && r < 7;

          let color = 'bg-white';
          if (isRedBase) color = 'bg-red-500/20';
          if (isBlueBase) color = 'bg-blue-500/20';
          if (isGreenBase) color = 'bg-green-500/20';
          if (isYellowBase) color = 'bg-yellow-500/20';
          if (isRedHome) color = 'bg-red-200';
          if (isBlueHome) color = 'bg-blue-200';
          if (isCenter) color = 'bg-zinc-200';

          return (
            <div key={i} className={`border-[0.5px] border-black/5 ${color} flex items-center justify-center`}>
              {r === 7 && c === 7 && <Goal className="w-4 h-4 text-zinc-600" />}
            </div>
          );
        })}

        <div className="absolute inset-0 pointer-events-none">
          {pieces.red.map((p, i) => {
             const coords = getCoords('red', p, i);
             const canMove = turn === 'red' && !rolling && ((p === 0 && dice === 6) || (p > 0 && p + dice <= 57));
             return (
              <motion.button
                key={`r-${i}`}
                initial={false}
                animate={{ left: `${coords.c * 6.66}%`, top: `${coords.r * 6.66}%`, scale: canMove ? 1.1 : 1 }}
                onClick={() => canMove && movePiece(i, dice)}
                className={`absolute w-7 h-7 bg-red-600 rounded-full border-2 border-white shadow-xl flex items-center justify-center pointer-events-auto z-20 ${canMove ? 'ring-4 ring-yellow-400 animate-pulse cursor-pointer' : 'cursor-default'}`}
              >
                <div className="w-2 h-2 bg-white rounded-full opacity-50" />
              </motion.button>
             )
          })}
          {pieces.blue.map((p, i) => {
             const coords = getCoords('blue', p, i);
             return (
              <motion.div
                key={`b-${i}`}
                animate={{ left: `${coords.c * 6.66}%`, top: `${coords.r * 6.66}%` }}
                className="absolute w-7 h-7 bg-blue-600 rounded-full border-2 border-white shadow-xl flex items-center justify-center z-10"
              >
                <div className="w-2 h-2 bg-white rounded-full opacity-50" />
              </motion.div>
             )
          })}
        </div>
      </div>


      <div className="mt-8 w-full max-w-sm flex items-center gap-4 bg-zinc-900/50 p-6 rounded-[40px] border border-white/5">
        <div className={`p-4 rounded-3xl flex flex-col items-center flex-1 transition-all ${turn === 'red' ? 'bg-red-500 text-white scale-110' : 'bg-zinc-800 text-zinc-500'}`}>
          <span className="text-[8px] font-black uppercase">Red</span>
          <div className="flex gap-1 mt-1">
            {pieces.red.map((p, i) => <div key={i} className={`w-1.5 h-1.5 rounded-full ${p === 57 ? 'bg-green-400' : p === 0 ? 'bg-zinc-400' : 'bg-red-200'}`} />)}
          </div>
        </div>

        <button 
          onClick={rollDice}
          disabled={rolling || !!winner}
          className={`w-20 h-20 rounded-3xl flex items-center justify-center shadow-xl transition-all ${rolling ? 'animate-spin bg-zinc-800 text-white' : 'bg-yellow-400 text-black active:scale-90 hover:rotate-12'}`}
        >
          {rolling ? <Dice5 className="w-10 h-10" /> : <span className="text-4xl font-black italic">{dice}</span>}
        </button>

        <div className={`p-4 rounded-3xl flex flex-col items-center flex-1 transition-all ${turn === 'blue' ? 'bg-blue-500 text-white scale-110' : 'bg-zinc-800 text-zinc-500'}`}>
          <span className="text-[8px] font-black uppercase">Blue</span>
          <div className="flex gap-1 mt-1">
            {pieces.blue.map((p, i) => <div key={i} className={`w-1.5 h-1.5 rounded-full ${p === 57 ? 'bg-green-400' : p === 0 ? 'bg-zinc-400' : 'bg-blue-200'}`} />)}
          </div>
        </div>
      </div>

      <div className="mt-4 w-full max-w-sm px-6 h-12 overflow-hidden">
        <AnimatePresence mode="popLayout">
          {history.map((h, i) => (
            <motion.p key={h + i} initial={{y:20, opacity:0}} animate={{y:0, opacity:1}} exit={{y:-20, opacity:0}} className="text-[10px] font-mono text-zinc-500 uppercase text-center mb-1">
              {h}
            </motion.p>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {winner && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="fixed inset-0 bg-black/95 z-[300] flex items-center justify-center p-6 backdrop-blur-3xl">
             <div className="text-center space-y-8">
                <Trophy className="w-32 h-32 text-yellow-400 mx-auto animate-bounce" />
                <h3 className="text-6xl font-black italic uppercase tracking-tighter">{winner} WINS</h3>
                <button onClick={onClose} className="px-12 py-5 bg-white text-black font-black rounded-3xl uppercase tracking-tighter">Exit Ludo Base</button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


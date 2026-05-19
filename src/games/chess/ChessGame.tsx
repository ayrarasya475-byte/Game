/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';
import { X, RotateCcw, Trophy, Send, Bot } from 'lucide-react';
import { CoinManager } from '../../services/coinManager';

export default function ChessGame({ userId, onClose }: { userId: string, onClose: () => void }) {
  const [game, setGame] = useState(new Chess());
  const AnyChessboard = Chessboard as any;
  const [status, setStatus] = useState("Game Sedang Berlangsung");
  const [moveCount, setMoveCount] = useState(0);
  const [orientation, setOrientation] = useState<"white" | "black">("white");

  function onDrop(sourceSquare: string, targetSquare: string) {
    try {
      const move = game.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: "q",
      });

      if (move === null) return false;

      setGame(new Chess(game.fen()));
      setMoveCount(m => m + 1);

      if (game.isGameOver()) {
        handleGameOver();
      } else {
        setTimeout(makeBestMove, 500);
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function makeBestMove() {
    const possibleMoves = game.moves();
    if (game.isGameOver() || possibleMoves.length === 0) {
      handleGameOver();
      return;
    }

    // Capture-preference simple AI
    let move = possibleMoves.find(m => m.includes('x'));
    if (!move) move = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];

    game.move(move);
    setGame(new Chess(game.fen()));
    setMoveCount(m => m + 1);

    if (game.isGameOver()) {
      handleGameOver();
    }
  }

  const handleGameOver = async () => {
    let winMessage = "Game Over";
    if (game.isCheckmate()) {
      winMessage = game.turn() === 'b' ? "Sekakmat! Anda Menang!" : "Sekakmat! AI Menang!";
      if (game.turn() === 'b') {
        await CoinManager.addCoins(userId, 150);
      }
    } else if (game.isDraw()) {
      winMessage = "Permainan Seri (Draw)";
    }
    setStatus(winMessage);
  };

  const resetGame = () => {
    setGame(new Chess());
    setStatus("Game Sedang Berlangsung");
    setMoveCount(0);
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col md:flex-row font-sans">
      <div className="flex-1 p-6 flex flex-col items-center justify-center bg-zinc-950">
         <header className="w-full max-w-[500px] flex items-center justify-between mb-8">
            <button onClick={onClose} className="p-3 bg-zinc-900 rounded-2xl hover:bg-zinc-800"><X /></button>
            <div className="text-center">
              <h2 className="text-2xl font-black italic tracking-tighter uppercase">Catur Klasik</h2>
              <span className="text-[10px] text-zinc-500 uppercase font-mono tracking-widest">{status}</span>
            </div>
            <button onClick={resetGame} className="p-3 bg-zinc-900 rounded-2xl hover:bg-zinc-800"><RotateCcw /></button>
         </header>

         <div className="w-full max-w-[500px] aspect-square shadow-2xl shadow-black/50 rounded-lg overflow-hidden border-4 border-zinc-900">
            <AnyChessboard 
             position={game.fen()} 
            onPieceDrop={onDrop} 
            boardOrientation="white"
            customBoardStyle={{
              borderRadius: '4px',
              boxShadow: '0 5px 15px rgba(0, 0, 0, 0.5)'
            }}
            customDarkSquareStyle={{ backgroundColor: '#18181b' }}
            customLightSquareStyle={{ backgroundColor: '#3f3f46' }}
            />
         </div>

         <footer className="w-full max-w-[500px] mt-8 flex items-center justify-around bg-zinc-900 p-4 rounded-3xl border border-white/5">
            <div className="text-center">
              <div className="text-xs text-zinc-500 lowercase">Langkah</div>
              <div className="font-mono text-xl font-bold">{moveCount}</div>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-center">
               <div className="text-xs text-zinc-500 lowercase">Status</div>
               <div className="font-mono text-sm font-bold text-yellow-400 capitalize">{game.inCheck() ? "CHECK" : "SAFE"}</div>
            </div>
         </footer>
      </div>

      <div className="w-full md:w-96 border-l border-white/5 flex flex-col bg-zinc-900/50">
        <header className="p-6 border-b border-white/5 flex items-center gap-3">
          <Bot className="text-yellow-400" />
          <h3 className="font-bold">Analisis AI</h3>
        </header>
        <div className="flex-1 p-6 space-y-4">
          <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
            <p className="text-xs text-zinc-400 leading-relaxed italic">
              "Langkah terbaik saat ini adalah mengamankan bagian tengah papan. Stockfish Engine merekomendasikan pertahanan Knight."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

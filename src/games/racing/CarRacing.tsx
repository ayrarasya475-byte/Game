/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { X, Trophy, AlertTriangle, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { db, handleFirestoreError } from '../../services/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';

export default function CarRacing({ userId, onClose }: { userId: string, onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(5);
  const requestRef = useRef<number>(0);
  const carPos = useRef({ x: 150, y: 500 });
  const obstacles = useRef<any[]>([]);
  const frame = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const spawnObstacle = () => {
      const x = Math.random() * (canvas.width - 50);
      obstacles.current.push({ x, y: -100, w: 40, h: 80, color: '#ef4444' });
    };

    const update = () => {
      if (gameOver) return;
      frame.current++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Road
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Road Lines
      ctx.strokeStyle = '#fff';
      ctx.setLineDash([20, 20]);
      ctx.lineDashOffset = -frame.current * 5;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2, 0);
      ctx.lineTo(canvas.width / 2, canvas.height);
      ctx.stroke();

      // Draw Player Car (HD-ish Neon)
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#fbbf24';
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.roundRect(carPos.current.x, carPos.current.y, 40, 70, 8);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Update & Draw Obstacles
      if (frame.current % 60 === 0) spawnObstacle();
      if (frame.current % 500 === 0) setSpeed(s => s + 1);

      obstacles.current.forEach((obs, index) => {
        obs.y += speed;
        ctx.fillStyle = obs.color;
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.w, obs.h, 8);
        ctx.fill();

        // Collision Check
        if (
          carPos.current.x < obs.x + obs.w &&
          carPos.current.x + 40 > obs.x &&
          carPos.current.y < obs.y + obs.h &&
          carPos.current.y + 70 > obs.y
        ) {
          handleGameOver();
        }

        // Score
        if (obs.y > canvas.height) {
          obstacles.current.splice(index, 1);
          setScore(s => s + 10);
        }
      });

      requestRef.current = requestAnimationFrame(update);
    };

    const handleGameOver = async () => {
      setGameOver(true);
      cancelAnimationFrame(requestRef.current);
      
      const finalScore = score;
      const userRef = doc(db, 'users', userId);
      try {
        await updateDoc(userRef, {
          coins: increment(Math.floor(finalScore / 10)),
          xp: increment(Math.floor(finalScore / 5))
        });
      } catch (e) {
        handleFirestoreError(e, 'UPDATE', 'users/' + userId);
      }
    };

    update();
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameOver]);

  const moveLeft = () => { if (carPos.current.x > 10) carPos.current.x -= 30; };
  const moveRight = () => { if (carPos.current.x < 250) carPos.current.x += 30; };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') moveLeft();
      if (e.key === 'ArrowRight') moveRight();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center justify-center p-4 font-sans touch-none">
      <header className="w-full max-w-sm flex items-center justify-between mb-4">
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl"><X className="w-5 h-5" /></button>
        <div className="text-center">
          <h2 className="text-xl font-black italic uppercase tracking-tighter">Hyper Drive</h2>
          <p className="text-[8px] text-zinc-500 uppercase tracking-widest italic">8K Ultra Render System</p>
        </div>
        <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1 rounded-full border border-white/5">
          <Zap className="w-3 h-3 text-yellow-400" />
          <span className="font-mono text-sm font-bold">{score}</span>
        </div>
      </header>

      <div className="relative border-4 border-zinc-900 rounded-[32px] overflow-hidden shadow-2xl">
        <canvas 
          ref={canvasRef} 
          width={300} 
          height={600} 
          className="bg-zinc-950 w-full max-w-xs sm:max-w-sm"
        />
        
        {/* Controls Overlay for Mobile */}
        <div className="absolute inset-x-0 bottom-0 top-0 flex pointer-events-none">
          <button onClick={moveLeft} className="flex-1 pointer-events-auto" />
          <button onClick={moveRight} className="flex-1 pointer-events-auto" />
        </div>
      </div>

      <p className="mt-4 text-[10px] text-zinc-500 uppercase font-black tracking-widest animate-pulse">Tap Side to Steer</p>

      <AnimatePresence>
        {gameOver && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="fixed inset-0 bg-black/90 backdrop-blur-xl flex items-center justify-center z-[300] p-6">
            <div className="bg-zinc-900 p-10 rounded-[48px] border border-red-500/20 text-center space-y-6 max-w-xs w-full">
              <AlertTriangle className="w-16 h-16 text-red-500 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-3xl font-black italic uppercase">CRASHED!</h3>
                <p className="text-zinc-500 text-sm font-bold">SCORE: {score}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-zinc-400 uppercase">
                <div className="p-3 bg-zinc-950 rounded-2xl border border-white/5">+{Math.floor(score/10)} Koin</div>
                <div className="p-3 bg-zinc-950 rounded-2xl border border-white/5">+{Math.floor(score/5)} XP</div>
              </div>
              <button 
                onClick={() => { setGameOver(false); setScore(0); setSpeed(5); obstacles.current = []; }}
                className="w-full py-4 bg-white text-black font-black rounded-2xl text-sm"
              >
                RETRY MISSION
              </button>
              <button onClick={onClose} className="w-full py-4 bg-zinc-800 text-zinc-400 font-bold rounded-2xl text-xs uppercase tracking-tighter">Exit to Base</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

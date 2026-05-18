/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Trophy, Music, Play, SkipForward } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { db, handleFirestoreError } from '../../services/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';

export default function TebakLagu({ userId, onClose }: { userId: string, onClose: () => void }) {
  const [song, setSong] = useState<any>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);

  const fetchSong = async () => {
    setLoading(true);
    setInput('');
    try {
      const prompt = `Berikan lirik pendek (1-2 baris saja) dari lagu Indonesia populer (Pop/Rock/Indie). 
      Format HARUS JSON: {"lyrics": "...", "title": "judul lagu", "artist": "nama artis"}.`;
      const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=openai&json=true`);
      const data = await res.json();
      setSong(data);
    } catch (e) {
      setSong({ lyrics: "Kusembah Kau dalam keheningan...", title: "Hampa", artist: "Ari Lasso" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSong();
  }, []);

  const checkAnswer = async () => {
    if (!song) return;
    if (input.toLowerCase().trim().includes(song.title.toLowerCase()) || 
        song.title.toLowerCase().includes(input.toLowerCase().trim())) {
      confetti();
      setScore(s => s + 20);
      const userRef = doc(db, 'users', userId);
      try {
        await updateDoc(userRef, { coins: increment(10), xp: increment(25) });
      } catch (e) { handleFirestoreError(e, 'UPDATE', 'users/' + userId); }
      fetchSong();
    } else {
      alert("Hampir! Coba lagi.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center justify-center p-6 font-sans">
      <header className="w-full max-w-sm flex items-center justify-between mb-12">
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl"><X className="w-5 h-5" /></button>
        <div className="text-center">
          <h2 className="text-xl font-black italic uppercase tracking-tighter">Audio Scraper</h2>
          <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Analisis Lirik AI</p>
        </div>
        <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1 rounded-full text-yellow-400">
          <Trophy className="w-4 h-4" />
          <span className="font-mono text-sm font-bold">{score}</span>
        </div>
      </header>

      <div className="w-full max-w-sm space-y-8">
        <div className="p-8 bg-zinc-900 border border-white/5 rounded-[40px] text-center space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-indigo-500/20 blur-2xl" />
          <Music className="w-12 h-12 text-indigo-400 mx-auto" />
          
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="space-y-2">
                <div className="h-4 bg-zinc-800 rounded-full w-3/4 mx-auto animate-pulse" />
                <div className="h-4 bg-zinc-800 rounded-full w-1/2 mx-auto animate-pulse" />
              </motion.div>
            ) : (
              <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="space-y-4">
                <p className="text-lg font-medium italic text-zinc-300 leading-relaxed">
                  "{song?.lyrics}"
                </p>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Artist: {song?.artist}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-3">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && checkAnswer()}
            placeholder="Judul Lagu..."
            className="w-full bg-zinc-900 border border-white/10 rounded-2xl p-4 text-center text-lg font-bold outline-none focus:border-indigo-400 transition-colors"
          />
          <div className="flex gap-2">
            <button 
              onClick={checkAnswer}
              className="flex-1 py-4 bg-indigo-500 text-white font-black rounded-2xl shadow-lg shadow-indigo-500/10 active:scale-95"
            >
              TEBAK
            </button>
            <button onClick={fetchSong} className="p-4 bg-zinc-900 border border-white/5 rounded-2xl hover:bg-zinc-800"><SkipForward className="w-6 h-6" /></button>
          </div>
        </div>
      </div>
    </div>
  );
}

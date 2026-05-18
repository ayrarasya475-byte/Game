/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Search as SearchIcon, Brain, Sparkles, Network } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

export default function TipsTricks({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  const getTips = async () => {
    if (!query) return;
    setIsThinking(true);
    try {
      const systemPrompt = "Kamu adalah GameSehat-X AI Expert. Tugasmu adalah memberikan Tips & Trik mendalam tentang topik yang diminta user. Kamu harus berpikir (think) dan mencari referensi terbaik di seluruh web.";
      const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(systemPrompt + "\n\nUser nanya: " + query)}?model=openai`);
      const text = await res.text();
      setResult(text);
    } catch (e) {
      setResult("Gagal terhubung ke Neural Network. Coba lagi nanti.");
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col font-sans overflow-hidden">
      <header className="p-4 border-b border-white/5 flex items-center justify-between sticky top-0 bg-black z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-black tracking-tighter uppercase leading-none text-sm italic">Tips & Tech</h2>
            <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Deep Web AI Analysis</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl"><X className="w-4 h-4" /></button>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div className="space-y-4">
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
              <SearchIcon className="w-4 h-4" />
            </div>
            <input 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && getTips()}
              placeholder="Cari teknik, tips, atau solusi..."
              className="w-full bg-zinc-900 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-xs focus:border-amber-400 outline-none transition-all placeholder:text-zinc-600"
            />
            <button 
              onClick={getTips}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-amber-500 text-black font-black text-[10px] rounded-xl uppercase tracking-tighter"
            >
              Proses
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {isThinking ? (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="p-8 text-center space-y-4">
              <Network className="w-10 h-10 text-amber-500 mx-auto animate-pulse" />
              <div className="space-y-2">
                <p className="text-[10px] text-zinc-500 uppercase font-black animate-bounce">AI is Searching the web...</p>
                <div className="h-1 bg-zinc-900 w-full max-w-[100px] mx-auto rounded-full overflow-hidden">
                  <motion.div initial={{x:'-100%'}} animate={{x:'100%'}} transition={{repeat:Infinity, duration:1.5}} className="h-full bg-amber-400 w-1/2" />
                </div>
              </div>
            </motion.div>
          ) : result && (
            <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} className="bg-zinc-900 p-6 rounded-[32px] border border-white/5">
              <div className="prose prose-invert prose-xs max-w-none text-xs leading-relaxed">
                <ReactMarkdown>{result}</ReactMarkdown>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <footer className="p-4 border-t border-white/5 bg-zinc-950">
        <div className="flex items-center gap-2 text-[8px] text-zinc-500 uppercase font-bold tracking-widest">
          <Brain className="w-3 h-3" />
          <span>Powered by Search + AI thinking mode</span>
        </div>
      </footer>
    </div>
  );
}

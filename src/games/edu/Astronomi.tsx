/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Telescope, Globe, Orbit, Search as SearchIcon, Brain } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Astronomi({ onClose }: { onClose: () => void }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activePlanet, setActivePlanet] = useState('Mars');

  const fetchSpaceData = async (subject: string) => {
    setLoading(true);
    try {
      const prompt = `Berikan fakta astronomi menarik tentang ${subject} dalam Bahasa Indonesia. 
      Sertakan Data fisik (massa, jarak, suhu) dan 1 misteri yang belum terpecahkan. 
      Format HARUS JSON: {"name": "...", "facts": ["...", "..."], "stats": {"dist": "...", "temp": "...", "mass": "..."}, "mystery": "..."}.`;
      const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=openai&json=true`);
      const body = await res.json();
      setData(body);
    } catch (e) {
      setData({ name: "Mars", facts: ["Planet Merah", "Punya gunung tertinggi"], stats: { dist: "225 jt km", temp: "-63 C", mass: "0.1 Earths" }, mystery: "Air purba" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpaceData(activePlanet);
  }, [activePlanet]);

  const planets = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col font-sans overflow-hidden">
      <header className="p-4 border-b border-white/5 flex items-center justify-between bg-zinc-950/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-sky-600 rounded-lg flex items-center justify-center">
            <Telescope className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-black tracking-tighter uppercase leading-none text-sm italic">Star Map</h2>
            <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Galactic AI Analysis</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl"><X className="w-4 h-4" /></button>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
          {planets.map(p => (
            <button 
              key={p} 
              onClick={() => setActivePlanet(p)}
              className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-tighter transition-all whitespace-nowrap ${activePlanet === p ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/20' : 'bg-zinc-900 text-zinc-500 border border-white/5'}`}
            >
              {p}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="flex flex-col items-center justify-center h-64 gap-4">
               <Orbit className="w-12 h-12 text-sky-500 animate-spin-slow" />
               <p className="text-[10px] text-zinc-500 uppercase font-black animate-pulse">Scanning Deep Space...</p>
            </motion.div>
          ) : (
            <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="space-y-6">
              <div className="p-8 bg-gradient-to-br from-zinc-900 to-zinc-950 rounded-[40px] border border-white/10 text-center relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-sky-500/10 blur-[80px] rounded-full" />
                <Globe className="w-16 h-16 text-sky-400 mx-auto mb-4" />
                <h3 className="text-4xl font-black italic tracking-tighter uppercase mb-2">{data?.name}</h3>
                <div className="flex justify-center gap-4 text-[10px] font-mono text-zinc-400 uppercase">
                  <span>{data?.stats?.dist}</span>
                  <span className="w-1 h-1 bg-zinc-700 rounded-full my-auto" />
                  <span>{data?.stats?.temp}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {data?.facts?.map((f: string, i: number) => (
                  <div key={i} className="p-4 bg-zinc-900/50 rounded-2xl border border-white/5 text-xs text-zinc-300 leading-relaxed italic">
                    • {f}
                  </div>
                ))}
              </div>

              <div className="p-6 bg-rose-500/10 border border-rose-500/20 rounded-3xl space-y-2">
                <h4 className="text-[10px] font-black uppercase text-rose-400 tracking-widest flex items-center gap-2">
                   <Brain className="w-3 h-3" />
                   Space Mystery
                </h4>
                <p className="text-xs text-rose-200/80 leading-relaxed italic">"{data?.mystery}"</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Languages, Search, Mic, BookOpen, Quote } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function LanguageGame({ onClose }: { onClose: () => void }) {
  const [targetLang, setTargetLang] = useState('English');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [translation, setTranslation] = useState<string | null>(null);

  const LANGUAGES = ['English', 'Japanese', 'Korean', 'French', 'German', 'Spanish', 'Arabic', 'Russian'];

  const fetchLesson = async () => {
    setLoading(true);
    setTranslation(null);
    try {
      const prompt = `Berikan 5 frasa dasar dalam bahasa ${targetLang} untuk pemula. 
      Sertakan Cara baca (romaji/phonetic) dan Arti Bahasa Indonesia.
      Juga berikan 1 Quote keren dalam bahasa tersebut.
      Format HARUS JSON: {"phrases": [{"original": "...", "reads": "...", "meaning": "..."}], "quote": {"text": "...", "author": "..."}}.`;
      const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=openai&json=true`);
      const body = await res.json();
      setData(body);
    } catch (e) {
      setData({ phrases: [{ original: "Hello", reads: "Hallo", meaning: "Halo" }], quote: { text: "Carpe Diem", author: "Horace" } });
    } finally {
      setLoading(false);
    }
  };

  const translateText = async () => {
    if (!query) return;
    try {
      const prompt = `Terjemahkan teks ini ke dalam bahasa ${targetLang}: "${query}". Berikan hanya hasil terjemahannya saja.`;
      const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=openai`);
      const text = await res.text();
      setTranslation(text);
    } catch (e) {
      setTranslation("Gagal menerjemahkan.");
    }
  };

  useEffect(() => {
    fetchLesson();
  }, [targetLang]);

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col font-sans overflow-hidden">
      <header className="p-4 border-b border-white/5 flex items-center justify-between bg-zinc-950 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
            <Languages className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-black tracking-tighter uppercase leading-none text-sm italic">Polyglot AI</h2>
            <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">50+ Language Neural Core</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl"><X className="w-4 h-4" /></button>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
          {LANGUAGES.map(l => (
            <button 
              key={l} 
              onClick={() => setTargetLang(l)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-tighter transition-all whitespace-nowrap ${targetLang === l ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'bg-zinc-900 text-zinc-500 border border-white/5'}`}
            >
              {l}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <div className="relative">
            <input 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && translateText()}
              placeholder={`Terjemahkan ke ${targetLang}...`}
              className="w-full bg-zinc-900 border border-white/10 rounded-2xl p-4 pr-12 text-xs outline-none focus:border-indigo-400 transition-all"
            />
            <button onClick={translateText} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-indigo-400 hover:scale-110 transition-transform">
              <Search className="w-4 h-4" />
            </button>
          </div>

          <AnimatePresence>
            {translation && (
              <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl">
                <span className="text-[8px] uppercase font-black text-indigo-400 tracking-widest block mb-1">Result:</span>
                <p className="text-sm font-bold text-white">{translation}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-4">
           <div className="flex items-center gap-2">
             <BookOpen className="w-4 h-4 text-zinc-500" />
             <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Daily Phrases</h3>
           </div>
           
           <AnimatePresence mode="wait">
             {loading ? (
               <motion.div key="loader" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="space-y-2">
                 {[1,2,3].map(i => <div key={i} className="h-12 bg-zinc-900/50 rounded-2xl animate-pulse" />)}
               </motion.div>
             ) : (
               <motion.div key="list" initial={{opacity:0}} animate={{opacity:1}} className="grid grid-cols-1 gap-2">
                 {data?.phrases?.map((p: any, i: number) => (
                   <div key={i} className="p-4 bg-zinc-900 border border-white/5 rounded-2xl flex justify-between items-center group hover:border-white/20 transition-all">
                     <div>
                       <div className="font-bold text-sm text-white">{p.original}</div>
                       <div className="text-[9px] text-zinc-500 italic lowercase">{p.reads}</div>
                     </div>
                     <div className="text-[9px] font-black uppercase text-indigo-400">{p.meaning}</div>
                   </div>
                 ))}
               </motion.div>
             )}
           </AnimatePresence>
        </div>

        {data?.quote && (
          <div className="p-6 bg-zinc-900/50 rounded-[32px] border border-white/5 space-y-4 relative overflow-hidden">
            <Quote className="absolute top-4 left-4 w-12 h-12 text-white/5 -rotate-12" />
            <p className="text-sm italic text-zinc-300 leading-relaxed relative z-10">"{data.quote.text}"</p>
            <div className="text-[9px] uppercase font-black text-indigo-500 tracking-widest">— {data.quote.author}</div>
          </div>
        )}
      </div>
    </div>
  );
}

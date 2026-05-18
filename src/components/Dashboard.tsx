/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  Calculator, Languages, Globe2, Image, HelpCircle, FastForward, 
  TableProperties, Hash, Music, Type, Search, Brain, 
  RotateCw, Grid3X3, Palette, Car, Star, Telescope, Dice5, 
  CheckCircle2, Swords, MessageSquare, Sparkles
} from 'lucide-react';

const GAMES = [
  { id: 'math', name: 'Kuis Matematika', icon: <Calculator />, color: 'bg-blue-500', type: 'Priority' },
  { id: 'indo', name: 'Kuis Bhs. Indonesia', icon: <Languages />, color: 'bg-red-500', type: 'Priority' },
  { id: 'umum', name: 'Pengetahuan Umum', icon: <Globe2 />, color: 'bg-green-500', type: 'Priority' },
  { id: 'tebak_gambar', name: 'Tebak Gambar', icon: <Image />, color: 'bg-purple-500', type: 'Priority' },
  { id: 'siapa_aku', name: 'Siapa Aku?', icon: <HelpCircle />, color: 'bg-yellow-500', type: 'Priority' },
  { id: 'cepat_tepat', name: 'Cepat Tepat', icon: <FastForward />, color: 'bg-orange-500', type: 'Priority' },
  { id: 'tts', name: 'TTS Mini', icon: <TableProperties />, color: 'bg-pink-500', type: 'Priority' },
  { id: 'catur', name: 'Catur Klasik', icon: <Hash />, color: 'bg-zinc-600', type: 'Catur' },
  { id: 'tebak_lagu', name: 'Tebak Lagu', icon: <Music />, color: 'bg-indigo-500', type: 'Game' },
  { id: 'susun_kata', name: 'Susun Kata', icon: <Type />, color: 'bg-cyan-500', type: 'Game' },
  { id: 'cari_kata', name: 'Cari Kata', icon: <Search />, color: 'bg-teal-500', type: 'Game' },
  { id: 'memori', name: 'Game Memori', icon: <Brain />, color: 'bg-rose-500', type: 'Game' },
  { id: 'warna', name: 'Color Switch', icon: <RotateCw />, color: 'bg-amber-500', type: 'Game' },
  { id: 'sudoku', name: 'Sudoku', icon: <Grid3X3 />, color: 'bg-slate-500', type: 'Game' },
  { id: 'balapan', name: 'Balapan Mobil', icon: <Car />, color: 'bg-red-600', type: 'PWA' },
  { id: 'drawing', name: 'AI Drawing', icon: <Palette />, color: 'bg-violet-500', type: 'Art' },
  { id: 'astronomi', name: 'Astronomi', icon: <Telescope />, color: 'bg-sky-700', type: 'Space' },
  { id: 'ludo', name: 'Ludo HD', icon: <Dice5 />, color: 'bg-emerald-500', type: 'Board' },
  { id: 'belajar_bahasa', name: 'Belajar Bahasa', icon: <Languages />, color: 'bg-indigo-600', type: 'Edu' },
  { id: 'tips', name: 'Tips & Tricks', icon: <Sparkles />, color: 'bg-amber-600', type: 'Utility' },
];

export default function Dashboard({ profile, onLaunchGame }: { profile: any, onLaunchGame: (id: string) => void }) {
  return (
    <div className="p-4 space-y-6 pb-12">
      <header className="space-y-1">
        <h2 className="text-2xl font-black tracking-tighter uppercase italic">Dashboard</h2>
        <p className="text-zinc-500 text-[10px] uppercase tracking-widest font-bold">Pilih misi permainamu.</p>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {GAMES.map((game, index) => (
          <motion.button
            key={game.id}
            onClick={() => onLaunchGame(game.id)}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.03 }}
            className="group relative h-40 bg-zinc-900 border border-white/5 rounded-2xl overflow-hidden text-left hover:border-white/20 transition-all active:scale-[0.98]"
          >
            <div className={`absolute -right-4 -top-4 w-20 h-20 ${game.color} opacity-10 blur-2xl group-hover:opacity-30 transition-opacity`} />
            
            <div className="p-4 h-full flex flex-col justify-between">
              <div className="space-y-3">
                <div className={`w-10 h-10 ${game.color} rounded-xl flex items-center justify-center text-white shadow-lg shadow-black/20`}>
                  {React.cloneElement(game.icon as any, { className: 'w-5 h-5' })}
                </div>
                <div className="space-y-0.5">
                  <h3 className="font-bold text-sm leading-tight uppercase tracking-tighter">{game.name}</h3>
                  <span className="text-[8px] uppercase tracking-widest font-mono text-zinc-500">{game.type}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[8px] font-mono text-zinc-400">
                <div className="flex items-center gap-1">
                  <Star className="w-2.5 h-2.5 text-yellow-400" />
                  <span>XP Boost</span>
                </div>
              </div>
            </div>

            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.button>
        ))}
      </div>
    </div>
  );
}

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
  CheckCircle2, Swords, MessageSquare, Sparkles, Zap, Skull
} from 'lucide-react';

const GAMES = [
  { id: 'math', name: 'Math Board', icon: <Calculator />, color: 'bg-amber-600', type: 'Quiz' },
  { id: 'indo', name: 'Bahasa Quiz', icon: <Type />, color: 'bg-red-600', type: 'Language' },
  { id: 'umum', name: 'Trivia Umum', icon: <Globe2 />, color: 'bg-emerald-600', type: 'Knowledge' },
  { id: 'tebak_gambar', name: 'Vision Hack', icon: <Image />, color: 'bg-purple-600', type: 'Visual' },
  { id: 'siapa_aku', name: 'Quest AI', icon: <Brain />, color: 'bg-rose-600', type: 'Logic' },
  { id: 'cepat_tepat', name: 'Cepat Tepat', icon: <FastForward />, color: 'bg-orange-600', type: 'Speed' },
  { id: 'tts', name: 'TTS Mini', icon: <TableProperties />, color: 'bg-indigo-600', type: 'Puzzle' },
  { id: 'catur', name: 'Catur Pro', icon: <Swords />, color: 'bg-zinc-800', type: 'Board' },
  { id: 'ludo', name: 'Ludo HD', icon: <Dice5 />, color: 'bg-blue-600', type: 'Multiplayer' },
  { id: 'tebak_lagu', name: 'Tebak Lagu', icon: <Music />, color: 'bg-pink-600', type: 'Audio' },
  { id: 'susun_kata', name: 'Susun Kata', icon: <RotateCw />, color: 'bg-cyan-600', type: 'Word' },
  { id: 'cari_kata', name: 'Cari Kata', icon: <Grid3X3 />, color: 'bg-teal-600', type: 'Focus' },
  { id: 'memori', name: 'Memory Flip', icon: <RotateCw />, color: 'bg-lime-600', type: 'Brain' },
  { id: 'ular_tangga', name: 'Ular Tangga', icon: <Dice5 />, color: 'bg-green-700', type: 'Board' },
  { id: 'sudoku', name: 'Sudoku Zen', icon: <Hash />, color: 'bg-violet-700', type: 'Logic' },
  { id: 'warna', name: 'Color Flow', icon: <Star />, color: 'bg-yellow-600', type: 'Action' },
  { id: 'ketuk', name: 'Tap Race', icon: <Zap />, color: 'bg-red-700', type: 'Reflex' },
  { id: 'tictactoe', name: 'Neural XO', icon: <Hash />, color: 'bg-indigo-700', type: 'PvE' },
  { id: 'hangman', name: 'Code Breaker', icon: <Skull />, color: 'bg-zinc-700', type: 'Puzzle' },
  { id: 'drawing', name: 'AI Drawing', icon: <Palette />, color: 'bg-fuchsia-600', type: 'Creative' },
  { id: 'balapan', name: 'Hyper Drive', icon: <Car />, color: 'bg-slate-800', type: 'Racing' },
  { id: 'belajar_bahasa', name: 'Language AI', icon: <Languages />, color: 'bg-indigo-500', type: 'Edu' },
  { id: 'astronomi', name: 'Star Map', icon: <Telescope />, color: 'bg-sky-900', type: 'Science' },
  { id: 'tips', name: 'Deep Tips', icon: <Sparkles />, color: 'bg-amber-500', type: 'Utility' },
  { id: 'news', name: 'AI News', icon: <MessageSquare />, color: 'bg-blue-900', type: 'Info' },
  { id: 'makna', name: 'Tebak Makna', icon: <Search />, color: 'bg-yellow-900', type: 'Language' },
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

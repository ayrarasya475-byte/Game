/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError } from '../../services/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { 
  Zap, Trophy, Clock, X, Check, 
  HelpCircle, Lightbulb, Calculator as CalcIcon, Bot
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'motion/react';
import { CoinManager } from '../../services/coinManager';
import { Firewall } from '../../lib/security/Firewall';

interface QuizQuestion {
  question: string;
  options?: string[];
  answer: string;
  type: 'math' | 'text';
}

export default function QuizGame({ type, userId, onClose }: { type: string, userId: string, onClose: () => void }) {
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(15);
  const [input, setInput] = useState('');
  const [streak, setStreak] = useState(0);

  const generateQuestion = async () => {
    try {
      Firewall.check();
      setLoading(true);
      setTimer(20);
      setInput('');
      
      const typeMap: Record<string, string> = {
        'math': 'Matematika (aritmatika dasar +, -, *, /). Berikan angka random.',
        'indo': 'Bahasa Indonesia (sinonim, antonim, atau definisi kata).',
        'umum': 'Pengetahuan Umum (Sejarah, Geografi, atau Sains).',
        'siapa_aku': 'Teka-teki "Siapa Aku?". Berikan 2 deskripsi singkat.',
        'cepat_tepat': 'Pertanyaan logika atau trivia sangat singkat.',
        'tebak_gambar': 'Deskripsi objek/hewan tanpa menyebutkan namanya.',
        'makna': 'KBBI Tebak Makna Kata (deskripsi kata, user tebak katanya).',
        'news': 'Tebak keaslian berita (berikan headline unik, user tebak Fakta atau Hoax).',
      };

      const prompt = `Generate 1 soal kuis tipe ${typeMap[type] || type} untuk GameSehat-X. 
      Format: JSON { "question": "teks soal", "answer": "jawaban 1 kata", "type": "text" }. 
      Pastikan jawaban valid dan hanya 1 kata/angka.`;
      
      const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=openai&json=true`);
      const data = await res.json();
      setQuestion(data);
    } catch (e) {
      setQuestion({ question: "Berapa 10 + 20?", answer: "30", type: "math" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateQuestion();
  }, []);

  useEffect(() => {
    if (timer > 0 && !loading) {
      const t = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(t);
    } else if (timer === 0 && !loading) {
      handleTimeout();
    }
  }, [timer, loading]);

  const handleTimeout = () => {
    setStreak(0);
    generateQuestion();
  };

  const checkAnswer = async () => {
    if (!question || !question.answer) return;

    const isCorrect = input.toLowerCase().trim() === question.answer.toLowerCase().trim();

    if (isCorrect) {
      confetti({ particleCount: 50, spread: 60, colors: ['#FACC15', '#FFFFFF'] });
      setScore(s => s + 10 + (streak * 2));
      setStreak(st => st + 1);
      
      // Update coins and XP using CoinManager
      CoinManager.addCoins(userId, 5 + (streak > 2 ? 2 : 0));
      
      generateQuestion();
    } else {
      setStreak(0);
      // Animation or shake would go here
      alert("Salah! Jawaban: " + question.answer);
      generateQuestion();
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col font-sans">
      <header className="p-4 flex items-center justify-between border-b border-white/5">
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full"><X className="w-5 h-5"/></button>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-yellow-400">
            <Trophy className="w-4 h-4" />
            <span className="font-mono font-bold text-base">{score}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className={`w-4 h-4 ${timer < 5 ? 'text-red-500 animate-pulse' : 'text-zinc-500'}`} />
            <span className="font-mono font-bold text-base">{timer}s</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-zinc-500 text-[10px] font-bold uppercase tracking-widest">
          Streak: <span className="text-white">{streak}</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4 space-y-8 max-w-xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading" 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3"
            >
              <Zap className="w-8 h-8 text-yellow-400 animate-bounce" />
              <p className="font-mono text-[8px] uppercase tracking-widest text-zinc-500">AI sedang meracik soal...</p>
            </motion.div>
          ) : (
            <motion.div 
              key="question"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full space-y-8"
            >
              <div className="text-center space-y-2">
                <h3 className="text-zinc-500 uppercase font-black tracking-widest text-[8px]">{type} Challenge</h3>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tighter leading-tight italic">
                  {question?.question}
                </h2>
              </div>

              <div className="space-y-3">
                <input 
                  autoFocus
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && checkAnswer()}
                  className="w-full bg-zinc-900 border border-white/10 focus:border-yellow-400 rounded-2xl p-4 text-xl font-bold text-center transition-all outline-none"
                  placeholder="Ketik Jawaban..."
                />
                <button 
                  onClick={checkAnswer}
                  className="w-full py-4 bg-yellow-400 text-black font-black text-lg rounded-2xl shadow-lg shadow-yellow-400/10 active:scale-95 transition-all uppercase tracking-tighter"
                >
                  Kirim
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="p-4 border-t border-white/5 grid grid-cols-3 gap-2">
        <PowerUp icon={<Lightbulb className="w-4 h-4"/>} label="Hint" cost={20} onClick={() => alert("Fitur Hint segera hadir!")} />
        <PowerUp icon={<CalcIcon className="w-4 h-4"/>} label="Calc" cost={35} onClick={() => alert("Kalkulator AI sedang disiapkan.")} />
        <PowerUp icon={<Bot className="w-4 h-4"/>} label="AI" cost={100} onClick={() => alert("AI Expert akan membantumu segera.")} />
      </footer>
    </div>
  );
}

function PowerUp({ icon, label, cost, onClick }: { icon: React.ReactNode, label: string, cost: number, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="flex flex-col items-center justify-center p-2 bg-zinc-900 border border-white/5 rounded-xl hover:border-white/20 transition-all group active:scale-95"
    >
      <div className="group-hover:text-yellow-400 transition-colors">{icon}</div>
      <span className="text-[8px] uppercase font-black mt-1 tracking-widest">{label}</span>
      <span className="text-[7px] text-zinc-600 uppercase font-bold">{cost} Koin</span>
    </button>
  );
}

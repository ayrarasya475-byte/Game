/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Send, Brain, Trophy, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { db, handleFirestoreError } from '../../services/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';

export default function AiQuest({ userId, onClose }: { userId: string, onClose: () => void }) {
  const [quest, setQuest] = useState<any>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [isJudging, setIsJudging] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchQuest = async () => {
    setLoading(true);
    setQuest(null);
    setFeedback(null);
    setInput('');
    try {
      const prompt = `Berikan satu pertanyaan edukasi atau logika yang sangat mendalam dan kompleks. User harus memberikan jawaban deskriptif. 
      Format HARUS JSON: {"question": "teks pertanyaan panjang", "criteria": "apa yang dicari dari jawaban"}.`;
      const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=openai&json=true`);
      const data = await res.json();
      setQuest(data);
    } catch (e) {
      setQuest({ question: "Jelaskan bagaimana proses fotosintesis berkontribusi pada rantai makanan global secara mendetail.", criteria: "proses kimia dan dampaknya" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuest();
  }, []);

  const submitAnswer = async () => {
    if (!input || isJudging) return;
    setIsJudging(true);
    try {
      const judgePrompt = `Pertanyaan: ${quest.question}\nJawaban User: ${input}\nKriteria: ${quest.criteria}\n\nBerikan penilaian (Benar/Salah) dan jelaskan alasannya singkat. Jika benar, katakan 'BENAR' di awal kalimat.`;
      const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(judgePrompt)}?model=openai`);
      const text = await res.text();
      setFeedback(text);
      
      if (text.toUpperCase().includes('BENAR')) {
        confetti();
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, { coins: increment(50), xp: increment(150) });
      }
    } catch (e) {
      console.error(e);
      setFeedback("AI Gagal menilai. Coba lagi.");
    } finally {
      setIsJudging(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col font-sans overflow-hidden">
      <header className="p-4 border-b border-white/5 flex items-center justify-between bg-zinc-950">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-black tracking-tighter uppercase leading-none text-sm italic">AI Quest</h2>
            <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Neural Evaluation System</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 bg-zinc-900 rounded-xl hover:bg-zinc-800 transition-colors"><X className="w-4 h-4" /></button>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div className="bg-zinc-900/50 p-6 rounded-[32px] border border-white/5 space-y-6 min-h-[200px] flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="space-y-3">
                <div className="h-2 bg-zinc-800 rounded-full w-full animate-pulse" />
                <div className="h-2 bg-zinc-800 rounded-full w-5/6 animate-pulse" />
                <div className="h-2 bg-zinc-800 rounded-full w-4/6 animate-pulse" />
              </motion.div>
            ) : (
              <motion.div initial={{opacity:0, scale:0.98}} animate={{opacity:1, scale:1}} className="space-y-4">
                <span className="text-[8px] text-zinc-500 uppercase font-black tracking-widest px-2 py-1 bg-black rounded-md border border-white/5">Question Payload</span>
                <h3 className="text-xl font-bold tracking-tight text-white leading-relaxed">
                  {quest?.question}
                </h3>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {feedback && (
          <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className={`p-6 rounded-[24px] border ${feedback.toUpperCase().includes('BENAR') ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
            <h4 className="font-black uppercase text-[10px] tracking-widest mb-2 flex items-center gap-2">
              <AlertCircle className="w-3 h-3" />
              AI Feedback
            </h4>
            <p className="text-xs leading-relaxed italic">{feedback}</p>
          </motion.div>
        )}

        <div className="space-y-4">
          <textarea 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isJudging}
            placeholder="Ketik jawaban analisismu di sini..."
            className="w-full h-32 bg-zinc-900 border border-white/10 rounded-2xl p-4 text-xs focus:border-rose-500 outline-none transition-all placeholder:text-zinc-700 resize-none"
          />
          <button 
            onClick={submitAnswer}
            disabled={isJudging || !input}
            className="w-full py-4 bg-rose-500 text-white font-black rounded-2xl shadow-lg shadow-rose-500/20 active:scale-95 transition-all text-sm uppercase flex items-center justify-center gap-2"
          >
            {isJudging ? (
              <>
                <motion.div animate={{rotate:360}} transition={{repeat:Infinity, duration:1, ease:'linear'}} className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                AI IS JUDGING...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                SUBMIT ANALYSIS
              </>
            )}
          </button>
        </div>
      </div>

      {!loading && !isJudging && (
        <div className="p-4 border-t border-white/5 flex gap-2">
           <button onClick={fetchQuest} className="flex-1 py-3 bg-zinc-900 text-zinc-500 font-bold rounded-xl text-[10px] uppercase tracking-widest hover:text-white transition-colors">Tukar Soal</button>
        </div>
      )}
    </div>
  );
}

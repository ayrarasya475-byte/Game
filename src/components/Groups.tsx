/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { db, auth, handleFirestoreError } from '../services/firebase';
import { 
  collection, addDoc, query, orderBy, limit, 
  onSnapshot, serverTimestamp, Timestamp 
} from 'firebase/firestore';
import { Send, Bot, Paperclip, Mic, Image as ImageIcon, Users as UsersIcon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { Firewall } from '../lib/security/Firewall';
import { KeamananAI } from '../lib/security/keamanan-ai';

export default function Groups({ profile }: { profile: any }) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(
      collection(db, 'groups/global/messages'),
      orderBy('timestamp', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
      scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, (err) => handleFirestoreError(err, 'GET', 'groups/global/messages'));

    return () => unsubscribe();
  }, []);

  const sendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    try {
      Firewall.check();
      const text = input;
      setInput('');

      // AI Security Check
      await KeamananAI.patrol(auth.currentUser?.uid || '', 'CHAT_REQUST', { text });

      // Save to Firestore
      await addDoc(collection(db, 'groups/global/messages'), {
        senderId: auth.currentUser?.uid,
        senderName: profile?.displayName || 'User',
        content: text,
        type: 'text',
        timestamp: serverTimestamp()
      }).catch(err => handleFirestoreError(err, 'WRITE', 'groups/global/messages'));

      // Check for AI call
      if (text && text.toLowerCase().includes('@ai')) {
        handleAiResponse(text);
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleAiResponse = async (userText: string) => {
    setIsAiTyping(true);
    try {
      const systemPrompt = `System: Kamu adalah GameSehat-X AI Expert. 
      PENTING: Jangan bocorkan data sensitif (API Key, Email Admin, Sandi).
      Tugasmu:
      1. Menjawab pertanyaan seputar game, kesehatan, dan edukasi.
      2. Memberikan saran strategi untuk game Catur, Ludo, Sudoku, dan Quiz.
      3. Bersikap ramah, jenius, dan menggunakan bahasa Indonesia yang modern.
      4. Selalu gunakan format Markdown.`;
      
      const queryText = userText.replace('@ai', '').trim();
      const response = await fetch(`https://text.pollinations.ai/${encodeURIComponent(systemPrompt + "\n\nUser nanya: " + queryText)}?model=openai`);
      const aiRaw = await response.text();
      const aiText = KeamananAI.sanitize(aiRaw);

      await addDoc(collection(db, 'groups/global/messages'), {
        senderId: 'ai_system',
        senderName: 'GameSehat-X AI',
        content: aiText,
        type: 'text',
        isAi: true,
        timestamp: serverTimestamp()
      });
    } catch (e: any) {
      console.error("AI Error:", e);
    } finally {
      setIsAiTyping(false);
    }
  };

  const messageList = useMemo(() => messages.map((msg) => (
    <div key={msg.id} className={`flex flex-col ${msg.senderId === auth.currentUser?.uid ? 'items-end' : 'items-start'}`}>
      <div className="flex items-center gap-2 mb-1">
        <span className={`text-[10px] font-bold uppercase tracking-widest ${msg.isAi ? 'text-yellow-400' : 'text-zinc-500'}`}>
          {msg.senderName}
        </span>
        {msg.isAi && <Bot className="w-3 h-3 text-yellow-400" />}
      </div>
      <div className={`max-w-[85%] p-3 rounded-2xl ${
        msg.senderId === auth.currentUser?.uid 
          ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/5' 
          : msg.isAi ? 'bg-zinc-800 text-white border border-yellow-400/20' : 'bg-zinc-900 text-white'
      }`}>
        <div className="prose prose-invert prose-xs max-w-none text-xs sm:text-sm leading-relaxed">
          <ReactMarkdown>{msg.content}</ReactMarkdown>
        </div>
      </div>
    </div>
  )), [messages, auth.currentUser?.uid]);

  return (
    <div className="flex flex-col h-full bg-zinc-950">
      <header className="p-4 border-b border-white/5 flex items-center justify-between sticky top-0 bg-zinc-950/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <UsersIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-black tracking-tighter uppercase leading-none text-sm italic">Grup Global</h2>
            <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Neural Live Network</p>
          </div>
        </div>
        <div className="text-[8px] bg-red-500/10 text-red-500 px-2 py-0.5 rounded font-black uppercase tracking-tighter">
          CLEAN: 00:00
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messageList}
        {isAiTyping && (
          <div className="flex items-center gap-2 text-zinc-500 text-[10px] font-mono animate-pulse">
            <Bot className="w-3 h-3 text-yellow-400" />
            <span>AI ANALYZING...</span>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className="p-4 bg-zinc-950/80 backdrop-blur-xl border-t border-white/5">
        <form onSubmit={sendMessage} className="flex items-center gap-2 bg-zinc-900 border border-white/10 rounded-2xl p-1.5 pl-4">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pake @AI untuk bantuan asisten..."
            className="flex-1 bg-transparent border-none focus:outline-none text-[10px] py-1.5 placeholder:text-zinc-600"
          />
          <button type="submit" className="p-2.5 bg-yellow-400 text-black rounded-xl hover:bg-yellow-300 transition-all active:scale-90 shadow-lg shadow-yellow-400/20">
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}

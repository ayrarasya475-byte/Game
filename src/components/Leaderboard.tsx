/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { db } from '../services/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { Trophy, Medal, Crown, Star, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';

export default function Leaderboard() {
  const [topUsers, setTopUsers] = useState<any[]>([]);

  useEffect(() => {
    const q = query(
      collection(db, 'users'),
      orderBy('xp', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTopUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="p-6 space-y-8 pb-12">
      <header className="space-y-1">
        <h2 className="text-3xl font-black tracking-tighter uppercase italic flex items-center gap-3">
          <Trophy className="text-yellow-400 w-8 h-8" />
          Papan Peringkat
        </h2>
        <p className="text-zinc-500 text-sm">Legenda GameSehat-X bersatu di sini.</p>
      </header>

      <div className="space-y-4">
        {topUsers.map((user, index) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`flex items-center gap-4 p-4 rounded-3xl border transition-all ${
              index === 0 ? 'bg-yellow-400/10 border-yellow-400/20' : 
              index === 1 ? 'bg-zinc-300/10 border-zinc-300/20' :
              index === 2 ? 'bg-orange-600/10 border-orange-600/20' : 'bg-zinc-900 border-white/5'
            }`}
          >
            <div className="w-12 h-12 flex items-center justify-center font-black text-2xl font-mono">
              {index === 0 ? <Crown className="text-yellow-400 w-8 h-8" /> : 
               index === 1 ? <Medal className="text-zinc-300 w-7 h-7" /> :
               index === 2 ? <Medal className="text-orange-600 w-6 h-6" /> : (index + 1)}
            </div>

            <div className="w-12 h-12 rounded-2xl bg-zinc-800 overflow-hidden border border-white/10">
              {user.photoURL ? (
                <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xl font-black">{user.displayName?.charAt(0)}</div>
              )}
            </div>

            <div className="flex-1">
              <h3 className="font-bold text-lg">{user.displayName}</h3>
              <div className="flex items-center gap-3 text-[10px] uppercase font-bold tracking-widest text-zinc-500">
                <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> LVL {Math.floor((user.xp || 0) / 100) + 1}</span>
                <span className="flex items-center gap-1"><Star className="w-3 h-3 text-yellow-400" /> {user.xp} XP</span>
              </div>
            </div>

            <div className="text-right">
              <div className="font-mono font-black text-xl text-yellow-400">#{index + 1}</div>
              <div className="text-[10px] uppercase text-zinc-600 font-bold">Global</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

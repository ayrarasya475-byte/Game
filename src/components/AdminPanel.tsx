/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { db } from '../services/firebase';
import { 
  collection, query, getDocs, doc, updateDoc, 
  deleteDoc, limit, orderBy, onSnapshot 
} from 'firebase/firestore';
import { 
  ShieldAlert, UserX, UserCheck, Trash2, 
  RefreshCcw, Activity, ShieldCheck, X 
} from 'lucide-react';
import { FirebaseHealth } from '../lib/security/Firebase-healt';

export default function AdminPanel({ onClose, profile }: { onClose: () => void, profile: any }) {
  const [targetUsers, setTargetUsers] = useState<any[]>([]);
  const [isCleaning, setIsCleaning] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'users'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTargetUsers(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribe();
  }, []);

  const toggleBan = async (user: any) => {
    const userRef = doc(db, 'users', user.id);
    await updateDoc(userRef, {
      isBanned: !user.isBanned,
      banReason: !user.isBanned ? 'Pelanggaran kebijakan Admin.' : null
    });
  };

  const runCleanup = async () => {
    setIsCleaning(true);
    await FirebaseHealth.performMaintenance();
    setTimeout(() => setIsCleaning(false), 2000);
  };

  if (profile?.role !== 'admin') return (
    <div className="h-full flex items-center justify-center p-6 text-center">
      <div className="space-y-4">
        <ShieldAlert className="w-16 h-16 text-red-500 mx-auto" />
        <h2 className="text-2xl font-black italic">AKSES DITOLAK</h2>
        <p className="text-zinc-500 max-w-xs uppercase tracking-tighter">Anda tidak memiliki otorisasi Level 5 untuk mengakses panel ini.</p>
        <button onClick={onClose} className="px-6 py-2 bg-white text-black font-bold rounded-lg uppercase text-xs">Kembali</button>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-zinc-950">
      <header className="p-6 border-b border-red-500/20 bg-red-500/5 flex items-center justify-between">
        <div className="flex items-center gap-3 text-red-500">
          <ShieldAlert className="w-8 h-8" />
          <div>
            <h2 className="text-xl font-black tracking-tighter uppercase italic">OVP - Defense Protocol</h2>
            <p className="text-[10px] uppercase font-bold tracking-widest opacity-70">Admin Panel v2.4.0</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
          <X className="w-6 h-6" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-zinc-900/50 border border-white/5 p-6 rounded-3xl space-y-4">
            <Activity className="text-blue-500" />
            <h3 className="font-bold uppercase tracking-widest text-xs">Sistem Kesehatan</h3>
            <button 
              onClick={runCleanup}
              disabled={isCleaning}
              className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${isCleaning ? 'bg-zinc-800 text-zinc-500 animate-pulse' : 'bg-blue-600 hover:bg-blue-500'}`}
            >
              <RefreshCcw className={`w-4 h-4 ${isCleaning ? 'animate-spin' : ''}`} />
              {isCleaning ? 'Cleaning...' : 'Run Cleanup'}
            </button>
          </div>

          <div className="bg-zinc-900/50 border border-white/5 p-6 rounded-3xl space-y-4">
            <ShieldCheck className="text-green-500" />
            <h3 className="font-bold uppercase tracking-widest text-xs">Firewall Status</h3>
            <div className="text-2xl font-mono text-green-500 uppercase italic font-bold">NORMAL</div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500">Daftar Pengguna (Terbaru)</h3>
          <div className="bg-zinc-900 border border-white/5 rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-white/5 text-[10px] uppercase font-black tracking-widest text-zinc-400">
                  <tr>
                    <th className="p-4">User</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Koin</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {targetUsers.map(user => (
                    <tr key={user.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 font-bold">{user.displayName}</td>
                      <td className="p-4 text-zinc-500 font-mono text-xs">{user.email}</td>
                      <td className="p-4 font-mono">{user.coins}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${user.role === 'admin' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4">
                        {user.isBanned ? (
                          <span className="text-red-500 font-bold uppercase text-[10px] tracking-tighter">Banned</span>
                        ) : (
                          <span className="text-green-500 font-bold uppercase text-[10px] tracking-tighter">Active</span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => toggleBan(user)}
                            className={`p-2 rounded-lg transition-colors ${user.isBanned ? 'bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white' : 'bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white'}`}
                          >
                            {user.isBanned ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

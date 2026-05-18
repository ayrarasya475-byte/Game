/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError } from '../services/firebase';
import { 
  collection, addDoc, query, onSnapshot, 
  serverTimestamp, deleteDoc, doc, updateDoc, arrayUnion, limit 
} from 'firebase/firestore';
import { 
  Plus, Users, Lock, Unlock, Gamepad2, 
  Search, DoorOpen, Trash2, ShieldCheck, UserPlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Firewall } from '../lib/security/Firewall';

export default function Rooms({ profile }: { profile: any }) {
  const [rooms, setRooms] = useState<any[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newRoom, setNewRoom] = useState({ gameType: 'Matematika', isPrivate: false, password: '' });

  useEffect(() => {
    const q = query(collection(db, 'rooms'), limit(30));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setRooms(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => handleFirestoreError(err, 'GET', 'rooms'));
    return () => unsubscribe();
  }, []);

  const createRoom = async () => {
    try {
      Firewall.check();
      await addDoc(collection(db, 'rooms'), {
        gameType: newRoom.gameType,
        isPrivate: newRoom.isPrivate,
        password: newRoom.isPrivate ? newRoom.password : null,
        ownerId: profile.userId,
        ownerName: profile.displayName,
        players: [profile.userId],
        status: 'waiting',
        maxPlayers: 4,
        createdAt: serverTimestamp()
      });
      setShowCreate(false);
      setNewRoom({ gameType: 'Matematika', isPrivate: false, password: '' });
    } catch (e: any) {
      alert("Gagal membuat room: " + (e.message || "Unknown error"));
    }
  };

  const deleteRoom = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'rooms', id));
    } catch (e: any) {
      handleFirestoreError(e, 'DELETE', 'rooms/' + id);
    }
  };

  const joinRoom = async (roomId: string, currentPlayers: string[]) => {
    if (!profile) return;
    if (currentPlayers.includes(profile.userId)) {
      alert("Kamu sudah di dalam room ini!");
      return;
    }
    if (currentPlayers.length >= 4) {
      alert("Room sudah penuh!");
      return;
    }

    try {
      Firewall.check();
      const roomRef = doc(db, 'rooms', roomId);
      await updateDoc(roomRef, {
        players: arrayUnion(profile.userId)
      });
      alert("Berhasil join! Sinkronisasi data AI selesai.");
    } catch (e: any) {
      alert("Join ditolak: " + (e.message || "Check permissions"));
    }
  };

  return (
    <div className="p-4 space-y-6 pb-12 h-full overflow-y-auto">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-black tracking-tighter uppercase italic">Game Rooms</h2>
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Multiplayer Real-time AI.</p>
        </div>
        <button 
          onClick={() => setShowCreate(true)}
          className="p-3 bg-yellow-400 text-black rounded-xl font-black uppercase tracking-tighter flex items-center gap-2 hover:bg-yellow-300 transition-all active:scale-95 text-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Bikin</span>
        </button>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-8">
        {rooms.map((room) => (
          <motion.div
            key={room.id}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900 border border-white/5 rounded-2xl p-4 space-y-4 relative overflow-hidden"
          >
            <div className={`absolute top-0 right-0 p-3 ${room.isPrivate ? 'text-red-500' : 'text-green-500'}`}>
              {room.isPrivate ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                  <Gamepad2 className="w-5 h-5 text-zinc-400" />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-tight uppercase italic">{room.gameType}</h3>
                  <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-black">Host: {room.ownerName}</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono">
                <div className="flex items-center gap-1.5 text-zinc-400 font-bold">
                  <Users className="w-3.5 h-3.5" />
                  <span>{room.players?.length || 0} / {room.maxPlayers}</span>
                </div>
                <div className={`px-2 py-0.5 rounded uppercase font-black text-[8px] ${
                  room.status === 'waiting' ? 'bg-yellow-400/10 text-yellow-400' : 'bg-green-400/10 text-green-400'
                }`}>
                  {room.status}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => joinRoom(room.id, room.players || [])}
                className="flex-1 py-2.5 bg-white text-black font-black rounded-lg text-xs hover:bg-yellow-400 transition-colors flex items-center justify-center gap-2"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Join
              </button>
              {room.ownerId === profile?.userId && (
                <button 
                  onClick={() => deleteRoom(room.id)}
                  className="p-2.5 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-zinc-900 border border-white/10 p-8 rounded-3xl max-w-sm w-full space-y-6"
            >
              <h3 className="text-xl font-bold uppercase tracking-tighter">Bikin Room Baru</h3>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Tipe Game</label>
                  <select 
                    value={newRoom.gameType}
                    onChange={(e) => setNewRoom({...newRoom, gameType: e.target.value})}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:outline-none"
                  >
                    <option value="Matematika">Matematika</option>
                    <option value="Pengetahuan Umum">Pengetahuan Umum</option>
                    <option value="catur">Catur Klasik</option>
                    <option value="ludo">Ludo HD</option>
                    <option value="drawing">AI Drawing</option>
                  </select>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm font-bold">Private Room?</span>
                  <button 
                    onClick={() => setNewRoom({...newRoom, isPrivate: !newRoom.isPrivate})}
                    className={`w-12 h-6 rounded-full transition-colors relative ${newRoom.isPrivate ? 'bg-yellow-400' : 'bg-zinc-800'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${newRoom.isPrivate ? 'right-1' : 'left-1'}`} />
                  </button>
                </div>
                {newRoom.isPrivate && (
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Sandi Room</label>
                    <input 
                      type="password" 
                      value={newRoom.password}
                      onChange={(e) => setNewRoom({...newRoom, password: e.target.value})}
                      className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:outline-none"
                    />
                  </div>
                )}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowCreate(false)} className="flex-1 py-3 bg-zinc-800 rounded-xl font-bold">Batal</button>
                <button onClick={createRoom} className="flex-1 py-3 bg-yellow-400 text-black rounded-xl font-bold">Luncurkan</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

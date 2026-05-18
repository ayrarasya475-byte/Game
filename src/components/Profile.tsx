/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  UserCircle, Mail, Shield, ShieldAlert, Settings, 
  Trash2, Award, History, LogOut 
} from 'lucide-react';
import { logout } from '../services/firebase';

export default function Profile({ profile, onAdminOpen }: { profile: any, onAdminOpen: () => void }) {
  const [showConfirmAdmin, setShowConfirmAdmin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');

  const handleAdminVerify = () => {
    if (adminPassword === '76767676') {
      onAdminOpen();
    } else {
      alert('Sandi Pertahanan Salah!');
    }
    setAdminPassword('');
    setShowConfirmAdmin(false);
  };

  return (
    <div className="p-4 space-y-6 pb-12 overflow-y-auto h-full">
      <header className="flex items-center justify-between">
        <h2 className="text-2xl font-black tracking-tighter uppercase italic">Profil</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowConfirmAdmin(true)}
            className="p-2 bg-zinc-900 border border-white/5 rounded-xl transition-all group"
          >
            <Shield className="w-4 h-4 text-zinc-500 group-hover:text-red-500" />
          </button>
          <button onClick={logout} className="p-2 bg-zinc-900 border border-white/5 rounded-xl hover:bg-zinc-800 transition-all">
            <LogOut className="w-4 h-4 text-zinc-500" />
          </button>
        </div>
      </header>

      <div className="bg-zinc-900 border border-white/5 rounded-2xl p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-yellow-400 flex items-center justify-center text-xl font-black text-black overflow-hidden group">
            {profile?.photoURL ? (
              <img src={profile.photoURL} alt="Avatar" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
            ) : (
              profile?.displayName?.charAt(0).toUpperCase()
            )}
          </div>
          <div className="flex-1 space-y-0.5">
            <h3 className="text-xl font-black tracking-tighter uppercase leading-none">{profile?.displayName}</h3>
            <div className="flex items-center gap-2 text-[8px] font-mono font-black uppercase text-zinc-500">
              <span className="px-1.5 py-0.5 bg-yellow-400/10 text-yellow-400 rounded">LVL {Math.floor((profile?.xp || 0) / 100) + 1}</span>
              {profile?.role === 'admin' && <span className="px-1.5 py-0.5 bg-red-500/10 text-red-500 rounded">Admin</span>}
            </div>
            <p className="text-[10px] text-zinc-600 font-mono truncate max-w-[150px]">{profile?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <StatBox value={profile?.coins || 0} label="Koin" />
          <StatBox value={profile?.xp || 0} label="XP" />
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-[10px] uppercase font-black tracking-widest text-zinc-500 px-1">Inventaris Koleksi</h4>
        <div className="flex flex-wrap gap-2">
          {(profile?.inventory || []).length > 0 ? (
            profile.inventory.map((itemId: string) => (
              <div key={itemId} className="p-3 bg-zinc-900 border border-white/5 rounded-xl">
                <Award className="w-5 h-5 text-yellow-400" />
                <p className="text-[8px] font-bold mt-1 uppercase text-center">{itemId}</p>
              </div>
            ))
          ) : (
            <p className="text-[10px] text-zinc-600 italic px-1">Belum ada item. Beli di Toko!</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <ActionCard icon={<History />} title="Riwayat" desc="Aktivitas terakhirmu." />
        <ActionCard icon={<Settings />} title="Pengaturan" desc="Update sandi dan AI." />
      </div>

      {showConfirmAdmin && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[250] flex items-center justify-center p-6">
          <div className="bg-zinc-900 border border-white/10 p-6 rounded-2xl max-w-xs w-full space-y-4">
            <div className="text-center space-y-2">
              <ShieldAlert className="w-8 h-8 text-red-500 mx-auto" />
              <h3 className="text-lg font-black uppercase tracking-tighter">Auth Admin</h3>
            </div>
            <input 
              type="password" 
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-red-500 transition-colors text-center font-mono"
              placeholder="••••••••"
            />
            <div className="flex gap-2">
              <button onClick={() => setShowConfirmAdmin(false)} className="flex-1 py-3 bg-zinc-800 rounded-xl font-bold text-xs">BATAL</button>
              <button onClick={handleAdminVerify} className="flex-1 py-3 bg-red-600 rounded-xl font-bold text-xs uppercase">Akses</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatBox({ value, label }: { value: any, label: string }) {
  return (
    <div className="bg-black/40 border border-white/5 p-4 rounded-2xl space-y-1">
      <div className="text-2xl font-mono font-black">{value}</div>
      <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{label}</div>
    </div>
  );
}

function ActionCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <button className="flex items-start gap-4 p-6 bg-zinc-900 border border-white/5 rounded-3xl text-left hover:border-white/10 transition-all group">
      <div className="p-3 bg-white/5 rounded-2xl group-hover:bg-white/10 transition-colors">
        {React.cloneElement(icon as any, { className: 'w-6 h-6 text-zinc-400' })}
      </div>
      <div className="space-y-1">
        <h4 className="font-bold">{title}</h4>
        <p className="text-xs text-zinc-500">{desc}</p>
      </div>
    </button>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { auth, db, loginWithGoogle, logout, handleFirestoreError } from './services/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Gamepad2, Trophy, DoorOpen, Users, ShoppingBag, UserCircle, 
  ShieldCheck, LogIn, LogOut, Coins, Zap
} from 'lucide-react';

// Components
import Dashboard from './components/Dashboard';
import Leaderboard from './components/Leaderboard';
import Rooms from './components/Rooms';
import Groups from './components/Groups';
import Shop from './components/Shop';
import Profile from './components/Profile';
import AdminPanel from './components/AdminPanel';
import QuizGame from './games/quiz/QuizGame';
import ChessGame from './games/chess/ChessGame';
import LudoGame from './games/ludo/LudoGame';
import DrawingGame from './games/drawing/DrawingGame';
import SudokuGame from './games/sudoku/SudokuGame';
import MemoryGame from './games/memory/MemoryGame';
import WordSearchGame from './games/wordsearch/WordSearchGame';
import CarRacing from './games/racing/CarRacing';
import ColorSwitch from './games/action/ColorSwitch';
import WordScramble from './games/wordscramble/WordScramble';
import TebakLagu from './games/trivia/TebakLagu';
import AiQuest from './games/ai/AiQuest';
import Astronomi from './games/edu/Astronomi';
import TebakGambar from './games/quiz/TebakGambar';
import LanguageGame from './games/edu/LanguageGame';
import TTSGame from './games/puzzle/TTSGame';
import TapRace from './games/action/TapRace';
import UlarTangga from './games/board/UlarTangga';
import TicTacToe from './games/board/TicTacToe';
import Hangman from './games/wordscramble/Hangman';
import TipsTricks from './components/TipsTricks';
import { CoinManager } from './services/coinManager';
import { Firewall } from './lib/security/Firewall';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [showAdmin, setShowAdmin] = useState(false);
  const [currentGame, setCurrentGame] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    try {
      setError(null);
      await loginWithGoogle();
    } catch (err: any) {
      console.error("Login Error:", err);
      if (err.code === 'auth/unauthorized-domain') {
        setError("Domain ini belum terdaftar di Firebase Console. Harap tambahkan domain ini ke 'Authorized domains' di Authentication settings.");
      } else if (err.code === 'auth/operation-not-allowed') {
        setError("Login Google belum diaktifkan di Firebase Console. Harap aktifkan Google Provider di 'Authentication' -> 'Sign-in method'.");
      } else {
        setError(err.message || "Terjadi kesalahan saat login.");
      }
    }
  };
  useEffect(() => {
    Firewall.monitor();
    
    const handleCoinsEvent = (e: any) => {
      setProfile((prev: any) => {
        if (prev && e.detail.userId === prev.userId) {
          return { ...prev, coins: e.detail.coins };
        }
        return prev;
      });
    };
    window.addEventListener('coinsUpdated', handleCoinsEvent);

    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Sync Profile
        const userRef = doc(db, 'users', u.uid);
        let snap;
        try {
          snap = await getDoc(userRef);
        } catch (err) {
          handleFirestoreError(err, 'GET', 'users/' + u.uid);
        }

        if (snap && !snap.exists()) {
          const newProfile = {
            userId: u.uid,
            displayName: u.displayName?.split(' ')[0] || u.email?.split('@')[0] || 'User',
            photoURL: u.photoURL,
            coins: 100,
            xp: 0,
            role: (u.email === 'ayrarasya475@gmail.com' || u.email === 'poporasa5@gmail.com') ? 'admin' : 'user',
            isBanned: false,
            email: u.email
          };
          try {
            await setDoc(userRef, newProfile);
            setProfile(newProfile);
          } catch (err) {
            handleFirestoreError(err, 'WRITE', 'users/' + u.uid);
          }
        } else if (snap) {
          setProfile(snap.data());
          // Live listener for profile (coins/xp)
          onSnapshot(userRef, (s) => setProfile(s.data()), (err) => {
            // Only log if it's not a standard cancellation
            if (u) handleFirestoreError(err, 'GET', 'users/' + u.uid);
          });
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      unsubscribe();
      window.removeEventListener('coinsUpdated', handleCoinsEvent);
    };
  }, []);

  if (loading) return (
    <div className="h-screen w-screen flex items-center justify-center bg-black text-white">
      <div className="flex flex-col items-center gap-4">
        <Zap className="w-12 h-12 text-yellow-400 animate-pulse" />
        <h1 className="text-2xl font-bold tracking-tighter">GameSehat-X</h1>
        <p className="text-xs text-gray-500 font-mono">Initializing Neural Firewall...</p>
      </div>
    </div>
  );

  if (!user) return (
    <div className="h-screen w-screen flex items-center justify-center bg-zinc-950 text-white p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-zinc-900 border border-white/10 rounded-3xl p-10 text-center space-y-8"
      >
        <div className="inline-flex p-4 bg-yellow-400/10 rounded-2xl">
          <ShieldCheck className="w-12 h-12 text-yellow-400" />
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tighter">GameSehat-X</h1>
          <p className="text-zinc-400">Platform game edukatif dengan perlindungan AI tingkat tinggi.</p>
        </div>
        <div className="space-y-4">
          <button 
            onClick={handleLogin}
            className="w-full py-4 bg-white text-black font-bold rounded-2xl flex items-center justify-center gap-3 hover:bg-zinc-200 transition-all active:scale-95"
          >
            <LogIn className="w-5 h-5" />
            Login dengan Google
          </button>

          {error && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-[10px] text-red-400 font-mono leading-relaxed"
            >
              {error}
            </motion.div>
          )}
        </div>
        <p className="text-[10px] text-zinc-600 font-mono uppercase tracking-widest">Powered by Gemini & Pollinations AI</p>
      </motion.div>
    </div>
  );

  if (profile?.isBanned) return (
    <div className="h-screen w-screen flex items-center justify-center bg-red-950 text-white p-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-black">USER BANNED</h1>
        <p className="text-red-200">{profile.banReason || "Pelanggaran keamanan terdeteksi oleh AI."}</p>
        <button onClick={logout} className="underline">Logout</button>
      </div>
    </div>
  );

  const renderContent = () => {
    if (currentGame) {
      switch (currentGame) {
        case 'catur': return <ChessGame userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'ludo': return <LudoGame userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'drawing': return <DrawingGame userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'sudoku': return <SudokuGame userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'memori': return <MemoryGame userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'cari_kata': return <WordSearchGame userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'balapan': return <CarRacing userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'warna': return <ColorSwitch userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'susun_kata': return <WordScramble userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'tebak_lagu': return <TebakLagu userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'siapa_aku': return <AiQuest userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'astronomi': return <Astronomi onClose={() => setCurrentGame(null)} />;
        case 'tebak_gambar': return <TebakGambar userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'tts': return <TTSGame userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'belajar_bahasa': return <LanguageGame onClose={() => setCurrentGame(null)} />;
        case 'tips': return <TipsTricks onClose={() => setCurrentGame(null)} />;
        case 'ketuk': return <TapRace userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'ular_tangga': return <UlarTangga userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'tictactoe': return <TicTacToe userId={user.uid} onClose={() => setCurrentGame(null)} />;
        case 'hangman': return <Hangman userId={user.uid} onClose={() => setCurrentGame(null)} />;
        default: return <QuizGame type={currentGame} userId={user.uid} onClose={() => setCurrentGame(null)} />;
      }
    }
    if (showAdmin) return <AdminPanel onClose={() => setShowAdmin(false)} profile={profile} />;
    switch (activeTab) {
      case 'dashboard': return <Dashboard profile={profile} onLaunchGame={(id) => setCurrentGame(id)} />;
      case 'papan': return <Leaderboard />;
      case 'room': return <Rooms profile={profile} />;
      case 'group': return <Groups profile={profile} />;
      case 'toko': return <Shop profile={profile} />;
      case 'profil': return <Profile profile={profile} onAdminOpen={() => setShowAdmin(true)} />;
      default: return <Dashboard profile={profile} onLaunchGame={(id) => setCurrentGame(id)} />;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-black text-white font-sans selection:bg-yellow-400 selection:text-black">
      {/* Header */}
      <header className="h-16 px-6 border-b border-white/5 flex items-center justify-between bg-zinc-950/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-yellow-400 rounded-xl flex items-center justify-center">
            <Gamepad2 className="text-black w-6 h-6" />
          </div>
          <span className="font-black text-xl tracking-tighter uppercase hidden sm:block">GameSehat-X</span>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-zinc-900 border border-white/10 px-3 py-1.5 rounded-full">
            <Coins className="w-4 h-4 text-yellow-400" />
            <span className="font-mono font-bold text-sm">{profile?.coins || 0}</span>
          </div>
          <button onClick={logout} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <LogOut className="w-5 h-5 text-zinc-500" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab + (showAdmin ? '-admin' : '')}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Navigation */}
      <nav className="h-20 border-t border-white/5 bg-zinc-950/80 backdrop-blur-2xl flex items-center justify-around px-2 sm:px-6">
        <NavButton icon={<Gamepad2 />} label="Game" active={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); setShowAdmin(false); }} />
        <NavButton icon={<Trophy />} label="Papan" active={activeTab === 'papan'} onClick={() => { setActiveTab('papan'); setShowAdmin(false); }} />
        <NavButton icon={<DoorOpen />} label="Room" active={activeTab === 'room'} onClick={() => { setActiveTab('room'); setShowAdmin(false); }} />
        <NavButton icon={<Users />} label="Group" active={activeTab === 'group'} onClick={() => { setActiveTab('group'); setShowAdmin(false); }} />
        <NavButton icon={<ShoppingBag />} label="Toko" active={activeTab === 'toko'} onClick={() => { setActiveTab('toko'); setShowAdmin(false); }} />
        <NavButton icon={<UserCircle />} label="Profil" active={activeTab === 'profil'} onClick={() => { setActiveTab('profil'); setShowAdmin(false); }} />
      </nav>
    </div>
  );
}

function NavButton({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all flex-1 py-2 rounded-2xl ${active ? 'text-yellow-400 bg-yellow-400/5' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}
    >
      <div className={`transition-transform ${active ? 'scale-110' : 'scale-100'}`}>
        {React.cloneElement(icon as any, { className: 'w-6 h-6' })}
      </div>
      <span className="text-[10px] uppercase font-bold tracking-widest">{label}</span>
    </button>
  );
}

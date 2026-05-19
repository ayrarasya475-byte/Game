/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { doc, updateDoc, increment, getDoc } from 'firebase/firestore';
import { db } from './firebase';

export const CoinManager = {
  // Get coins from local storage or cloud
  async getCoins(userId: string): Promise<number> {
    const local = localStorage.getItem(`coins_${userId}`);
    if (local) return parseInt(local);
    
    try {
      const snap = await getDoc(doc(db, 'users', userId));
      if (snap.exists()) {
        const coins = snap.data().coins || 0;
        localStorage.setItem(`coins_${userId}`, coins.toString());
        return coins;
      }
    } catch (e) {
      console.error("Coin sync error:", e);
    }
    return 0;
  },

  // Add coins with dual-write
  async addCoins(userId: string, amount: number) {
    const current = await this.getCoins(userId);
    const updated = current + amount;
    
    // 1. Update Local
    localStorage.setItem(`coins_${userId}`, updated.toString());
    
    // 2. Update Firebase
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        coins: increment(amount),
        xp: increment(amount * 2) // Bonus XP proportional to coins
      });
    } catch (e) {
      console.error("Failed to sync coins to cloud:", e);
    }
    
    // Dispatch custom event for UI updates
    window.dispatchEvent(new CustomEvent('coinsUpdated', { detail: { userId, coins: updated } }));
  },

  // Sync from cloud (useful on app start)
  async syncFromCloud(userId: string) {
    try {
      const snap = await getDoc(doc(db, 'users', userId));
      if (snap.exists()) {
        const coins = snap.data().coins || 0;
        localStorage.setItem(`coins_${userId}`, coins.toString());
        return coins;
      }
    } catch (e) {
      console.error("Manual sync failed:", e);
    }
    return null;
  }
};

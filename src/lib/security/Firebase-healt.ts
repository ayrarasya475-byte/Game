/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { db } from '@/src/services/firebase';
import { collection, query, where, getDocs, deleteDoc, doc, Timestamp } from 'firebase/firestore';

/**
 * Firebase-health System
 * Keeps Firebase efficient by removing temporary data and old messages.
 */
export class FirebaseHealth {
  /**
   * Daily Cleanup: Removes chat history and ancient history links.
   * Prioritas: Hemat limit Firestore.
   */
  static async performMaintenance() {
    console.log("🏥 Health Check: Cleaning up Firebase cache and old data...");
    
    // Clear global chat older than 24 hours
    const yesterday = new Date();
    yesterday.setHours(yesterday.getHours() - 24);
    
    await this.cleanupCollection('groups/global/messages', yesterday);
    
    // Clear finished rooms
    await this.cleanupOldRooms();
  }

  private static async cleanupCollection(path: string, threshold: Date) {
    try {
      const q = query(collection(db, path), where('timestamp', '<', Timestamp.fromDate(threshold)));
      const snapshot = await getDocs(q);
      
      const deletions = snapshot.docs.map(d => deleteDoc(doc(db, path, d.id)));
      await Promise.all(deletions);
      
      console.log(`🧹 Cleaned ${snapshot.size} items from ${path}`);
    } catch (e) {
      console.error(`Health cleanup failed for ${path}:`, e);
    }
  }

  private static async cleanupOldRooms() {
    try {
      const q = query(collection(db, 'rooms'), where('status', '==', 'finished'));
      const snapshot = await getDocs(q);
      const deletions = snapshot.docs.map(d => deleteDoc(doc(db, 'rooms', d.id)));
      await Promise.all(deletions);
    } catch (e) {
      console.error("Room cleanup failed:", e);
    }
  }
}

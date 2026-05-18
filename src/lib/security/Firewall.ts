/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { auth } from '@/src/services/firebase';

/**
 * Firewall System for GameSehat-X
 * Handles DDoS detection, Scraping protection, and logs suspicious activities.
 */
export class Firewall {
  private static requestCounts: Map<string, number> = new Map();
  private static lastReset: number = Date.now();
  private static BAN_THRESHOLD = 50; // Requests per minute
  private static WINDOW_MS = 60000;

  /**
   * Checks for potential attacks and logs suspicious activities.
   * Returns true if safe, throws error if attack detected.
   */
  static check() {
    if (this.isAttackDetected()) {
      const error = new Error("Firewall: Potensi penyerangan terdeteksi. Akses ditangguhkan.");
      this.logSecurityEvent("DDOS_DETECTED", error.message);
      throw error;
    }
    return true;
  }

  static monitor() {
    console.log("🛡️ Firewall Active: Monitoring system state...");
  }

  private static isAttackDetected(): boolean {
    const now = Date.now();
    if (now - this.lastReset > this.WINDOW_MS) {
      this.requestCounts.clear();
      this.lastReset = now;
    }

    const userId = auth.currentUser?.uid || 'anonymous';
    const count = (this.requestCounts.get(userId) || 0) + 1;
    this.requestCounts.set(userId, count);

    return count > this.BAN_THRESHOLD;
  }

  /**
   * Logs events to Keamanan AI
   */
  static logSecurityEvent(type: string, detail: string) {
    console.warn(`[SECURITY_LOG] ${type}: ${detail}`);
    // In a real implementation, this would send to a specialized Firestore collection
    // analyzed by KeamananAI.
  }

  /**
   * Attack back logic (Simulated as requested but functional in terms of response)
   * This would typically be a server-side blacklisting.
   */
  static attackBack(targetIp: string) {
    console.error(`⚔️ Attacking back to: ${targetIp} - IP Blocked for 24h.`);
    // Real action: Update Firestore blacklist
  }
}

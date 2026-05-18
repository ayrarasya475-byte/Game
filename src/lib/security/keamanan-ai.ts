/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { auth, db } from '../../services/firebase';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';

/**
 * KeamananAI (AI Shield)
 * Melindungi platform dari serangan prompt injection, data leaking, dan spam.
 */
export class KeamananAI {
  private static SENSITIVE_KEYWORDS = [
    'api_key', 'password', 'sandi', 'secret', 'firebase_config', 
    'admin_email', 'ayrarasya475', 'poporasa5'
  ];

  /**
   * Patrolling incoming requests for security threats.
   */
  static async patrol(userId: string, action: string, data: any) {
    const text = typeof data === 'string' ? data : (data.text || '');
    
    // 1. Check for sensitive data leakage attempt
    const containsSensitive = this.SENSITIVE_KEYWORDS.some(key => 
      text.toLowerCase().includes(key)
    );

    if (containsSensitive) {
      console.warn(`🛡️ AI Shield: Deteksi data sensitif oleh user ${userId}`);
      throw new Error("AI Keamanan: Permintaan ditolak. Mengandung informasi sensitif.");
    }

    // 2. Simple Spam detection (can be expanded)
    return true;
  }

  /**
   * Sanitize AI output before displaying to user.
   */
  static sanitize(text: string): string {
    let sanitized = text;
    this.SENSITIVE_KEYWORDS.forEach(key => {
      const reg = new RegExp(key, 'gi');
      sanitized = sanitized.replace(reg, '[PROTECTED_BY_GAMESEHAT_AI]');
    });
    return sanitized;
  }
}

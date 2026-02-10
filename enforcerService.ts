
import { User } from '../types';
import { getUsers } from './authService';

class EnforcerService {
  /**
   * Authoritative bootstrap chain: Local Storage Database is the absolute source of truth.
   */
  async bootstrapEnforcers(): Promise<User[]> {
    console.debug("[ENFORCER] Syncing Tactical Registry...");
    
    try {
      // 1. Fetch live data directly from authService (which reads USERS_KEY from localStorage)
      const liveData = getUsers();
      
      if (liveData && liveData.length > 0) {
        console.debug(`[ENFORCER] Registry Synced: ${liveData.length} Operatives identified.`);
        return liveData;
      }

      // 2. Fallback Mock Data only if DB is completely missing (should not happen after registration)
      console.debug("[ENFORCER] Registry Empty: Using safe system template.");
      return this.getMockEnforcers();

    } catch (e) {
      console.error("[ENFORCER] Critical Registry Sync Error:", e);
      return this.getMockEnforcers();
    }
  }

  private getMockEnforcers(): User[] {
    return [{
      username: 'Operative_01',
      role: 'player',
      theme: 'terminal',
      isMuted: false,
      score: 1000,
      status: 'active',
      stats: {
        hackerVsDefender: 1,
        deepfakeDefender: 0,
        cyberQuiz: 1,
        mailGuard: 0,
        accuracy: 100,
        totalPlayTime: 0,
        lastLogin: Date.now(),
        registrationDate: Date.now(),
        bestStreak: 1,
        totalSessions: 1,
        failedAttempts: 0
      }
    }];
  }
}

export const enforcerService = new EnforcerService();

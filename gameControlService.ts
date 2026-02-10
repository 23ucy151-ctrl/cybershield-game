
import { SystemConfig, Difficulty } from '../types';
import { getSystemConfig, updateSystemConfig } from './authService';

const SESSION_CONFIG_BACKUP = 'cyber_shield_config_session_v1';

class GameControlService {
  /**
   * Ultimate fallback if all storage layers fail.
   */
  private readonly DEFAULT_SAFE_CONFIG: SystemConfig = {
    gamesEnabled: {
      'game-1': true,
      'game-2': true,
      'game-3': true,
      'game-4': true
    },
    defaultDifficulties: {
      'game-1': 'Medium',
      'game-2': 'Medium',
      'game-3': 'Medium',
      'game-4': 'Medium'
    },
    globalHintsEnabled: true,
    globalSoundEnabled: true,
    leaderboardEnabled: true,
    registrationEnabled: true,
    dynamicDeepfakeEnabled: true,
    ultraFastMode: false,
    preloadBufferSize: 2,
    cacheDurationMinutes: 5
  };

  /**
   * Pre-warms the control service connection.
   */
  async preWarm(): Promise<void> {
    console.debug("[GAME_CONTROL] Service Pre-Warm initiated.");
    // Simulate connection check
    await new Promise(resolve => setTimeout(resolve, 100));
    console.debug("[GAME_CONTROL] Service Connected.");
  }

  /**
   * Tiered Loading Logic: 
   * 1. Live Data (Local Storage via authService)
   * 2. Session Backup
   * 3. Default Safe Config
   */
  async bootstrapConfig(): Promise<SystemConfig> {
    console.debug("[GAME_CONTROL] Bootstrap Start");
    
    try {
      // 1. Live Game Config
      const liveConfig = getSystemConfig();
      if (liveConfig && Object.keys(liveConfig.gamesEnabled).length > 0) {
        console.debug("[GAME_CONTROL] Config Store Ready: Live Layer");
        this.backupToSession(liveConfig);
        return liveConfig;
      }

      // 2. Session Backup
      const sessionConfig = this.getFromSession();
      if (sessionConfig) {
        console.debug("[GAME_CONTROL] Config Store Ready: Session Layer");
        return sessionConfig;
      }

      // 3. Fallback to Safe Defaults
      console.debug("[GAME_CONTROL] Fallback Config Activated: Safe Mode Defaults");
      return this.DEFAULT_SAFE_CONFIG;

    } catch (e) {
      console.error("[GAME_CONTROL] Critical Config Load Error:", e);
      return this.DEFAULT_SAFE_CONFIG;
    }
  }

  /**
   * Async Save Protocol - Never blocks UI.
   */
  async saveConfig(admin: string, config: SystemConfig): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        updateSystemConfig(admin, config);
        this.backupToSession(config);
        resolve();
      }, 50);
    });
  }

  private backupToSession(config: SystemConfig) {
    try {
      sessionStorage.setItem(SESSION_CONFIG_BACKUP, JSON.stringify(config));
    } catch (e) {
      // Silent fail for non-critical backup
    }
  }

  private getFromSession(): SystemConfig | null {
    try {
      const data = sessionStorage.getItem(SESSION_CONFIG_BACKUP);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  }
}

export const gameControlService = new GameControlService();

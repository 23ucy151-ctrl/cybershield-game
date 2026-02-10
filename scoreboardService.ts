
import { ScoreRecord, Difficulty } from '../types';

const SCOREBOARD_KEY = 'cyber_shield_scoreboard_v1';

class ScoreboardService {
  /**
   * Saves a new game completion record to persistent storage.
   */
  saveRecord(username: string, gameId: string, gameTitle: string, score: number, difficulty: Difficulty) {
    const records = this.getRecords();
    const newRecord: ScoreRecord = {
      id: `score_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      username,
      gameId,
      gameTitle,
      score,
      difficulty,
      timestamp: Date.now()
    };
    
    records.unshift(newRecord);
    
    // Store up to 10,000 records permanently
    localStorage.setItem(SCOREBOARD_KEY, JSON.stringify(records.slice(0, 10000)));
  }

  /**
   * Retrieves all scoreboard records.
   */
  getRecords(): ScoreRecord[] {
    try {
      const data = localStorage.getItem(SCOREBOARD_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Scoreboard Retrieval Error", e);
      return [];
    }
  }

  /**
   * Deletes all score records (Admin only protocol).
   */
  clearAllRecords() {
    localStorage.removeItem(SCOREBOARD_KEY);
  }
}

export const scoreboardService = new ScoreboardService();

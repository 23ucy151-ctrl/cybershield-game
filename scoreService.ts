
import { User, GameResult, LeaderboardEntry } from '../types';
import { getUsers, saveUser } from './authService';

class ScoreService {
  private currentSessionStartTime: number = 0;

  startSession() {
    this.currentSessionStartTime = Date.now();
  }

  async commitResult(user: User, result: GameResult): Promise<User> {
    const updatedUser = { ...user };
    
    // Update score
    updatedUser.score += result.score;
    
    // Update accuracy (moving average)
    const currentAccuracy = updatedUser.stats.accuracy || 0;
    const totalMissions = (updatedUser.stats.totalSessions || 1);
    updatedUser.stats.accuracy = Math.round((currentAccuracy * (totalMissions - 1) + result.accuracy) / totalMissions);
    
    // Update specific game stats
    if (result.gameId === 'game-1') updatedUser.stats.hackerVsDefender += 1;
    if (result.gameId === 'game-2') updatedUser.stats.deepfakeDefender += 1;
    if (result.gameId === 'game-3') updatedUser.stats.cyberQuiz += 1;
    if (result.gameId === 'game-4') updatedUser.stats.mailGuard += 1;

    // Update streak
    if (result.streak > updatedUser.stats.bestStreak) {
      updatedUser.stats.bestStreak = result.streak;
    }

    // Save back to storage
    saveUser(updatedUser);
    
    return updatedUser;
  }

  getRankings(): LeaderboardEntry[] {
    const users = getUsers();
    return users
      .sort((a, b) => b.score - a.score)
      .map((u, index) => ({
        username: u.username,
        score: u.score,
        rank: index + 1,
        accuracy: u.stats.accuracy
      }));
  }
}

export const scoreService = new ScoreService();


import { generatePhishingScenario } from './geminiService';
import { PhishingScenario, Difficulty } from '../types';

const CACHE_BASE_KEY = 'cs_mail_cache_v2';
const PREFETCH_LIMIT = 2;

class MailDataService {
  private queue: Map<Difficulty, PhishingScenario[]> = new Map();
  private topics = [
    'Netflix billing', 'Microsoft password', 'Bank alert', 
    'Pizza party', 'Package failed', 'Zoom link', 
    'Payroll update', 'HR Policy', 'Tax Refund'
  ];

  /**
   * Gets a scenario filtered by difficulty.
   */
  async getNextScenario(difficulty: Difficulty): Promise<PhishingScenario> {
    const dQueue = this.queue.get(difficulty) || [];

    // 1. Check Queue
    if (dQueue.length > 0) {
      const scenario = dQueue.shift()!;
      this.queue.set(difficulty, dQueue);
      this.refillQueue(difficulty); // Background refill
      return scenario;
    }

    // 2. Check Session Cache (Survives Refresh)
    const cached = this.getPersistentCache(difficulty);
    if (cached.length > 0) {
      const scenario = cached.shift()!;
      this.savePersistentCache(difficulty, cached);
      this.refillQueue(difficulty);
      return scenario;
    }

    // 3. Fallback to direct API call
    const topic = this.getRandomTopic();
    const scenario = await generatePhishingScenario(topic, difficulty);
    this.refillQueue(difficulty);
    return scenario;
  }

  /**
   * Background task to fill the scenario buffer for a specific difficulty.
   */
  private async refillQueue(difficulty: Difficulty) {
    const dQueue = this.queue.get(difficulty) || [];
    if (dQueue.length >= PREFETCH_LIMIT) return;

    const topic = this.getRandomTopic();
    try {
      const scenario = await generatePhishingScenario(topic, difficulty);
      dQueue.push(scenario);
      this.queue.set(difficulty, dQueue);
      
      const current = this.getPersistentCache(difficulty);
      this.savePersistentCache(difficulty, [...current, scenario].slice(0, 5));
    } catch (e) {
      console.warn(`Background pre-fetch failed for ${difficulty}`, e);
    }
  }

  private getRandomTopic() {
    return this.topics[Math.floor(Math.random() * this.topics.length)];
  }

  private getPersistentCache(difficulty: Difficulty): PhishingScenario[] {
    try {
      const key = `${CACHE_BASE_KEY}_${difficulty}`;
      return JSON.parse(sessionStorage.getItem(key) || '[]');
    } catch {
      return [];
    }
  }

  private savePersistentCache(difficulty: Difficulty, data: PhishingScenario[]) {
    try {
      const key = `${CACHE_BASE_KEY}_${difficulty}`;
      sessionStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error("Cache persistence failed", e);
    }
  }
}

export const mailDataService = new MailDataService();

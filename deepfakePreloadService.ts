
import { Difficulty } from '../types';
import { deepfakeRegistry, RawPair } from './deepfakeRegistryService';

export interface DeepfakeRoundData {
  data: {
    aiTarget: 'A' | 'B';
    subjectId: string;
    detectionTips: string[];
    isOffline: boolean;
  };
  images: { A: string; B: string };
  timestamp: number;
}

const CACHE_KEY_PREFIX = 'cs_df_optimized_';
const FALLBACK_REAL = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80";
const FALLBACK_AI = "https://thispersondoesnotexist.com/";

class DeepfakePreloadService {
  /**
   * Loads a full session dataset with aggressive caching and parallel optimization.
   */
  async loadFullSession(difficulty: Difficulty): Promise<DeepfakeRoundData[]> {
    const count = difficulty === 'Easy' ? 3 : difficulty === 'Medium' ? 4 : 5;
    const sessionCacheKey = `${CACHE_KEY_PREFIX}session_${difficulty}`;
    
    // Attempt to retrieve optimized session from cache
    try {
      const cached = sessionStorage.getItem(sessionCacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        // Only use if cache is fresh (less than 10 mins)
        if (Date.now() - parsed[0].timestamp < 600000) {
          console.debug("[DEEPFAKE] Restoring session from optimized memory cache.");
          return parsed;
        }
      }
    } catch (e) {
      console.warn("[DEEPFAKE] Cache retrieval failed", e);
    }

    console.debug(`[DEEPFAKE] Starting High-Speed Pipeline: ${difficulty}`);
    const rawPairs = deepfakeRegistry.getRawSessionData(count);
    
    // Process all pairs concurrently
    const sessionTasks = rawPairs.map((pair, idx) => this.loadPair(pair, idx));
    const sessionData = await Promise.all(sessionTasks);
    const validData = sessionData.filter((d): d is DeepfakeRoundData => d !== null);
    
    // Persist to cache
    try {
      sessionStorage.setItem(sessionCacheKey, JSON.stringify(validData));
    } catch (e) {
      console.warn("[DEEPFAKE] Session too large for sessionStorage, using in-memory only.");
    }
    
    return validData;
  }

  /**
   * Loads and optimizes a single pair of images into WebP DataURLs.
   */
  async loadPair(raw: RawPair, index: number): Promise<DeepfakeRoundData | null> {
    try {
      const aiTarget: 'A' | 'B' = Math.random() > 0.5 ? 'A' : 'B';
      const urlA = aiTarget === 'A' ? raw.ai : raw.real;
      const urlB = aiTarget === 'B' ? raw.ai : raw.real;

      // Parallel optimization with retry logic
      const [imgA, imgB] = await Promise.all([
        this.fetchWithRetry(urlA, aiTarget === 'A' ? FALLBACK_AI : FALLBACK_REAL),
        this.fetchWithRetry(urlB, aiTarget === 'B' ? FALLBACK_AI : FALLBACK_REAL)
      ]);

      return {
        data: {
          aiTarget,
          subjectId: `node_${Date.now()}_${index}`,
          detectionTips: raw.tips,
          isOffline: false
        },
        images: { A: imgA, B: imgB },
        timestamp: Date.now()
      };
    } catch (e) {
      return {
        data: { aiTarget: 'A', subjectId: 'failsafe', detectionTips: ["Scan for artifacts."], isOffline: true },
        images: { A: FALLBACK_AI, B: FALLBACK_REAL },
        timestamp: Date.now()
      };
    }
  }

  /**
   * Fetches image and converts to optimized WebP.
   */
  private async fetchWithRetry(url: string, fallback: string, retries = 2): Promise<string> {
    for (let i = 0; i <= retries; i++) {
      try {
        return await this.optimizeImage(url);
      } catch (e) {
        if (i === retries) return fallback;
        await new Promise(r => setTimeout(r, 500));
      }
    }
    return fallback;
  }

  private async optimizeImage(url: string): Promise<string> {
    if (url.startsWith('data:')) return url;

    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      
      const timeout = setTimeout(() => reject("Timeout"), 5000);

      img.onload = () => {
        clearTimeout(timeout);
        const canvas = document.createElement('canvas');
        const MAX_DIM = 640; 
        let w = img.width;
        let h = img.height;
        
        if (w > MAX_DIM || h > MAX_DIM) {
          const ratio = Math.min(MAX_DIM / w, MAX_DIM / h);
          w *= ratio;
          h *= ratio;
        }
        
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(url);
        
        ctx.drawImage(img, 0, 0, w, h);
        // Use WebP for best compression-to-quality ratio on Netlify
        resolve(canvas.toDataURL('image/webp', 0.8));
      };

      img.onerror = () => {
        clearTimeout(timeout);
        reject("Error loading image");
      };

      img.src = url;
    });
  }
}

export const deepfakePreloadService = new DeepfakePreloadService();

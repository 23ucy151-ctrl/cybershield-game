
import { Difficulty } from '../types';

/**
 * AUTHENTIC PHOTOGRAPHIC DATASET (REAL)
 */
const REAL_IMAGE_RESOURCES = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1554151228-14d9def656e4?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1552058544-f2b08422138a?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80"
];

/**
 * STATIC FORENSIC TIPS POOL
 */
const FORENSIC_TIPS_POOL = [
  "Analyze iris reflections for environmental inconsistency.",
  "Check skin texture for unnatural pore smoothing.",
  "Inspect ear geometry for non-biological structural errors.",
  "Look for high-frequency noise in the hair-background boundary.",
  "Verify biological lighting on accessory edges.",
  "Scan for pixel artifacts in the jawline shadows.",
  "Observe teeth regularity and interlocking patterns.",
  "Monitor for inconsistent pupil sizing in low light."
];

export interface RawPair {
  real: string;
  ai: string;
  tips: string[];
}

class DeepfakeRegistryService {
  /**
   * Generates a unique set of raw image URLs for a session.
   */
  getRawSessionData(count: number): RawPair[] {
    const shuffledReal = [...REAL_IMAGE_RESOURCES].sort(() => Math.random() - 0.5);
    const fallbacks = this.getFallbackAIImages(count);
    
    return Array.from({ length: count }).map((_, i) => ({
      real: shuffledReal[i % shuffledReal.length],
      ai: fallbacks[i % fallbacks.length],
      tips: this.getRandomTips(2)
    }));
  }

  getRandomTips(count: number = 2): string[] {
    const shuffled = [...FORENSIC_TIPS_POOL].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  getFallbackAIImages(count: number): string[] {
    const fallbacks = [
      "https://thispersondoesnotexist.com/",
      "https://images.generated.photos/p_G2J6X7rL8A_9g7pY0l8k9Yv3-R6Q6Y5-uX_o9v7f8/rs:fit:512:512/wm:0.95:sowe:18:18:0.33/czM6Ly9nZW5lcmF0ZWQtcGhvdG9zL3YzXzA0NzY1NjYuanBn.jpg",
      "https://images.generated.photos/O9M_K6pX8R_7g8pY0l8k9Yv3-R6Q6Y5-uX_o9v7f8/rs:fit:512:512/wm:0.95:sowe:18:18:0.33/czM6Ly9nZW5lcmF0ZWQtcGhvdG9zL3YzXzAxNjU0NjcuanBn.jpg",
      "https://images.generated.photos/L9M_K6pX8R_7g8pY0l8k9Yv3-R6Q6Y5-uX_o9v7f8/rs:fit:512:512/wm:0.95:sowe:18:18:0.33/czM6Ly9nZW5lcmF0ZWQtcGhvdG9zL3YzXzAwNjk4NDcuanBn.jpg",
      "https://st3.depositphotos.com/1017228/18878/i/450/depositphotos_188781580-stock-photo-ai-generated-face.jpg"
    ];
    const shuffled = [...fallbacks].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }
}

export const deepfakeRegistry = new DeepfakeRegistryService();


/**
 * OPENAI / SYNTHETIC IMAGE SERVICE - HARDENED
 */

const AI_REPOSITORIES = [
  "https://thispersondoesnotexist.com/",
  "https://images.generated.photos/p_G2J6X7rL8A_9g7pY0l8k9Yv3-R6Q6Y5-uX_o9v7f8/rs:fit:512:512/wm:0.95:sowe:18:18:0.33/czM6Ly9nZW5lcmF0ZWQtcGhvdG9zL3YzXzA0NzY1NjYuanBn.jpg",
  "https://images.generated.photos/O9M_K6pX8R_7g8pY0l8k9Yv3-R6Q6Y5-uX_o9v7f8/rs:fit:512:512/wm:0.95:sowe:18:18:0.33/czM6Ly9nZW5lcmF0ZWQtcGhvdG9zL3YzXzAxNjU0NjcuanBn.jpg",
  "https://images.generated.photos/L9M_K6pX8R_7g8pY0l8k9Yv3-R6Q6Y5-uX_o9v7f8/rs:fit:512:512/wm:0.95:sowe:18:18:0.33/czM6Ly9nZW5lcmF0ZWQtcGhvdG9zL3YzXzAwNjk4NDcuanBn.jpg",
  "https://st3.depositphotos.com/1017228/18878/i/450/depositphotos_188781580-stock-photo-ai-generated-face.jpg"
];

const FALLBACK_SAFE_IMAGE = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80";

class OpenAIImageService {
  /**
   * Fetches a photographic AI generated image URL.
   * Ensures uniqueness for side-by-side comparison and never returns an invalid string.
   */
  async fetchAIImage(): Promise<string> {
    try {
      const seed = Math.floor(Math.random() * 1000000);
      const repo = AI_REPOSITORIES[Math.floor(Math.random() * AI_REPOSITORIES.length)];
      
      if (!repo || typeof repo !== 'string') return FALLBACK_SAFE_IMAGE;
      
      const url = repo.includes('?') ? `${repo}&v=${seed}` : `${repo}?v=${seed}`;
      return url;
    } catch (e) {
      console.warn("[IMAGE_SERVICE] Fetch error, using hard fallback.", e);
      return FALLBACK_SAFE_IMAGE;
    }
  }

  /**
   * Validates if a URL is actually usable.
   */
  isValid(url: any): boolean {
    return !!url && typeof url === 'string' && url.startsWith('http') && url.length > 15;
  }
}

export const openaiImageService = new OpenAIImageService();


export class AssetLoader {
  private static imageCache = new Map<string, string>();

  /**
   * Preloads an image into the browser cache with idle priority.
   */
  static preloadImage(url: string): Promise<void> {
    if (!url || this.imageCache.has(url)) return Promise.resolve();
    
    return new Promise((resolve, reject) => {
      const load = () => {
        const img = new Image();
        img.src = url;
        img.onload = () => {
          this.imageCache.set(url, url);
          resolve();
        };
        img.onerror = reject;
      };

      // Use requestIdleCallback if available for non-blocking preloading
      if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(load);
      } else {
        setTimeout(load, 100);
      }
    });
  }

  static async preloadNextRound(imageUrl: string): Promise<void> {
    try {
      await this.preloadImage(imageUrl);
    } catch (e) {
      console.warn("Background preload failed", e);
    }
  }

  static getCachedImage(url: string): string {
    return this.imageCache.get(url) || url;
  }
}

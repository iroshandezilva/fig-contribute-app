/**
 * Extract team ID from Figma team URL
 */
export function extractTeamId(url: string): string | null {
  try {
    // Handle different Figma URL formats
    const patterns = [
      /figma\.com\/files\/[^\/]+\/.*team\/([^\/\?]+)/,
      /figma\.com\/team\/([^\/\?]+)/,
      /figma\.com\/.*team\/([^\/\?]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Safely get window location origin (client-side only)
 */
export function getWindowOrigin(): string {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return '';
}

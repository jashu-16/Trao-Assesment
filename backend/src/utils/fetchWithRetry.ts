/**
 * Retry a fetch call with exponential backoff.
 * Handles transient Gemini API 429 (rate limit) and 500 errors.
 */
export async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries = 5,
  delayMs = 1000
): Promise<unknown> {
  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      // Retry on rate limit or server errors
      if ((response.status === 429 || response.status >= 500) && retries > 0) {
        console.warn(`[fetchWithRetry] Status ${response.status}. Retrying in ${delayMs}ms... (${retries} left)`);
        await sleep(delayMs);
        return fetchWithRetry(url, options, retries - 1, delayMs * 2);
      }

      const errorBody = await response.text();
      throw new Error(`API Error ${response.status}: ${errorBody}`);
    }

    return response.json();
  } catch (error) {
    if (retries > 0 && error instanceof TypeError) {
      // Network error (not HTTP error) — also retry
      console.warn(`[fetchWithRetry] Network error. Retrying in ${delayMs}ms... (${retries} left)`);
      await sleep(delayMs);
      return fetchWithRetry(url, options, retries - 1, delayMs * 2);
    }
    throw error;
  }
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Return URL Service
 * Centralized service for handling return URL logic in authentication flows
 */

const RETURN_URL_KEY = "rr_invite_return_url"

/**
 * Store return URL in sessionStorage
 * @param returnUrl The URL to store
 */
export function storeReturnUrl(returnUrl: string): void {
  if (typeof window !== 'undefined') {
    sessionStorage.setItem(RETURN_URL_KEY, returnUrl)
  }
}

/**
 * Get return URL from sessionStorage or query parameter
 * @param queryParam Optional query parameter value (from useSearchParams)
 * @param defaultUrl Default URL to return if no return URL is found
 * @returns The return URL or default URL
 */
export function getReturnUrl(queryParam: string | null = null, defaultUrl: string = '/dashboard'): string {
  if (typeof window === 'undefined') return defaultUrl
  
  const stored = sessionStorage.getItem(RETURN_URL_KEY)
  return stored || queryParam || defaultUrl
}

/**
 * Clear return URL from sessionStorage
 */
export function clearReturnUrl(): void {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem(RETURN_URL_KEY)
  }
}

/**
 * Build a URL with returnto query parameter
 * @param basePath The base path (e.g., '/login', '/signup')
 * @param returnUrl The return URL to encode as query parameter
 * @returns The URL with returnto query parameter
 */
export function buildUrlWithReturnTo(basePath: string, returnUrl: string | null): string {
  if (!returnUrl) return basePath
  return `${basePath}?returnto=${encodeURIComponent(returnUrl)}`
}

/**
 * Get return URL from query params and store it in sessionStorage
 * This should be called in a useEffect when the component mounts
 * @param queryParam The returnto query parameter value
 */
export function initializeReturnUrl(queryParam: string | null): void {
  if (queryParam && typeof window !== 'undefined') {
    sessionStorage.setItem(RETURN_URL_KEY, queryParam)
  }
}

/**
 * Get and clear return URL (useful for redirect after authentication)
 * @param queryParam Optional query parameter value
 * @param defaultUrl Default URL if no return URL is found
 * @returns The return URL to redirect to
 */
export function getAndClearReturnUrl(queryParam: string | null = null, defaultUrl: string = '/dashboard'): string {
  const returnUrl = getReturnUrl(queryParam, defaultUrl)
  clearReturnUrl()
  return returnUrl
}


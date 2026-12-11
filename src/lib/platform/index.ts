/**
 * Platform Adapter Layer
 * Abstracts browser/PWA vs future Capacitor Android/iOS native capabilities
 * without coupling domain code to window/cookie or native-only APIs.
 */

export type RuntimePlatform = 'web' | 'pwa' | 'capacitor'

export function detectRuntimePlatform(): RuntimePlatform {
  if (typeof window === 'undefined') return 'web'
  const win = window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }
  if (win.Capacitor?.isNativePlatform?.()) {
    return 'capacitor'
  }
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches
  ) {
    return 'pwa'
  }
  return 'web'
}

export interface PlatformStorageAdapter {
  getItem(key: string): Promise<string | null>
  setItem(key: string, value: string): Promise<void>
  removeItem(key: string): Promise<void>
}

export const webPlatformStorage: PlatformStorageAdapter = {
  async getItem(key) {
    if (typeof window === 'undefined') return null
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  },
  async setItem(key, value) {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(key, value)
    } catch {
      // Ignore storage quota / private mode failures gracefully
    }
  },
  async removeItem(key) {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.removeItem(key)
    } catch {
      // Ignore
    }
  },
}

export function getCanonicalCallbackUrl(path = '/auth/callback'): string {
  const platform = detectRuntimePlatform()
  if (platform === 'capacitor') {
    // Future native App Links / Universal Links scheme
    return `org.dawahnikah.app:/${path}`
  }
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${path}`
  }
  return path
}

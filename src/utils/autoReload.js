const VERSION_CHECK_INTERVAL_MS = 60 * 1000
const INITIAL_CHECK_DELAY_MS = 5 * 1000
const RELOAD_GUARD_KEY = 'q4g_reloaded_version'

async function checkForNewVersion() {
  if (typeof window === 'undefined') return
  if (document.visibilityState === 'hidden') return

  try {
    const response = await fetch(`/version.json?t=${Date.now()}`, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' },
    })
    if (!response.ok) return

    const contentType = response.headers.get('content-type') || ''
    if (!contentType.includes('application/json')) return

    const data = await response.json()
    const remoteVersion = data && data.version
    if (!remoteVersion || remoteVersion === __APP_VERSION__) return

    // Guard against reload loops if a CDN briefly serves mixed assets
    try {
      const alreadyReloaded = window.sessionStorage.getItem(RELOAD_GUARD_KEY)
      if (alreadyReloaded === remoteVersion) return
      window.sessionStorage.setItem(RELOAD_GUARD_KEY, remoteVersion)
    } catch {
      // sessionStorage may be unavailable in restricted contexts
    }

    window.location.reload()
  } catch {
    // Ignore transient network errors
  }
}

export function startAutoReload() {
  if (!import.meta.env.PROD || typeof window === 'undefined') return

  // Reload automatically if a lazy-loaded Vite chunk is missing after a deploy
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault()
    window.location.reload()
  })

  // Check shortly after initial load
  window.setTimeout(checkForNewVersion, INITIAL_CHECK_DELAY_MS)

  // Periodically check while the page is open
  window.setInterval(checkForNewVersion, VERSION_CHECK_INTERVAL_MS)

  // Check immediately when the user switches back to the tab
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkForNewVersion()
    }
  })

  window.addEventListener('focus', checkForNewVersion)
}

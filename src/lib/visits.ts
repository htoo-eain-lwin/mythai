// Cloudflare Web Analytics: one counter per address. The codes are not secret, since every page shows them.
// An address that is not listed, such as localhost, is not counted.
const COUNTERS: Record<string, string> = {
  'htoothai.pages.dev': 'd19995f3390d4028af606eaca862fa6d',
}

export function countVisits() {
  const token = COUNTERS[window.location.hostname]
  if (!token) return
  const script = document.createElement('script')
  script.type = 'module'
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js'
  script.dataset.cfBeacon = JSON.stringify({ token })
  document.head.append(script)
}

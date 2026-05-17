// Uses microlink.io free tier — no key needed, ~50 req/day per IP.
// For higher volume sign up at microlink.io and add MICROLINK_KEY.
export type OgPreview = {
  title: string
  image: string | null
  price: number | null
}

export async function fetchOgPreview(url: string): Promise<OgPreview> {
  try {
    const res = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`)
    const json = await res.json()
    if (json.status !== 'success') throw new Error('preview failed')
    const data = json.data
    return {
      title: data.title ?? new URL(url).hostname,
      image: data.image?.url ?? data.logo?.url ?? null,
      price: null, // microlink does not return price reliably across sites
    }
  } catch {
    return {
      title: safeHostname(url),
      image: null,
      price: null,
    }
  }
}

function safeHostname(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

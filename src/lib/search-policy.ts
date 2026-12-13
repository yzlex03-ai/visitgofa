// Both values must be set at build time. The second is an explicit operator
// attestation after ownership and serving checks, never inferred from Host.
export function verifiedOrigin(serving?: string, verified?: string): string | undefined {
  if (!serving || !verified || serving !== verified) return
  try {
    const url = new URL(serving)
    if (url.protocol !== 'https:' || url.port || url.origin !== serving) return
    if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(url.hostname)) return
    if (/\.(localhost|local|internal)$/.test(url.hostname)) return
    return url.origin
  } catch {
    return
  }
}

export const SITE_URL = verifiedOrigin(
  process.env.NEXT_PUBLIC_SERVER_URL,
  process.env.NEXT_PUBLIC_VERIFIED_ORIGIN,
)

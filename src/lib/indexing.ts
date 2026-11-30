/**
 * Whether search engines may index this deployment.
 *
 * - `SITE_INDEXING=on|off` overrides everything (e.g. `on` to run a Lighthouse SEO audit locally,
 *   `off` for a self-hosted staging server that runs a production build).
 * - On Vercel, only the production deployment is indexable (previews never are).
 * - Elsewhere, production builds are indexable and `next dev` is not.
 *
 * Kept free of `server-only` so next.config.ts can import it too.
 */
export function isIndexable(): boolean {
  const override = process.env.SITE_INDEXING?.toLowerCase()
  if (override === 'on' || override === 'true' || override === '1') return true
  if (override === 'off' || override === 'false' || override === '0') return false
  if (process.env.VERCEL_ENV) return process.env.VERCEL_ENV === 'production'
  return process.env.NODE_ENV === 'production'
}

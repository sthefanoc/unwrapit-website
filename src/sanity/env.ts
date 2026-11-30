export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2026-11-01'

export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

// The project id is public (it is visible in every image URL). A placeholder keeps
// `next build` and the Studio bootable before the real project is connected.
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'missing-project-id'

export const isSanityConfigured = projectId !== 'missing-project-id'

export const studioBasePath = '/studio'

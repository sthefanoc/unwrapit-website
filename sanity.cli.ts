import {defineCliConfig} from 'sanity/cli'

// The Sanity CLI doesn't read Next's .env files; load them so `sanity dataset import` etc. use the same project.
for (const file of ['.env.local', '.env']) {
  try {
    process.loadEnvFile(file)
  } catch {
    // file is optional
  }
}

export default defineCliConfig({
  api: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  },
})

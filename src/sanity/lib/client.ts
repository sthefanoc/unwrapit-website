import {createClient} from 'next-sanity'
import {apiVersion, dataset, projectId} from '../env'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: process.env.NODE_ENV === 'production',
  perspective: 'published',
})

/** Server-only client with a write token, used for imports and form archiving. */
export const writeClient = () =>
  client.withConfig({useCdn: false, token: process.env.SANITY_API_WRITE_TOKEN})

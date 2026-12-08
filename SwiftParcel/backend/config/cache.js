import NodeCache from 'node-cache'

export const HUBS_CACHE_KEY = 'hubs:all'

const cache = new NodeCache({ stdTTL: 60 })

export default cache

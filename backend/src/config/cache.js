import NodeCache from 'node-cache';

export const HUBS_CACHE_KEY = 'hubs:all';

// In-memory cache with 60-second TTL
export const cache = new NodeCache({ stdTTL: 60 });

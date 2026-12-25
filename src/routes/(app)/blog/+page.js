import { getCards } from '#lib/data/posts.js'

export const load = () => ({ posts: getCards() })

import { getCards } from '#lib/data/cards.js'

export const load = () => ({ posts: getCards() })

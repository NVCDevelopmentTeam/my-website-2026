import { tags } from '#lib/data/posts.js'

export const load = () => ({ tags, totalTags: tags.length })

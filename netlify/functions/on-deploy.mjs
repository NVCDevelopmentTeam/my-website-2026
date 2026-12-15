// Runs after every successful deploy (an event-triggered function, nothing to configure). It tells Bing,
// Yandex, Naver and Seznam (IndexNow) that the pages changed, so new posts are found within minutes;
// ChatGPT search and other assistants read from Bing's index. The key is public by design: it is
// the name and the content of static/<key>.txt, which proves the site is ours.
const KEY = 'cb4593b84b6d02d3d803ab65cdc0e2d7'

export default {
  async deploySucceeded({ deploy, site }) {
    if (deploy.context !== 'production') return

    const { host } = new URL(site.url)
    const sitemap = await (await fetch(`https://${host}/sitemap.xml`)).text()
    const urlList = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url)

    const response = await fetch('https://api.indexnow.org/IndexNow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key: KEY, keyLocation: `https://${host}/${KEY}.txt`, urlList })
    })
    console.log(`IndexNow: ${urlList.length} addresses sent, answer ${response.status}`)
  }
}

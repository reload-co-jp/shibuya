import { getLatestContents } from "@/lib/data"
import { CATEGORIES } from "@/lib/types"
import { escapeXml, SITE_URL } from "@/lib/json-ld"

export const dynamic = "force-static"

// 最新記事のRSSフィード。Google ニュース(Publisher Center)への登録や
// Google Discover の「フォロー」機能がフィードを参照する
// https://developers.google.com/search/docs/appearance/google-discover#feed-guidelines
const toRfc822 = (date: string): string =>
  new Date(`${date}T00:00:00+09:00`).toUTCString()

export const GET = () => {
  const items = getLatestContents(50)
  const xmlItems = items
    .map((c) => {
      const url = `${SITE_URL}/content/${c.id}/`
      const image = c.image_url
        ? `\n<media:content url="${SITE_URL}${escapeXml(c.image_url)}" medium="image" />`
        : ""
      return `<item>
<title>${escapeXml(c.title)}</title>
<link>${url}</link>
<guid isPermaLink="true">${url}</guid>
<pubDate>${toRfc822(c.published_at)}</pubDate>
<category>${escapeXml(CATEGORIES[c.category])}</category>
<description>${escapeXml(c.summary)}</description>${image}
</item>`
    })
    .join("\n")
  const lastBuild = items[0] ? toRfc822(items[0].published_at) : ""
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
<channel>
<title>渋谷ライブ</title>
<link>${SITE_URL}/</link>
<atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
<description>渋谷・原宿・表参道・恵比寿・代官山のイベント、新店舗、ポップアップ、地域ニュース</description>
<language>ja</language>
<lastBuildDate>${lastBuild}</lastBuildDate>
${xmlItems}
</channel>
</rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } }
  )
}

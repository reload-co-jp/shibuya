import { describe, expect, it } from "vitest"
import { escapeXml, jstDateTime, postalAddress } from "./json-ld"

describe("postalAddress", () => {
  it("splits a Tokyo address into region, locality and street", () => {
    expect(postalAddress("東京都渋谷区渋谷2-21-1")).toEqual({
      "@type": "PostalAddress",
      addressCountry: "JP",
      addressRegion: "東京都",
      addressLocality: "渋谷区",
      streetAddress: "渋谷2-21-1",
    })
  })

  it("keeps an unparsable address as streetAddress", () => {
    expect(postalAddress("15-1 Udagawa-cho, Shibuya-ku, Tokyo")).toEqual({
      "@type": "PostalAddress",
      addressCountry: "JP",
      addressRegion: "東京都",
      streetAddress: "15-1 Udagawa-cho, Shibuya-ku, Tokyo",
    })
  })
})

describe("escapeXml", () => {
  it("escapes XML special characters", () => {
    expect(escapeXml(`<a href="x">A&B's</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;A&amp;B&apos;s&lt;/a&gt;"
    )
  })
})

describe("jstDateTime", () => {
  it("returns midnight JST", () => {
    expect(jstDateTime("2026-12-11")).toBe("2026-12-11T00:00:00+09:00")
  })
})

import { describe, expect, it } from "vitest"
import {
  contents,
  getArchiveMonths,
  ARCHIVE_MIN_EVENTS,
  getContentsByCategory,
  getEventsInPeriod,
  getUpcomingDaysEvents,
  getMonthEvents,
  getPlaceContents,
  getRelatedContents,
  getLatestContents,
  getOngoingContentsByCategory,
  getPlace,
  localizePlace,
  getNearbyPlaces,
  getPlaceArea,
  getContentsByPlace,
  getPlacesByArea,
  getNextFestivalEvent,
  getThemeEvents,
  getCategoryContentsByStatus,
  getCategoryPlaces,
  getPlaceCategories,
  getSeasons,
  getDistance,
  getGuidesByPlace,
  guides,
  getSeasonContents,
  getSeasonYear,
  getAreaGourmetGenres,
  getAreaGourmetPlaces,
  getAreaGroups,
  getBuildingGourmetPlaces,
  getGourmetAreas,
  getGourmetBuildingOf,
  getGourmetBuildings,
  GOURMET_MIN_PLACES,
  getAreaGroupContents,
  SEASON_MIN_CONTENTS,
  AREA_GROUP_MIN_CONTENTS,
  places,
} from "./data"

describe("data", () => {
  it("places / contents が読み込まれる", () => {
    expect(places.length).toBeGreaterThan(0)
    expect(contents.length).toBeGreaterThan(0)
  })

  it("getThemeEvents はタグ付きの終了していないイベントのみ返す", () => {
    const now = new Date("2026-10-17T12:00:00+09:00")
    const events = getThemeEvents("free", now)
    expect(
      events.every(
        (content) => (content.end_at ?? content.start_at)! >= "2026-10-17"
      )
    ).toBe(true)
  })

  it("getNextFestivalEvent はキーワードを含む開催予定記事を返す", () => {
    const now = new Date("2026-10-17T12:00:00+09:00")
    const festival = { keyword: "ふるさと渋谷フェスティバル" } as Parameters<
      typeof getNextFestivalEvent
    >[0]
    expect(getNextFestivalEvent(festival, now)?.title).toContain(
      "ふるさと渋谷フェスティバル"
    )
    expect(
      getNextFestivalEvent({ ...festival, keyword: "存在しない" }, now)
    ).toBeUndefined()
  })

  it("getPlace はIDで取得できる", () => {
    expect(getPlace("yoyogi-park")?.name).toBe("代々木公園")
    expect(getPlace("unknown")).toBeUndefined()
  })

  it("getLatestContents は公開日降順", () => {
    const latest = getLatestContents()
    for (let i = 1; i < latest.length; i++) {
      expect(latest[i - 1].published_at >= latest[i].published_at).toBe(true)
    }
  })

  it("getContentsByCategory は該当カテゴリのみ返す", () => {
    const popups = getContentsByCategory("popup")
    expect(popups.length).toBeGreaterThan(0)
    expect(popups.every((content) => content.category === "popup")).toBe(true)
  })

  it("getEventsInPeriod は期間重複イベントを返す", () => {
    // 4: 10/23〜11/11、3: 11/8のみ
    const events = getEventsInPeriod("2026-11-01", "2026-11-01")
    expect(events.some((event) => event.id === 4)).toBe(true)
    expect(events.some((event) => event.id === 3)).toBe(false)
  })

  it("getEventsInPeriod は開始が近い順(開催中は開始が新しい順で先頭)", () => {
    const from = "2026-11-05"
    const key = (start: string) => (start > from ? start : from)
    const starts = getEventsInPeriod(from, "2027-01-31").map(
      (event) => event.start_at ?? ""
    )
    for (let i = 1; i < starts.length; i++) {
      const [a, b] = [starts[i - 1], starts[i]]
      expect(key(a) < key(b) || (key(a) === key(b) && a >= b)).toBe(true)
    }
  })

  it("getUpcomingDaysEvents は今日〜明後日の期間と重複するイベントを返す", () => {
    const now = new Date("2026-11-03T12:00:00+09:00")
    const expected = getEventsInPeriod("2026-11-03", "2026-11-05")
    expect(getUpcomingDaysEvents(now)).toEqual(expected)
  })

  it("getOngoingContentsByCategory は開催中のみ返す", () => {
    const ongoing = getOngoingContentsByCategory(
      "popup",
      new Date("2026-11-05T12:00:00+09:00")
    )
    // 9: HERALBONY POP UP(11/3〜11/15)、22: GELATO PIQUE(11/14〜)
    expect(ongoing.map((content) => content.id)).toContain(9)
    expect(ongoing.map((content) => content.id)).not.toContain(22)
  })

  it("getPlaceContents は開催中・今後・その他に重複なく分類", () => {
    const now = new Date("2026-11-10T12:00:00+09:00")
    const { ongoing, upcoming, others } = getPlaceContents(
      "shibuya-hikarie",
      now
    )
    const ids = [...ongoing, ...upcoming, ...others].map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.length).toBe(
      contents.filter((c) => c.place_id === "shibuya-hikarie").length
    )
    expect(upcoming.every((c) => (c.start_at ?? "") > "2026-11-10")).toBe(true)
  })

  it("getRelatedContents は自分を含まず上限以内", () => {
    const target = contents.find((c) => c.place_id === "shibuya-hikarie")!
    const related = getRelatedContents(target, 6)
    expect(related.length).toBeLessThanOrEqual(6)
    expect(related.some((c) => c.id === target.id)).toBe(false)
    expect(related[0]?.place_id).toBe("shibuya-hikarie")
  })

  it("getArchiveMonths はしきい値以上の月のみ", () => {
    for (const { year, month } of getArchiveMonths()) {
      expect(getMonthEvents(year, month).length).toBeGreaterThanOrEqual(
        ARCHIVE_MIN_EVENTS
      )
    }
  })

  it("getNearbyPlaces は自施設を除き近い順に返す", () => {
    const target = getPlace("shibuya-parco")!
    const nearby = getNearbyPlaces(target, 3)
    expect(nearby).toHaveLength(3)
    expect(nearby.some((place) => place.id === target.id)).toBe(false)
    const distance = (id: string) => {
      const place = getPlace(id)!
      return (
        (place.latitude! - target.latitude!) ** 2 +
        (place.longitude! - target.longitude!) ** 2
      )
    }
    const all = places
      .filter((place) => place.id !== target.id && place.latitude != null)
      .map((place) => distance(place.id))
      .sort((a, b) => a - b)
    expect(distance(nearby[0].id)).toBe(all[0])
  })

  it("getPlaceArea は紐づく記事で最も多いエリアを返す", () => {
    expect(getPlaceArea("laforet-harajuku")).toBe("harajuku")
    expect(getPlaceArea("ebisu-garden-place")).toBe("ebisu")
    expect(getPlaceArea("no-such-place")).toBeUndefined()
  })

  it("getPlacesByArea はそのエリアの施設のみを返す", () => {
    const harajuku = getPlacesByArea("harajuku")
    expect(harajuku.map((place) => place.id)).toContain("laforet-harajuku")
    expect(
      harajuku.every((place) => getPlaceArea(place.id) === "harajuku")
    ).toBe(true)
  })

  it("施設の本文・アクセスは en / zh にも翻訳がある", () => {
    for (const place of places.filter(({ body }) => body)) {
      for (const locale of ["en", "zh"] as const) {
        const localized = localizePlace(place, locale)
        expect(localized.body, `${locale} ${place.id}`).not.toBe(place.body)
        if (place.access) {
          expect(localized.access, `${locale} ${place.id}`).not.toBe(
            place.access
          )
        } else {
          expect(localized.access, `${locale} ${place.id}`).toBeUndefined()
        }
      }
    }
  })

  it("記事の place_id はすべて places に存在する", () => {
    for (const content of contents) {
      if (content.place_id) expect(getPlace(content.place_id)).toBeDefined()
    }
  })

  it("本文から施設ページへリンクする記事も施設の記事として扱う", () => {
    const linked = contents.find(
      (content) =>
        content.place_id !== "afuri-ebisu" &&
        content.body.includes("](/place/afuri-ebisu/)")
    )
    expect(linked).toBeDefined()
    expect(getContentsByPlace("afuri-ebisu")).toContainEqual(linked)
    expect(getPlaceArea("afuri-ebisu")).toBe("ebisu")
  })

  it("getCategoryContentsByStatus は開催中・開催予定・終了・日付なしに重複なく分ける", () => {
    const now = new Date("2026-11-21T12:00:00+09:00")
    const { ongoing, upcoming, ended, undated } = getCategoryContentsByStatus(
      "popup",
      now
    )
    const all = [...ongoing, ...upcoming, ...ended, ...undated]
    expect(all.length).toBe(getContentsByCategory("popup").length)
    expect(new Set(all.map((content) => content.id)).size).toBe(all.length)
    expect(ongoing.some((content) => content.id === 203)).toBe(true)
    expect(
      ongoing.every(
        (content) =>
          content.start_at! <= "2026-11-21" &&
          (content.end_at ?? content.start_at)! >= "2026-11-21"
      )
    ).toBe(true)
    expect(upcoming.every((content) => content.start_at! > "2026-11-21")).toBe(
      true
    )
    expect(
      ended.every(
        (content) => (content.end_at ?? content.start_at)! < "2026-11-21"
      )
    ).toBe(true)
    // 開催中は終了が近い順
    for (let i = 1; i < ongoing.length; i++) {
      const end = (c: (typeof ongoing)[number]) => c.end_at ?? c.start_at!
      expect(end(ongoing[i - 1]) <= end(ongoing[i])).toBe(true)
    }
  })

  it("getCategoryPlaces は該当カテゴリの記事がある施設を返す", () => {
    const popupPlaces = getCategoryPlaces("popup")
    expect(popupPlaces.some((place) => place.id === "miyashita-park")).toBe(
      true
    )
    expect(
      popupPlaces.every((place) =>
        getContentsByPlace(place.id).some(
          (content) => content.category === "popup"
        )
      )
    ).toBe(true)
  })

  it("getPlaceCategories は施設の記事のカテゴリを返す", () => {
    expect(getPlaceCategories("miyashita-park")).toContain("popup")
    expect(getPlaceCategories("unknown")).toEqual([])
  })

  it("getSeasonContents はキーワードと時期の両方に合う記事のみ返す", () => {
    const ids = getSeasonContents("illumination").map((content) => content.id)
    // 25: 表参道 ディオール イルミネーション、29: 日付なしのまとめ記事
    expect(ids).toContain(25)
    expect(ids).toContain(29)
    expect(ids).not.toContain(344)
    expect(getSeasonContents("new-year").map((c) => c.id)).toContain(344)
  })

  it("getSeasons はしきい値以上の季節のみ、年末年始は翌年表記", () => {
    for (const season of getSeasons()) {
      expect(getSeasonContents(season).length).toBeGreaterThanOrEqual(
        SEASON_MIN_CONTENTS
      )
    }
    expect(getSeasons()).toContain("christmas")
    expect(getSeasonYear("new-year")).toBeGreaterThanOrEqual(2027)
  })

  it("getAreaGroups は渋谷を除き、しきい値以上の組み合わせのみ返す", () => {
    const groups = getAreaGroups()
    expect(groups).toContainEqual({ area: "harajuku", group: "popup" })
    expect(groups.some(({ area }) => area === "shibuya")).toBe(false)
    for (const { area } of groups.filter(({ group }) => group === "event"))
      expect(
        getAreaGroupContents(area, "event").some((c) => c.category !== "popup")
      ).toBe(true)
    for (const { area, group } of groups) {
      const items = getAreaGroupContents(area, group)
      expect(items.length).toBeGreaterThanOrEqual(AREA_GROUP_MIN_CONTENTS)
      expect(items.every((content) => content.area === area)).toBe(true)
    }
  })

  it("グルメのエリア別・施設別ページはしきい値以上のみで、渋谷エリアは作らない", () => {
    expect(getGourmetAreas()).toContain("ebisu")
    expect(getGourmetAreas()).not.toContain("shibuya")
    expect(getGourmetBuildings()).toContain("shibuya-hikarie")
    for (const { area, genre } of getAreaGourmetGenres()) {
      const items = getAreaGourmetPlaces(area, genre)
      expect(items.length).toBeGreaterThanOrEqual(GOURMET_MIN_PLACES)
      expect(items.every((place) => place.genre === genre)).toBe(true)
    }
    for (const building of getGourmetBuildings())
      expect(getBuildingGourmetPlaces(building).length).toBeGreaterThanOrEqual(
        GOURMET_MIN_PLACES
      )
  })

  it("全店が同じ施設内のエリア×ジャンルは施設別ページと重複するため作らない", () => {
    for (const { area, genre } of getAreaGourmetGenres()) {
      const buildings = getAreaGourmetPlaces(area, genre).map(
        getGourmetBuildingOf
      )
      expect(!buildings[0] || new Set(buildings).size > 1).toBe(true)
    }
  })

  it("ガイドの掲載スポットはすべて places に存在し、重複しない", () => {
    expect(new Set(guides.map((guide) => guide.id)).size).toBe(guides.length)
    for (const guide of guides) {
      const ids = guide.stops.map((stop) => stop.place_id)
      expect(new Set(ids).size).toBe(ids.length)
      for (const id of ids) expect(getPlace(id)).toBeDefined()
    }
  })

  it("getGuidesByPlace は施設を紹介するガイドのみ返す", () => {
    const ids = getGuidesByPlace("meiji-jingu").map((guide) => guide.id)
    expect(ids).toEqual(["harajuku-omotesando-course", "free"])
    expect(getGuidesByPlace("unknown")).toEqual([])
  })

  it("getDistance は直線距離を100m単位で返す", () => {
    const a = { latitude: 35.66, longitude: 139.7 } as (typeof places)[number]
    const b = { ...a, latitude: 35.67 }
    expect(getDistance(a, b)).toBe(1100)
    expect(getDistance(a, { ...b, latitude: null })).toBeUndefined()
  })
})

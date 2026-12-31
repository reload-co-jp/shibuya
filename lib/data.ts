import placesJson from "@/data/places.json"
import contentsJson from "@/data/contents.json"
import guidesJson from "@/data/guides.json"
import festivalsJson from "@/data/festivals.json"
import hotelsJson from "@/data/hotels.json"
import sourcesJson from "@/data/sources.json"
import enJson from "@/data/translations/en.json"
import zhJson from "@/data/translations/zh.json"
import {
  jstDateString,
  Period,
  thisWeekPeriod,
  todayPeriod,
  upcomingDaysPeriod,
  weekendPeriod,
} from "./date"
import type { Locale } from "./i18n-config"
import {
  AREA_GROUPS,
  AREAS,
  GOURMET_BUILDINGS,
  GOURMET_GENRES,
  PLACE_TYPES,
  SEASONS,
} from "./types"
import type {
  Area,
  AreaGroup,
  Category,
  Content,
  Festival,
  GourmetBuilding,
  GourmetGenre,
  Guide,
  Hotel,
  Place,
  PlaceType,
  Season,
  Source,
  Theme,
} from "./types"

export const places = placesJson as Place[]
export const contents = contentsJson as Content[]
export const sources = sourcesJson as Source[]
export const festivals = festivalsJson as Festival[]
export const guides = guidesJson as Guide[]
export const hotels = hotelsJson as Hotel[]

// 渋谷周辺の狭い範囲なので緯度経度の差の二乗和で近似した距離
const squaredDistance = (
  latitude: number,
  longitude: number,
  other: { latitude: number; longitude: number }
): number =>
  (other.latitude - latitude) ** 2 +
  ((other.longitude - longitude) * Math.cos((latitude * Math.PI) / 180)) ** 2

// 2施設間の直線距離(m)。緯度1度を約111kmとして計算し100m単位に丸める。座標が無ければ undefined
export const getDistance = (a: Place, b: Place): number | undefined => {
  if (
    a.latitude == null ||
    a.longitude == null ||
    b.latitude == null ||
    b.longitude == null
  )
    return undefined
  const degrees = Math.sqrt(
    squaredDistance(a.latitude, a.longitude, {
      latitude: b.latitude,
      longitude: b.longitude,
    })
  )
  return Math.max(100, Math.round((degrees * 111000) / 100) * 100)
}

export const getGuide = (id: string): Guide | undefined =>
  guides.find((guide) => guide.id === id)

export const getGuidesByPlace = (placeId: string): Guide[] =>
  guides.filter((guide) =>
    guide.stops.some((stop) => stop.place_id === placeId)
  )

export const getNearbyHotels = (
  latitude: number,
  longitude: number,
  limit = 3
): Hotel[] =>
  hotels
    .map((hotel) => ({
      hotel,
      distance: squaredDistance(latitude, longitude, hotel),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit)
    .map(({ hotel }) => hotel)

export const getGourmetPlaces = (genre: GourmetGenre): Place[] =>
  places.filter((place) => place.genre === genre)

// グルメのエリア別・施設別ページの最低掲載数(薄いページを作らない)
export const GOURMET_MIN_PLACES = 5

// 店をジャンル別に分けたもの(掲載のあるジャンルのみ)
export const groupByGenre = (items: Place[]): [GourmetGenre, Place[]][] =>
  (Object.keys(GOURMET_GENRES) as GourmetGenre[])
    .map((genre): [GourmetGenre, Place[]] => [
      genre,
      items.filter((place) => place.genre === genre),
    ])
    .filter(([, group]) => group.length > 0)

export const getBuildingGourmetPlaces = (building: GourmetBuilding): Place[] =>
  places.filter(
    (place) =>
      place.genre && GOURMET_BUILDINGS[building].address.test(place.address)
  )

export const getGourmetBuildings = (): GourmetBuilding[] =>
  (Object.keys(GOURMET_BUILDINGS) as GourmetBuilding[]).filter(
    (building) =>
      getBuildingGourmetPlaces(building).length >= GOURMET_MIN_PLACES
  )

const getPlaceBuilding = (
  place: Pick<Place, "address">
): GourmetBuilding | undefined =>
  (Object.keys(GOURMET_BUILDINGS) as GourmetBuilding[]).find((building) =>
    GOURMET_BUILDINGS[building].address.test(place.address)
  )

// 店の施設別グルメページ。ページがある施設のみ
export const getGourmetBuildingOf = (
  place: Place
): GourmetBuilding | undefined => {
  const building = getPlaceBuilding(place)
  return building && getGourmetBuildings().includes(building)
    ? building
    : undefined
}

// 店の area 表記(例: 表参道・神宮前交差点)にエリア名を含むもの。「原宿・表参道」は両方に入る
export const getAreaGourmetPlaces = (
  area: Area,
  genre?: GourmetGenre
): Place[] =>
  places.filter(
    (place) =>
      place.genre &&
      place.area.includes(AREAS[area]) &&
      (!genre || place.genre === genre)
  )

// 「渋谷」は /gourmet/ と検索意図が重複するため対象外
export const getGourmetAreas = (): Area[] =>
  (Object.keys(AREAS) as Area[]).filter(
    (area) =>
      area !== "shibuya" &&
      getAreaGourmetPlaces(area).length >= GOURMET_MIN_PLACES
  )

export const getAreaGourmetGenres = (): {
  area: Area
  genre: GourmetGenre
}[] =>
  getGourmetAreas().flatMap((area) =>
    (Object.keys(GOURMET_GENRES) as GourmetGenre[])
      .filter((genre) => {
        const items = getAreaGourmetPlaces(area, genre)
        const building = getPlaceBuilding(items[0] ?? { address: "" })
        // 全店が同じ施設内なら施設別ページと重複するため作らない
        return (
          items.length >= GOURMET_MIN_PLACES &&
          !(
            building &&
            items.every((place) => getPlaceBuilding(place) === building)
          )
        )
      })
      .map((genre) => ({ area, genre }))
  )

export const getPlacesByType = (type: PlaceType): Place[] =>
  places.filter((place) => place.type === type)

// 飲食店をグルメジャンル別に分けたもの(掲載のあるジャンルのみ)
export const getRestaurantsByGenre = (): [GourmetGenre, Place[]][] =>
  (Object.keys(GOURMET_GENRES) as GourmetGenre[])
    .map((genre): [GourmetGenre, Place[]] => [
      genre,
      getGourmetPlaces(genre).filter((place) => place.type === "restaurant"),
    ])
    .filter(([, items]) => items.length > 0)

// 掲載のある施設種別のみ(空ページを作らない)
export const placeTypes = (Object.keys(PLACE_TYPES) as PlaceType[]).filter(
  (type) => getPlacesByType(type).length > 0
)

type Translation = {
  contents: Record<string, Pick<Content, "title" | "summary" | "body">>
  places: Record<
    string,
    Pick<
      Place,
      | "name"
      | "description"
      | "body"
      | "address"
      | "access"
      | "opening_hours"
      | "area"
    >
  >
}

const translations: Record<Exclude<Locale, "ja">, Translation> = {
  en: enJson as Translation,
  zh: zhJson as Translation,
}

// 未翻訳は日本語のまま返す
export const isTranslated = (content: Content, locale: Locale): boolean =>
  locale === "ja" || String(content.id) in translations[locale].contents

export const localizeContent = (content: Content, locale: Locale): Content =>
  locale === "ja"
    ? content
    : { ...content, ...translations[locale].contents[String(content.id)] }

export const localizePlace = (place: Place, locale: Locale): Place =>
  locale === "ja"
    ? place
    : { ...place, ...translations[locale].places[place.id] }

export const getPlace = (id: string): Place | undefined =>
  places.find((place) => place.id === id)

export const getContent = (id: number): Content | undefined =>
  contents.find((content) => content.id === id)

export const getSource = (id: string): Source | undefined =>
  sources.find((source) => source.id === id)

// 施設ページの「周辺のスポット」。緯度経度が無い施設は対象外
export const getNearbyPlaces = (target: Place, limit = 6): Place[] => {
  const { latitude, longitude } = target
  if (latitude == null || longitude == null) return []
  return places
    .flatMap((place) =>
      place.id !== target.id &&
      place.latitude != null &&
      place.longitude != null
        ? [
            {
              place,
              distance: squaredDistance(latitude, longitude, {
                latitude: place.latitude,
                longitude: place.longitude,
              }),
            },
          ]
        : []
    )
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit)
    .map(({ place }) => place)
}

// 記事が施設を扱っているか。place_id のほか、本文から施設ページへリンクしている記事(まとめ記事等)も含む
export const isAboutPlace = (content: Content, placeId: string): boolean =>
  content.place_id === placeId || content.body.includes(`](/place/${placeId}/)`)

// 施設のエリア。紐づく記事で最も多いエリア(同数は先に出たもの)。記事が無ければ undefined
export const getPlaceArea = (placeId: string): Area | undefined => {
  const counts = new Map<Area, number>()
  for (const content of contents) {
    if (!isAboutPlace(content, placeId)) continue
    counts.set(content.area, (counts.get(content.area) ?? 0) + 1)
  }
  let best: Area | undefined
  for (const [area, count] of counts) {
    if (!best || count > (counts.get(best) ?? 0)) best = area
  }
  return best
}

// エリアページの「このエリアのスポット」。記事数の多い順
export const getPlacesByArea = (area: Area): Place[] =>
  places
    .filter((place) => getPlaceArea(place.id) === area)
    .sort(
      (a, b) =>
        getContentsByPlace(b.id).length - getContentsByPlace(a.id).length
    )

const sortByLatest = (items: Content[]): Content[] =>
  [...items].sort((a, b) => b.published_at.localeCompare(a.published_at))

export const getLatestContents = (limit?: number): Content[] => {
  const sorted = sortByLatest(contents)
  return limit ? sorted.slice(0, limit) : sorted
}

export const getContentsByCategory = (category: Category): Content[] =>
  sortByLatest(contents.filter((content) => content.category === category))

export const getContentsByArea = (area: Area): Content[] =>
  sortByLatest(contents.filter((content) => content.area === area))

export const getContentsByPlace = (placeId: string): Content[] =>
  sortByLatest(contents.filter((content) => isAboutPlace(content, placeId)))

const isInPeriod = (content: Content, from: string, to: string): boolean => {
  if (!content.start_at) return false
  const start = content.start_at
  const end = content.end_at ?? content.start_at
  return start <= to && end >= from
}

const sortByStart = (items: Content[]): Content[] =>
  [...items].sort((a, b) => (a.start_at ?? "").localeCompare(b.start_at ?? ""))

// 開始が近い順。期間開始前から開催中のものは期間開始日扱いで先頭、その中は開始が新しい順
const sortBySoonest = (items: Content[], from: string): Content[] => {
  const key = (content: Content) =>
    (content.start_at ?? "") > from ? (content.start_at ?? "") : from
  return [...items].sort(
    (a, b) =>
      key(a).localeCompare(key(b)) ||
      (b.start_at ?? "").localeCompare(a.start_at ?? "")
  )
}

export const getEventsInPeriod = (from: string, to: string): Content[] =>
  sortBySoonest(
    contents.filter(
      (content) => content.type === "event" && isInPeriod(content, from, to)
    ),
    from
  )

const eventsIn = ({ from, to }: Period): Content[] =>
  getEventsInPeriod(from, to)

export const getTodayEvents = (now = new Date()): Content[] =>
  eventsIn(todayPeriod(now))

// 開催中または明日・明後日に開催のイベント
export const getUpcomingDaysEvents = (now = new Date()): Content[] =>
  eventsIn(upcomingDaysPeriod(now))

export const getThisWeekEvents = (now = new Date()): Content[] =>
  eventsIn(thisWeekPeriod(now))

export const getWeekendEvents = (now = new Date()): Content[] =>
  eventsIn(weekendPeriod(now))

// 今日以降に終了していない(開催中・開催予定の)イベント
export const getUpcomingEvents = (now = new Date()): Content[] =>
  eventsIn({ from: jstDateString(now), to: "9999-12-31" })

// 祭りカレンダーの「次回」。keywordをタイトルに含む直近の開催予定記事
export const getNextFestivalEvent = (
  festival: Festival,
  now = new Date()
): Content | undefined =>
  getUpcomingEvents(now).find((content) =>
    content.title.includes(festival.keyword)
  )

// 開催中・開催予定のイベントのうちテーマに該当するもの
export const getThemeEvents = (theme: Theme, now = new Date()): Content[] =>
  getUpcomingEvents(now).filter((content) => content.tags?.includes(theme))

export const getOngoingContentsByCategory = (
  category: Category,
  now = new Date()
): Content[] => {
  const date = jstDateString(now)
  return contents
    .filter(
      (content) =>
        content.category === category && isInPeriod(content, date, date)
    )
    .sort((a, b) => (a.end_at ?? "").localeCompare(b.end_at ?? ""))
}

export const isEnded = (content: Content, now = new Date()): boolean => {
  const end = content.end_at ?? content.start_at
  return end !== null && end < jstDateString(now)
}

// 施設ページ用: 開催中・今後・終了/ニュースに分類
export const getPlaceContents = (placeId: string, now = new Date()) => {
  const today = jstDateString(now)
  const items = contents.filter((content) => isAboutPlace(content, placeId))
  const events = items.filter((content) => content.start_at)
  return {
    ongoing: sortByStart(
      events.filter((content) => isInPeriod(content, today, today))
    ),
    upcoming: sortByStart(
      events.filter((content) => (content.start_at ?? "") > today)
    ),
    others: sortByLatest(
      items.filter((content) => !content.start_at || isEnded(content, now))
    ),
  }
}

export const getCategoryCount = (category: Category): number =>
  contents.filter((content) => content.category === category).length

// 記事詳細の関連コンテンツ。同じ施設 > 同じカテゴリ > 開催時期が近い の順でスコアリング
export const getRelatedContents = (target: Content, limit = 6): Content[] => {
  const dayDistance = (content: Content): number => {
    if (!content.start_at || !target.start_at) return Infinity
    return Math.abs(
      (Date.parse(content.start_at) - Date.parse(target.start_at)) / 86400000
    )
  }
  const score = (content: Content): number => {
    let value = 0
    if (target.place_id && content.place_id === target.place_id) value += 4
    if (content.category === target.category) value += 2
    if (dayDistance(content) <= 14) value += 1
    return value
  }
  return contents
    .filter((content) => content.id !== target.id)
    .map((content) => ({ content, score: score(content) }))
    .filter(({ score }) => score >= 2)
    .sort(
      (a, b) =>
        b.score - a.score ||
        dayDistance(a.content) - dayDistance(b.content) ||
        b.content.published_at.localeCompare(a.content.published_at)
    )
    .slice(0, limit)
    .map(({ content }) => content)
}

// 月別アーカイブ。薄いページを作らないためイベント数がしきい値以上の月のみ
export const ARCHIVE_MIN_EVENTS = 10

const monthEnd = (year: string, month: string): string =>
  new Date(Date.UTC(Number(year), Number(month), 0)).toISOString().slice(0, 10)

export const getMonthEvents = (year: string, month: string): Content[] =>
  getEventsInPeriod(`${year}-${month}-01`, monthEnd(year, month))

export const getArchiveMonths = (): { year: string; month: string }[] => {
  const months = new Set<string>()
  for (const content of contents) {
    if (content.type !== "event" || !content.start_at) continue
    const end = content.end_at ?? content.start_at
    let cursor = `${content.start_at.slice(0, 7)}-01`
    while (cursor <= end) {
      months.add(cursor.slice(0, 7))
      const [year, month] = cursor.split("-").map(Number)
      cursor = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10)
    }
  }
  return [...months]
    .sort()
    .map((key) => {
      const [year, month] = key.split("-")
      return { year, month }
    })
    .filter(
      ({ year, month }) =>
        getMonthEvents(year, month).length >= ARCHIVE_MIN_EVENTS
    )
}

// 一覧ページ用: 開催中(終了が近い順)・開催予定(開始が近い順)・終了(新しい順)・日付なしに分類
export const groupByStatus = (items: Content[], now = new Date()) => {
  const today = jstDateString(now)
  const dated = items.filter((content) => content.start_at)
  return {
    ongoing: dated
      .filter((content) => isInPeriod(content, today, today))
      .sort(
        (a, b) =>
          (a.end_at ?? a.start_at ?? "").localeCompare(
            b.end_at ?? b.start_at ?? ""
          ) || (b.start_at ?? "").localeCompare(a.start_at ?? "")
      ),
    upcoming: sortByStart(
      dated.filter((content) => (content.start_at ?? "") > today)
    ),
    ended: dated
      .filter((content) => isEnded(content, now))
      .sort((a, b) =>
        (b.end_at ?? b.start_at ?? "").localeCompare(
          a.end_at ?? a.start_at ?? ""
        )
      ),
    undated: sortByLatest(items.filter((content) => !content.start_at)),
  }
}

export const getCategoryContentsByStatus = (
  category: Category,
  now = new Date()
) =>
  groupByStatus(
    contents.filter((content) => content.category === category),
    now
  )

// 記事群が扱う施設(記事数の多い順)。一覧ページの「施設から探す」用
export const getPlacesOf = (items: Content[]): Place[] =>
  places
    .map((place) => ({
      place,
      count: items.filter((content) => isAboutPlace(content, place.id)).length,
    }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count)
    .map(({ place }) => place)

export const getCategoryPlaces = (category: Category): Place[] =>
  getPlacesOf(contents.filter((content) => content.category === category))

// 薄いページを作らないためのしきい値。終了した記事も数えるので、一度公開したURLは消えない
export const SEASON_MIN_CONTENTS = 3
export const AREA_GROUP_MIN_CONTENTS = 5

const seasonDate = (content: Content): string =>
  content.start_at ?? content.published_at

export const getSeasonContents = (season: Season): Content[] => {
  const { keyword, months } = SEASONS[season]
  return sortByLatest(
    contents.filter(
      (content) =>
        keyword.test(content.title + content.summary) &&
        (months as readonly number[]).includes(
          Number(seasonDate(content).slice(5, 7))
        )
    )
  )
}

export const getSeasons = (): Season[] =>
  (Object.keys(SEASONS) as Season[]).filter(
    (season) => getSeasonContents(season).length >= SEASON_MIN_CONTENTS
  )

// 見出しに出す年。年をまたぐ年末年始は12月開始分を翌年として扱う
export const getSeasonYear = (season: Season): number =>
  Math.max(
    ...getSeasonContents(season).map((content) => {
      const [year, month] = seasonDate(content).split("-").map(Number)
      return season === "new-year" && month === 12 ? year + 1 : year
    })
  )

export const getAreaGroupContents = (area: Area, group: AreaGroup): Content[] =>
  getContentsByArea(area).filter((content) =>
    (AREA_GROUPS[group] as Category[]).includes(content.category)
  )

// 「渋谷」は /events/ や /category/〇〇/ と検索意図が重複するため対象外
export const getAreaGroups = (): { area: Area; group: AreaGroup }[] =>
  (Object.keys(AREAS) as Area[])
    .filter((area) => area !== "shibuya")
    .flatMap((area) =>
      (Object.keys(AREA_GROUPS) as AreaGroup[])
        .filter(
          (group) =>
            // 「イベント」がほぼPOP UPだけのエリアは /popup/ と重複するため、POP UP以外で数える
            getAreaGroupContents(area, group).filter(
              (content) => group !== "event" || content.category !== "popup"
            ).length >= AREA_GROUP_MIN_CONTENTS
        )
        .map((group) => ({ area, group }))
    )

// 施設に関連する記事のカテゴリ(記事数の多い順)。施設ページからカテゴリページへの内部リンク用
export const getPlaceCategories = (placeId: string): Category[] => {
  const counts = new Map<Category, number>()
  for (const content of contents) {
    if (!isAboutPlace(content, placeId)) continue
    counts.set(content.category, (counts.get(content.category) ?? 0) + 1)
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([category]) => category)
}

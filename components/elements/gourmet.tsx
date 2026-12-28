import { FC } from "react"
import { Crumb, LinkList } from "@/components/elements/breadcrumbs"
import { Section } from "@/components/elements/content"
import { PlaceList } from "@/components/elements/place-list"
import {
  getAreaGourmetGenres,
  getGourmetAreas,
  getGourmetBuildings,
  groupByGenre,
} from "@/lib/data"
import { formatDate } from "@/lib/date"
import { DICTIONARIES, getDictionary, Locale, localePath } from "@/lib/i18n"
import {
  Area,
  GOURMET_BUILDINGS,
  GourmetBuilding,
  GourmetGenre,
  Place,
} from "@/lib/types"

export const gourmetAreaLinks = (locale: Locale): Crumb[] => {
  const t = DICTIONARIES[locale]
  return getGourmetAreas().map((area) => ({
    name: t.gourmet.areaLabel(t.areas[area]),
    href: `/area/${area}/gourmet/`,
  }))
}

export const areaGourmetGenreLinks = (
  locale: Locale,
  filter: (page: { area: Area; genre: GourmetGenre }) => boolean
): Crumb[] => {
  const t = DICTIONARIES[locale]
  return getAreaGourmetGenres()
    .filter(filter)
    .map(({ area, genre }) => ({
      name: t.gourmet.areaGenreLabel(t.areas[area], t.gourmetGenres[genre]),
      href: `/area/${area}/gourmet/${genre}/`,
    }))
}

export const gourmetBuildingLink = (
  locale: Locale,
  building: GourmetBuilding
): Crumb => ({
  name: DICTIONARIES[locale].gourmet.buildingLabel(
    GOURMET_BUILDINGS[building].name[locale]
  ),
  href: `/gourmet/building/${building}/`,
})

// 概要文に入れる掲載ジャンル名
export const genreNames = (locale: Locale, places: Place[]): string => {
  const t = DICTIONARIES[locale]
  return groupByGenre(places)
    .map(([genre]) => t.gourmetGenres[genre])
    .join(t.gourmet.genreSeparator)
}

// ジャンル見出しごとの店一覧。moreHref はジャンル別ページがある場合のみパスを返す
export const GenreSections: FC<{
  places: Place[]
  moreHref?: (genre: GourmetGenre) => string | undefined
}> = async ({ places, moreHref }) => {
  const { locale, t } = await getDictionary()
  return groupByGenre(places).map(([genre, items]) => {
    const href = moreHref?.(genre)
    const name = t.gourmetGenres[genre]
    return (
      <Section
        id={genre}
        key={genre}
        more={
          href
            ? { href: localePath(locale, href), label: t.gourmet.more(name) }
            : undefined
        }
        title={name}
      >
        <PlaceList headingLevel={3} places={items} showDetails />
      </Section>
    )
  })
}

// 掲載店のうち最も古い確認日
export const CheckedNote: FC<{ places: Place[] }> = async ({ places }) => {
  const { locale, t } = await getDictionary()
  const checked = places.map((place) => place.updated_at).sort()[0]
  return (
    <p style={{ color: "var(--muted)", fontSize: ".85rem" }}>
      {t.gourmet.checked(formatDate(checked, locale))}
    </p>
  )
}

// グルメページ間の内部リンク(エリア・施設)。current は現在のページのパス
export const GourmetNavigation: FC<{ current?: string }> = async ({
  current,
}) => {
  const { locale, t } = await getDictionary()
  const others = (links: Crumb[]) =>
    links.filter((link) => link.href !== current)
  return (
    <>
      <Section title={t.gourmet.byArea}>
        <LinkList links={others(gourmetAreaLinks(locale))} />
      </Section>
      <Section title={t.gourmet.byBuilding}>
        <LinkList
          links={others(
            getGourmetBuildings().map((building) =>
              gourmetBuildingLink(locale, building)
            )
          )}
        />
      </Section>
    </>
  )
}

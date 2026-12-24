import { FC } from "react"
import { Crumb, JsonLd, LinkList } from "@/components/elements/breadcrumbs"
import { ContentList, Section } from "@/components/elements/content"
import { itemListJsonLd } from "@/components/elements/event-hub"
import { getAreaGroups, groupByStatus } from "@/lib/data"
import { DICTIONARIES, getDictionary, Locale } from "@/lib/i18n"
import { Area, AreaGroup } from "@/lib/types"

// 「施設から探す」に出す施設数の上限
export const PLACE_LINK_LIMIT = 12

// エリア×ジャンルページ(例: 原宿のポップアップ)への内部リンク
export const areaGroupLinks = (
  locale: Locale,
  filter: (page: { area: Area; group: AreaGroup }) => boolean
): Crumb[] => {
  const t = DICTIONARIES[locale]
  return getAreaGroups()
    .filter(filter)
    .map(({ area, group }) => ({
      name: t.area.groupLabel(t.areas[area], t.area.groups[group]),
      href: `/area/${area}/${group}/`,
    }))
}

// 開催中・開催予定・日付なし・終了の順に区別して並べる一覧
export const StatusSections: FC<{
  name: string
  status: ReturnType<typeof groupByStatus>
  placeLinks: Crumb[]
}> = async ({ name, status, placeLinks }) => {
  const { locale, t } = await getDictionary()
  return (
    <>
      <JsonLd
        data={itemListJsonLd(
          [...status.ongoing, ...status.upcoming].map((content) => content.id),
          locale
        )}
      />
      {(status.ongoing.length > 0 || status.upcoming.length === 0) && (
        <Section id="ongoing" title={t.category.ongoing(name)}>
          <ContentList contents={status.ongoing} />
        </Section>
      )}
      {status.upcoming.length > 0 && (
        <Section id="upcoming" title={t.category.upcoming(name)}>
          <ContentList contents={status.upcoming} />
        </Section>
      )}
      {placeLinks.length > 0 && (
        <Section title={t.category.byPlace}>
          <LinkList links={placeLinks} />
        </Section>
      )}
      {status.undated.length > 0 && (
        <Section title={t.category.undated(name)}>
          <ContentList contents={status.undated} />
        </Section>
      )}
      {status.ended.length > 0 && (
        <Section id="ended" title={t.category.ended(name)}>
          <ContentList contents={status.ended} />
        </Section>
      )}
    </>
  )
}

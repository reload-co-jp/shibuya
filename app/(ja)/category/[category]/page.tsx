import { Metadata } from "next"
import { FC } from "react"
import { Breadcrumbs, Crumb, LinkList } from "@/components/elements/breadcrumbs"
import { ContentList, Section } from "@/components/elements/content"
import { EventNavigation } from "@/components/elements/event-hub"
import {
  areaGroupLinks,
  PLACE_LINK_LIMIT,
  StatusSections,
} from "@/components/elements/status-sections"
import {
  getCategoryContentsByStatus,
  getCategoryCount,
  getCategoryPlaces,
  getContentsByCategory,
  localizePlace,
} from "@/lib/data"
import { jstDateString } from "@/lib/date"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import {
  AREA_GROUPS,
  AreaGroup,
  CATEGORIES,
  Category,
  EVENT_CATEGORIES,
} from "@/lib/types"

export const generateStaticParams = () =>
  Object.keys(CATEGORIES).map((category) => ({ category }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ category: Category }>
}): Promise<Metadata> => {
  const { category } = await params
  const { locale, t } = await getDictionary()
  const path = `/category/${category}/`
  const title = `${t.categoryTitles[category]}｜${t.siteName}`
  const count = getCategoryCount(category)
  const description = t.category.description(
    t.categoryDescriptions[category],
    count
  )
  return {
    title,
    description,
    alternates: alternates(locale, path),
    // 既存URL互換のためページは残すが、記事0件の薄いページはインデックスさせない
    ...(count === 0 && { robots: { index: false, follow: true } }),
    openGraph: {
      title,
      description,
      type: "website",
      url: localePath(locale, path),
    },
  }
}

const Page: FC<{ params: Promise<{ category: Category }> }> = async ({
  params,
}) => {
  const { category } = await params
  const { locale, t } = await getDictionary()
  const isEventCategory = EVENT_CATEGORIES.includes(category)
  const crumbs: Crumb[] = [
    ...(isEventCategory ? [{ name: t.nav.events, href: "/events/" }] : []),
    { name: t.categories[category], href: `/category/${category}/` },
  ]
  const placeLinks = getCategoryPlaces(category)
    .slice(0, PLACE_LINK_LIMIT)
    .map((place) => ({
      name: localizePlace(place, locale).name,
      href: `/place/${place.id}/`,
    }))
  const name = t.categories[category]
  // このカテゴリを含む、最も絞り込まれたエリア×ジャンルページへのリンク(例: 原宿のポップアップ)
  const group = (Object.keys(AREA_GROUPS) as AreaGroup[]).findLast((key) =>
    (AREA_GROUPS[key] as Category[]).includes(category)
  )
  const areaLinks = group
    ? areaGroupLinks(locale, (page) => page.group === group)
    : []
  // イベント系カテゴリは開催中・開催予定を優先し、終了したものは区別して下部に出す。
  // 静的exportのため分類はビルド時(JST)に確定し、毎日のスケジュールビルドで更新する
  const status = isEventCategory
    ? getCategoryContentsByStatus(category)
    : undefined
  return (
    <>
      <Breadcrumbs items={crumbs} />
      <Section
        description={
          status ? (
            <>
              {t.categoryDescriptions[category]}
              <br />
              {t.category.statusLead(
                status.ongoing.length,
                status.upcoming.length,
                jstDateString()
              )}
            </>
          ) : (
            t.categoryDescriptions[category]
          )
        }
        level={1}
        title={t.categoryTitles[category]}
      >
        {status ? (
          <StatusSections name={name} placeLinks={placeLinks} status={status} />
        ) : (
          <>
            <ContentList contents={getContentsByCategory(category)} />
            {placeLinks.length > 0 && (
              <Section title={t.category.byPlace}>
                <LinkList links={placeLinks} />
              </Section>
            )}
          </>
        )}
      </Section>
      {areaLinks.length > 0 && (
        <Section title={t.area.listHeading}>
          <LinkList links={areaLinks} />
        </Section>
      )}
      <EventNavigation />
    </>
  )
}

export default Page

import { Metadata } from "next"
import { FC } from "react"
import {
  Breadcrumbs,
  Crumb,
  JsonLd,
  LinkList,
} from "@/components/elements/breadcrumbs"
import { ContentList, Section } from "@/components/elements/content"
import {
  EventNavigation,
  itemListJsonLd,
} from "@/components/elements/event-hub"
import {
  getCategoryContentsByStatus,
  getCategoryCount,
  getCategoryPlaces,
  getContentsByCategory,
  localizePlace,
} from "@/lib/data"
import { jstDateString } from "@/lib/date"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { CATEGORIES, Category, EVENT_CATEGORIES } from "@/lib/types"

// 「施設から探す」に出す施設数の上限
const PLACE_LINK_LIMIT = 12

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
  // イベント系カテゴリは開催中・開催予定を優先し、終了したものは区別して下部に出す。
  // 静的exportのため分類はビルド時(JST)に確定し、毎日のスケジュールビルドで更新する
  const status = isEventCategory
    ? getCategoryContentsByStatus(category)
    : undefined
  return (
    <>
      <Breadcrumbs items={crumbs} />
      {status && (
        <JsonLd
          data={itemListJsonLd(
            [...status.ongoing, ...status.upcoming].map(
              (content) => content.id
            ),
            locale
          )}
        />
      )}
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
          <>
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
      <EventNavigation />
    </>
  )
}

export default Page

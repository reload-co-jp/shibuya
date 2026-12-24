import { Metadata } from "next"
import { FC } from "react"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { Section } from "@/components/elements/content"
import { EventNavigation } from "@/components/elements/event-hub"
import {
  PLACE_LINK_LIMIT,
  StatusSections,
} from "@/components/elements/status-sections"
import {
  getPlacesOf,
  getSeasonContents,
  getSeasons,
  getSeasonYear,
  groupByStatus,
  localizePlace,
} from "@/lib/data"
import { jstDateString } from "@/lib/date"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { Season } from "@/lib/types"

type Props = { params: Promise<{ season: Season }> }

export const generateStaticParams = () =>
  getSeasons().map((season) => ({ season }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { season } = await params
  const { locale, t } = await getDictionary()
  const path = `/season/${season}/`
  const page = t.season.pages[season]
  const title = `${page.title(getSeasonYear(season))}｜${t.siteName}`
  const { description } = page
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: {
      title,
      description,
      type: "website",
      url: localePath(locale, path),
    },
  }
}

// 毎年同じURLを使い評価を蓄積する。シーズン後も終了分を掲載して残す
const Page: FC<Props> = async ({ params }) => {
  const { season } = await params
  const { locale, t } = await getDictionary()
  const path = `/season/${season}/`
  const page = t.season.pages[season]
  const contents = getSeasonContents(season)
  const status = groupByStatus(contents)
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.nav.events, href: "/events/" },
          { name: page.label, href: path },
        ]}
      />
      <Section
        description={
          <>
            {page.description}
            <br />
            {t.category.statusLead(
              status.ongoing.length,
              status.upcoming.length,
              jstDateString()
            )}
          </>
        }
        eyebrow="SEASON"
        level={1}
        title={page.title(getSeasonYear(season))}
      >
        <StatusSections
          name={t.season.listName(page.label)}
          placeLinks={getPlacesOf(contents)
            .slice(0, PLACE_LINK_LIMIT)
            .map((place) => ({
              name: localizePlace(place, locale).name,
              href: `/place/${place.id}/`,
            }))}
          status={status}
        />
      </Section>
      <EventNavigation current={path} />
    </>
  )
}

export default Page

import { Metadata } from "next"
import { FC } from "react"
import { Breadcrumbs, LinkList } from "@/components/elements/breadcrumbs"
import { ContentList, Section } from "@/components/elements/content"
import { EventNavigation } from "@/components/elements/event-hub"
import {
  areaGroupLinks,
  PLACE_LINK_LIMIT,
  StatusSections,
} from "@/components/elements/status-sections"
import {
  getAreaGroupContents,
  getAreaGroups,
  getPlacesOf,
  groupByStatus,
  localizePlace,
} from "@/lib/data"
import { jstDateString } from "@/lib/date"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { Area, AreaGroup } from "@/lib/types"

type Props = { params: Promise<{ area: Area; group: AreaGroup }> }

export const generateStaticParams = () => getAreaGroups()

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { area, group } = await params
  const { locale, t } = await getDictionary()
  const path = `/area/${area}/${group}/`
  const title = `${t.area.groupTitles[group](t.areas[area])}｜${t.siteName}`
  const description = t.area.groupDescription(
    t.areas[area],
    t.area.groups[group],
    getAreaGroupContents(area, group).length
  )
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

const Page: FC<Props> = async ({ params }) => {
  const { area, group } = await params
  const { locale, t } = await getDictionary()
  const path = `/area/${area}/${group}/`
  const areaName = t.areas[area]
  const groupName = t.area.groups[group]
  const label = t.area.groupLabel(areaName, groupName)
  const contents = getAreaGroupContents(area, group)
  // 新店舗の start_at は開業日で「終了」が無いため、状態で分けず新着順に並べる
  const status = group === "opening" ? undefined : groupByStatus(contents)
  const siblings = areaGroupLinks(
    locale,
    (page) => page.area === area && page.group !== group
  )
  const otherAreas = areaGroupLinks(
    locale,
    (page) => page.group === group && page.area !== area
  )
  const placeLinks = getPlacesOf(contents)
    .slice(0, PLACE_LINK_LIMIT)
    .map((place) => ({
      name: localizePlace(place, locale).name,
      href: `/place/${place.id}/`,
    }))
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.nav.areas, href: "/area/" },
          { name: areaName, href: `/area/${area}/` },
          { name: groupName, href: path },
        ]}
      />
      <Section
        description={
          <>
            {t.area.groupDescription(areaName, groupName, contents.length)}
            {status && (
              <>
                <br />
                {t.category.statusLead(
                  status.ongoing.length,
                  status.upcoming.length,
                  jstDateString()
                )}
              </>
            )}
          </>
        }
        level={1}
        title={t.area.groupTitles[group](areaName)}
      >
        {status ? (
          <StatusSections
            name={label}
            placeLinks={placeLinks}
            status={status}
          />
        ) : (
          <>
            <ContentList contents={contents} />
            {placeLinks.length > 0 && (
              <Section title={t.category.byPlace}>
                <LinkList links={placeLinks} />
              </Section>
            )}
          </>
        )}
      </Section>
      {siblings.length > 0 && (
        <Section title={t.area.byGroup(areaName)}>
          <LinkList links={siblings} />
        </Section>
      )}
      {otherAreas.length > 0 && (
        <Section title={t.area.listHeading}>
          <LinkList links={otherAreas} />
        </Section>
      )}
      <EventNavigation />
    </>
  )
}

export default Page

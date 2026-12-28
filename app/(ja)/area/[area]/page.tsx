import { Metadata } from "next"
import { FC } from "react"
import { Breadcrumbs, LinkList } from "@/components/elements/breadcrumbs"
import { ContentList, Section } from "@/components/elements/content"
import { EventNavigation } from "@/components/elements/event-hub"
import { gourmetAreaLinks } from "@/components/elements/gourmet"
import { areaGroupLinks } from "@/components/elements/status-sections"
import { PlaceList } from "@/components/elements/place-list"
import { getContentsByArea, getPlacesByArea } from "@/lib/data"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { Area, AREAS } from "@/lib/types"

export const generateStaticParams = () =>
  Object.keys(AREAS).map((area) => ({ area }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ area: Area }>
}): Promise<Metadata> => {
  const { area } = await params
  const { locale, t } = await getDictionary()
  const path = `/area/${area}/`
  const name = t.areas[area]
  const title = `${t.area.title(name)}｜${t.siteName}`
  const count = getContentsByArea(area).length
  const description = t.area.description(name, count)
  return {
    title,
    description,
    alternates: alternates(locale, path),
    // 記事0件の薄いページはインデックスさせない
    ...(count === 0 && { robots: { index: false, follow: true } }),
    openGraph: {
      title,
      description,
      type: "website",
      url: localePath(locale, path),
    },
  }
}

const Page: FC<{ params: Promise<{ area: Area }> }> = async ({ params }) => {
  const { area } = await params
  const { locale, t } = await getDictionary()
  const name = t.areas[area]
  const contents = getContentsByArea(area)
  const places = getPlacesByArea(area)
  const groupLinks = [
    ...areaGroupLinks(locale, (page) => page.area === area),
    ...gourmetAreaLinks(locale).filter(
      ({ href }) => href === `/area/${area}/gourmet/`
    ),
  ]
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.nav.areas, href: "/area/" },
          { name, href: `/area/${area}/` },
        ]}
      />
      {/* 一覧が長いため、ジャンル別ページへのリンクは見出し直後に置く */}
      <Section
        description={t.area.description(name, contents.length)}
        level={1}
        title={t.area.title(name)}
      >
        {groupLinks.length > 0 && (
          <div style={{ margin: "0 0 2rem" }}>
            <LinkList links={groupLinks} />
          </div>
        )}
        <ContentList contents={contents} />
      </Section>
      {places.length > 0 && (
        <Section
          more={{ href: localePath(locale, "/place/"), label: t.nav.places }}
          title={t.area.places(name)}
        >
          <PlaceList headingLevel={3} places={places} />
        </Section>
      )}
      <EventNavigation />
    </>
  )
}

export default Page

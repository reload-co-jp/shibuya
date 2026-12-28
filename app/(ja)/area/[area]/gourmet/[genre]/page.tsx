import { Metadata } from "next"
import { FC } from "react"
import { Breadcrumbs, LinkList } from "@/components/elements/breadcrumbs"
import { Section } from "@/components/elements/content"
import {
  areaGourmetGenreLinks,
  CheckedNote,
  GourmetNavigation,
} from "@/components/elements/gourmet"
import { PlaceList } from "@/components/elements/place-list"
import { getAreaGourmetGenres, getAreaGourmetPlaces } from "@/lib/data"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { Area, GourmetGenre } from "@/lib/types"

type Props = { params: Promise<{ area: Area; genre: GourmetGenre }> }

export const generateStaticParams = () => getAreaGourmetGenres()

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { area, genre } = await params
  const { locale, t } = await getDictionary()
  const path = `/area/${area}/gourmet/${genre}/`
  const areaName = t.areas[area]
  const genreName = t.gourmetGenres[genre]
  const title = `${t.gourmet.areaGenreTitle(areaName, genreName)}｜${t.siteName}`
  const description = t.gourmet.areaGenreDescription(
    areaName,
    genreName,
    getAreaGourmetPlaces(area, genre).length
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
  const { area, genre } = await params
  const { locale, t } = await getDictionary()
  const areaName = t.areas[area]
  const genreName = t.gourmetGenres[genre]
  const places = getAreaGourmetPlaces(area, genre)
  const siblings = areaGourmetGenreLinks(
    locale,
    (page) => (page.area === area) !== (page.genre === genre) // 同じエリアか同じジャンルの別ページ
  )
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.nav.areas, href: "/area/" },
          { name: areaName, href: `/area/${area}/` },
          { name: t.nav.gourmet, href: `/area/${area}/gourmet/` },
          { name: genreName, href: `/area/${area}/gourmet/${genre}/` },
        ]}
      />
      <Section
        description={t.gourmet.areaGenreDescription(
          areaName,
          genreName,
          places.length
        )}
        level={1}
        title={t.gourmet.areaGenreTitle(areaName, genreName)}
      >
        <PlaceList places={places} showDetails />
        <CheckedNote places={places} />
      </Section>
      <Section title={t.area.byGroup(areaName)}>
        <LinkList
          links={[
            ...siblings,
            {
              name: t.gourmet.genreTitle(genreName),
              href: `/gourmet/${genre}/`,
            },
          ]}
        />
      </Section>
      <GourmetNavigation />
    </>
  )
}

export default Page

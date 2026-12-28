import { Metadata } from "next"
import { FC } from "react"
import { Breadcrumbs, LinkList } from "@/components/elements/breadcrumbs"
import { Section } from "@/components/elements/content"
import {
  areaGourmetGenreLinks,
  CheckedNote,
  genreNames,
  GenreSections,
  GourmetNavigation,
} from "@/components/elements/gourmet"
import {
  getAreaGourmetGenres,
  getAreaGourmetPlaces,
  getGourmetAreas,
} from "@/lib/data"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { Area } from "@/lib/types"

type Props = { params: Promise<{ area: Area }> }

export const generateStaticParams = () =>
  getGourmetAreas().map((area) => ({ area }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { area } = await params
  const { locale, t } = await getDictionary()
  const path = `/area/${area}/gourmet/`
  const places = getAreaGourmetPlaces(area)
  const title = `${t.gourmet.areaTitle(t.areas[area])}｜${t.siteName}`
  const description = t.gourmet.areaDescription(
    t.areas[area],
    places.length,
    genreNames(locale, places)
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
  const { area } = await params
  const { locale, t } = await getDictionary()
  const path = `/area/${area}/gourmet/`
  const name = t.areas[area]
  const places = getAreaGourmetPlaces(area)
  const genreLinks = areaGourmetGenreLinks(locale, (page) => page.area === area)
  const genrePages = getAreaGourmetGenres().filter((page) => page.area === area)
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.nav.areas, href: "/area/" },
          { name, href: `/area/${area}/` },
          { name: t.nav.gourmet, href: path },
        ]}
      />
      <Section
        description={t.gourmet.areaDescription(
          name,
          places.length,
          genreNames(locale, places)
        )}
        level={1}
        title={t.gourmet.areaTitle(name)}
      >
        {genreLinks.length > 0 && (
          <div style={{ margin: "0 0 2rem" }}>
            <LinkList links={genreLinks} />
          </div>
        )}
        <GenreSections
          moreHref={(genre) =>
            genrePages.some((page) => page.genre === genre)
              ? `${path}${genre}/`
              : undefined
          }
          places={places}
        />
        <CheckedNote places={places} />
      </Section>
      <GourmetNavigation current={path} />
    </>
  )
}

export default Page

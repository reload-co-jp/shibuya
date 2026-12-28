import { Metadata } from "next"
import Link from "next/link"
import { FC } from "react"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { Section } from "@/components/elements/content"
import {
  CheckedNote,
  genreNames,
  GenreSections,
  GourmetNavigation,
} from "@/components/elements/gourmet"
import { getBuildingGourmetPlaces, getGourmetBuildings } from "@/lib/data"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { GOURMET_BUILDINGS, GourmetBuilding } from "@/lib/types"

type Props = { params: Promise<{ building: GourmetBuilding }> }

export const generateStaticParams = () =>
  getGourmetBuildings().map((building) => ({ building }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { building } = await params
  const { locale, t } = await getDictionary()
  const path = `/gourmet/building/${building}/`
  const name = GOURMET_BUILDINGS[building].name[locale]
  const places = getBuildingGourmetPlaces(building)
  const title = `${t.gourmet.buildingTitle(name)}｜${t.siteName}`
  const description = t.gourmet.buildingDescription(
    name,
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
  const { building } = await params
  const { locale, t } = await getDictionary()
  const path = `/gourmet/building/${building}/`
  const { name: names, placeId } = GOURMET_BUILDINGS[building]
  const name = names[locale]
  const places = getBuildingGourmetPlaces(building)
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.nav.gourmet, href: "/gourmet/" },
          { name, href: path },
        ]}
      />
      <Section
        description={t.gourmet.buildingDescription(
          name,
          places.length,
          genreNames(locale, places)
        )}
        level={1}
        title={t.gourmet.buildingTitle(name)}
      >
        {placeId && (
          <p style={{ fontSize: ".85rem", margin: "0 0 2rem" }}>
            <Link
              href={localePath(locale, `/place/${placeId}/`)}
              style={{ color: "var(--accent)" }}
            >
              {t.gourmet.buildingPlace(name)}
            </Link>
          </p>
        )}
        <GenreSections places={places} />
        <CheckedNote places={places} />
      </Section>
      <GourmetNavigation current={path} />
    </>
  )
}

export default Page

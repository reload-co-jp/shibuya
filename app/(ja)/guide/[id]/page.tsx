import { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { FC } from "react"
import {
  Breadcrumbs,
  JsonLd,
  LinkList,
} from "@/components/elements/breadcrumbs"
import { Section } from "@/components/elements/content"
import {
  getDistance,
  getGuide,
  getPlace,
  getPlaceContents,
  guides,
  localizeContent,
  localizePlace,
} from "@/lib/data"
import { formatDate } from "@/lib/date"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { SITE_URL } from "@/lib/json-ld"

type Props = { params: Promise<{ id: string }> }

// 各スポットに出す開催中イベントの上限
const EVENT_LIMIT = 2

export const generateStaticParams = () => guides.map(({ id }) => ({ id }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const guide = getGuide((await params).id)
  if (!guide) return {}
  const { locale, t } = await getDictionary()
  const path = `/guide/${guide.id}/`
  const title = `${guide.title[locale]}｜${t.siteName}`
  const description = guide.lead[locale]
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: {
      title,
      description,
      type: "article",
      url: localePath(locale, path),
    },
  }
}

const Page: FC<Props> = async ({ params }) => {
  const guide = getGuide((await params).id)
  if (!guide) notFound()
  const { locale, t } = await getDictionary()
  const stops = guide.stops.map(({ place_id, note }) => ({
    note: note[locale],
    place: localizePlace(getPlace(place_id)!, locale),
  }))
  // 掲載施設のうち最も古い確認日を出す
  const checked = stops.map(({ place }) => place.updated_at).sort()[0]
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.guides.label, href: "/guide/" },
          { name: guide.label[locale], href: `/guide/${guide.id}/` },
        ]}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: guide.title[locale],
          itemListElement: stops.map(({ place }, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: place.name,
            url: `${SITE_URL}${localePath(locale, `/place/${place.id}/`)}`,
          })),
        }}
      />
      <Section
        description={guide.lead[locale]}
        eyebrow="GUIDE"
        level={1}
        title={guide.title[locale]}
      >
        <ol className="event-list">
          {stops.map(({ note, place }, index) => {
            const distance =
              guide.kind === "course" && index > 0
                ? getDistance(stops[index - 1].place, place)
                : undefined
            const { ongoing } = getPlaceContents(place.id)
            return (
              <li className="event-row event-row--plain" key={place.id}>
                <div className="event-row__body">
                  {distance && (
                    <p className="event-row__info">
                      {t.guides.distance(distance)}
                    </p>
                  )}
                  <h2 className="event-row__title">
                    <Link href={localePath(locale, `/place/${place.id}/`)}>
                      {index + 1}. {place.name}
                    </Link>
                  </h2>
                  <p>{note}</p>
                  <p className="event-row__info">
                    <span>
                      {t.place.address}: {place.address}
                    </span>
                  </p>
                  {place.opening_hours && (
                    <p className="event-row__info">
                      <span>
                        {t.place.hours}: {place.opening_hours}
                      </span>
                    </p>
                  )}
                  {ongoing.slice(0, EVENT_LIMIT).map((content) => (
                    <p className="event-row__info" key={content.id}>
                      <span className="card__date">{t.guides.now}</span>
                      <Link
                        href={localePath(locale, `/content/${content.id}/`)}
                        style={{ position: "relative", zIndex: 1 }}
                      >
                        {localizeContent(content, locale).title}
                      </Link>
                    </p>
                  ))}
                </div>
              </li>
            )
          })}
        </ol>
        <p
          style={{
            color: "var(--muted)",
            fontSize: ".85rem",
            marginTop: "1.5rem",
          }}
        >
          {t.guides.checked(formatDate(checked, locale))}
        </p>
      </Section>
      <Section title={t.guides.others}>
        <LinkList
          links={guides
            .filter((other) => other.id !== guide.id)
            .map((other) => ({
              name: other.label[locale],
              href: `/guide/${other.id}/`,
            }))}
        />
      </Section>
    </>
  )
}

export default Page

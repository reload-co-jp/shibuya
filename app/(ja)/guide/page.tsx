import { Metadata } from "next"
import Link from "next/link"
import { FC } from "react"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { Section } from "@/components/elements/content"
import { guides } from "@/lib/data"
import { alternates, getDictionary, localePath } from "@/lib/i18n"

const path = "/guide/"

export const generateMetadata = async (): Promise<Metadata> => {
  const { locale, t } = await getDictionary()
  const title = `${t.guides.title}｜${t.siteName}`
  const { description } = t.guides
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

const Page: FC = async () => {
  const { locale, t } = await getDictionary()
  return (
    <>
      <Breadcrumbs items={[{ name: t.guides.label, href: path }]} />
      <Section
        description={t.guides.description}
        eyebrow="GUIDE"
        level={1}
        title={t.guides.title}
      >
        {(["course", "spot"] as const).map((kind) => (
          <Section
            key={kind}
            title={kind === "course" ? t.guides.courses : t.guides.spots}
          >
            <ul className="event-list">
              {guides
                .filter((guide) => guide.kind === kind)
                .map((guide) => (
                  <li className="event-row event-row--plain" key={guide.id}>
                    <div className="event-row__body">
                      <h3 className="event-row__title">
                        <Link href={localePath(locale, `/guide/${guide.id}/`)}>
                          {guide.title[locale]}
                        </Link>
                      </h3>
                      <p>{guide.lead[locale]}</p>
                    </div>
                  </li>
                ))}
            </ul>
          </Section>
        ))}
      </Section>
    </>
  )
}

export default Page

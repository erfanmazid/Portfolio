import Image from "next/image";
import PageFrame from "@/components/ui/frame";
import { getPublicSite } from "@/lib/content/public-site";

const icons: Record<string, string> = {
  coding: "coding.png", ui: "ui.png", "web-page": "web-page.png",
  html: "html.svg", css: "css.svg", js: "js.svg", ts: "ts.svg",
  react: "react.svg", nextjs: "nextjs.svg", postman: "postman.svg", figma: "figma.svg",
};

export default async function HomeContent() {
  const { profile, services, skills } = await getPublicSite();
  return (
    <PageFrame>
      <section className="grid gap-4">
        <h1 className="text-2xl font-bold text-white">دربارهٔ من</h1>
        {profile.bio.map((paragraph, index) => <p key={index} className="whitespace-pre-wrap leading-8 text-gray-300">{paragraph}</p>)}
      </section>
      {services.length > 0 && (
        <section className="grid gap-4">
          <h2 className="text-xl font-bold text-white">حوزه‌های فعالیت</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[...services].sort((a, b) => a.order - b.order).map((service) => (
              <article key={service.id} className="flex items-start gap-4 rounded-lg bg-dark-black p-5">
                {Object.hasOwn(icons, service.id) && <Image src={`/icon/${icons[service.id]}`} alt="" width={40} height={40} />}
                <div>
                  <h3 className="font-semibold text-white">{service.title}</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-300">{service.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      {skills.length > 0 && (
        <section className="grid gap-4">
          <h2 className="text-xl font-bold text-white">مهارت‌ها</h2>
          <ul className="flex flex-wrap gap-3">
            {[...skills].sort((a, b) => a.order - b.order).map((skill) => (
              <li key={skill.id} className="flex items-center gap-2 rounded-lg bg-dark-black px-4 py-3 text-gray-200">
                {Object.hasOwn(icons, skill.id) && <Image src={`/icon/${icons[skill.id]}`} alt="" width={24} height={24} />}
                {skill.title}
              </li>
            ))}
          </ul>
        </section>
      )}
    </PageFrame>
  );
}

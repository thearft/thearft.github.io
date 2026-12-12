import { AsciiFrame } from "@/components/ascii/frame";
import { Cta } from "@/components/cta";
import { SectionHeading } from "@/components/section-heading";
import { revealDelay } from "@/lib/reveal";
import { CONTACT } from "@/lib/site";
import { AlAmin } from "@/components/al-amin";

/** Order = priority: suppliers first, clients second (CLAUDE.md §1).
 *  Door 01 keeps the first slot and the solid ice button. */
export function Doors() {
  // Until Arafat provides the business endpoints, the CTA stays in-section.
  const contactHref = CONTACT.email ? `mailto:${CONTACT.email}` : "#doors";

  return (
    <section id="doors" className="page scroll-mt-14 pb-[clamp(40px,6vh,72px)]">
      <SectionHeading label="TWO DOORS" index="04" className="mb-[clamp(20px,3vh,32px)]" />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-stretch gap-[clamp(16px,3vw,26px)]">
        <AsciiFrame
          as="article"
          data-reveal
          card
          tone="ice"
          label="DOOR 01"
          bodyClassName="flex h-full flex-col items-start gap-[18px] py-[clamp(18px,3vw,36px)]"
        >
          <p className="t-label text-accent">
            DOOR 01 — FOR MANUFACTURERS &amp; EXPORTERS
          </p>
          <h3 className="t-h2 text-fg">Source with <AlAmin>Al-Amin</AlAmin></h3>
          <p className="t-body text-body">
            <AlAmin>Al-Amin</AlAmin> is moving into direct imports of refrigeration and AC
            components — compressors, capacitors, fittings, tools, and more. If
            you manufacture or distribute in this space,{" "}
            <span className="text-fg">
              I’m the person at <AlAmin>Al-Amin</AlAmin> you should be talking to.
            </span>
          </p>
          <div className="mt-auto flex flex-col items-start gap-3 pt-4">
            <Cta href={contactHref}>Start a conversation</Cta>
            <span className="t-label-sm text-dim">BUSINESS EMAIL / WHATSAPP</span>
          </div>
        </AsciiFrame>

        <AsciiFrame
          as="article"
          data-reveal
          style={revealDelay(90)}
          card
          tone="copper"
          label="DOOR 02"
          bodyClassName="flex h-full flex-col items-start gap-[18px] py-[clamp(18px,3vw,36px)]"
        >
          <p className="t-label text-accent-2">
            DOOR 02 — FOR BUSINESSES THAT WANT SYSTEMS LIKE MINE
          </p>
          <h3 className="t-h2 text-fg">Hire me to automate</h3>
          <p className="t-body text-body">
            Messaging bots, billing automation, data rescue, custom platforms
            with AI built in.{" "}
            <span className="text-fg">
              Everything I sell, I already run in my own business.
            </span>
          </p>
          <div className="mt-auto flex flex-col items-start gap-3 pt-4">
            <Cta href="/services" variant="ghost">
              See services
            </Cta>
            <span className="t-label-sm text-dim">/SERVICES</span>
          </div>
        </AsciiFrame>
      </div>
    </section>
  );
}

import { Cta } from "@/components/cta";
import { SectionHeading } from "@/components/section-heading";
import { Lex } from "@/components/skin";
import { revealDelay } from "@/lib/reveal";
import { CONTACT } from "@/lib/site";

/** Order = priority: suppliers first, clients second (CLAUDE.md §1). That
 *  never changes with the skin — door 01 keeps the solid accent fill and
 *  the first slot in the grid in all three. */
export function Doors() {
  // Until Arafat provides the business endpoints, the CTA stays in-section.
  const contactHref = CONTACT.email ? `mailto:${CONTACT.email}` : "#doors";

  return (
    <section id="doors" className="page scroll-mt-14 pb-[clamp(72px,10vh,120px)]">
      <SectionHeading
        label={{
          instrument: "TWO DOORS",
          cyber: "OPEN CHANNELS [02]",
          pixel: "TWO DOORS",
        }}
        index="04"
        className="mb-[clamp(36px,5vh,56px)]"
      />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,380px),1fr))] items-stretch gap-[clamp(16px,3vw,26px)]">
        <article
          data-reveal
          className="skin-card flex flex-col items-start gap-[18px] rounded-skin p-[clamp(24px,4vw,48px)]"
        >
          <p className="t-label text-accent">
            <Lex
              instrument="DOOR 01 — FOR MANUFACTURERS & EXPORTERS"
              cyber="CHANNEL 01 // PRIORITY — MANUFACTURERS & EXPORTERS"
              pixel="DOOR 01 — MANUFACTURERS & EXPORTERS"
            />
          </p>
          <h3 className="t-h2 text-fg">Source with Al-Amin</h3>
          <p className="t-body text-body">
            Al-Amin is moving into direct imports of refrigeration and AC
            components — compressors, capacitors, fittings, tools, and more. If
            you manufacture or distribute in this space,{" "}
            <span className="text-fg">
              I’m the person at Al-Amin you should be talking to.
            </span>
          </p>
          <div className="mt-auto flex flex-col items-start gap-2.5 pt-2.5">
            <Cta href={contactHref}>Start a conversation</Cta>
            <span className="t-label-sm text-dim">BUSINESS EMAIL / WHATSAPP</span>
          </div>
        </article>

        <article
          data-reveal
          style={revealDelay(90)}
          className="skin-card flex flex-col items-start gap-[18px] rounded-skin p-[clamp(24px,4vw,48px)]"
        >
          <p className="t-label text-accent-2">
            <Lex
              instrument="DOOR 02 — FOR BUSINESSES THAT WANT SYSTEMS LIKE MINE"
              cyber="CHANNEL 02 // SERVICES — SYSTEMS LIKE MINE"
              pixel="DOOR 02 — SYSTEMS LIKE MINE"
            />
          </p>
          <h3 className="t-h2 text-fg">Hire me to automate</h3>
          <p className="t-body text-body">
            Messaging bots, billing automation, data rescue, custom platforms
            with AI built in.{" "}
            <span className="text-fg">
              Everything I sell, I already run in my own business.
            </span>
          </p>
          <div className="mt-auto flex flex-col items-start gap-2.5 pt-2.5">
            <Cta href="/services" variant="ghost">
              See services
            </Cta>
            <span className="t-label-sm text-dim">/SERVICES</span>
          </div>
        </article>
      </div>
    </section>
  );
}

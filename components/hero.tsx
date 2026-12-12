import { AsciiField } from "@/components/ascii/field";
import { AsciiFrame } from "@/components/ascii/frame";
import { DotMatrix } from "@/components/ascii/dot-matrix";
import { Cta } from "@/components/cta";
import { ImageSlot } from "@/components/image-slot";
import { revealDelay } from "@/lib/reveal";

export function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden">
      <AsciiField />
      <div className="page relative flex flex-col items-start gap-[22px] pb-[clamp(40px,6vh,64px)] pt-[clamp(28px,5vh,56px)]">
        <p data-reveal data-solid className="t-label bg-bg/85 pr-2 text-muted">
          <span aria-hidden className="text-accent-2">
            +--{" "}
          </span>
          MD. ARAFAT HOSSAIN — HEAD OF IMPORTS &amp; TECHNOLOGY, AL-AMIN TRADING
          ORGANIZATION
        </p>

        <DotMatrix
          live
          className="w-full"
          blocks={[
            { text: "Most people leave home to chase opportunity.", tone: "muted" },
            { text: "I studied AI in Melbourne to", tone: "fg" },
            { text: "bring it back.", tone: "ice", scale: 2, bold: false },
          ]}
        />

        <div className="mt-2.5 grid w-full items-start gap-[clamp(32px,4vw,56px)] min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
          <div className="flex flex-col items-start gap-7">
            <p
              data-reveal
              data-solid
              style={revealDelay(160)}
              className="t-body max-w-[58ch] bg-bg/85 text-body"
            >
              I lead Al-Amin Trading Organization’s expansion into direct imports,
              and I build the software that runs the company — a quoting bot, a
              receivables system, a full business platform.{" "}
              <span className="font-semibold text-fg">
                Trust isn’t our slogan. It’s literally our name.
              </span>
            </p>
            <div
              data-reveal
              data-solid
              style={revealDelay(250)}
              className="flex w-full flex-col gap-6 sm:w-auto sm:flex-row sm:flex-wrap"
            >
              <Cta href="/#doors" eyebrow="DOOR 01">
                Source with Al-Amin
              </Cta>
              <Cta href="/#doors" variant="ghost" eyebrow="DOOR 02" className="bg-bg">
                Hire me to automate
              </Cta>
            </div>
          </div>

          <AsciiFrame
            label="PORTRAIT"
            className="w-full max-w-[340px] justify-self-center bg-bg min-[900px]:justify-self-end"
            bodyClassName="py-2"
          >
            <div data-solid className="relative aspect-[4/5]">
              <ImageSlot
                brief="portrait — direct eye contact, natural light, warehouse shelving softly out of focus"
                src="/images/portrait.jpg"
                alt="Md. Arafat Hossain"
                className="h-full w-full"
                priority
                sizes="(min-width: 900px) 340px, 100vw"
              />
            </div>
          </AsciiFrame>
        </div>
      </div>
    </section>
  );
}

import { AsciiFrame } from "@/components/ascii/frame";
import { ArrowLink } from "@/components/cta";
import { SectionHeading } from "@/components/section-heading";
import { revealDelay } from "@/lib/reveal";
import { COMPANY_YEARS } from "@/lib/site";
import { AlAmin } from "@/components/al-amin";

export function ShortStory() {
  return (
    <section
      id="story"
      className="page scroll-mt-20 pb-[clamp(40px,6vh,72px)]"
    >
      <SectionHeading
        label="THE SHORT STORY"
        index="01"
        className="mb-[clamp(20px,3vh,32px)]"
      />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,400px),1fr))] items-start gap-[clamp(32px,5vw,68px)]">
        <AsciiFrame data-reveal label="LOG" bodyClassName="py-5">
          <p className="t-h2 text-pretty font-normal leading-[1.35] text-fg">
            The first machine I ever improved was a calculator. I pulled out its
            solar panel and wired it to light a bulb. The calculator never
            recovered.{" "}
            <em className="accent-em italic text-accent">I never stopped.</em>
          </p>
        </AsciiFrame>

        <div className="flex flex-col gap-5">
          <p data-reveal style={revealDelay(90)} className="t-body text-body">
            That instinct ran through everything after: robots and a
            driving-assistance system built for Bangladeshi roads at BRAC
            University, and a smart water-management system that ended up
            published by Springer. Then four years in Melbourne and a Master of
            AI at RMIT — learning to build to a global standard.
          </p>
          <p data-reveal style={revealDelay(170)} className="t-body text-body">
            Now I’m applying all of it to the business I grew up around.{" "}
            <AlAmin /> has supplied Bangladesh’s refrigeration and
            air-conditioning trade for{" "}
            <span className="font-label text-[0.9em] text-accent-2">
              {COMPANY_YEARS ?? "[X]"}
            </span>{" "}
            years. I’m building its next chapter: a direct-import pipeline, and
            a digital backbone most trading houses won’t have for another
            decade.
          </p>
          <ArrowLink
            data-reveal
            style={revealDelay(250)}
            href="/story"
            className="mt-1.5 self-start"
          >
            READ THE FULL STORY
          </ArrowLink>
        </div>
      </div>
    </section>
  );
}

import { CONTACT, SOCIAL } from "@/lib/site";

export function SiteFooter() {
  // Links without a confirmed URL are not rendered (no dead links; §9 asks pending).
  const links = [
    SOCIAL.linkedin && { label: "LINKEDIN", href: SOCIAL.linkedin, external: true },
    { label: "GITHUB", href: SOCIAL.github, external: true },
    CONTACT.email && {
      label: "EMAIL",
      href: `mailto:${CONTACT.email}`,
      external: false,
    },
  ].filter(Boolean) as { label: string; href: string; external: boolean }[];

  return (
    <footer className="rule-t mt-[clamp(48px,8vh,90px)]">
      {/* Bottom padding clears the fixed skin peel (132px, 154px at sm) so it
          can never sit on top of the footer links. */}
      <div className="page flex flex-col gap-4 pb-[156px] pt-9 sm:pb-[182px]">
        <div className="flex flex-wrap items-baseline justify-between gap-6">
          <span className="t-label text-dim">
            © THEARFT
            <span data-only="cyber">{" // SESSION ACTIVE"}</span>
          </span>
          <div className="flex flex-wrap gap-7">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                {...(link.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="t-label text-muted transition-colors duration-300 hover:text-accent-2"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
        <span className="t-label-sm text-dim">ONE HANDLE EVERYWHERE — @THEARFT</span>
      </div>
    </footer>
  );
}

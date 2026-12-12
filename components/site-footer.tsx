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
      <div className="page flex flex-col gap-4 pb-14 pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-6">
          <span className="t-label text-dim">(c) THEARFT</span>
          <div className="flex flex-wrap gap-5">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                {...(link.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="t-label px-1 text-muted transition-colors duration-200 hover:bg-accent-2 hover:text-on-accent"
              >
                <span aria-hidden className="text-dim">[ </span>
                {link.label}
                <span aria-hidden className="text-dim"> ]</span>
              </a>
            ))}
          </div>
        </div>
        <span className="t-label-sm text-dim">ONE HANDLE EVERYWHERE — @THEARFT</span>
      </div>
    </footer>
  );
}

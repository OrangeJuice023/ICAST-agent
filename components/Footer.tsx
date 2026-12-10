import Link from "next/link";
import Logo, { BOOKING_URL } from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-brand-950 text-slate-300">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Collab Asia Solutions &amp; Technologies (CAST) matches leaders in the
            US and Canada with a dedicated, managed virtual assistant from the
            Philippines.
          </p>
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noreferrer"
            className="btn-primary mt-6 text-sm"
          >
            Book a Free Discovery Call
          </a>
        </div>
        <nav aria-label="Footer">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Company
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/services" className="transition-colors hover:text-white">
                Services
              </Link>
            </li>
            <li>
              <Link href="/about" className="transition-colors hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition-colors hover:text-white">
                Contact Us
              </Link>
            </li>
            <li>
              <a
                href="https://castph.com/"
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-white"
              >
                castph.com
              </a>
            </li>
          </ul>
        </nav>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Get in Touch
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a href="mailto:sales@castph.com" className="transition-colors hover:text-white">
                sales@castph.com
              </a>
            </li>
            <li>
              <a href="tel:+14084597780" className="transition-colors hover:text-white">
                +1 (408) 459-7780 ext. 103
              </a>
            </li>
            <li className="max-w-xs leading-relaxed">
              Unit 214-215 Launchpad Commercecenter Bldg., Commerce Ave., Filinvest
              Corporate City, Alabang, Muntinlupa
            </li>
          </ul>
          <div className="mt-4 flex gap-4 text-sm">
            <a
              href="https://www.facebook.com/collabasia.ph/"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-white"
            >
              Facebook
            </a>
            <a
              href="https://www.linkedin.com/company/collab-asia-solutions-and-technologies"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-white"
            >
              LinkedIn
            </a>
            <a
              href="https://www.instagram.com/castglobal_inc/"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-white"
            >
              Instagram
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-1 py-5 text-xs text-slate-400 md:flex-row md:items-center md:justify-between">
          <span>Preview implementation — content from castph.com, pending CAST approval.</span>
          <span>
            AI receptionist demo built on{" "}
            <a
              href="https://github.com/7XLabs/Aiva"
              target="_blank"
              rel="noreferrer"
              className="underline transition-colors hover:text-white"
            >
              Aiva (MIT)
            </a>
            .
          </span>
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";
import {
  cityFullSlug,
  contactInfo,
  featuredCitySlugs,
  footerLinks,
  localCities,
  navLinks,
  siteConfig,
  socialLinks,
} from "@/data";
import Logo from "./Logo";

const featuredCities = featuredCitySlugs
  .map((slug) => localCities.find((city) => city.slug === slug))
  .filter((city) => city !== undefined);

export default function Footer() {
  return (
    <footer className="footer deep">
      <div className="gap-14 grid wrap">
        <div className="gap-10 grid sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.2fr_1fr] pt-12 border-t">
          <div className="gap-4 grid content-start">
            <p className="max-w-sm t-4">{siteConfig.description}</p>
            <p className="text-soft">{contactInfo.location}, et à distance</p>
          </div>

          <div className="footer-links">
            <p className="footer-title">Le site</p>
            <ul>
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-links">
            <p className="footer-title">Au Bénin</p>
            <ul>
              {featuredCities.map((city) => (
                <li key={city.slug}>
                  <Link href={`/${cityFullSlug(city)}`}>Développeur web à {city.name}</Link>
                </li>
              ))}
              <li>
                <Link href="/developpeur-web-benin">Partout au Bénin</Link>
              </li>
            </ul>
          </div>

          <div className="footer-links">
            <p className="footer-title">Me joindre</p>
            <ul>
              <li>
                <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
              </li>
              <li>
                <a href={`tel:${contactInfo.phoneRaw}`}>{contactInfo.phone}</a>
              </li>
              {socialLinks.map((social) => (
                <li key={social.name}>
                  <a href={social.href} target="_blank" rel="noopener noreferrer">
                    {social.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Logo on="deep" className="w-full h-auto" />

        <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 text-[0.95rem] text-soft">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}
          </p>
          <ul className="flex flex-wrap gap-x-8 gap-y-1">
            {footerLinks.legal.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-block py-1 hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

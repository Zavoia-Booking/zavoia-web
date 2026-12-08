"use client";

import { useId, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/shared/components/ui/collapsible";
import { useTranslation } from "@/i18n/useTranslation";
import { localeHref } from "@/i18n/routes";
import type { Locale } from "@/i18n/locales";
import { useConsent } from "@/lib/consent/ConsentProvider";
import { BUSINESS_APP_URL } from "@/lib/env";
import { Icon } from "@/components/ui/icon";
import motion from "@/components/ui/disclosure-motion.module.css";
import styles from "./footer.module.css";

const socialLinks = [
  { label: "YouTube", size: 24, href: "https://www.youtube.com/@Zavoia" },
  { label: "TikTok", size: 23, href: "https://www.tiktok.com/@zavoia6" },
  { label: "X", size: 21, href: "https://x.com/ZavoiaBusiness" },
  { label: "Facebook", size: 21, href: "https://www.facebook.com/people/Zavoia/61596992014870/" },
  { label: "Instagram", size: 22, href: "https://www.instagram.com/zavoiabusiness/" },
  { label: "Pinterest", size: 21, href: "https://pinterest.com/zavoiaBusiness/" },
] as const;

/** Signature's ruled wordmark band and sitemap, adapted to marketplace navigation. */
export function Footer({ locale, showWordmark = true }: {
  locale: Locale;
  showWordmark?: boolean;
}) {
  const { dict } = useTranslation();
  const t = dict.footer;
  const { openSettings } = useConsent();
  const newTabHintId = useId();

  const fLink = (label: string, ...segments: string[]) => (
    <Link href={localeHref(locale, ...segments)} title={label} className={styles.link}>
      {label}
    </Link>
  );

  return (
    <footer data-marketplace-chrome className={styles.footer}>
      <div className={`zw-container ${styles.frame}`}>
        {showWordmark && (
          <div className={styles.markBand}>
            <Link href={localeHref(locale)} title={dict.nav.homeAria} className={styles.mark}>
              <Image
                src="/brand/zavoia-footer-wordmark.png"
                alt="Zavoia"
                title="Zavoia"
                width={5600}
                height={1755}
                unoptimized
                sizes="(max-width: 600px) calc(100vw - 32px), (max-width: 920px) calc(100vw - 40px), (max-width: 1556px) 90vw, 1400px"
                className={styles.logo}
              />
            </Link>
          </div>
        )}

        <div className={showWordmark ? styles.sitemap : `${styles.sitemap} ${styles.divider}`}>
          <div className={styles.intro}>
            <p className={`txt-pretty ${styles.tagline}`}>{t.tagline}</p>
            <nav aria-label={t.socialNavigationLabel}>
              <ul className={styles.socialList} role="list">
                {socialLinks.map(({ label, size, href }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.socialLink}
                      title={label}
                      aria-label={label}
                      aria-describedby={newTabHintId}
                    >
                      <span className={styles.socialMark}>
                        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
                          <use href={`/brand/social-icons.svg#${label}`} />
                        </svg>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <nav className={styles.navigation} aria-label={t.navigationLabel}>
            <FooterColumn title={t.explore}>
              <li>{fLink(t.findBusiness, "search")}</li>
              <li>{fLink(t.journal, "blog")}</li>
              <li>
                <Link
                  href={localeHref(locale, "industries")}
                  title={t.browseIndustries}
                  prefetch={false}
                  className={styles.link}
                >
                  {t.browseIndustries}
                </Link>
              </li>
            </FooterColumn>

            <FooterColumn title={t.forBusiness}>
              <li>{fLink(t.businessOverview, "for-business")}</li>
              <li>{fLink(t.webStudio, "web-studio")}</li>
              <li>{fLink(t.pricing, "pricing")}</li>
              <li>
                <a
                  href={`${BUSINESS_APP_URL}/login`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t.businessSignIn}
                  className={styles.link}
                  aria-describedby={newTabHintId}
                >
                  {t.businessSignIn}<Icon name="arrowUR" size={12} />
                </a>
              </li>
            </FooterColumn>

            <FooterColumn title={t.support}>
              <li>{fLink(t.helpCentre, "help")}</li>
              <li>{fLink(t.myAppointments, "appointments")}</li>
              <li>{fLink(t.cancellation, "terms", "booking-policy")}</li>
            </FooterColumn>
          </nav>
        </div>

        <div className={styles.base}>
          <span className={styles.rights}>{t.rights}</span>
          <div className={styles.legal}>
            {fLink(t.privacy, "terms", "privacy-policy")}
            {fLink(t.terms, "terms")}
            <button type="button" className={styles.link} onClick={openSettings}>
              {t.cookieSettings}
            </button>
            <a
              href="https://www.anpc.ro/"
              target="_blank"
              rel="noopener noreferrer"
              title={t.consumerProtection}
              className={styles.link}
              aria-describedby={newTabHintId}
            >
              {t.consumerProtection}<Icon name="arrowUR" size={12} />
            </a>
          </div>
          {/* Official artwork: https://anpc.ro/download/sal/SAL-PICTOGRAMA.png */}
          <a
            href="https://reclamatiisal.anpc.ro/"
            target="_blank"
            rel="noopener noreferrer"
            title={t.alternativeDisputeResolution}
            className={styles.salLink}
            aria-describedby={newTabHintId}
          >
            <Image
              src="/legal/anpc-sal.png"
              alt={t.alternativeDisputeResolution}
              title={t.alternativeDisputeResolution}
              width={250}
              height={50}
              className={styles.salBadge}
              unoptimized
            />
            <Icon name="arrowUR" size={12} />
          </a>
          <span id={newTabHintId} hidden>{dict.common.opensInNewTab}</span>
        </div>

        {/* All navigation remains rendered when JavaScript is unavailable. */}
        <noscript>
          <style>{`.${styles.columnMotion}{display:grid!important;grid-template-rows:1fr!important;visibility:visible!important;pointer-events:auto!important}.${styles.columnMotion}>div{opacity:1!important}.${styles.trigger}{display:none!important}`}</style>
        </noscript>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  const headingId = useId();
  const titleId = `${headingId}-title`;

  return (
    <Collapsible className={`${styles.column} ${motion.root}`}>
      <h2 id={headingId} aria-labelledby={titleId} className={styles.heading}>
        <span id={titleId} className={styles.columnTitle}>{title}</span>
        <CollapsibleTrigger className={styles.trigger} aria-labelledby={titleId}>
          <span className={styles.plus} aria-hidden="true" />
        </CollapsibleTrigger>
      </h2>
      {/* CSS handles the responsive disclosure; SEO links stay in the HTML. */}
      <CollapsibleContent forceMount className={styles.columnContent}>
        {/* Radix measures its root without transitions; animate the inner grid. */}
        <div className={styles.columnMotion}>
          <div className={motion.body}>
            <ul className={styles.linkList} aria-labelledby={headingId} role="list">
              {children}
            </ul>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

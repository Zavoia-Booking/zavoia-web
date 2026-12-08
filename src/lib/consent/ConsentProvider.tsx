"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { readCookie } from "@/lib/auth/cookies";

// GDPR consent for analytics (Google Analytics is the only tracker).
// Opt-in model: GA is not loaded at all until the user grants consent —
// see AnalyticsGate. The choice is stored in a first-party cookie so it
// survives across visits and is shared by every page.

export const CONSENT_COOKIE_NAME = "zw-consent";
const CONSENT_MAX_AGE = 60 * 60 * 24 * 365; // 12 months, then we re-ask

export type ConsentValue = "granted" | "denied";

interface ConsentContextValue {
  /** null = undecided (first visit) or not yet read on the client. */
  consent: ConsentValue | null;
  /** True once the cookie has been read client-side — gates the banner
   *  so returning visitors never see it flash during hydration. */
  ready: boolean;
  /** True when the banner was reopened via the footer "Cookies" link. */
  settingsOpen: boolean;
  grant: () => void;
  deny: () => void;
  openSettings: () => void;
  closeSettings: () => void;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

function writeConsentCookie(value: ConsentValue) {
  document.cookie = `${CONSENT_COOKIE_NAME}=${value}; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax`;
}

export function readAnalyticsConsent(): ConsentValue | null {
  try {
    const value = readCookie(CONSENT_COOKIE_NAME);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    // An unreadable or malformed cookie cannot grant consent.
    return null;
  }
}

function installAnalyticsOptOut() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  if (!gaId) return;
  const flag = `ga-disable-${gaId}`;
  const existing = Object.getOwnPropertyDescriptor(window, flag);
  if (existing && (!existing.configurable || existing.get)) return;

  // An already-loaded tag checks this flag before sending, even in a tab
  // that hasn't received the consent change yet. Preserve independent opt-outs.
  let disabled = existing?.value === true;
  Object.defineProperty(window, flag, {
    configurable: true,
    get: () => disabled || readAnalyticsConsent() !== "granted",
    set: (value: boolean) => { disabled = value === true; },
  });
}

// GA cookies (_ga, _ga_<stream>) are set on the registrable domain, so we
// expire each name against every ancestor domain — only the matching
// variant actually deletes anything, the rest are no-ops.
function clearAnalyticsCookies() {
  const names = document.cookie
    .split("; ")
    .map((pair) => pair.split("=")[0])
    .filter((name) => name === "_ga" || name === "_gid" || name.startsWith("_ga_"));
  const parts = window.location.hostname.split(".");
  for (const name of names) {
    document.cookie = `${name}=; Max-Age=0; Path=/`;
    for (let i = 0; i < parts.length - 1; i += 1) {
      const domain = parts.slice(i).join(".");
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${domain}`;
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=.${domain}`;
    }
  }
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  // Undefined until hydration; null means the visitor hasn't chosen.
  const [consent, setConsent] = useState<ConsentValue | null>();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const channel = useRef<BroadcastChannel | null>(null);
  const dismissedWithoutCookie = useRef(false);

  const sync = useCallback(() => {
    const stored = readAnalyticsConsent();
    if (stored) dismissedWithoutCookie.current = false;
    setConsent(stored ?? (dismissedWithoutCookie.current ? "denied" : null));
  }, []);

  useEffect(() => {
    installAnalyticsOptOut();
    try {
      channel.current = new BroadcastChannel(CONSENT_COOKIE_NAME);
      channel.current.onmessage = sync;
    } catch {
      // Some browser contexts restrict channels. Focus and page restore still sync the UI.
    }
    window.addEventListener("focus", sync);
    window.addEventListener("pageshow", sync);
    sync();

    return () => {
      channel.current?.close();
      channel.current = null;
      window.removeEventListener("focus", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, [sync]);

  const chooseConsent = useCallback((value: ConsentValue) => {
    writeConsentCookie(value);
    if (value === "denied") clearAnalyticsCookies();
    // If the browser drops the cookie, dismiss for this tab with analytics off.
    dismissedWithoutCookie.current = true;
    sync();
    setSettingsOpen(false);
    channel.current?.postMessage(null);
  }, [sync]);
  const grant = useCallback(() => chooseConsent("granted"), [chooseConsent]);
  const deny = useCallback(() => chooseConsent("denied"), [chooseConsent]);

  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  return (
    <ConsentContext.Provider
      value={{ consent: consent ?? null, ready: consent !== undefined, settingsOpen, grant, deny, openSettings, closeSettings }}
    >
      {children}
    </ConsentContext.Provider>
  );
}

export function useConsent(): ConsentContextValue {
  const ctx = useContext(ConsentContext);
  if (!ctx) throw new Error("useConsent must be used within <ConsentProvider>");
  return ctx;
}

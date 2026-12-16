"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type GoogleRecaptcha = {
  ready: (callback: () => void) => void;
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => number;
  execute: (siteKey: string, options: { action: string }) => Promise<string>;
  reset: (widgetId?: number) => void;
};

declare global {
  interface Window {
    grecaptcha?: GoogleRecaptcha;
  }
}

export type RecaptchaVersion = "v2" | "v3";

export function RecaptchaChallenge({
  version,
  siteKey,
  onToken,
  onError,
}: {
  version: RecaptchaVersion;
  siteKey: string;
  onToken: (token: string) => void;
  onError: (message: string) => void;
}) {
  const [ready, setReady] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<number | null>(null);

  useEffect(() => {
    if (version !== "v2" || !ready || !container.current || !window.grecaptcha || widgetId.current !== null) return;
    window.grecaptcha.ready(() => {
      if (!container.current || !window.grecaptcha || widgetId.current !== null) return;
      try {
        widgetId.current = window.grecaptcha.render(container.current, {
          sitekey: siteKey,
          callback: onToken,
          "expired-callback": () => onToken(""),
          "error-callback": () => onError("reCAPTCHA could not load. Refresh the challenge and try again."),
        });
      } catch {
        onError("reCAPTCHA could not initialize. Check the site key and allowed hostnames.");
      }
    });
  }, [onError, onToken, ready, siteKey, version]);

  const scriptUrl = version === "v2"
    ? "https://www.google.com/recaptcha/api.js?render=explicit"
    : `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;

  return (
    <>
      <Script
        src={scriptUrl}
        strategy="afterInteractive"
        onReady={() => setReady(true)}
        onError={() => onError("Could not load reCAPTCHA from Google. Check your connection and try again.")}
      />
      {version === "v2" && <div className="min-h-[78px]" ref={container} aria-label="reCAPTCHA checkbox challenge" />}
    </>
  );
}

export async function getRecaptchaV3Token(siteKey: string): Promise<string> {
  const google = window.grecaptcha;
  if (!google) throw new Error("reCAPTCHA is still loading. Please try again.");
  return new Promise((resolve, reject) => {
    google.ready(() => {
      google.execute(siteKey, { action: "auth" }).then(resolve).catch(() => reject(new Error("reCAPTCHA verification could not start. Please try again.")));
    });
  });
}

"use client";

import Script from "next/script";
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

interface TurnstileApi {
  render: (
    el: HTMLElement,
    opts: {
      sitekey: string;
      language?: string;
      appearance?: "always" | "execute" | "interaction-only";
      callback?: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
    }
  ) => string;
  reset: (id?: string) => void;
  remove: (id: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export interface TurnstileHandle {
  /** Resolves with a token, or null if none arrived within the timeout. */
  getToken: (timeoutMs?: number) => Promise<string | null>;
  /** Tokens are single-use: call after every submit attempt. */
  reset: () => void;
}

const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/**
 * Cloudflare Turnstile widget. Invisible unless Cloudflare decides the
 * visitor needs an interactive check.
 */
export const Turnstile = forwardRef<
  TurnstileHandle,
  { siteKey: string; locale?: string }
>(function Turnstile({ siteKey, locale }, ref) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const token = useRef<string | null>(null);

  const renderWidget = () => {
    if (!window.turnstile || !containerRef.current || widgetId.current) return;
    widgetId.current = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      language: locale,
      appearance: "interaction-only",
      callback: (t) => {
        token.current = t;
      },
      "expired-callback": () => {
        token.current = null;
      },
      "error-callback": () => {
        token.current = null;
      },
    });
  };

  useEffect(() => {
    return () => {
      if (widgetId.current && window.turnstile) {
        window.turnstile.remove(widgetId.current);
      }
      widgetId.current = null;
      token.current = null;
    };
  }, []);

  useImperativeHandle(ref, () => ({
    getToken: (timeoutMs = 8000) =>
      new Promise((resolve) => {
        const started = Date.now();
        const check = () => {
          if (token.current) return resolve(token.current);
          if (Date.now() - started >= timeoutMs) return resolve(null);
          setTimeout(check, 200);
        };
        check();
      }),
    reset: () => {
      token.current = null;
      if (widgetId.current && window.turnstile) {
        window.turnstile.reset(widgetId.current);
      }
    },
  }));

  return (
    <>
      {/* onReady fires on first load and on every later mount */}
      <Script src={SCRIPT_SRC} strategy="afterInteractive" onReady={renderWidget} />
      <div ref={containerRef} />
    </>
  );
});

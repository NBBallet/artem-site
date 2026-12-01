"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/**
 * Лічильник сторінки повернення: Vercel Web Analytics без cookies і без
 * localStorage (посетителя не ідентифікує між візитами). Додатково читає з
 * посилання `?d=<код адресата>` і `?utm_source=` і записує їх у ШЛЯХ події
 * (…/dossier/s-lettre--d-ABC12), бо шлях видно в панелі на будь-якому тарифі,
 * а параметри адреси — не завжди. Код — лише латиниця, цифри, «-» і «_».
 */
const SAFE = /^[A-Za-z0-9_-]{1,24}$/;

export function rewrite(event: BeforeSendEvent): BeforeSendEvent {
  try {
    const u = new URL(event.url);
    const d = u.searchParams.get("d");
    const s = u.searchParams.get("utm_source");
    const parts: string[] = [];
    if (s && SAFE.test(s)) parts.push(`s-${s}`);
    if (d && SAFE.test(d)) parts.push(`d-${d}`);
    u.search = "";
    if (parts.length) u.pathname = `${u.pathname.replace(/\/$/, "")}/${parts.join("--")}`;
    return { ...event, url: u.toString() };
  } catch {
    return event;
  }
}

export default function DossierAnalytics() {
  return <Analytics beforeSend={rewrite} />;
}

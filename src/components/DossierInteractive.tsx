"use client";

import { useState } from "react";
import { COPY, EMAIL, POSTER, VIDEO_ID, type DossierLang } from "@/lib/dossier-copy";

/** Відео: постер із власного сайту; YouTube (nocookie) вантажиться лише після кліку. */
export function VideoFacade({ lang }: { lang: DossierLang }) {
  const c = COPY[lang];
  const [on, setOn] = useState(false);
  return (
    <div className="relative w-full aspect-video bg-[#3C3C3B] overflow-hidden">
      {on ? (
        <iframe
          className="absolute inset-0 w-full h-full"
          src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`}
          title={c.videoCaption}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={POSTER} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => setOn(true)}
            className="absolute left-4 bottom-4 rounded-full px-5 py-2.5 text-[14px] font-medium bg-[#F5A57C] text-[#1D1D1B]"
            style={{ fontFamily: "'IBM Plex Sans', sans-serif" }}
          >
            {c.play}
          </button>
        </>
      )}
    </div>
  );
}

/** Відповідь одним рядком: збирає лист у поштовій програмі Артема-адресата (mailto), без сервера. */
export function ReplyForm({ lang }: { lang: DossierLang }) {
  const c = COPY[lang];
  const [name, setName] = useState("");
  const [house, setHouse] = useState("");
  const [answer, setAnswer] = useState<"yes" | "later" | "no">("yes");

  function send(e: React.FormEvent) {
    e.preventDefault();
    const code = new URLSearchParams(window.location.search).get("d");
    const ref = code && /^[A-Za-z0-9_-]{1,24}$/.test(code) ? `\n\nRef. ${code}` : "";
    const body = `${c.answerLines[answer]}\n\n${name}${house ? ` — ${house}` : ""}${ref}`;
    const subject = `${c.subject}${house ? ` — ${house}` : ""}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  const field =
    "w-full bg-transparent border border-[#B9B2AE]/40 rounded-md px-3 py-2.5 text-[16px] text-[#EDE3DD] placeholder-[#B9B2AE] focus:outline-none focus:border-[#F5A57C]";
  return (
    <form onSubmit={send} className="grid gap-4">
      <label className="grid gap-1.5 text-[14px] text-[#B9B2AE]">
        {c.nameLabel}
        <input className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </label>
      <label className="grid gap-1.5 text-[14px] text-[#B9B2AE]">
        {c.houseLabel}
        <input className={field} value={house} onChange={(e) => setHouse(e.target.value)} autoComplete="organization" />
      </label>
      <fieldset className="grid gap-1.5">
        <legend className="text-[14px] text-[#B9B2AE] mb-1.5">{c.answerLabel}</legend>
        <div className="flex flex-wrap gap-2">
          {(["yes", "later", "no"] as const).map((k) => (
            <label
              key={k}
              className={`cursor-pointer rounded-full px-5 py-2.5 text-[15px] border ${
                answer === k
                  ? "bg-[#F5A57C] text-[#1D1D1B] border-[#F5A57C] font-medium"
                  : "border-[#B9B2AE]/40 text-[#EDE3DD]"
              }`}
            >
              <input
                type="radio"
                name="answer"
                className="sr-only"
                checked={answer === k}
                onChange={() => setAnswer(k)}
              />
              {c[k]}
            </label>
          ))}
        </div>
      </fieldset>
      <button
        type="submit"
        className="justify-self-start rounded-full px-6 py-3 text-[15px] font-medium bg-[#F5A57C] text-[#1D1D1B]"
      >
        {c.submit}
      </button>
    </form>
  );
}

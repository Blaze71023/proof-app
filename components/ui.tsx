"use client";

import React from "react";

export const SURFACE = {
  page: "min-h-screen bg-gradient-to-b from-neutral-950 via-neutral-950 to-neutral-900 text-white relative",
  wrap: "mx-auto max-w-5xl px-6 py-14",
  card:
    "rounded-2xl border border-white/10 bg-white/5 shadow-[0_20px_55px_-28px_rgba(0,0,0,0.8)] backdrop-blur",
  cardSoft:
    "rounded-2xl border border-white/10 bg-white/4 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.75)] backdrop-blur",
};

export function Ambient() {
  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-white/5 blur-3xl" />
      <div className="absolute bottom-[-220px] right-[-140px] h-[520px] w-[520px] rounded-full bg-white/4 blur-3xl" />
    </div>
  );
}

export function TopBar(props: { right?: React.ReactNode; title?: string }) {
  return (
    <div className="sticky top-0 z-40 border-b border-white/10 bg-neutral-950/70 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <div className="flex items-baseline gap-3">
          <div className="text-xs font-bold uppercase tracking-[0.28em] text-neutral-300">PROOF</div>
          {props.title ? <div className="text-sm text-neutral-400">• {props.title}</div> : null}
        </div>
        <div>{props.right}</div>
      </div>
    </div>
  );
}

export function Button(
  props: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" }
) {
  const v = props.variant ?? "primary";
  const base =
    "inline-flex items-center justify-center rounded-xl px-5 py-3 text-xs font-bold uppercase tracking-[0.25em] transition will-change-transform";
  const primary =
    "bg-white text-neutral-950 shadow-[0_18px_45px_-25px_rgba(0,0,0,0.9)] hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0";
  const ghost =
    "border border-white/12 bg-white/5 text-white hover:bg-white/8 hover:-translate-y-0.5 active:translate-y-0";
  const disabled = "disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:bg-white/5";
  return (
    <button {...props} className={[base, v === "primary" ? primary : ghost, disabled, props.className].join(" ")} />
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={[
        "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
        "focus:border-white/20 focus:ring-2 focus:ring-white/10",
        props.className ?? "",
      ].join(" ")}
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={[
        "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
        "focus:border-white/20 focus:ring-2 focus:ring-white/10",
        props.className ?? "",
      ].join(" ")}
    />
  );
}

export function TinyPill(props: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-neutral-300">
      {props.children}
    </span>
  );
}

export function Hr() {
  return <div className="my-6 h-px w-full bg-white/10" />;
}

export function SmallLink(props: { href: string; children: React.ReactNode }) {
  return (
    <a href={props.href} className="text-sm text-neutral-300 underline decoration-white/20 hover:decoration-white/40">
      {props.children}
    </a>
  );
}

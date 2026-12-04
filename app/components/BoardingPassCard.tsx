import React, { useState } from 'react';
import type { Ticket } from '../types';
import {
  BarcodeGraphic,
  CheckIcon,
  CopyIcon,
  PlaneIcon,
  TicketIcon,
} from './Icons';

interface BoardingPassCardProps {
  ticket: Ticket;
}

const KNOWN_AIRPORTS = new Set([
  'ATH',
  'EWR',
  'JFK',
  'LGA',
  'AMS',
  'LHR',
  'LGW',
  'CDG',
  'FRA',
  'MUC',
  'ZRH',
  'FCO',
  'MXP',
  'IST',
  'SKG',
  'ORD',
  'BOS',
  'IAD',
]);

function extractRoutePair(text: string): [string, string] | null {
  const matches = text.toUpperCase().match(/\b[A-Z]{3}\b/g) || [];
  const distinct: string[] = [];
  for (const code of matches) {
    if (KNOWN_AIRPORTS.has(code) && !distinct.includes(code)) {
      distinct.push(code);
      if (distinct.length === 2) return [distinct[0], distinct[1]];
    }
  }
  return null;
}

export function BoardingPassCard({ ticket }: BoardingPassCardProps) {
  const [copied, setCopied] = useState(false);

  const combinedText = `${ticket.category} ${ticket.title} ${ticket.details}`;
  const isFlight = /flight|πτήση|air|united|american|ath|ewr|jfk|ams|\baa\s*\d+/i.test(
    combinedText
  );
  const routePair = isFlight ? extractRoutePair(combinedText) : null;

  const handleCopyCode = async () => {
    if (!ticket.code) return;
    try {
      await navigator.clipboard.writeText(ticket.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_14px_35px_-12px_rgba(15,23,42,0.12)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_45px_-12px_rgba(15,23,42,0.18)]">
      {/* Luxury Dark Header Strip */}
      <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#09111e] via-[#0f1c32] to-[#162744] px-5 py-3.5 text-white sm:px-6">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-amber-300/30 bg-amber-400/15 text-amber-300">
            {isFlight ? (
              <PlaneIcon className="h-4 w-4" />
            ) : (
              <TicketIcon className="h-4 w-4" />
            )}
          </span>
          <span className="truncate text-[11px] font-bold uppercase tracking-[0.16em] text-amber-200">
            {ticket.category || 'ΚΡΑΤΗΣΗ'}
          </span>
        </div>
        <span className="shrink-0 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-slate-200">
          {ticket.date_info}
        </span>
      </div>

      {/* Main Ticket Body */}
      <div className="px-5 pt-5 pb-5 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              {isFlight ? 'Boarding Pass / Flight' : 'Booking Confirmation'}
            </div>
            <h3 className="mt-1 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
              {ticket.title}
            </h3>
          </div>

          {routePair && (
            <div className="hidden items-center gap-1.5 rounded-xl bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700 sm:inline-flex">
              <span>{routePair[0]}</span>
              <span className="text-sky-400">••✈••</span>
              <span>{routePair[1]}</span>
            </div>
          )}
        </div>

        {/* Confirmation / PNR Code Pill */}
        {ticket.code && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Κωδικός Κράτησης / Ref
              </div>
              <div className="mt-0.5 font-mono text-sm font-bold tracking-wider text-slate-900 sm:text-base">
                {ticket.code}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-100 active:scale-95"
            >
              {copied ? (
                <>
                  <CheckIcon className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Αντιγράφηκε</span>
                </>
              ) : (
                <>
                  <CopyIcon className="h-3.5 w-3.5 text-slate-500" />
                  <span>Αντιγραφή</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Perforated Boarding Pass Divider with Circular Side Cutouts */}
      <div className="relative flex items-center px-5 sm:px-6">
        <div className="h-5 w-5 -ml-8 shrink-0 rounded-full border border-slate-200/80 bg-[#f6f4ef]" />
        <div className="mx-2 w-full border-t-2 border-dashed border-slate-200" />
        <div className="h-5 w-5 -mr-8 shrink-0 rounded-full border border-slate-200/80 bg-[#f6f4ef]" />
      </div>

      {/* Stub Footer */}
      <div className="flex flex-col justify-between gap-3 bg-slate-50/70 px-5 pt-4 pb-5 sm:flex-row sm:items-end sm:px-6">
        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
          {ticket.details}
        </p>
        <div className="flex shrink-0 items-center justify-between gap-3 pt-1 text-slate-300 sm:justify-end">
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 sm:hidden">
            NYC • MAY 2027
          </span>
          <BarcodeGraphic className="h-7 w-24 text-slate-800/75" />
        </div>
      </div>
    </article>
  );
}

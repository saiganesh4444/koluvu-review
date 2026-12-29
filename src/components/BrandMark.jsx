import React from 'react';

export function BrandMark({ className = 'w-8 h-8' }) {
  return (
    <img src="./images/koluvu-logo.jpg" alt="Koluvu emblem" className={`${className} rounded-lg object-cover ring-1 ring-white/15 shrink-0`} />
  );
}

const AVATAR_TONES = ['bg-pine-tint text-pine border-pine-border', 'bg-brass-tint text-brass border-amber-200', 'bg-muted text-ink border-line', 'bg-[#EDF2F7] text-[#2B4360] border-[#CBD5E1]'];

export function CompanyMonogram({ name = 'Employer', size = 'md' }) {
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  const initials = words.length >= 2 ? `${words[0][0]}${words[1][0]}`.toUpperCase() : String(name).slice(0, 2).toUpperCase();
  const hash = String(name).split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const tone = AVATAR_TONES[hash % AVATAR_TONES.length];
  const dims = size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-12 h-12 text-base' : 'w-10 h-10 text-sm';
  return <div className={`${dims} ${tone} shrink-0 rounded-md border font-semibold flex items-center justify-center select-none`} aria-hidden="true">{initials || 'VE'}</div>;
}

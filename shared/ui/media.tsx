'use client';

import type { Profile } from '@/lib/api';

const images = [
  'photo-1600210492486-724fe5c67fb0',
  'photo-1600607687920-4e2a09cf159d',
  'photo-1600210492493-0946911123ea',
  'photo-1505693416388-ac5ce068fe85',
];

export function Photo({ id, width, hero = false }: { id?: string; width: number; hero?: boolean }) {
  const source = images[parseInt(id?.slice(-2) || '00', 16) % images.length] || images[0];
  return <img src={`https://images.unsplash.com/${source}?auto=format&fit=crop&w=${width}&q=80`} alt=""
    loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : undefined}
    onError={(event) => { event.currentTarget.hidden = true; }} />;
}

export function Avatar({ profile, large }: { profile: Profile; large?: boolean }) {
  let source: string | undefined;
  try {
    const url = new URL(profile.avatarUrl || '');
    if (['https:', 'http:'].includes(url.protocol)) source = url.href;
  } catch {
    // The initials also cover missing and malformed avatar URLs.
  }
  return <span className={'avatar' + (large ? ' large' : '')} aria-hidden="true">
    {profile.firstName[0]}{profile.lastName[0]}
    {source && <img src={source} alt="" referrerPolicy="no-referrer"
      onError={(event) => { event.currentTarget.hidden = true; }} />}
  </span>;
}

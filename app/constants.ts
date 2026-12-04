export const FAMILY_MEMBERS = [
  'Γιάννης',
  'Δήμητρα',
  'Ηλέκτρα',
  'Νικόλαος',
  'Άλκηστις',
  'Φωκίων',
] as const;

export const NYC_HERO_IMAGE =
  'https://images.unsplash.com/photo-1499092346589-b9b6be3e94b2?auto=format&fit=crop&w=1800&q=85';

export const NYC_LOGIN_IMAGE =
  'https://images.unsplash.com/photo-1479779978657-f97923f70d04?auto=format&fit=crop&w=1800&q=85';

export const NYC_LANDMARK_GALLERY = [
  {
    title: 'Brooklyn Bridge & Skyline',
    subtitle: 'DUMBO • East River',
    image:
      'https://images.unsplash.com/photo-1499092346589-b9b6be3e94b2?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Statue of Liberty',
    subtitle: 'Liberty Island • NY Harbor',
    image:
      'https://images.unsplash.com/photo-1605130284535-11dd9eedc58a?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Central Park Reservoir',
    subtitle: 'Upper East & West Side',
    image:
      'https://images.unsplash.com/photo-1793487496635-080da8ac9d2c?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Times Square & Midtown',
    subtitle: 'Theater District',
    image:
      'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80',
  },
];

export const IDEA_PHOTO_PRESETS = [
  {
    label: 'Times Square',
    url: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Central Park',
    url: 'https://images.unsplash.com/photo-1774031137473-17d148939ed2?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Brooklyn Bridge',
    url: 'https://images.unsplash.com/photo-1499092346589-b9b6be3e94b2?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Statue of Liberty',
    url: 'https://images.unsplash.com/photo-1605130284535-11dd9eedc58a?auto=format&fit=crop&w=1200&q=80',
  },
];

export const FALLBACK_IDEA_PHOTOS = [
  'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1605130284535-11dd9eedc58a?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1793487496635-080da8ac9d2c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1774031137473-17d148939ed2?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1479779978657-f97923f70d04?auto=format&fit=crop&w=1200&q=80',
];

export function getValidIdeaPhoto(
  rawUrl: string | null | undefined,
  index: number
): string {
  const trimmed = (rawUrl || '').trim();
  const isBrokenHomeUrl =
    !trimmed ||
    trimmed === 'https://unsplash.com' ||
    trimmed === 'https://unsplash.com/' ||
    trimmed === 'http://unsplash.com' ||
    trimmed === 'http://unsplash.com/';

  if (isBrokenHomeUrl || !/^https?:\/\//i.test(trimmed)) {
    return FALLBACK_IDEA_PHOTOS[index % FALLBACK_IDEA_PHOTOS.length];
  }
  return trimmed;
}

import type { Property } from '../types';

const TYPE_IMAGES: Record<string, string> = {
  Piso: 'https://images.unsplash.com/photo-1556912173-3bb406ef7e77',
  Casa: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914',
  Local: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8',
  Terreno: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef',
};

export function typePhoto(type: string) {
  return TYPE_IMAGES[type] || TYPE_IMAGES.Piso;
}

export function propertyPhotos(property: Property): string[] {
  if (property.images && property.images.length > 0) return property.images;
  if (property.image) return [property.image];
  return [typePhoto(property.type)];
}

export function coverPhoto(property: Property) {
  return propertyPhotos(property)[0];
}

const UNSPLASH_HOSTS = ['images.unsplash.com', 'plus.unsplash.com'];
const WIDTHS = [480, 800, 1200, 1600, 2200];

function isUnsplash(url: string) {
  try {
    return UNSPLASH_HOSTS.includes(new URL(url).hostname);
  } catch {
    return false;
  }
}

export function photoSrc(url: string, width = 1200) {
  if (!isUnsplash(url)) return url;
  const u = new URL(url);
  u.searchParams.set('w', String(width));
  u.searchParams.set('q', '60');
  u.searchParams.set('auto', 'format');
  u.searchParams.set('fit', 'crop');
  return u.toString();
}

export function photoSrcSet(url: string) {
  if (!isUnsplash(url)) return undefined;
  return WIDTHS.map((w) => `${photoSrc(url, w)} ${w}w`).join(', ');
}

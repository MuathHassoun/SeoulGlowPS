import 'server-only';
import { query } from '@/lib/db';

export interface PlatformLink {
  label: string;
  href: string;
}

export interface ContentSection {
  id: string;
  title: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
  bullets: string[];
}

export interface FooterColumn {
  id: string;
  title: string;
  links: PlatformLink[];
}

export interface CatalogCustomFilter {
  key: string;
  label: string;
}

export interface PlatformSettings {
  headerLinks: PlatformLink[];
  brandLogoUrl: string;
  footerTagline: string;
  copyright: string;
  aboutTitle: string;
  aboutSections: ContentSection[];
  policiesTitle: string;
  policySections: ContentSection[];
  footerColumns: FooterColumn[];
  supportOwner: 'monitor' | 'admin';
  filters: { availability: boolean; brands: boolean; price: boolean; sort: boolean; custom: CatalogCustomFilter[] };
  announcement: { enabled: boolean; text: string; href: string };
}

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  headerLinks: [],
  brandLogoUrl: '',
  footerTagline: '',
  copyright: '',
  aboutTitle: '',
  aboutSections: [],
  policiesTitle: '',
  policySections: [],
  footerColumns: [],
  supportOwner: 'monitor',
  filters: {
    availability: true,
    brands: true,
    price: true,
    sort: true,
    custom: [
      { key: 'skin_type', label: 'Skin type' },
      { key: 'skin_concern', label: 'Skin concern' },
      { key: 'product_type', label: 'Product type' },
      { key: 'ingredients', label: 'Key ingredients' },
    ],
  },
  announcement: { enabled: false, text: '', href: '' },
};

const localHref = (value: unknown, fallback: string) =>
  typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value.slice(0, 250) : fallback;

function links(value: unknown, fallback: PlatformLink[]): PlatformLink[] {
  if (!Array.isArray(value)) return fallback;
  return value.slice(0, 12).flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const row = item as Record<string, unknown>;
    const label = typeof row.label === 'string' ? row.label.trim().slice(0, 60) : '';
    if (!label) return [];
    return [{ label, href: localHref(row.href, '/') }];
  });
}

function contentSections(value: unknown, fallback: ContentSection[]): ContentSection[] {
  if (!Array.isArray(value)) return fallback;
  return value.slice(0, 30).flatMap((item, index) => {
    if (!item || typeof item !== 'object') return [];
    const row = item as Record<string, unknown>;
    const title = typeof row.title === 'string' ? row.title.trim().slice(0, 160) : '';
    if (!title) return [];
    const bullets = Array.isArray(row.bullets)
      ? row.bullets.filter((entry): entry is string => typeof entry === 'string').map((entry) => entry.trim().slice(0, 500)).filter(Boolean).slice(0, 20)
      : [];
    return [{
      id: typeof row.id === 'string' && /^[a-z0-9_-]{1,60}$/i.test(row.id) ? row.id : `section-${index + 1}`,
      title,
      body: typeof row.body === 'string' ? row.body.slice(0, 12000) : '',
      imageUrl: typeof row.imageUrl === 'string' && (/^https:\/\//i.test(row.imageUrl) || (row.imageUrl.startsWith('/') && !row.imageUrl.startsWith('//')) || (/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(row.imageUrl) && row.imageUrl.length <= 3_000_000)) ? row.imageUrl : '',
      imageAlt: typeof row.imageAlt === 'string' ? row.imageAlt.slice(0, 255) : '',
      bullets,
    }];
  });
}

function footerColumns(value: unknown, fallback: FooterColumn[]): FooterColumn[] {
  if (!Array.isArray(value)) return fallback;
  return value.slice(0, 8).flatMap((item, index) => {
    if (!item || typeof item !== 'object') return [];
    const row = item as Record<string, unknown>;
    const title = typeof row.title === 'string' ? row.title.trim().slice(0, 80) : '';
    if (!title) return [];
    return [{
      id: typeof row.id === 'string' && /^[a-z0-9_-]{1,60}$/i.test(row.id) ? row.id : `footer-${index + 1}`,
      title,
      links: links(row.links, []),
    }];
  });
}

export function normalizePlatformSettings(raw: unknown): PlatformSettings {
  const source = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
  const base = DEFAULT_PLATFORM_SETTINGS;
  const filters = source.filters && typeof source.filters === 'object' ? source.filters as Record<string, unknown> : {};
  const customFilterKeys = new Set<string>();
  const customFilters = Array.isArray(filters.custom) ? filters.custom.slice(0, 12).flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const row = item as Record<string, unknown>;
    const key = typeof row.key === 'string' ? row.key.trim().toLowerCase() : '';
    const label = typeof row.label === 'string' ? row.label.trim().slice(0, 80) : '';
    if (!/^[a-z][a-z0-9_]{0,49}$/.test(key) || !label || customFilterKeys.has(key)) return [];
    customFilterKeys.add(key);
    return [{ key, label }];
  }) : base.filters.custom;
  const announcement = source.announcement && typeof source.announcement === 'object' ? source.announcement as Record<string, unknown> : {};
  const text = (key: keyof PlatformSettings, fallback: string, max = 12000) => {
    const value = source[key];
    return typeof value === 'string' ? value.slice(0, max) : fallback;
  };

  return {
    headerLinks: links(source.headerLinks, base.headerLinks),
    brandLogoUrl: typeof source.brandLogoUrl === 'string' && (/^https?:\/\//i.test(source.brandLogoUrl) || (source.brandLogoUrl.startsWith('/') && !source.brandLogoUrl.startsWith('//')) || (/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(source.brandLogoUrl) && source.brandLogoUrl.length <= 3_000_000)) ? source.brandLogoUrl : '',
    footerTagline: text('footerTagline', base.footerTagline, 500),
    copyright: text('copyright', base.copyright, 300),
    aboutTitle: text('aboutTitle', base.aboutTitle, 160),
    aboutSections: contentSections(source.aboutSections, base.aboutSections),
    policiesTitle: text('policiesTitle', base.policiesTitle, 160),
    policySections: contentSections(source.policySections, base.policySections),
    footerColumns: footerColumns(source.footerColumns, base.footerColumns),
    supportOwner: source.supportOwner === 'admin' ? 'admin' : 'monitor',
    filters: {
      availability: filters.availability !== false,
      brands: filters.brands !== false,
      price: filters.price !== false,
      sort: filters.sort !== false,
      custom: customFilters,
    },
    announcement: {
      enabled: announcement.enabled === true,
      text: typeof announcement.text === 'string' ? announcement.text.slice(0, 300) : '',
      href: localHref(announcement.href, ''),
    },
  };
}

export async function getPlatformSettings(): Promise<PlatformSettings> {
  const rows = await query<{ settings: unknown }>('SELECT settings FROM platform_settings WHERE setting_id = 1');
  return normalizePlatformSettings(rows[0]?.settings);
}

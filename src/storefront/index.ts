// ---------------------------------------------------------------------------
// Storefront customization — config-driven, template-based, guardrailed.
//
// This is the single source of truth shared by:
//   - the admin "Store Customizer" (writes a StorefrontConfig into Tenant.settings)
//   - the storefront (reads Tenant.settings and renders themed sections)
//
// Philosophy: storeowner-first. Owners pick a template, restyle the brand, and
// toggle/reorder/edit a fixed catalogue of sections — a standard storefront that
// still feels like their own. Guardrails keep every store on-template and safe:
// locked sections can't be removed, and only whitelisted content fields are
// editable per section.
// ---------------------------------------------------------------------------

// ─── Theme presets ──────────────────────────────────────────────────────────
// Token values are lifted from the Ethereal Mono design specs (Google Stitch)
// in mtse-frontend-store/stitch_sleek_minimalist_fashion_storefront/*/DESIGN.md.

export interface ThemeTokens {
  /** Page background. */
  background: string;
  /** Default text color. */
  onBackground: string;
  /** Card / raised surface background. */
  surface: string;
  /** High-emphasis brand color (buttons, headlines). */
  primary: string;
  /** Text/icon color on top of `primary`. */
  onPrimary: string;
  /** Secondary / muted text. */
  muted: string;
  /** Hairline borders & dividers. */
  outline: string;
  /** Heading font stack. */
  headingFont: string;
  /** Body / UI font stack. */
  bodyFont: string;
  /** Corner radius applied to cards, inputs, images. */
  radius: string;
  /** Corner radius applied to buttons & chips. */
  buttonRadius: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  tokens: ThemeTokens;
  /** Curated accent swatches an owner may choose from (plus a custom picker). */
  accentPalette: string[];
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'ethereal-mono',
    name: 'Ethereal Mono',
    description:
      'Strict monochrome, sharp corners, editorial serif headlines. Quiet, gallery-like luxury.',
    tokens: {
      background: '#f9f9f9',
      onBackground: '#1a1c1c',
      surface: '#ffffff',
      primary: '#000000',
      onPrimary: '#ffffff',
      muted: '#5e5e5e',
      outline: '#cfc4c5',
      headingFont: "'Noto Serif', Georgia, serif",
      bodyFont: "'Inter', system-ui, sans-serif",
      radius: '0px',
      buttonRadius: '0px',
    },
    accentPalette: ['#000000', '#5e5e5e', '#2f3131', '#ba1a1a'],
  },
  {
    id: 'soft-mono',
    name: 'Soft Mono',
    description:
      'Soft minimalism — capsule buttons, big rounded cards, sunlight-yellow & coral accents.',
    tokens: {
      background: '#fcf9f8',
      onBackground: '#1c1b1b',
      surface: '#ffffff',
      primary: '#676007',
      onPrimary: '#ffffff',
      muted: '#494738',
      outline: '#cbc7b3',
      headingFont: "'Noto Serif', Georgia, serif",
      bodyFont: "'Inter', system-ui, sans-serif",
      radius: '1.5rem',
      buttonRadius: '9999px',
    },
    accentPalette: ['#676007', '#964735', '#5c5e67', '#fd9982'],
  },
];

export const DEFAULT_TEMPLATE_ID = THEME_PRESETS[0].id;

export function getThemePreset(templateId: string): ThemePreset {
  return THEME_PRESETS.find((p) => p.id === templateId) ?? THEME_PRESETS[0];
}

// ─── Section catalogue ────────────────────────────────────────────────────────
// Every section a storefront can show. The catalogue defines guardrails:
// whether a section can be toggled off, and which content fields are editable.

export type SectionType =
  | 'header'
  | 'hero'
  | 'featured-products'
  | 'category-grid'
  | 'promo-banner'
  | 'newsletter'
  | 'footer';

export type SectionFieldType = 'text' | 'textarea' | 'image' | 'boolean';

export interface SectionFieldDef {
  key: string;
  label: string;
  type: SectionFieldType;
  placeholder?: string;
  maxLength?: number;
}

export interface SectionDefinition {
  type: SectionType;
  label: string;
  description: string;
  icon: string;
  /** Locked sections are always present and cannot be hidden (e.g. header/footer). */
  locked: boolean;
  /** Whitelisted, editable content fields — the only props an owner may change. */
  fields: SectionFieldDef[];
  /** Default content used when a section is first added. */
  defaults: Record<string, unknown>;
}

export const SECTION_CATALOG: SectionDefinition[] = [
  {
    type: 'header',
    label: 'Header / Navigation',
    description: 'Logo, navigation links and cart. Always visible.',
    icon: '≡',
    locked: true,
    fields: [
      { key: 'showSearch', label: 'Show search bar', type: 'boolean' },
      { key: 'showWishlist', label: 'Show wishlist icon', type: 'boolean' },
    ],
    defaults: { showSearch: true, showWishlist: true },
  },
  {
    type: 'hero',
    label: 'Hero Banner',
    description: 'Full-width opening banner with headline and call to action.',
    icon: '✨',
    locked: false,
    fields: [
      { key: 'heading', label: 'Heading', type: 'text', maxLength: 80 },
      { key: 'subheading', label: 'Subheading', type: 'textarea', maxLength: 160 },
      { key: 'ctaLabel', label: 'Button label', type: 'text', maxLength: 24 },
      { key: 'ctaHref', label: 'Button link', type: 'text' },
      { key: 'image', label: 'Background image', type: 'image' },
    ],
    defaults: {
      heading: 'New Collection',
      subheading: 'Discover pieces made to last.',
      ctaLabel: 'Shop Now',
      ctaHref: '/products',
      image: '',
    },
  },
  {
    type: 'featured-products',
    label: 'Featured Products',
    description: 'A curated row of products from your catalogue.',
    icon: '★',
    locked: false,
    fields: [
      { key: 'heading', label: 'Heading', type: 'text', maxLength: 60 },
      { key: 'limit', label: 'Number of products', type: 'text' },
    ],
    defaults: { heading: 'Featured', limit: 8 },
  },
  {
    type: 'category-grid',
    label: 'Category Grid',
    description: 'Shop-by-category tiles.',
    icon: '▦',
    locked: false,
    fields: [{ key: 'heading', label: 'Heading', type: 'text', maxLength: 60 }],
    defaults: { heading: 'Shop by Category' },
  },
  {
    type: 'promo-banner',
    label: 'Promo Banner',
    description: 'A slim highlight strip for sales or announcements.',
    icon: '⚑',
    locked: false,
    fields: [
      { key: 'text', label: 'Message', type: 'text', maxLength: 100 },
      { key: 'ctaLabel', label: 'Button label', type: 'text', maxLength: 24 },
      { key: 'ctaHref', label: 'Button link', type: 'text' },
    ],
    defaults: { text: 'Free shipping on orders over ₹999', ctaLabel: '', ctaHref: '' },
  },
  {
    type: 'newsletter',
    label: 'Newsletter Signup',
    description: 'Email capture block.',
    icon: '✉',
    locked: false,
    fields: [
      { key: 'heading', label: 'Heading', type: 'text', maxLength: 60 },
      { key: 'subheading', label: 'Subheading', type: 'textarea', maxLength: 160 },
    ],
    defaults: {
      heading: 'Stay in the loop',
      subheading: 'Subscribe for new arrivals and offers.',
    },
  },
  {
    type: 'footer',
    label: 'Footer',
    description: 'Links, contact and copyright. Always visible.',
    icon: '—',
    locked: true,
    fields: [{ key: 'tagline', label: 'Footer tagline', type: 'text', maxLength: 100 }],
    defaults: { tagline: '' },
  },
];

export function getSectionDefinition(type: SectionType): SectionDefinition | undefined {
  return SECTION_CATALOG.find((s) => s.type === type);
}

// ─── Storefront config (persisted into Tenant.settings) ───────────────────────

export interface SectionInstance {
  type: SectionType;
  enabled: boolean;
  /** Only keys whitelisted by the section definition's `fields` are honoured. */
  props: Record<string, unknown>;
}

export interface StorefrontBranding {
  name: string;
  tagline: string;
  logoUrl: string;
  bannerUrl: string;
  /** Overrides the preset's `primary` token when set. */
  accentColor: string;
}

export interface StorefrontConfig {
  /** Schema version, so the storefront can migrate older saved configs. */
  version: 1;
  templateId: string;
  branding: StorefrontBranding;
  /** Ordered list — render top to bottom. */
  sections: SectionInstance[];
}

/**
 * Builds a fresh, fully-populated config for a template. New stores start here;
 * saved configs are merged on top via `mergeStorefrontConfig`.
 */
export function createDefaultStorefrontConfig(
  templateId: string = DEFAULT_TEMPLATE_ID,
  overrides?: Partial<StorefrontBranding>,
): StorefrontConfig {
  return {
    version: 1,
    templateId,
    branding: {
      name: overrides?.name ?? 'My Store',
      tagline: overrides?.tagline ?? '',
      logoUrl: overrides?.logoUrl ?? '',
      bannerUrl: overrides?.bannerUrl ?? '',
      accentColor: overrides?.accentColor ?? getThemePreset(templateId).tokens.primary,
    },
    sections: SECTION_CATALOG.map((def) => ({
      type: def.type,
      // Locked sections (header/footer) plus the common defaults start enabled;
      // promo-banner starts off so stores aren't noisy by default.
      enabled: def.locked || def.type !== 'promo-banner',
      props: { ...def.defaults },
    })),
  };
}

/**
 * Reconciles a (possibly partial / older) saved config against the current
 * catalogue: keeps saved order & props, drops unknown sections, and appends any
 * newly-added catalogue sections (disabled) so the editor always shows them.
 */
export function mergeStorefrontConfig(saved: Partial<StorefrontConfig> | null | undefined): StorefrontConfig {
  const base = createDefaultStorefrontConfig(saved?.templateId);
  if (!saved) return base;

  const merged: StorefrontConfig = {
    version: 1,
    templateId: saved.templateId ?? base.templateId,
    branding: { ...base.branding, ...saved.branding },
    sections: [],
  };

  const savedSections = saved.sections ?? [];
  const knownTypes = new Set(SECTION_CATALOG.map((s) => s.type));

  // 1. Saved sections first, in saved order (skip any no-longer-valid types).
  for (const s of savedSections) {
    const def = getSectionDefinition(s.type);
    if (!def || !knownTypes.has(s.type)) continue;
    merged.sections.push({
      type: s.type,
      enabled: def.locked ? true : !!s.enabled,
      props: { ...def.defaults, ...s.props },
    });
  }

  // 2. Append catalogue sections not present in the saved config.
  const present = new Set(merged.sections.map((s) => s.type));
  for (const def of SECTION_CATALOG) {
    if (present.has(def.type)) continue;
    merged.sections.push({
      type: def.type,
      enabled: def.locked,
      props: { ...def.defaults },
    });
  }

  return merged;
}

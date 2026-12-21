export type IconName =
  | "arrow-right" | "arrow-up-right" | "arrow-up" | "search" | "menu" | "x" | "chevron-down" | "chevron-left" | "chevron-right" | "chevron-up" | "search-x"
  | "filter" | "check" | "check-circle" | "shield-check" | "shield" | "file-search" | "file-check" | "file-text" | "building-2" | "phone" | "mail"
  | "message-circle" | "external-link" | "clock" | "package" | "clipboard" | "wrench" | "gauge" | "loader" | "send" | "book-open" | "map-pin"
  | "plus" | "minus" | "settings" | "gear" | "download" | "circle-help" | "refresh" | "factory" | "layers" | "bot" | "list-filter" | "activity" | "zap" | "bolt"
  | "workflow" | "scan-search" | "database" | "info" | "radio" | "truck" | "turbine" | "valve" | "quote" | "anchor" | "badge-check"
  | "cpu" | "flame" | "fuel" | "globe" | "hash" | "pipette" | "plane" | "rotate" | "sliders" | "thermometer";

export type Part = {
  id: string;
  slug: string;
  partNumber: string;
  title: string;
  description: string;
  brandName: string;
  brandSlug: string;
  categoryName: string;
  categorySlug: string;
  sourceCategorySlug?: string;
  taxonomySlugs: string[];
  tags: string[];
  aliases: string[];
  type?: string;
  typeSlug?: string;
  nsn?: string;
  cage?: string;
  fsg?: string;
  fsc?: string;
  specs: Record<string, string | number | boolean>;
  isLegacy: boolean;
  seoIndexable: boolean;
  source: string;
  updatedAt: string;
  availabilityStatus: "Quote-based sourcing";
  shard?: number;
  searchText?: string;
  categoryIcon?: IconName;
};

export type SearchPart = {
  id: string;
  slug: string;
  partNumber: string;
  title: string;
  brandName: string;
  brandSlug: string;
  categoryName: string;
  categorySlug: string;
  typeSlug?: string;
  updatedAt: string;
  nsn?: string;
  cage?: string;
  shard: number;
  searchText: string;
  seoIndexable: boolean;
  categoryIcon?: IconName;
};

export type Brand = {
  name: string;
  count: number;
  group: string;
  categories: string[];
  description: string;
  slug: string;
  aliases: string[];
  appCounts?: Record<string, number>;
  apps?: string[];
  icon?: IconName;
  logo?: string;
};

export type Category = {
  name: string;
  slug: string;
  description: string;
  count: number;
  isPrimary: boolean;
  icon?: IconName;
};

export type Industry = { id: string; name: string; slug: string; icon?: IconName };

export type Platform = {
  id: string;
  name: string;
  slug: string;
  group?: string;
  description: string;
  partCount: number;
  icon?: IconName;
};


export type CatalogMeta = {
  totalParts: number;
  totalProductParts: number;
  totalLegacyParts: number;
  totalBrands: number;
  totalPrimaryCategories: number;
  totalCategories: number;
  totalFsgCategories: number;
  totalIndustries: number;
  totalProductCategories: number;
  totalPartCategories: number;
  totalSiteCategories: number;
  totalPlatforms: number;
  totalBrandGroups: number;
  shardCount: number;
  shardSize: number;
  indexableParts?: number;
  noindexParts?: number;
  indexablePlatforms?: number;
  noindexPlatforms?: number;
  indexableBrands?: number;
  noindexBrands?: number;
  builtAt?: string;
};
export type BrandGroup = { name: string; slug: string; description?: string; icon?: IconName; brands: Brand[] };
export type SitemapItem = { label: string; href: string };
export type FooterSitemap = {
  company: SitemapItem[];
  catalogue: SitemapItem[];
  support: SitemapItem[];
  indexablePages?: SitemapItem[];
  categoriesLimit?: number;
  brandsLimit?: number;
};

export type FAQ = { question: string; answer: string };
export type Guide = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  contentStatus: "READY";
  content: string;
  publishedAt: string | null;
  howToSteps?: { name: string; text: string }[];
};

export type PartFilters = {
  q?: string;
  category?: string;
  brand?: string;
  platform?: string;
  availability?: string;
  sort?: "relevance" | "title-asc" | "brand-asc" | "newest";
  page?: number;
};

export type PartPageResult = {
  parts: SearchPart[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
  filters: PartFilters;
};

export type SiteConfig = {
  name: string;
  domain: string;
  description: string;
  language: string;
  contact: {
    salesEmail: string;
    generalEmail: string;
    phone: string;
    whatsappUrl: string;
    address: string;
    postalAddress: {
      streetAddress: string;
      addressLocality: string;
      addressRegion: string;
      postalCode: string;
      addressCountry: string;
    };
  };
};

export type AboutContent = {
  intro: string;
  focusIntro: string;
  industryIntro: string;
  focusAreas: { icon: IconName; title: string; text: string }[];
  approachIntro: string;
  approachSteps: { title: string; text: string }[];
  qualityIntro: string;
  whyItems: string[];
  closing: string;
};

export type HomeContent = {
  valueCards: { icon: IconName; title: string; body: string }[];
  processSteps: { n: string; icon: IconName; title: string; body: string }[];
  benefits: { icon: IconName; title: string; body: string }[];
  howToSteps: { name: string; text: string }[];
};
export type ServiceItem = { icon: IconName; title: string; text: string };
export type FaqSectionMeta = { key: string; label: string };
export type ChatQuickAction = { id: string; label: string };
export type SiteContent = {
  home: HomeContent;
  about: AboutContent;
  services: ServiceItem[];
  faqSections: FaqSectionMeta[];
  chatQuickActions: ChatQuickAction[];
};

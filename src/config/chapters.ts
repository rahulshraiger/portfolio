// The four Work chapters. Each has its own visual material within the shared system.
export const chapters = [
  {
    n: 1, id: 'storefronts-creative', identity: 'screens',
    title: 'Storefronts & Creative Work', titleMobile: 'Storefronts|& Creative Work',
    dek: '431+ storefronts built from scratch, the official Pop.Store profile for VidCon Anaheim 2026, and print-ready guides.',
  },
  {
    n: 2, id: 'ai-cx-product', identity: 'interface',
    title: 'AI, Customer Experience & Product', titleMobile: 'AI, Customer|Experience|& Product',
    dek: 'AI product adoption, platform evaluation, client onboarding and ambassador relationships.',
  },
  {
    n: 3, id: 'growth-operations', identity: 'data',
    title: 'Growth & Marketing Operations', titleMobile: 'Growth &|Marketing|Operations',
    dek: 'A sign-up tracker and reporting system I initiated and managed.',
  },
  {
    n: 4, id: 'before-pop-store', identity: 'archive',
    title: 'Before Pop.Store', titleMobile: 'Before|Pop.Store',
    dek: 'Social, content, campaigns and paid marketing at Colive and PropEx.ai.',
  },
] as const;
export type Chapter = (typeof chapters)[number];

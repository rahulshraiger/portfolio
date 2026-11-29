// Single source of truth for confirmed personal details.
// Only facts Rahul has confirmed belong here.
export const site = {
  url: 'https://rahul-shraiger.pages.dev',
  // Public-facing name. Change it here and it updates everywhere.
  name: 'Rahul Shraiger',
  // Documented name, shown subtly on the About page and in structured data.
  legalName: 'Rahul Kumar',
  nameLine: 'Rahul Kumar, professionally known as Rahul Shraiger.',
  handle: 'rahulshraiger',
  title: 'Customer Marketing & Ambassador Lead',
  company: 'Pop.Store',
  companyNote: 'a CommentSold company',
  location: 'India / Remote',
  positioning:
    'I work where a brand meets the people it’s for: storefronts, onboarding, campaigns and the platform experience in between.',
  email: 'rahulshraiger@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/rahulshraiger/',
    youtube: 'https://www.youtube.com/@rahulshraiger',
  },
  description:
    'Rahul Shraiger is Customer Marketing & Ambassador Lead at Pop.Store, a CommentSold company, working across customer marketing, creator commerce and platform experience.',
  // Shown on the storefront gallery only once verified against your work records.
  storefrontTotal: { label: '400+', verified: false },
} as const;

export const disciplines = [
  { id: 'customer-marketing', label: 'Customer marketing' },
  { id: 'creator-commerce', label: 'Creator commerce' },
  { id: 'platform-experience', label: 'Platform experience' },
] as const;

export const categories = [
  { id: 'storefronts', label: 'Storefronts' },
  { id: 'events', label: 'Events' },
  { id: 'real-estate', label: 'Real estate' },
  { id: 'guides', label: 'Guides' },
  { id: 'campaigns', label: 'Campaigns' },
  { id: 'product', label: 'Product' },
] as const;

export const nav = [
  { href: '/work/', label: 'Work' },
  { href: '/archive/', label: 'Archive' },
  { href: '/about/', label: 'About' },
  { href: '/contact/', label: 'Contact' },
];

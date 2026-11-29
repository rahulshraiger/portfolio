// Copy written for Rahul's review. While `approved` is false the copy shows in
// preview builds, and a production build stops with an error until it's approved.
export const principles = {
  approved: false,
  heading: 'How I work',
  items: [
    {
      statement: 'Onboarding is a service, not a checklist.',
      note: 'A habit from hospitality, and it shapes how I run concierge builds today.',
    },
    {
      statement: 'A brand should still feel like itself on someone else’s platform.',
      note: 'It’s the core of every storefront I build, whether it’s for a creator, a podcaster or a realtor.',
    },
    {
      statement: 'Know the audience before you touch the layout.',
      note: 'Making my own YouTube videos and running brand social taught me to read what people actually respond to.',
    },
  ],
};

export const aboutIntro = {
  approved: false,
  paragraphs: [
    'I’m Rahul, Customer Marketing & Ambassador Lead at Pop.Store, a CommentSold company. Most of my work happens where a brand meets its audience on a platform: building storefronts for creators and realtors, onboarding clients, and working out what makes people stay.',
    'Before Pop.Store I ran social, content and campaigns at Colive and worked on brand activations at Viral Fission. I trained in hospitality and started making YouTube videos in 2020, and both still shape how I think about service and audiences.',
    'I care about work that looks good and also does its job: guiding someone, answering their question and making the next step obvious.',
  ],
};

export const capabilities = {
  approved: false,
  groups: [
    { title: 'Customer marketing and experience', text: 'Client communication, onboarding sequences and the customer touchpoints that make a platform feel looked after.', proof: ['real-estate-concierge', 'conversion-tracking'] },
    { title: 'Creator commerce and storefront strategy', text: 'Translating a creator’s or realtor’s brand into a storefront: what to lead with, how to organise products and content, and where the calls to action go.', proof: ['storefronts', 'vidcon-anaheim-2026'] },
    { title: 'Digital experience and visual design', text: 'Layout, visual hierarchy and brand application across storefronts, microsites, print guides and social creative.', proof: ['storefronts', 'neighbourhood-guides'] },
    { title: 'Growth and conversion analysis', text: 'Tracking how offers convert, comparing plans and cohorts, and reporting what the numbers mean for the next decision.', proof: ['conversion-tracking'] },
    { title: 'Product feedback and competitive research', text: 'Testing new features hands-on, writing clear bug reports and feature requests, and comparing the experience with competitors.', proof: ['product-evaluation'] },
    { title: 'Client onboarding and operations', text: 'End-to-end onboarding, ticket management, daily reporting and escalation tracking across support, product and engineering.', proof: ['real-estate-concierge'] },
    { title: 'Content strategy and digital marketing', text: 'Social strategy, scripts, publishing calendars, community management and paid campaign support.', proof: ['colive-propex'] },
    { title: 'Ambassador programme and high-value accounts', text: 'Supporting ambassadors and high-value accounts on the platform.', proof: [], pending: 'Details pending: tell me what you can share publicly about this work.' },
  ],
};

/** Stops a production build while any draft copy is still in use. */
export function assertApproved(name: string, block: { approved: boolean }, preview: boolean) {
  if (!preview && !block.approved) {
    throw new Error(`Release blocked: "${name}" copy is still a draft. Approve it in src/config/copy.ts.`);
  }
}


export const youtube = {
  approved: false,
  text: 'I started making YouTube videos in 2020. It’s where I first learned how audiences actually behave: what makes someone click, stay and come back.',
};

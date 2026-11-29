// Preview mode shows drafts and labelled placeholders for review.
// Production (`npm run build`) hides them, and the release guard
// fails the build if any slip through.
export const isPreview = process.env.PORTFOLIO_PREVIEW === 'true' || import.meta.env.DEV;

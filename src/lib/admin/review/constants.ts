export const REVIEW_TABS = ["videos", "news", "agenda", "alerts"] as const;
export type ReviewTab = typeof REVIEW_TABS[number];
export const isReviewTab = (value: unknown): value is ReviewTab => REVIEW_TABS.some((tab) => tab === value);

/** Pending news shown at once in the review inbox (oldest beyond it wait). */
export const NEWS_REVIEW_LIMIT = 200;

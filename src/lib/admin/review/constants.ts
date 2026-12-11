export const REVIEW_TABS = ["videos", "news", "agenda", "alerts"] as const;
export type ReviewTab = typeof REVIEW_TABS[number];
export const isReviewTab = (value: unknown): value is ReviewTab => REVIEW_TABS.some((tab) => tab === value);

export const NEWS_REVIEW_PAGE_SIZE = 20;

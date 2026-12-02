export const TOPICS = {
  'architecture-decisions': {
    label: 'Architecture decisions',
    description: 'Choosing how a platform should evolve, and the trade-offs behind each choice.',
  },
  'integration-reliability': {
    label: 'Integration & reliability',
    description: 'Connecting systems, and keeping those flows observable, resilient and safe to retry.',
  },
  'applied-ai': {
    label: 'Applied AI',
    description: 'What AI agents change for e-commerce platforms and for the people who build them.',
  },
} as const;

export type TopicSlug = keyof typeof TOPICS;
export const TOPIC_SLUGS = Object.keys(TOPICS) as [TopicSlug, ...TopicSlug[]];
export const topicUrl = (slug: TopicSlug) => `/topics/${slug}/`;

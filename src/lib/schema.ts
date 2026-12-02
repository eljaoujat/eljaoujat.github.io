const SITE = 'https://eljoujat.github.io';

export const personId = `${SITE}/about/#person`;

export const person = {
  '@type': 'Person',
  '@id': personId,
  name: 'Youssef El Jaoujat',
  url: `${SITE}/about/`,
  jobTitle: 'Solution Architect',
  worksFor: { '@type': 'Organization', name: 'La Poste' },
  sameAs: ['https://github.com/eljoujat', 'https://www.linkedin.com/in/eljaoujat'],
};

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  url: `${SITE}/`,
  name: 'Youssef El Jaoujat',
  description: 'Architecture notes on e-commerce platforms, integration, performance and reliability.',
  publisher: { '@id': personId },
};

export const personSchema = { '@context': 'https://schema.org', ...person };

interface BlogPostingInput {
  url: string;
  title: string;
  description?: string;
  image: string;
  date: Date;
  updated?: Date;
  lang: 'EN' | 'FR';
}

export function blogPostingSchema({ url, title, description, image, date, updated, lang }: BlogPostingInput) {
  const iso = date.toISOString();
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    headline: title,
    description,
    image,
    datePublished: iso,
    dateModified: (updated ?? date).toISOString(),
    inLanguage: lang === 'FR' ? 'fr' : 'en',
    author: { '@id': personId },
    publisher: { '@id': personId },
    isPartOf: { '@id': `${SITE}/#website` },
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.url })),
  };
}

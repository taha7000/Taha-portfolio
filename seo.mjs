export const site = new URL('https://taha-haddad.vercel.app/');
export const portfolioName = 'Taha Haddad';
export const profession = 'Production & Mechatronics Engineer';
export const homeTitle = `${portfolioName} | ${profession}`;
export const homeDescription = "Explore Taha Haddad's engineering portfolio, professional experience and projects in automotive manufacturing, PFMEA, industrial quality, automation and digitalization.";

export const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
export const absolute = path => new URL(path, site).href;
export const casePath = project => `case-${project.slug}.html`;
export const meta = (key, value, type = 'name') => `<meta ${type}="${key}" content="${escape(value)}">`;

const personId = absolute('#person');
const websiteId = absolute('#website');
const ogImage = absolute('taha-haddad-social.jpg');
const ogAlt = 'Taha Haddad, Production & Mechatronics Engineer, with the TH Industrial Heart on a midnight navy background.';

function structured(graph) {
  return `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph
  }).replaceAll('<', '\\u003c')}</script>`;
}

function pageMetadata({ title, description, url, type, graph }) {
  const og = {
    title, description, url, type,
    site_name: `${portfolioName} | Engineering Portfolio`,
    locale: 'en_US',
    image: ogImage,
    'image:type': 'image/jpeg',
    'image:width': 1200,
    'image:height': 630,
    'image:alt': ogAlt
  };
  const twitter = { card: 'summary_large_image', title, description, image: ogImage, 'image:alt': ogAlt };
  return [
    `<title>${escape(title)}</title>`,
    meta('description', description),
    `<link rel="canonical" href="${escape(url)}">`,
    ...Object.entries(og).map(([key, value]) => meta(`og:${key}`, value, 'property')),
    ...Object.entries(twitter).map(([key, value]) => meta(`twitter:${key}`, value)),
    structured(graph)
  ].join('\n  ');
}

export function homeMetadata(verification) {
  const graph = [
    {
      '@type': 'ProfilePage', '@id': absolute('#profile'), url: site.href,
      name: homeTitle, description: homeDescription, inLanguage: 'en',
      mainEntity: { '@id': personId }, isPartOf: { '@id': websiteId }
    },
    {
      '@type': 'Person', '@id': personId, name: portfolioName, url: site.href,
      image: absolute('taha-human-portrait.webp'),
      jobTitle: 'Production Engineer',
      worksFor: { '@type': 'Organization', name: 'LEONI Mateur Sud' },
      alumniOf: [
        { '@type': 'CollegeOrUniversity', name: 'ESPRIT' },
        { '@type': 'CollegeOrUniversity', name: 'ISET Bizerte' }
      ],
      knowsAbout: [
        'Mechatronics', 'Automotive manufacturing', 'Process FMEA', 'AIAG & VDA FMEA',
        'Industrial quality', 'Industrial automation', 'Industrial digitalization'
      ],
      sameAs: ['https://www.linkedin.com/in/taha-haddad/']
    },
    {
      '@type': 'WebSite', '@id': websiteId, url: site.href,
      name: `${portfolioName} | Engineering Portfolio`,
      inLanguage: 'en', publisher: { '@id': personId }
    }
  ];
  return pageMetadata({ title: homeTitle, description: homeDescription, url: site.href, type: 'profile', graph })
    + (verification ? `\n  ${meta('google-site-verification', verification)}` : '');
}

export function caseMetadata(project) {
  const title = `${project.title} | Taha Haddad`;
  const url = absolute(casePath(project));
  const description = project.excerpt || project.description;
  const breadcrumbs = `${url}#breadcrumbs`;
  const work = `${url}#project`;
  const graph = [
    {
      '@type': 'WebPage', '@id': url, name: title, url, description, inLanguage: 'en',
      breadcrumb: { '@id': breadcrumbs }, isPartOf: { '@id': websiteId }, mainEntity: { '@id': work }
    },
    {
      '@type': 'CreativeWork', '@id': work, url, name: project.title, description,
      author: { '@type': 'Person', '@id': personId, name: portfolioName, url: site.href },
      genre: 'Engineering case study',
      about: project.domain,
      keywords: project.tools,
      ...(project.cover && { image: absolute(project.cover.src) })
    },
    {
      '@type': 'BreadcrumbList', '@id': breadcrumbs,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: site.href },
        { '@type': 'ListItem', position: 2, name: project.title, item: url }
      ]
    }
  ];
  return pageMetadata({ title, description, url, type: 'article', graph });
}

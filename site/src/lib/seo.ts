// Structured data (schema.org JSON-LD) so search engines read Nature Touch as a local landscaping business in Raipur.
// Every URL is built from `site` in astro.config.mjs, so switching to the final domain is a one-line change there.
import { company, chapters, nursery } from '../content/site';

const AREAS = ['Raipur', 'Naya Raipur (Atal Nagar)', 'Chhattisgarh']; // only places the projects show; add cities once confirmed

export function business(site: URL) {
  const u = (p: string) => new URL(p, site).href;
  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'HomeAndConstructionBusiness'],
    '@id': u('/#business'),
    name: company.short,
    legalName: company.name,
    alternateName: ['Nature Touch Landscape', 'Nature Touch Landscaping Raipur'],
    description: 'Landscape architects and garden builders in Raipur, Chhattisgarh: landscape design, garden construction, planting, lawns, water features, pools, irrigation, outdoor lighting and maintenance, with our own plant nursery.',
    url: u('/'),
    logo: u('/apple-touch-icon.png'),
    image: [u('/og/home.jpg'), u('/og/projects.jpg'), u('/og/services.jpg')],
    telephone: '+91-99935-50303',
    email: company.email,
    foundingDate: '2010',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'B-65 Geekay Mile Stone, New Rajendra Nagar, Ring Road No. 1',
      addressLocality: 'Raipur',
      addressRegion: 'Chhattisgarh',
      addressCountry: 'IN',
    },
    areaServed: AREAS.map((name) => ({ '@type': name === 'Chhattisgarh' ? 'State' : 'City', name })),
    knowsAbout: ['Landscape design', 'Landscape architecture', 'Garden design', 'Lawn installation', 'Irrigation systems', 'Water features', 'Swimming pool landscaping', 'Vertical gardens', 'Outdoor lighting', 'Farmhouse landscaping', 'Township landscaping', 'Garden maintenance'],
    contactPoint: [{ '@type': 'ContactPoint', telephone: '+91-99935-50303', contactType: 'customer service', areaServed: 'IN', availableLanguage: ['English', 'Hindi'] }],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Landscaping services',
      itemListElement: chapters.map((c) => ({
        '@type': 'OfferCatalog',
        name: c.title,
        itemListElement: c.services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, description: s.blurb, areaServed: 'Raipur' } })),
      })),
    },
    subOrganization: { '@type': 'Organization', name: 'Nature Care Nursery', url: nursery.site },
  };
}

export function website(site: URL) {
  return { '@context': 'https://schema.org', '@type': 'WebSite', '@id': new URL('/#website', site).href, name: company.short, url: new URL('/', site).href, inLanguage: 'en-IN', publisher: { '@id': new URL('/#business', site).href } };
}

export function crumbs(site: URL, trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...trail].map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: new URL(t.path, site).href })),
  };
}

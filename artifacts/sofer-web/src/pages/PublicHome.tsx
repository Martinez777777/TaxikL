import { useEffect, useState } from 'react';
import { useGetPublicContent, getGetPublicContentQueryKey } from '@workspace/api-client-react';
import type { Locale, SiteContent } from '@workspace/api-client-react';
import { ArrowDown, ArrowRight, ArrowUpRight, CarFront, Check, ChevronDown, Clock3, MapPin, Menu, ShieldCheck, Sparkles, X } from 'lucide-react';
import { SiFacebook, SiInstagram } from 'react-icons/si';

const languages: { code: Locale; name: string; flag: string }[] = [
  { code: 'sk', name: 'Slovenčina', flag: 'sk' }, { code: 'en', name: 'English', flag: 'en' },
  { code: 'de', name: 'Deutsch', flag: 'de' }, { code: 'uk', name: 'Українська', flag: 'uk' },
];
const imageFallback = '/images/kosice-chauffeur.jpg';
const loadingText: Record<Locale, string> = {
  sk: 'Pripravujeme vašu cestu',
  en: 'Preparing your journey',
  de: 'Ihre Fahrt wird vorbereitet',
  uk: 'Готуємо вашу поїздку',
};

function Flag({ code }: { code: string }) {
  return <span className={`flag flag-${code}`} aria-hidden="true"><i /><b /></span>;
}

function Meta({ content, locale }: { content: SiteContent; locale: Locale }) {
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = content.seoTitle || content.brandName;
    let socialImage: string;
    try {
      socialImage = new URL(
        content.ogImage || content.heroImage || imageFallback,
        window.location.origin,
      ).href;
    } catch {
      socialImage = new URL(imageFallback, window.location.origin).href;
    }
    const setMeta = (selector: string, attr: string, value: string) => {
      let el = document.head.querySelector(selector) as HTMLMetaElement | null;
      if (!el) { el = document.createElement('meta'); if (selector.includes('property')) el.setAttribute('property', selector.match(/"([^"]+)"/)?.[1] || ''); else el.name = selector.match(/"([^"]+)"/)?.[1] || ''; document.head.appendChild(el); }
      el.setAttribute(attr, value);
    };
    setMeta('meta[name="description"]', 'content', content.seoDescription || content.heroText);
    setMeta('meta[property="og:title"]', 'content', content.seoTitle || content.brandName);
    setMeta('meta[property="og:description"]', 'content', content.seoDescription || content.heroText);
    setMeta('meta[property="og:image"]', 'content', socialImage);
    setMeta('meta[property="og:url"]', 'content', window.location.origin + window.location.pathname);
    setMeta('meta[property="og:type"]', 'content', 'website');
    setMeta('meta[property="og:locale"]', 'content', ({ sk: 'sk_SK', en: 'en_GB', de: 'de_DE', uk: 'uk_UA' } as const)[locale]);
    setMeta('meta[name="keywords"]', 'content', content.seoKeywords || '');
    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = window.location.origin + window.location.pathname;
    setMeta('meta[name="twitter:title"]', 'content', content.seoTitle || content.brandName);
    setMeta('meta[name="twitter:description"]', 'content', content.seoDescription || content.heroText);
    setMeta('meta[name="twitter:image"]', 'content', socialImage);
    let ld = document.getElementById('business-jsonld');
    if (!ld) { ld = document.createElement('script'); ld.id = 'business-jsonld'; ld.setAttribute('type', 'application/ld+json'); document.head.appendChild(ld); }
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'LocalBusiness', name: content.brandName, description: content.seoDescription || content.heroText, ...(content.phone ? { telephone: content.phone } : {}), ...(content.email ? { email: content.email } : {}), areaServed: content.serviceArea, address: { '@type': 'PostalAddress', addressLocality: content.location, addressCountry: 'SK' }, image: socialImage });
  }, [content, locale]);
  return null;
}

function Loading({ text }: { text: string }) {
  return <main className="loading-screen"><div className="load-mark">S</div><div className="skeleton-line" /><div className="skeleton-block" /><p>{text}</p></main>;
}

export default function PublicHome() {
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = localStorage.getItem('sofer-locale');
    return saved && ['sk', 'en', 'de', 'uk'].includes(saved) ? saved as Locale : 'sk';
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const contentQuery = useGetPublicContent(locale, { query: { queryKey: getGetPublicContentQueryKey(locale) } });
  const content = contentQuery.data;
  const setLanguage = (code: Locale) => { setLocale(code); localStorage.setItem('sofer-locale', code); setMenuOpen(false); };
  if (contentQuery.isLoading) return <Loading text={loadingText[locale]} />;
  if (contentQuery.isError || !content) return <main className="public-error"><div className="eyebrow">KOŠICE · PRIVATE DRIVER</div><h1>Momentálne sa nám nedarí načítať stránku.</h1><p>Skúste to, prosím, o chvíľu znova.</p><button className="button button-dark" onClick={() => contentQuery.refetch()}>Obnoviť stránku <ArrowRight size={16} /></button></main>;
  return <div className="site-shell">
    <Meta content={content} locale={locale} />
      <div className="topline"><span><MapPin size={13} /> {content.location} · {content.topServiceLabel}</span><span><Clock3 size={13} /> {content.topAvailability}</span></div>
    <header className="site-header">
      <a className="brand" href="/" aria-label={content.brandName}><span className="brand-seal">S</span><span><strong>{content.brandName}</strong><small>{content.footerBrand}</small></span></a>
        <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'} aria-label={content.navAbout}>
          <a href="#about" onClick={() => setMenuOpen(false)}>{content.navAbout}</a><a href="#services" onClick={() => setMenuOpen(false)}>{content.navServices}</a><a href="#gallery" onClick={() => setMenuOpen(false)}>{content.navGallery}</a><a href="#contact" onClick={() => setMenuOpen(false)}>{content.navContact}</a>
      </nav>
      <div className="header-actions">
        <div className="language-switch" aria-label="Vyberte jazyk">{languages.map(lang => <button type="button" key={lang.code} className={locale === lang.code ? 'lang-button selected' : 'lang-button'} aria-label={`Jazyk: ${lang.name}`} title={lang.name} onClick={() => setLanguage(lang.code)} data-testid={`language-${lang.code}`}><Flag code={lang.flag} /><span>{lang.code.toUpperCase()}</span></button>)}</div>
          <a href={content.phone ? `tel:${content.phone.replace(/[^\d+]/g, '')}` : '#contact'} className="header-call">{content.navCall} <ArrowUpRight size={15} /></a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Zavrieť menu' : 'Otvoriť menu'}>{menuOpen ? <X /> : <Menu />}</button>
      </div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-image" style={{ backgroundImage: `url("${content.heroImage || imageFallback}")` }} />
        <div className="hero-shade" />
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="eyebrow eyebrow-light"><span className="eyebrow-rule" />{content.heroEyebrow}</div>
            <h1>{content.heroTitle}</h1><p>{content.heroText}</p>
            <div className="hero-buttons"><a className="button button-gold" href={content.phone ? `tel:${content.phone.replace(/[^\d+]/g, '')}` : '#contact'}>{content.primaryCta}<ArrowUpRight size={17} /></a><a className="button button-outline-light" href="#services">{content.secondaryCta}<ArrowDown size={15} /></a></div>
            <div className="hero-trust">{content.heroTrust.slice(0, 2).map((item, index) => <span key={item}>{index === 0 ? <ShieldCheck size={17} /> : <Check size={17} />} {item}</span>)}</div>
          </div>
          <div className="hero-caption"><span className="caption-line" /> {content.heroCaption}</div>
        </div>
      </section>

      <div className="promise-strip">{content.promiseItems.slice(0, 3).map((item, index) => <div key={item.title}><span className="promise-number">0{index + 1}</span><span>{item.title}<small>{item.description}</small></span></div>)}</div>

      <section id="about" className="section about-section">
         <div className="section-kicker"><span>{content.aboutSectionLabel}</span><span className="kicker-line" /></div>
         <div className="about-grid"><div className="about-heading"><p className="eyebrow">{content.aboutEyebrow}</p><h2>{content.aboutTitle}</h2><div className="signature">{content.aboutSignature}</div></div>
           <div className="about-copy"><p>{content.aboutText}</p></div></div>
      </section>

       <section className="benefits-band"><div className="benefits-photo" style={{ backgroundImage: `url("${content.galleryImages[0] || '/images/interior.jpg'}")` }} /><div className="benefits-content">
         <div className="section-kicker section-kicker-light"><span>{content.benefitsSectionLabel}</span><span className="kicker-line" /></div><h2>{content.benefitsTitle}</h2>
        <div className="benefit-list">{content.benefits.map((benefit, i) => <article className="benefit-row" key={`${benefit.title}-${i}`}><span className="benefit-index">0{i + 1}</span><div><h3>{benefit.title}</h3><p>{benefit.description}</p></div><ArrowUpRight size={17} /></article>)}</div>
         <div className="benefits-foot"><Sparkles size={16} /> {content.benefitFooter}</div>
      </div></section>

      <section id="services" className="section services-section">
         <div className="section-kicker"><span>{content.servicesSectionLabel}</span><span className="kicker-line" /></div>
         <div className="services-heading"><h2>{content.servicesTitle}</h2><p>{content.servicesIntro}</p></div>
        <div className="service-list">{content.services.map((service, i) => <article className="service-item" key={`${service.title}-${i}`}><span className="service-num">0{i + 1}</span><div className="service-icon">{i === 0 ? <CarFront /> : i === 1 ? <MapPin /> : <Clock3 />}</div><div className="service-description"><h3>{service.title}</h3><p>{service.description}</p></div><a href="#contact" aria-label={`Informácie: ${service.title}`}><ArrowUpRight /></a></article>)}</div>
      </section>

      <section id="gallery" className="gallery-section">
         <div className="gallery-top"><div className="section-kicker section-kicker-light"><span>{content.gallerySectionLabel}</span><span className="kicker-line" /></div><h2>{content.galleryTitle}</h2><p>{content.galleryIntro}</p></div>
        <div className="gallery-grid">
           {(content.galleryImages?.length ? content.galleryImages : ['/images/kosice-chauffeur.jpg','/images/interior.jpg','/images/airport.jpg']).slice(0, 3).map((src, i) => <figure className={`gallery-image gallery-image-${i + 1}`} key={`${src}-${i}`}><img src={src} alt={content.galleryCaptions[i] || content.brandName} loading="lazy" width="900" height="650" /><figcaption><span>0{i + 1}</span>{content.galleryCaptions[i] || content.brandName}</figcaption></figure>)}
        </div>
      </section>

       <section className="quote-band"><div className="quote-mark">“</div><blockquote>{content.closingQuote}<br /><em>{content.closingQuoteEmphasis}</em></blockquote><span className="quote-rule" /></section>

      <section className="faq-contact-wrap">
         <div className="faq-section"><div className="section-kicker"><span>{content.faqSectionLabel}</span><span className="kicker-line" /></div><h2>{content.faqTitle}</h2><div className="faq-list">{content.faqs.map((item, i) => <details key={`${item.question}-${i}`} className="faq-item"><summary>{item.question}<ChevronDown size={17} /></summary><p>{item.answer}</p></details>)}</div></div>
         <div id="contact" className="contact-card"><div className="contact-orbit" /><div className="eyebrow eyebrow-light"><span className="eyebrow-rule" />{content.contactSectionLabel}</div><h2>{content.contactTitle}</h2><p>{content.contactText}</p>{content.phone && <a className="contact-phone" href={`tel:${content.phone.replace(/[^\d+]/g, '')}`}>{content.phone}<ArrowUpRight /></a>}{content.email && <a className="contact-email" href={`mailto:${content.email}`}>{content.email}</a>}<div className="contact-divider" /><div className="contact-area"><MapPin size={16} /><span><small>{content.contactAreaLabel}</small>{content.serviceArea}</span></div><a href={`https://maps.google.com/?q=${encodeURIComponent(content.location)}`} target="_blank" rel="noreferrer" className="map-link">{content.mapLink} <ArrowRight size={15} /></a></div>
      </section>
    </main>
     <footer className="site-footer"><div className="footer-brand"><span className="brand-seal">S</span><span><strong>{content.brandName}</strong><small>{content.footerBrand}</small></span></div><p>{content.footerNote}</p><div className="footer-bottom"><span>© {new Date().getFullYear()} {content.brandName}</span><div className="social-links">{content.facebookUrl && <a href={content.facebookUrl} target="_blank" rel="noreferrer" aria-label="Facebook"><SiFacebook size={17} /></a>}{content.instagramUrl && <a href={content.instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram"><SiInstagram size={17} /></a>}<a href="/admin" className="admin-link">{content.adminLinkLabel}</a></div><span>{content.location}</span></div></footer>
  </div>;
}

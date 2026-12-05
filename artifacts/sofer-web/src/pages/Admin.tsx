import { useEffect, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from 'wouter';
import { ArrowLeft, Check, ChevronDown, CircleAlert, Eye, EyeOff, Globe2, ImagePlus, KeyRound, LogOut, Save, ShieldCheck } from 'lucide-react';
import { getGetAdminContentQueryKey, getGetAdminSessionQueryKey, getGetPublicContentQueryKey, useAdminLogin, useAdminLogout, useChangeAdminPassword, useGetAdminContent, useGetAdminSession, useSaveAdminContent } from '@workspace/api-client-react';
import type { ContentBundle, Locale, SiteContent } from '@workspace/api-client-react';

const languageOptions: { code: Locale; label: string; labelNative: string; flag: string }[] = [
  { code: 'sk', label: 'Slovak', labelNative: 'Slovenčina', flag: 'sk' },
  { code: 'en', label: 'English', labelNative: 'English', flag: 'en' },
  { code: 'de', label: 'German', labelNative: 'Deutsch', flag: 'de' },
  { code: 'uk', label: 'Ukrainian', labelNative: 'Українська', flag: 'uk' },
];
const fieldGroups: { title: string; note: string; fields: (keyof SiteContent)[] }[] = [
  { title: 'Značka a úvod', note: 'Prvý dojem a hlavné posolstvo služby.', fields: ['brandName', 'location', 'topServiceLabel', 'topAvailability', 'heroEyebrow', 'heroTitle', 'heroText', 'heroImage', 'primaryCta', 'secondaryCta', 'heroCaption', 'heroTrust'] },
  { title: 'Navigácia a úvodné sľuby', note: 'Krátke nápisy zobrazené naprieč stránkou.', fields: ['navAbout', 'navServices', 'navGallery', 'navContact', 'navCall', 'promiseItems'] },
  { title: 'O službe', note: 'Predstavte svoj prístup a skúsenosti.', fields: ['aboutSectionLabel', 'aboutEyebrow', 'aboutTitle', 'aboutText', 'aboutSignature'] },
  { title: 'Výhody', note: 'Dôvody, pre ktoré si klienti vyberajú osobného vodiča.', fields: ['benefitsSectionLabel', 'benefitsTitle', 'benefits', 'benefitFooter'] },
  { title: 'Služby', note: 'Popíšte dostupné typy jázd.', fields: ['servicesSectionLabel', 'servicesTitle', 'servicesIntro', 'services'] },
  { title: 'Galéria', note: 'URL obrázkov vozidla a atmosféry služby.', fields: ['gallerySectionLabel', 'galleryTitle', 'galleryIntro', 'galleryCaptions', 'galleryImages'] },
  { title: 'Záverečný citát', note: 'Upravte krátky záverečný odkaz na stránke.', fields: ['closingQuote', 'closingQuoteEmphasis'] },
  { title: 'Kontakt a oblasť', note: 'Kontaktné údaje a oblasť, ktorú obsluhujete.', fields: ['contactSectionLabel', 'contactTitle', 'contactText', 'phone', 'email', 'contactAreaLabel', 'serviceArea', 'mapLink'] },
  { title: 'Časté otázky', note: 'Odpovede na otázky pred prvou jazdou.', fields: ['faqSectionLabel', 'faqTitle', 'faqs'] },
  { title: 'Pätička a sociálne siete', note: 'Záverečná poznámka a profily služby.', fields: ['footerBrand', 'footerNote', 'adminLinkLabel', 'facebookUrl', 'instagramUrl'] },
  { title: 'SEO a zdieľanie', note: 'Názov a opis pre vyhľadávanie a náhľad pri zdieľaní.', fields: ['seoTitle', 'seoDescription', 'seoKeywords', 'ogImage'] },
];
const labels: Record<string, string> = {
  brandName: 'Názov služby', location: 'Mesto / sídlo', heroEyebrow: 'Krátky nadpis', heroTitle: 'Hlavný nadpis', heroText: 'Úvodný text', heroImage: 'URL hlavného obrázka',
  topServiceLabel: 'Označenie služby', topAvailability: 'Dostupnosť', navAbout: 'Odkaz: O službe', navServices: 'Odkaz: Služby', navGallery: 'Odkaz: Galéria', navContact: 'Odkaz: Kontakt', navCall: 'Odkaz: Zavolať',
  heroCaption: 'Text pod úvodom', heroTrust: 'Krátke výhody v úvode', aboutSectionLabel: 'Označenie sekcie O službe', aboutEyebrow: 'Krátky nadpis O službe', aboutSignature: 'Podpis pod nadpisom',
  primaryCta: 'Hlavné tlačidlo', secondaryCta: 'Vedľajšie tlačidlo', aboutTitle: 'Nadpis „O službe“', aboutText: 'Text „O službe“',
  benefitsSectionLabel: 'Označenie sekcie Výhody', benefitsTitle: 'Nadpis výhod', benefits: 'Výhody', benefitFooter: 'Poznámka pod výhodami', promiseItems: 'Krátke prísľuby služby',
  servicesSectionLabel: 'Označenie sekcie Služby', servicesTitle: 'Nadpis služieb', servicesIntro: 'Úvod k ponuke služieb', services: 'Ponuka služieb',
  gallerySectionLabel: 'Označenie sekcie Galéria', galleryTitle: 'Nadpis galérie', galleryIntro: 'Úvod galérie', galleryCaptions: 'Popisy fotografií', galleryImages: 'Obrázky galérie',
  closingQuote: 'Záverečný citát', closingQuoteEmphasis: 'Zvýraznená časť citátu', contactSectionLabel: 'Označenie kontaktnej sekcie', contactTitle: 'Nadpis kontaktu', contactText: 'Text kontaktu', contactAreaLabel: 'Označenie oblasti', mapLink: 'Odkaz na mapu', phone: 'Telefón', email: 'E-mail',
  serviceArea: 'Oblasť služby', faqSectionLabel: 'Označenie sekcie otázok', faqTitle: 'Nadpis FAQ', faqs: 'Otázky a odpovede', footerBrand: 'Označenie značky v pätičke', footerNote: 'Poznámka v pätičke', adminLinkLabel: 'Odkaz do administrácie',
  seoTitle: 'SEO názov', seoDescription: 'SEO opis', seoKeywords: 'SEO kľúčové slová (oddeľte čiarkou)', ogImage: 'URL obrázka pre zdieľanie',
  facebookUrl: 'Facebook URL', instagramUrl: 'Instagram URL', title: 'Názov', description: 'Opis', question: 'Otázka', answer: 'Odpoveď',
};
const imageUrl = (s: string) => /image|obráz|galérie/i.test(s);

function LoginScreen({ onLogin, pending, error }: { onLogin: (password: string) => void; pending: boolean; error: string }) {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  return <main className="admin-login-page"><div className="login-art"><div className="login-art-image" /><span className="login-vertical">PRIVATE DRIVER · KOŠICE</span><div className="login-quote"><span className="eyebrow eyebrow-light">SÚKROMNÁ ZÓNA</span><h2>Každá cesta<br /><em>začína dôverou.</em></h2><p>Správa obsahu vašej služby osobného vodiča.</p></div></div><div className="login-panel"><Link href="/" className="login-back"><ArrowLeft size={15} /> Späť na web</Link><div className="login-lock"><ShieldCheck /></div><p className="eyebrow">ADMINISTRÁCIA</p><h1>Vitajte späť.</h1><p className="login-intro">Prihláste sa pre úpravu webovej stránky a informácií o službe.</p><form onSubmit={e => { e.preventDefault(); onLogin(password); }} className="admin-form"><label htmlFor="admin-password">Administrátorské heslo</label><div className="password-field"><input id="admin-password" type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required data-testid="input-admin-password" placeholder="Zadajte heslo" /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Skryť heslo' : 'Zobraziť heslo'}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{error && <p className="form-error"><CircleAlert size={16} />{error}</p>}<button className="button button-dark admin-submit" disabled={pending}>{pending ? 'Prihlasujem…' : 'Prihlásiť sa'}<ArrowLeft className="arrow-forward" size={16} /></button></form><p className="login-foot"><ShieldCheck size={14} /> Zabezpečené prihlásenie vlastníka stránky</p></div></main>;
}

function LoadingAdmin() {
  return <div className="admin-loading"><div className="load-mark">S</div><div className="admin-load-lines"><span /><span /><span /></div><p>Načítavam bezpečnú správu…</p></div>;
}

export default function Admin() {
  const queryClient = useQueryClient();
  const session = useGetAdminSession({ query: { queryKey: getGetAdminSessionQueryKey(), retry: false } });
  const login = useAdminLogin();
  const logout = useAdminLogout();
  const contentQuery = useGetAdminContent({ query: { queryKey: getGetAdminContentQueryKey(), enabled: !!session.data?.authenticated } });
  const save = useSaveAdminContent();
  const changePassword = useChangeAdminPassword();
  const [bundle, setBundle] = useState<ContentBundle | null>(null);
  const [activeLocale, setActiveLocale] = useState<Locale>('sk');
  const [expanded, setExpanded] = useState('Značka a úvod');
  const [notice, setNotice] = useState('');
  const [loginError, setLoginError] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    const previousTitle = document.title;
    const robots = document.head.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    const previousRobots = robots?.content;
    const adminRobots = robots ?? document.createElement('meta');
    adminRobots.name = 'robots';
    adminRobots.content = 'noindex, nofollow';
    if (!robots) document.head.appendChild(adminRobots);
    document.title = 'Administrácia | Osobný šofér';
    return () => {
      document.title = previousTitle;
      if (previousRobots !== undefined) adminRobots.content = previousRobots;
      else adminRobots.remove();
    };
  }, []);

  useEffect(() => { if (contentQuery.data) setBundle(contentQuery.data); }, [contentQuery.data]);
  const changeField = (field: keyof SiteContent, value: unknown) => setBundle(prev => prev ? { ...prev, [activeLocale]: { ...prev[activeLocale], [field]: value } } : prev);
  const setArrayValue = (field: 'benefits' | 'services' | 'faqs' | 'promiseItems', index: number, key: string, value: string) => {
    const current = [...(bundle?.[activeLocale][field] || [])] as unknown as Record<string, string>[];
    current[index] = { ...current[index], [key]: value };
    changeField(field, current);
  };
  const addItem = (field: 'benefits' | 'services' | 'faqs' | 'promiseItems') => {
    const current = [...(bundle?.[activeLocale][field] || [])];
    current.push(field === 'faqs' ? { question: '', answer: '' } : { title: '', description: '' });
    changeField(field, current);
  };
  const removeItem = (field: 'benefits' | 'services' | 'faqs' | 'promiseItems' | 'galleryImages', index: number) => {
    const current = [...(bundle?.[activeLocale][field] || [])];
    current.splice(index, 1);
    changeField(field, current);
  };
  const setTextListValue = (field: 'heroTrust' | 'galleryCaptions', index: number, value: string) => {
    changeField(field, bundle?.[activeLocale][field].map((item, i) => i === index ? value : item) || []);
  };
  const addTextListItem = (field: 'heroTrust' | 'galleryCaptions') => {
    changeField(field, [...bundle?.[activeLocale][field] || [], '']);
  };
  const removeTextListItem = (field: 'heroTrust' | 'galleryCaptions', index: number) => {
    changeField(field, bundle?.[activeLocale][field].filter((_, i) => i !== index) || []);
  };
  const handleLogin = (password: string) => {
    setLoginError('');
    login.mutate({ data: { password } }, {
      onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: getGetAdminSessionQueryKey() }); await queryClient.invalidateQueries({ queryKey: getGetAdminContentQueryKey() }); },
      onError: () => setLoginError('Heslo sa nepodarilo overiť. Skontrolujte ho a skúste znova.'),
    });
  };
  const saveContent = () => {
    if (!bundle) return;
    setNotice('');
    save.mutate({ data: bundle }, { onSuccess: async saved => {
      setBundle(saved);
      await queryClient.invalidateQueries({ queryKey: getGetAdminContentQueryKey() });
      for (const lang of languageOptions) await queryClient.invalidateQueries({ queryKey: getGetPublicContentQueryKey(lang.code) });
      setNotice('Zmeny sú uložené a zverejnené.');
    } });
  };
  const doLogout = () => logout.mutate(undefined, { onSuccess: async () => {
    setBundle(null); await queryClient.invalidateQueries({ queryKey: getGetAdminSessionQueryKey() }); await queryClient.removeQueries({ queryKey: getGetAdminContentQueryKey() });
  } });
  const doPasswordChange = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setPasswordError('');
    changePassword.mutate({ data: { currentPassword, newPassword } }, { onSuccess: async () => {
      setCurrentPassword(''); setNewPassword(''); setPasswordError('Heslo bolo úspešne zmenené.'); await queryClient.invalidateQueries({ queryKey: getGetAdminSessionQueryKey() });
    }, onError: () => setPasswordError('Heslo sa nepodarilo zmeniť. Overte aktuálne heslo a skúste znova.') });
  };

  if (session.isLoading) return <LoadingAdmin />;
  if (!session.data?.authenticated) return <LoginScreen onLogin={handleLogin} pending={login.isPending} error={loginError || (session.isError ? 'Prihlásenie nie je dostupné. Skúste obnoviť stránku.' : '')} />;
  if (contentQuery.isLoading || !bundle && !contentQuery.isError) return <LoadingAdmin />;
  if (contentQuery.isError || !bundle) return <main className="admin-failure"><CircleAlert /><h1>Obsah sa nenačítal</h1><p>Skontrolujte pripojenie a načítajte editor znova.</p><button className="button button-dark" onClick={() => contentQuery.refetch()}>Skúsiť znova</button></main>;
  const content = bundle[activeLocale] ?? bundle.sk;
  return <div className="admin-shell">
    <aside className="admin-sidebar"><Link href="/" className="brand admin-brand"><span className="brand-seal">S</span><span><strong>{content.brandName || 'Osobný šofér'}</strong><small>CONTENT STUDIO</small></span></Link><div className="sidebar-section-label">SPRÁVA STRÁNKY</div><a href="#editor" className="sidebar-current"><Globe2 size={17} /> Obsah webu <span className="sidebar-dot" /></a><a href="#security" className="sidebar-item"><KeyRound size={17} /> Zabezpečenie</a><div className="sidebar-bottom"><div className="secure-note"><ShieldCheck size={17} /><span>Bezpečná správa<small>Zmeny sa zverejnia po uložení.</small></span></div><button className="sidebar-logout" onClick={doLogout} disabled={logout.isPending}><LogOut size={16} />{logout.isPending ? 'Odhlasujem…' : 'Odhlásiť sa'}</button></div></aside>
    <div className="admin-main">
      <header className="admin-topbar"><Link href="/" className="admin-back-link"><ArrowLeft size={15} /> Zobraziť web</Link><div className="admin-status"><span className="status-dot" /> Stránka je online <span className="topbar-divider" /> {content.brandName}</div></header>
      <main className="admin-content" id="editor">
         <div className="admin-title-row"><div><p className="eyebrow">CONTENT STUDIO / KOŠICE</p><h1>Vaša stránka,<br /><em>vaše slová.</em></h1><p className="admin-intro">Upravte texty, obrázky a informácie pre každý jazyk. Po uložení sa zmeny okamžite prejavia na webe.</p></div><button className="button button-dark save-top" onClick={saveContent} disabled={save.isPending || session.data.passwordChangeRequired}><Save size={16} />{save.isPending ? 'Ukladám…' : 'Uložiť zmeny'}</button></div>
         <div className="language-tabs" role="tablist" aria-label="Jazyk obsahu">{languageOptions.map(lang => <button key={lang.code} role="tab" aria-selected={activeLocale === lang.code} onClick={() => { setActiveLocale(lang.code); setNotice(''); }} className={activeLocale === lang.code ? 'admin-language active' : 'admin-language'} data-testid={`admin-language-${lang.code}`}><span className={`flag flag-${lang.flag}`} aria-hidden="true"><i /><b /></span><span>{lang.labelNative}</span></button>)}</div>
        <div className="editing-language"><span className="editing-indicator" /> Upravujete: <strong>{languageOptions.find(l => l.code === activeLocale)?.label}</strong> <span className="editing-separator">·</span> Ostatné jazyky zostanú nezmenené.</div>
         {session.data.passwordChangeRequired && <div className="admin-error"><CircleAlert size={17} />Pred úpravou webu zmeňte dočasné heslo v časti <a href="#security">Zabezpečenie</a>.</div>}
        {notice && <div className="save-notice"><Check size={16} />{notice}</div>}
        {save.isError && <div className="admin-error"><CircleAlert size={17} />Zmeny sa nepodarilo uložiť. Skontrolujte pripojenie a skúste znova.</div>}
        <div className="editor-sections">{fieldGroups.map((group, gi) => <section className="editor-section" key={group.title}><button className="editor-section-head" onClick={() => setExpanded(expanded === group.title ? '' : group.title)} aria-expanded={expanded === group.title}><span className="section-step">0{gi + 1}</span><span className="section-heading-wrap"><strong>{group.title}</strong><small>{group.note}</small></span><ChevronDown size={18} className={expanded === group.title ? 'chevron-open' : ''} /></button>
          {expanded === group.title && <div className="editor-fields">
            {group.fields.map(field => {
              const value = content[field];
              if (field === 'benefits' || field === 'services' || field === 'faqs' || field === 'promiseItems') {
                const list = Array.isArray(value) ? (value as { title?: string; description?: string; question?: string; answer?: string }[]) : [];
                return <div className="field-wide" key={field}><div className="array-label"><label>{labels[field]}</label><button type="button" className="add-row" onClick={() => addItem(field)}><ImagePlus size={15} />Pridať položku</button></div>{list.map((item, index) => <div className="repeat-row" key={`${field}-${index}`}><div className="repeat-num">0{index + 1}</div><div className="repeat-fields">{Object.entries(item ?? {}).map(([key, v]) => <label key={key} className="input-label">{labels[key] || key}<input value={v || ''} onChange={e => setArrayValue(field, index, key, e.target.value)} data-testid={`input-${field}-${index}-${key}`} /></label>)}</div><button type="button" className="remove-row" onClick={() => removeItem(field, index)} aria-label={`Odstrániť položku ${index + 1}`}>×</button></div>)}</div>;
              }
              if (field === 'heroTrust' || field === 'galleryCaptions') {
                const list = Array.isArray(value) ? (value as string[]) : [];
                return <div className="field-wide" key={field}><div className="array-label"><label>{labels[field]}</label><button type="button" className="add-row" onClick={() => addTextListItem(field)}><ImagePlus size={15} />Pridať text</button></div>{list.map((text, index) => <div className="image-url-row" key={`${field}-${index}`}><label className="input-label">{labels[field]} {index + 1}<input value={text ?? ''} onChange={e => setTextListValue(field, index, e.target.value)} data-testid={`input-${field}-${index}`} /></label><button type="button" className="remove-row" onClick={() => removeTextListItem(field, index)} aria-label={`Odstrániť položku ${index + 1}`}>×</button></div>)}</div>;
              }
              if (field === 'galleryImages') {
                const list = Array.isArray(value) ? (value as string[]) : [];
                return <div className="field-wide" key={field}><div className="array-label"><label>{labels[field]}</label><button type="button" className="add-row" onClick={() => changeField('galleryImages', [...list, ''])}><ImagePlus size={15} />Pridať obrázok</button></div>{list.map((url, index) => <div className="image-url-row" key={`${url}-${index}`}><div className="image-preview" style={{ backgroundImage: url ? `url("${url}")` : undefined }}>{!url && <ImagePlus size={18} />}</div><label className="input-label">URL obrázka {index + 1}<input value={url ?? ''} onChange={e => changeField('galleryImages', list.map((item, i) => i === index ? e.target.value : item))} placeholder="/images/..." data-testid={`input-gallery-image-${index}`} /></label><button type="button" className="remove-row" onClick={() => removeItem('galleryImages', index)} aria-label={`Odstrániť obrázok ${index + 1}`}>×</button></div>)}</div>;
              }
              const stringValue = String(value ?? '');
              const longText = ['heroTitle', 'heroText', 'aboutText', 'contactText', 'seoDescription'].includes(field);
              return <label className={`input-label ${longText || field === 'heroImage' || field === 'ogImage' ? 'field-wide' : ''}`} key={field}>{labels[field]}{imageUrl(field) && stringValue && <span className="url-preview" style={{ backgroundImage: `url("${stringValue}")` }} />}{longText ? <textarea rows={field.endsWith('Text') || field === 'aboutText' ? 4 : 2} value={stringValue} onChange={e => changeField(field, e.target.value)} data-testid={`input-${field}`} /> : <input value={stringValue} onChange={e => changeField(field, e.target.value)} data-testid={`input-${field}`} />}</label>;
            })}
          </div>}</section>)}</div>
        <section id="security" className="security-section"><div className="security-icon"><KeyRound size={20} /></div><div className="security-copy"><p className="eyebrow">ZABEZPEČENIE ÚČTU</p><h2>Zmena hesla</h2><p>Odporúčame používať jedinečné heslo s minimálne 8 znakmi.</p></div><form className="password-change-form" onSubmit={doPasswordChange}><label className="input-label">Aktuálne heslo<input type="password" autoComplete="current-password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required data-testid="input-current-password" /></label><label className="input-label">Nové heslo<input type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={e => setNewPassword(e.target.value)} required data-testid="input-new-password" /></label>{passwordError && <p className={changePassword.isError ? 'form-error' : 'save-notice'}>{passwordError}</p>}{session.data.passwordChangeRequired && <p className="password-required"><CircleAlert size={15} /> Pred pokračovaním zmeňte dočasné heslo.</p>}<button className="button button-dark" disabled={changePassword.isPending}>{changePassword.isPending ? 'Mením heslo…' : 'Zmeniť heslo'}<ArrowLeft className="arrow-forward" size={15} /></button></form></section>
        <footer className="admin-footer"><span>Content Studio · {content.brandName}</span><a href="#editor">Späť na začiatok ↑</a></footer>
      </main>
    </div>
  </div>;
}

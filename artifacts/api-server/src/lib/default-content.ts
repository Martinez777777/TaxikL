import type { ContentBundle } from "@workspace/api-zod";

const sharedImages = {
  hero: "/images/kosice-chauffeur.jpg",
  gallery: [
    "/images/kosice-chauffeur.jpg",
    "/images/interior.jpg",
    "/images/airport.jpg",
  ],
};

export const defaultContent: ContentBundle = {
  sk: {
    brandName: "OSOBNÝ ŠOFÉR",
    location: "Košice a celé Slovensko",
    topServiceLabel: "Súkromný vodič",
    topAvailability: "Na objednávku, každý deň",
    navAbout: "O mne",
    navServices: "Služby",
    navGallery: "Vozidlo",
    navContact: "Kontakt",
    navCall: "Zavolať",
    heroEyebrow: "Súkromná doprava podľa vašich predstáv",
    heroTitle: "Cestujte pokojne. O zvyšok sa postarám.",
    heroText:
      "Osobný šofér v Košiciach pre letiskové transfery, pracovné stretnutia aj dôležité chvíle. Spoľahlivo, diskrétne a bez zbytočného stresu.",
    heroImage: sharedImages.hero,
    primaryCta: "Dohodnúť jazdu",
    secondaryCta: "Spoznajte službu",
    heroCaption: "KOŠICE A CESTY ZA HRANICE",
    heroTrust: ["Osobný prístup", "Dochvíľnosť bez kompromisov"],
    aboutTitle: "Viac než len cesta z bodu A do bodu B",
    aboutText:
      "Každá jazda má svoj dôvod. Či už vás čaká let, pracovný program alebo večer, ktorý si chcete užiť bez starostí o dopravu, postarám sa o pohodlnú cestu a osobný prístup od prvého kontaktu až po cieľ.",
    aboutSectionLabel: "01 / O SLUŽBE",
    aboutEyebrow: "VIAC NEŽ PRESUN",
    aboutSignature: "Váš vodič v Košiciach",
    benefitsTitle: "Istota na každej ceste",
    benefitsSectionLabel: "02 / PREČO SO MNOU",
    benefitFooter: "Malé detaily, ktoré robia cestu príjemnou.",
    promiseItems: [
      { title: "Vždy včas.", description: "Čas vášho odchodu rešpektujem." },
      { title: "Vždy diskrétne.", description: "Vaše súkromie zostáva súkromím." },
      { title: "Vždy pohodlne.", description: "Príjemná cesta od prvého kilometra." },
    ],
    benefits: [
      {
        title: "Spoľahlivý čas",
        description:
          "Čas odchodu plánujeme vopred, s ohľadom na trasu aj aktuálnu situáciu.",
      },
      {
        title: "Osobný prístup",
        description:
          "Jazda sa prispôsobí vášmu programu, nie naopak. Všetky detaily dohodneme vopred.",
      },
      {
        title: "Súkromie a pohodlie",
        description:
          "Pokojné prostredie a diskrétny prístup počas celej cesty.",
      },
    ],
    servicesTitle: "Služby pre vaše plány",
    servicesSectionLabel: "03 / CESTUJTE PO SVOJOM",
    servicesIntro:
      "Každú jazdu plánujem osobne. Cenu a detaily si dohodneme vopred.",
    services: [
      {
        title: "Šofér podľa hodiny",
        description:
          "Flexibilná doprava s vodičom počas pracovného dňa, podujatia alebo súkromného programu.",
      },
      {
        title: "Letiskový transfer",
        description:
          "Odvoz z Košíc na letisko alebo vyzdvihnutie po prílete, s dohodnutým časom a miestom.",
      },
      {
        title: "Firemná doprava",
        description:
          "Pohodlný presun na stretnutia, konferencie, služobné cesty aj návštevy klientov.",
      },
      {
        title: "Medzimestské jazdy",
        description:
          "Priame spojenie z Košíc do miest na Slovensku aj v zahraničí.",
      },
    ],
    galleryTitle: "Cesta v pohodlí",
    gallerySectionLabel: "04 / VOZIDLO",
    galleryIntro: "Čistý, pohodlný priestor. Pokoj, ktorý si zaslúžite.",
    galleryCaptions: [
      "Mesto, ktoré poznám",
      "Pohodlie na každom kilometri",
      "Cesta bez starostí",
    ],
    galleryImages: sharedImages.gallery,
    closingQuote: "Nie je dôležité len to, kam idete.",
    closingQuoteEmphasis: "Dôležité je, ako sa tam cítite.",
    contactTitle: "Naplánujme vašu jazdu",
    contactText:
      "Napíšte mi alebo zavolajte a spolu prejdeme miesto vyzdvihnutia, čas aj vaše požiadavky.",
    faqSectionLabel: "05 / DOBRÉ VEDIEŤ",
    contactSectionLabel: "06 / SPOJME SA",
    contactAreaLabel: "OBLASŤ SLUŽBY",
    mapLink: "Pozrieť oblasť",
    phone: "",
    email: "",
    serviceArea: "Košice, východné Slovensko a jazdy po dohode",
    faqTitle: "Časté otázky",
    faqs: [
      {
        question: "Ako si môžem objednať jazdu?",
        answer:
          "Kontaktujte ma telefonicky alebo e-mailom. Dohodneme si trasu, čas, miesto vyzdvihnutia a ostatné detaily.",
      },
      {
        question: "Ponúkate aj jazdy mimo Košíc?",
        answer:
          "Áno. Jazdy na Slovensko aj do zahraničia je možné dohodnúť vopred.",
      },
      {
        question: "Dá sa objednať šofér na viac hodín?",
        answer:
          "Áno, službu šoféra podľa hodiny si môžete naplánovať na pracovný aj súkromný program.",
      },
    ],
    footerNote: "Bezpečne, pohodlne a podľa vašich predstáv.",
    footerBrand: "SÚKROMNÝ VODIČ · KOŠICE",
    adminLinkLabel: "Správa",
    seoTitle: "Osobný šofér Košice | VIP jazdy a transfery",
    seoDescription:
      "Osobný a VIP šofér v Košiciach. Letiskové transfery, šofér na hodiny aj firemná doprava na Slovensku a v zahraničí.",
    seoKeywords:
      "osobný šofér Košice, VIP šofér, šofér na hodiny, letiskový transfer Košice, súkromná doprava",
    ogImage: sharedImages.hero,
    facebookUrl: "",
    instagramUrl: "",
  },
  en: {
    brandName: "PERSONAL CHAUFFEUR",
    location: "Košice and across Slovakia",
    topServiceLabel: "Private chauffeur",
    topAvailability: "By arrangement, every day",
    navAbout: "About",
    navServices: "Services",
    navGallery: "The car",
    navContact: "Contact",
    navCall: "Call now",
    heroEyebrow: "Private travel, planned around you",
    heroTitle: "Travel with ease. Leave the details to me.",
    heroText:
      "A personal chauffeur in Košice for airport transfers, business meetings, and the moments that matter. Reliable, discreet, and thoughtfully planned.",
    heroImage: sharedImages.hero,
    primaryCta: "Arrange a ride",
    secondaryCta: "Discover the service",
    heroCaption: "KOŠICE AND JOURNEYS BEYOND",
    heroTrust: ["Personal attention", "Punctuality without compromise"],
    aboutTitle: "More than a ride from A to B",
    aboutText:
      "Every journey has a reason. Whether you have a flight to catch, a full day of meetings, or an evening to enjoy, I take care of the journey with personal attention from your first message to arrival.",
    aboutSectionLabel: "01 / ABOUT THE SERVICE",
    aboutEyebrow: "MORE THAN A RIDE",
    aboutSignature: "Your driver in Košice",
    benefitsTitle: "Confidence on every journey",
    benefitsSectionLabel: "02 / WHY TRAVEL WITH ME",
    benefitFooter: "Small details that make the journey.",
    promiseItems: [
      { title: "Always on time.", description: "Your departure time matters." },
      { title: "Always discreet.", description: "Your privacy stays private." },
      { title: "Always comfortable.", description: "A pleasant ride from the first mile." },
    ],
    benefits: [
      {
        title: "Reliable timing",
        description:
          "We plan your departure in advance, taking the route and current conditions into account.",
      },
      {
        title: "A personal approach",
        description:
          "Your ride works around your schedule. We agree every detail beforehand.",
      },
      {
        title: "Privacy and comfort",
        description:
          "A calm environment and discreet service throughout your journey.",
      },
    ],
    servicesTitle: "Journeys that fit your plans",
    servicesSectionLabel: "03 / TRAVEL YOUR WAY",
    servicesIntro:
      "Every ride is planned personally. We agree on the price and details in advance.",
    services: [
      {
        title: "Chauffeur by the hour",
        description:
          "Flexible driver service for a workday, event, or private itinerary.",
      },
      {
        title: "Airport transfer",
        description:
          "A ride from Košice to the airport or a scheduled pickup after landing.",
      },
      {
        title: "Business travel",
        description:
          "Comfortable transport to meetings, conferences, business trips, and client visits.",
      },
      {
        title: "Intercity journeys",
        description:
          "Direct travel from Košice to destinations across Slovakia and abroad.",
      },
    ],
    galleryTitle: "Travel in comfort",
    gallerySectionLabel: "04 / THE CAR",
    galleryIntro: "A clean, comfortable space. The calm you deserve.",
    galleryCaptions: [
      "A city I know",
      "Comfort every mile",
      "A journey without worry",
    ],
    galleryImages: sharedImages.gallery,
    closingQuote: "It is not only about where you are going.",
    closingQuoteEmphasis: "It is how you feel along the way.",
    contactTitle: "Let's plan your journey",
    contactText:
      "Call or message me and we will arrange your pickup, timing, and any special requirements.",
    faqSectionLabel: "05 / GOOD TO KNOW",
    contactSectionLabel: "06 / LET'S CONNECT",
    contactAreaLabel: "SERVICE AREA",
    mapLink: "View service area",
    phone: "",
    email: "",
    serviceArea: "Košice, eastern Slovakia, and journeys by arrangement",
    faqTitle: "Frequently asked questions",
    faqs: [
      {
        question: "How can I book a ride?",
        answer:
          "Get in touch by phone or email. We will agree on the route, pickup time, location, and any other details.",
      },
      {
        question: "Do you travel outside Košice?",
        answer:
          "Yes. Journeys across Slovakia and abroad can be arranged in advance.",
      },
      {
        question: "Can I book a chauffeur for several hours?",
        answer:
          "Yes. Hourly chauffeur service can be arranged for both business and personal plans.",
      },
    ],
    footerNote: "Safe, comfortable travel, arranged around you.",
    footerBrand: "PRIVATE CHAUFFEUR · KOŠICE",
    adminLinkLabel: "Admin",
    seoTitle: "Personal Chauffeur in Košice | VIP Transfers",
    seoDescription:
      "Personal chauffeur in Košice for airport transfers, hourly bookings, and business travel across Slovakia and beyond.",
    seoKeywords:
      "personal chauffeur Košice, VIP driver, hourly chauffeur, Košice airport transfer, private transport",
    ogImage: sharedImages.hero,
    facebookUrl: "",
    instagramUrl: "",
  },
  de: {
    brandName: "PERSÖNLICHER CHAUFFEUR",
    location: "Košice und die ganze Slowakei",
    topServiceLabel: "Privater Chauffeur",
    topAvailability: "Täglich nach Vereinbarung",
    navAbout: "Über mich",
    navServices: "Leistungen",
    navGallery: "Fahrzeug",
    navContact: "Kontakt",
    navCall: "Anrufen",
    heroEyebrow: "Private Fahrten, ganz nach Ihrem Plan",
    heroTitle: "Entspannt reisen. Um den Rest kümmere ich mich.",
    heroText:
      "Persönlicher Chauffeur in Košice für Flughafentransfers, Geschäftstermine und besondere Anlässe. Zuverlässig, diskret und sorgfältig geplant.",
    heroImage: sharedImages.hero,
    primaryCta: "Fahrt anfragen",
    secondaryCta: "Service entdecken",
    heroCaption: "KOŠICE UND FAHRTEN ÜBER DIE GRENZE",
    heroTrust: ["Persönlicher Service", "Pünktlichkeit ohne Kompromisse"],
    aboutTitle: "Mehr als eine Fahrt von A nach B",
    aboutText:
      "Jede Fahrt hat ihren Grund. Ob ein Flug, ein voller Geschäftstag oder ein Abend ohne Sorgen um die Heimfahrt – ich begleite Sie persönlich vom ersten Kontakt bis zum Ziel.",
    aboutSectionLabel: "01 / ÜBER DEN SERVICE",
    aboutEyebrow: "MEHR ALS NUR EINE FAHRT",
    aboutSignature: "Ihr Fahrer in Košice",
    benefitsTitle: "Sicher unterwegs",
    benefitsSectionLabel: "02 / DARUM MIT MIR",
    benefitFooter: "Kleine Details, die jede Fahrt angenehmer machen.",
    promiseItems: [
      { title: "Immer pünktlich.", description: "Ihre Abfahrtszeit zählt." },
      { title: "Immer diskret.", description: "Ihre Privatsphäre bleibt privat." },
      { title: "Immer komfortabel.", description: "Angenehm unterwegs ab dem ersten Kilometer." },
    ],
    benefits: [
      {
        title: "Zuverlässige Planung",
        description:
          "Wir planen die Abfahrt im Voraus und berücksichtigen Strecke und Verkehrslage.",
      },
      {
        title: "Persönlicher Service",
        description:
          "Die Fahrt richtet sich nach Ihrem Zeitplan. Alle Einzelheiten klären wir vorab.",
      },
      {
        title: "Diskretion und Komfort",
        description:
          "Eine entspannte Atmosphäre und diskreter Service während der gesamten Fahrt.",
      },
    ],
    servicesTitle: "Fahrten nach Ihren Plänen",
    servicesSectionLabel: "03 / REISEN NACH IHREM PLAN",
    servicesIntro:
      "Jede Fahrt plane ich persönlich. Preis und Einzelheiten vereinbaren wir im Voraus.",
    services: [
      {
        title: "Chauffeur stundenweise",
        description:
          "Flexibler Fahrservice für einen Arbeitstag, eine Veranstaltung oder private Termine.",
      },
      {
        title: "Flughafentransfer",
        description:
          "Fahrt von Košice zum Flughafen oder Abholung nach der Landung.",
      },
      {
        title: "Geschäftsfahrten",
        description:
          "Komfortable Fahrten zu Meetings, Konferenzen, Geschäftsreisen und Kundenterminen.",
      },
      {
        title: "Städteübergreifende Fahrten",
        description:
          "Direktverbindungen von Košice zu Zielen in der Slowakei und im Ausland.",
      },
    ],
    galleryTitle: "Komfortabel unterwegs",
    gallerySectionLabel: "04 / FAHRZEUG",
    galleryIntro: "Ein sauberer, komfortabler Raum. Die Ruhe, die Sie verdienen.",
    galleryCaptions: [
      "Eine Stadt, die ich kenne",
      "Komfort auf jedem Kilometer",
      "Sorglos unterwegs",
    ],
    galleryImages: sharedImages.gallery,
    closingQuote: "Es zählt nicht nur, wohin Sie fahren.",
    closingQuoteEmphasis: "Sondern auch, wie Sie sich unterwegs fühlen.",
    contactTitle: "Planen wir Ihre Fahrt",
    contactText:
      "Rufen Sie an oder schreiben Sie mir. Abholort, Zeit und Ihre Wünsche besprechen wir gemeinsam.",
    faqSectionLabel: "05 / GUT ZU WISSEN",
    contactSectionLabel: "06 / KONTAKTIEREN SIE MICH",
    contactAreaLabel: "SERVICEGEBIET",
    mapLink: "Gebiet ansehen",
    phone: "",
    email: "",
    serviceArea: "Košice, Ostslowakei und Fahrten nach Vereinbarung",
    faqTitle: "Häufige Fragen",
    faqs: [
      {
        question: "Wie kann ich eine Fahrt buchen?",
        answer:
          "Kontaktieren Sie mich telefonisch oder per E-Mail. Wir vereinbaren Strecke, Abholzeit und alle weiteren Details.",
      },
      {
        question: "Fahren Sie auch außerhalb von Košice?",
        answer:
          "Ja. Fahrten in der Slowakei und ins Ausland können im Voraus vereinbart werden.",
      },
      {
        question: "Kann ich einen Chauffeur für mehrere Stunden buchen?",
        answer:
          "Ja. Ein stundenweiser Chauffeurservice lässt sich für geschäftliche und private Termine planen.",
      },
    ],
    footerNote: "Sicher und komfortabel, ganz nach Ihrem Plan.",
    footerBrand: "PRIVATER CHAUFFEUR · KOŠICE",
    adminLinkLabel: "Verwaltung",
    seoTitle: "Persönlicher Chauffeur in Košice | VIP Transfer",
    seoDescription:
      "Persönlicher Chauffeur in Košice für Flughafentransfers, stundenweise Buchungen und Geschäftsfahrten in der Slowakei.",
    seoKeywords:
      "persönlicher Chauffeur Košice, VIP Fahrer, Chauffeur stundenweise, Flughafentransfer Košice, Privatfahrt",
    ogImage: sharedImages.hero,
    facebookUrl: "",
    instagramUrl: "",
  },
  uk: {
    brandName: "ОСОБИСТИЙ ВОДІЙ",
    location: "Кошице та вся Словаччина",
    topServiceLabel: "Приватний водій",
    topAvailability: "Щодня за домовленістю",
    navAbout: "Про мене",
    navServices: "Послуги",
    navGallery: "Автомобіль",
    navContact: "Контакти",
    navCall: "Зателефонувати",
    heroEyebrow: "Приватні поїздки за вашим планом",
    heroTitle: "Подорожуйте спокійно. Про решту подбаю я.",
    heroText:
      "Особистий водій у Кошице для трансферів до аеропорту, ділових зустрічей і важливих подій. Надійно, конфіденційно та з увагою до деталей.",
    heroImage: sharedImages.hero,
    primaryCta: "Замовити поїздку",
    secondaryCta: "Дізнатися про послугу",
    heroCaption: "КОШИЦЕ ТА ПОЇЗДКИ ЗА КОРДОН",
    heroTrust: ["Особистий підхід", "Пунктуальність без компромісів"],
    aboutTitle: "Більше, ніж дорога з пункту А до пункту Б",
    aboutText:
      "У кожної поїздки є своя мета. Незалежно від того, чи ви поспішаєте на рейс, маєте насичений робочий день або плануєте вечір, я подбаю про комфортну дорогу та особистий сервіс від першого звернення до прибуття.",
    aboutSectionLabel: "01 / ПРО ПОСЛУГУ",
    aboutEyebrow: "БІЛЬШЕ, НІЖ ПРОСТО ПОЇЗДКА",
    aboutSignature: "Ваш водій у Кошицях",
    benefitsTitle: "Впевненість у кожній поїздці",
    benefitsSectionLabel: "02 / ЧОМУ ЗІ МНОЮ",
    benefitFooter: "Невеликі деталі, що роблять поїздку приємною.",
    promiseItems: [
      { title: "Завжди вчасно.", description: "Час вашого виїзду важливий." },
      { title: "Завжди конфіденційно.", description: "Ваша приватність залишається приватною." },
      { title: "Завжди комфортно.", description: "Приємна поїздка від першого кілометра." },
    ],
    benefits: [
      {
        title: "Надійний час",
        description:
          "Заздалегідь плануємо виїзд з урахуванням маршруту та дорожньої ситуації.",
      },
      {
        title: "Особистий підхід",
        description:
          "Поїздка підлаштовується під ваш розклад. Усі деталі погоджуємо заздалегідь.",
      },
      {
        title: "Приватність і комфорт",
        description:
          "Спокійна атмосфера та конфіденційний сервіс протягом усієї дороги.",
      },
    ],
    servicesTitle: "Послуги для ваших планів",
    servicesSectionLabel: "03 / ПОДОРОЖУЙТЕ ПО-СВОЄМУ",
    servicesIntro:
      "Кожну поїздку планую особисто. Ціну та деталі погодимо заздалегідь.",
    services: [
      {
        title: "Водій погодинно",
        description:
          "Гнучкий сервіс водія для робочого дня, заходу або особистих справ.",
      },
      {
        title: "Трансфер до аеропорту",
        description:
          "Поїздка з Кошице до аеропорту або зустріч після прильоту у погоджений час.",
      },
      {
        title: "Ділові поїздки",
        description:
          "Комфортний транспорт на зустрічі, конференції, відрядження та до клієнтів.",
      },
      {
        title: "Міжміські поїздки",
        description:
          "Прямі поїздки з Кошице до міст Словаччини та за кордоном.",
      },
    ],
    galleryTitle: "Подорожуйте з комфортом",
    gallerySectionLabel: "04 / АВТОМОБІЛЬ",
    galleryIntro: "Чистий, комфортний простір. Спокій, на який ви заслуговуєте.",
    galleryCaptions: [
      "Місто, яке я знаю",
      "Комфорт на кожному кілометрі",
      "Подорож без турбот",
    ],
    galleryImages: sharedImages.gallery,
    closingQuote: "Важливо не лише те, куди ви прямуєте.",
    closingQuoteEmphasis: "Важливо, як ви почуваєтеся в дорозі.",
    contactTitle: "Сплануймо вашу поїздку",
    contactText:
      "Зателефонуйте або напишіть мені — разом узгодимо місце, час і ваші побажання.",
    faqSectionLabel: "05 / ВАРТО ЗНАТИ",
    contactSectionLabel: "06 / ЗВ’ЯЖІМОСЯ",
    contactAreaLabel: "ЗОНА ОБСЛУГОВУВАННЯ",
    mapLink: "Переглянути район",
    phone: "",
    email: "",
    serviceArea: "Кошице, східна Словаччина та поїздки за домовленістю",
    faqTitle: "Поширені запитання",
    faqs: [
      {
        question: "Як замовити поїздку?",
        answer:
          "Зв'яжіться зі мною телефоном або електронною поштою. Узгодимо маршрут, час, місце посадки та інші деталі.",
      },
      {
        question: "Чи здійснюєте поїздки за межі Кошице?",
        answer:
          "Так. Поїздки по Словаччині та за кордон можна погодити заздалегідь.",
      },
      {
        question: "Чи можна замовити водія на кілька годин?",
        answer:
          "Так. Погодинну послугу водія можна замовити для робочих і особистих планів.",
      },
    ],
    footerNote: "Безпечно та комфортно — за вашим планом.",
    footerBrand: "ПРИВАТНИЙ ВОДІЙ · КОШИЦЕ",
    adminLinkLabel: "Адміністрування",
    seoTitle: "Особистий водій у Кошице | VIP трансфер",
    seoDescription:
      "Особистий водій у Кошице: трансфери до аеропорту, погодинне замовлення та ділові поїздки по Словаччині.",
    seoKeywords:
      "особистий водій Кошице, VIP водій, водій погодинно, трансфер аеропорт Кошице, приватний трансфер",
    ogImage: sharedImages.hero,
    facebookUrl: "",
    instagramUrl: "",
  },
};

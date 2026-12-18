// Discipline hierarchy (OECD-like top-level fields) with subfields.
// Each entry: id, parent, fa, en, icon, keywordsFa, keywordsEn, description{fa,en}
export const disciplines = [
  { id: "natural-sciences", parent: null, fa: "علوم طبیعی", en: "Natural sciences", icon: "telescope",
    desc: { fa: "فیزیک، شیمی، زیست‌شناسی و علوم زمین.", en: "Physics, chemistry, biology and earth sciences." },
    keywordsFa: ["علوم پایه", "زیست‌شناسی", "فیزیک", "شیمی"], keywordsEn: ["natural science", "biology", "physics", "chemistry"] },
  { id: "physics", parent: "natural-sciences", fa: "فیزیک", en: "Physical sciences", icon: "zap", keywordsFa: ["فیزیک"], keywordsEn: ["physics"] },
  { id: "chemistry", parent: "natural-sciences", fa: "شیمی", en: "Chemical sciences", icon: "layers", keywordsFa: ["شیمی"], keywordsEn: ["chemistry"] },
  { id: "biology", parent: "natural-sciences", fa: "زیست‌شناسی", en: "Biological sciences", icon: "leaf", keywordsFa: ["زیست‌شناسی", "ژنتیک"], keywordsEn: ["biology", "genetics"] },
  { id: "earth-sciences", parent: "natural-sciences", fa: "علوم زمین", en: "Earth sciences", icon: "earth", keywordsFa: ["زمین‌شناسی"], keywordsEn: ["earth science", "geology"] },

  { id: "engineering", parent: null, fa: "مهندسی و فناوری", en: "Engineering and technology", icon: "cog",
    desc: { fa: "هوش مصنوعی، فناوری اطلاعات، انرژی، مواد و مهندسی.", en: "AI, information technology, energy, materials and engineering." },
    keywordsFa: ["مهندسی", "فناوری"], keywordsEn: ["engineering", "technology"] },
  { id: "ai", parent: "engineering", fa: "هوش مصنوعی", en: "Artificial intelligence", icon: "brain-circuit",
    keywordsFa: ["هوش مصنوعی", "یادگیری ماشین", "بینایی ماشین"], keywordsEn: ["artificial intelligence", "AI", "machine learning", "ML", "computer vision"] },
  { id: "it", parent: "engineering", fa: "فناوری اطلاعات", en: "Information technology", icon: "monitor",
    keywordsFa: ["فناوری اطلاعات", "داده"], keywordsEn: ["information technology", "data"] },
  { id: "energy", parent: "engineering", fa: "انرژی", en: "Energy", icon: "zap",
    keywordsFa: ["انرژی", "انرژی تجدیدپذیر", "خورشیدی", "بادی"], keywordsEn: ["energy", "renewable energy", "solar", "wind"] },
  { id: "materials", parent: "engineering", fa: "مواد و متالورژی", en: "Materials engineering", icon: "layers",
    keywordsFa: ["مواد", "زیست‌سازگار"], keywordsEn: ["materials", "biocompatible"] },
  { id: "robotics", parent: "engineering", fa: "رباتیک و مکاترونیک", en: "Robotics and mechatronics", icon: "cog",
    keywordsFa: ["رباتیک", "ربات"], keywordsEn: ["robotics", "robots"] },
  { id: "civil", parent: "engineering", fa: "مهندسی عمران", en: "Civil engineering", icon: "building-2",
    keywordsFa: ["عمران", "ساختمان", "حمل‌ونقل"], keywordsEn: ["civil engineering", "buildings", "transport"] },

  { id: "medical", parent: null, fa: "علوم پزشکی و سلامت", en: "Medical and health sciences", icon: "heart-pulse",
    desc: { fa: "سلامت عمومی، سلامت روان، پزشکی بالینی و علوم اعصاب.", en: "Public health, mental health, clinical medicine and neuroscience." },
    keywordsFa: ["پزشکی", "سلامت"], keywordsEn: ["medicine", "health"] },
  { id: "clinical", parent: "medical", fa: "پزشکی بالینی", en: "Clinical medicine", icon: "heart-pulse", keywordsFa: ["بالینی", "تشخیص"], keywordsEn: ["clinical", "diagnosis"] },
  { id: "public-health", parent: "medical", fa: "سلامت عمومی", en: "Public health", icon: "heart-pulse", keywordsFa: ["سلامت عمومی", "بهداشت"], keywordsEn: ["public health"] },
  { id: "mental-health", parent: "medical", fa: "سلامت روان", en: "Mental health", icon: "heart-pulse", keywordsFa: ["سلامت روان", "اضطراب", "خواب"], keywordsEn: ["mental health", "anxiety", "sleep"] },
  { id: "neuroscience", parent: "medical", fa: "علوم اعصاب", en: "Neuroscience", icon: "brain-circuit", keywordsFa: ["اعصاب", "مغز"], keywordsEn: ["neuroscience", "brain"] },

  { id: "agricultural", parent: null, fa: "علوم کشاورزی و دامپزشکی", en: "Agricultural and veterinary sciences", icon: "leaf",
    desc: { fa: "زراعت، دامپزشکی و امنیت غذایی.", en: "Agronomy, veterinary science and food security." },
    keywordsFa: ["کشاورزی", "دامپزشکی"], keywordsEn: ["agriculture", "veterinary"] },
  { id: "agronomy", parent: "agricultural", fa: "زراعت و علوم گیاهی", en: "Agronomy", icon: "leaf", keywordsFa: ["زراعت", "گیاه"], keywordsEn: ["agronomy", "crops"] },
  { id: "veterinary", parent: "agricultural", fa: "دامپزشکی", en: "Veterinary sciences", icon: "leaf", keywordsFa: ["دامپزشکی"], keywordsEn: ["veterinary"] },

  { id: "social", parent: null, fa: "علوم اجتماعی", en: "Social sciences", icon: "network",
    desc: { fa: "آموزش، روان‌شناسی، جامعه‌شناسی، اقتصاد، مدیریت، حقوق و رسانه.", en: "Education, psychology, sociology, economics, management, law and media." },
    keywordsFa: ["علوم اجتماعی", "جامعه"], keywordsEn: ["social sciences", "society"] },
  { id: "education", parent: "social", fa: "علوم تربیتی و آموزش", en: "Educational sciences", icon: "graduation-cap",
    keywordsFa: ["علوم تربیتی", "آموزش", "یادگیری"], keywordsEn: ["educational sciences", "education", "learning"] },
  { id: "psychology", parent: "social", fa: "روان‌شناسی", en: "Psychology", icon: "brain-circuit", keywordsFa: ["روان‌شناسی"], keywordsEn: ["psychology"] },
  { id: "sociology", parent: "social", fa: "جامعه‌شناسی", en: "Sociology", icon: "users", keywordsFa: ["جامعه‌شناسی"], keywordsEn: ["sociology"] },
  { id: "economics", parent: "social", fa: "اقتصاد", en: "Economics", icon: "banknote", keywordsFa: ["اقتصاد"], keywordsEn: ["economics"] },
  { id: "management", parent: "social", fa: "مدیریت", en: "Management", icon: "briefcase-business", keywordsFa: ["مدیریت"], keywordsEn: ["management"] },
  { id: "law", parent: "social", fa: "حقوق", en: "Law", icon: "scale", keywordsFa: ["حقوق"], keywordsEn: ["law"] },
  { id: "media", parent: "social", fa: "رسانه و ارتباطات", en: "Media and communications", icon: "message-square",
    keywordsFa: ["رسانه", "رسانه‌های دیجیتال", "ارتباطات", "سواد رسانه‌ای"], keywordsEn: ["media", "digital media", "communications", "media literacy"] },

  { id: "humanities", parent: null, fa: "علوم انسانی و هنر", en: "Humanities and the arts", icon: "book-open",
    desc: { fa: "الهیات، فلسفه، تاریخ، زبان و ادبیات و مطالعات فرهنگی.", en: "Theology, philosophy, history, literature and cultural studies." },
    keywordsFa: ["علوم انسانی", "هنر"], keywordsEn: ["humanities", "arts"] },
  { id: "theology", parent: "humanities", fa: "الهیات و مطالعات دینی", en: "Theology and religious studies", icon: "book-open",
    keywordsFa: ["الهیات", "دین", "تربیت دینی"], keywordsEn: ["theology", "religion", "religious studies", "religious education"] },
  { id: "philosophy", parent: "humanities", fa: "فلسفه", en: "Philosophy", icon: "book-open", keywordsFa: ["فلسفه"], keywordsEn: ["philosophy"] },
  { id: "history", parent: "humanities", fa: "تاریخ", en: "History", icon: "landmark", keywordsFa: ["تاریخ"], keywordsEn: ["history"] },
  { id: "literature", parent: "humanities", fa: "زبان و ادبیات", en: "Languages and literature", icon: "book-open", keywordsFa: ["ادبیات", "زبان"], keywordsEn: ["literature", "language"] },
  { id: "cultural-studies", parent: "humanities", fa: "مطالعات فرهنگی", en: "Cultural studies", icon: "users", keywordsFa: ["مطالعات فرهنگی"], keywordsEn: ["cultural studies"] },

  { id: "basic", parent: null, fa: "علوم پایه", en: "Basic sciences", icon: "layers",
    desc: { fa: "ریاضیات، آمار و علوم داده.", en: "Mathematics, statistics and data science." },
    keywordsFa: ["ریاضی", "آمار", "علوم پایه"], keywordsEn: ["mathematics", "statistics", "basic sciences"] },
  { id: "mathematics", parent: "basic", fa: "ریاضیات", en: "Mathematics", icon: "layers", keywordsFa: ["ریاضی"], keywordsEn: ["mathematics"] },
  { id: "statistics", parent: "basic", fa: "آمار", en: "Statistics", icon: "layers", keywordsFa: ["آمار"], keywordsEn: ["statistics"] },

  { id: "environment", parent: null, fa: "محیط زیست و انرژی", en: "Environment and energy", icon: "earth",
    desc: { fa: "محیط زیست، تغییر اقلیم، آب و انرژی پایدار.", en: "Environment, climate change, water and sustainable energy." },
    keywordsFa: ["محیط زیست", "تغییر اقلیم", "آب", "انرژی"], keywordsEn: ["environment", "climate change", "water", "energy"] },
  { id: "climate", parent: "environment", fa: "تغییر اقلیم", en: "Climate change", icon: "earth", keywordsFa: ["تغییر اقلیم", "اقلیم"], keywordsEn: ["climate change", "climate"] },
  { id: "water", parent: "environment", fa: "آب", en: "Water", icon: "earth", keywordsFa: ["آب", "مدیریت آب"], keywordsEn: ["water", "water management"] },
  { id: "sustainability", parent: "environment", fa: "پایداری و انرژی تجدیدپذیر", en: "Sustainability and renewable energy", icon: "leaf",
    keywordsFa: ["پایداری", "انرژی تجدیدپذیر", "خورشیدی"], keywordsEn: ["sustainability", "renewable energy", "solar"] },

  { id: "interdisciplinary", parent: null, fa: "مطالعات میان‌رشته‌ای", en: "Interdisciplinary studies", icon: "network",
    desc: { fa: "موضوعات ترکیبی مانند آموزش و رسانه یا هوش مصنوعی و سلامت.", en: "Combined topics such as education and media or AI and health." },
    keywordsFa: ["میان‌رشته‌ای"], keywordsEn: ["interdisciplinary"] },
];

export const disciplineById = Object.fromEntries(disciplines.map((d) => [d.id, d]));
export const topDisciplines = disciplines.filter((d) => !d.parent);
export const childrenOf = (id) => disciplines.filter((d) => d.parent === id);
export const disciplineLabel = (id, lang = "fa") => disciplineById[id]?.[lang] || id || "—";

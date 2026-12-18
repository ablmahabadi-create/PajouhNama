// All organizations below are FICTIONAL examples created for UI testing.
// They are not real funders, universities or government bodies.
const site = (id) => `https://example.org/pajouhnama/organizations/${id}`;

export const organizations = [
  {
    id: "org-fa-edu", fa: "بنیاد فرضی آموزش", en: "Fictional Education Foundation", abbr: "FEF", country: "ir", city: { fa: "تهران", en: "Tehran" },
    type: "funder", roles: ["funder", "publisher"], fields: ["education", "social", "media"],
    desc: { fa: "بنیاد خیالی نمونه برای آزمایش فرصت‌های پژوهشی حوزه آموزش و یادگیری. تمام فراخوان‌های آن ساختگی است.", en: "A fictional foundation used to test research opportunities in education and learning. All its calls are invented." },
    website: site("fef"), email: "info@example.org", language: "fa",
  },
  {
    id: "org-ir-science", fa: "بنیاد نمونه پژوهش ایران", en: "Sample Research Foundation of Iran", abbr: "SRFI", country: "ir", city: { fa: "تهران", en: "Tehran" },
    type: "funder", roles: ["funder"], fields: ["basic", "engineering", "medical", "environment"],
    desc: { fa: "نهاد فرضی برای نمایش گرنت‌های عمومی و پایان‌نامه‌ای.", en: "Fictional body for demonstrating general and thesis grants." },
    website: site("srfi"), email: "grants@example.org", language: "fa",
  },
  {
    id: "org-ir-tech", fa: "مرکز نوآوری فرضی تهران", en: "Fictional Tehran Innovation Center", abbr: "FTIC", country: "ir", city: { fa: "تهران", en: "Tehran" },
    type: "research-institute", roles: ["commissioner", "host"], fields: ["ai", "it", "robotics", "energy"],
    desc: { fa: "مرکز فرضی سفارش‌دهنده پروژه‌های فناورانه و میزبان نمونه.", en: "Fictional commissioner of technology projects and sample host." },
    website: site("ftic"), email: "projects@example.org", language: "fa",
  },
  {
    id: "org-ir-city", fa: "شهرداری نمونه (فرضی)", en: "Sample Municipality (fictional)", abbr: "SM", country: "ir", city: { fa: "شهر نمونه", en: "Sample City" },
    type: "government", roles: ["commissioner"], fields: ["civil", "environment", "water", "sustainability"],
    desc: { fa: "نهاد شهری فرضی با نیازهای پژوهشی بدون بودجه اعلام‌شده.", en: "Fictional municipal body with research needs without stated funding." },
    website: site("sm"), email: "research@example.org", language: "fa",
  },
  {
    id: "org-eu-digital", fa: "کنسرسیوم فرضی آموزش دیجیتال اروپا", en: "Fictional European Digital Learning Consortium", abbr: "FEDLC", country: "eu", city: { fa: "بروکسل", en: "Brussels" },
    type: "consortium", roles: ["funder", "program-manager", "publisher"], fields: ["education", "media", "ai"],
    desc: { fa: "کنسرسیوم خیالی که برنامه چندموضوعی یادگیری دیجیتال را مدیریت می‌کند.", en: "Fictional consortium managing a multi-topic digital learning programme." },
    website: site("fedlc"), email: "calls@example.org", language: "en",
  },
  {
    id: "org-de-energy", fa: "بنیاد فرضی انرژی پایدار آلمان", en: "Fictional German Sustainable Energy Foundation", abbr: "F-GSEF", country: "de", city: { fa: "برلین", en: "Berlin" },
    type: "funder", roles: ["funder", "publisher"], fields: ["energy", "sustainability", "engineering"],
    desc: { fa: "بنیاد خیالی برای فرصت‌های انرژی تجدیدپذیر و شبکه هوشمند.", en: "Fictional foundation for renewable energy and smart grid opportunities." },
    website: site("fgsef"), email: "office@example.org", language: "en",
  },
  {
    id: "org-gb-health", fa: "شورای فرضی سلامت روان بریتانیا", en: "Fictional UK Mental Health Council", abbr: "FUKMHC", country: "gb", city: { fa: "لندن", en: "London" },
    type: "funder", roles: ["funder", "host"], fields: ["mental-health", "psychology", "medical"],
    desc: { fa: "شورای خیالی پژوهش سلامت روان و خواب دانشجویان.", en: "Fictional council for student mental health and sleep research." },
    website: site("fukmhc"), email: "research@example.org", language: "en",
  },
  {
    id: "org-fr-climate", fa: "مؤسسه فرضی اقلیم فرانسه", en: "Fictional French Climate Institute", abbr: "FFCI", country: "fr", city: { fa: "پاریس", en: "Paris" },
    type: "research-institute", roles: ["funder", "commissioner"], fields: ["climate", "earth-sciences", "sustainability"],
    desc: { fa: "مؤسسه خیالی پژوهش تغییر اقلیم و مدل‌سازی کوهستانی.", en: "Fictional institute for climate change and mountain modelling research." },
    website: site("ffci"), email: "calls@example.org", language: "en",
  },
  {
    id: "org-ca-water", fa: "شبکه فرضی پژوهش آب کانادا", en: "Fictional Canadian Water Research Network", abbr: "FCWRN", country: "ca", city: { fa: "تورنتو", en: "Toronto" },
    type: "consortium", roles: ["funder", "program-manager"], fields: ["water", "environment", "civil"],
    desc: { fa: "شبکه خیالی پژوهش آب و زیرساخت.", en: "Fictional water and infrastructure research network." },
    website: site("fcwrn"), email: "network@example.org", language: "en",
  },
  {
    id: "org-au-research", fa: "صندوق فرضی پژوهش استرالیا", en: "Fictional Australian Research Fund", abbr: "FARF", country: "au", city: { fa: "سیدنی", en: "Sydney" },
    type: "funder", roles: ["funder"], fields: ["agricultural", "water", "environment", "education"],
    desc: { fa: "صندوق خیالی گرنت‌های موضوعی و سفر پژوهشی.", en: "Fictional fund for thematic grants and research travel." },
    website: site("farf"), email: "grants@example.org", language: "en",
  },
  {
    id: "org-jp-robotics", fa: "بنیاد فرضی رباتیک ژاپن", en: "Fictional Japan Robotics Foundation", abbr: "FJRF", country: "jp", city: { fa: "توکیو", en: "Tokyo" },
    type: "funder", roles: ["funder", "host"], fields: ["robotics", "ai"],
    desc: { fa: "بنیاد خیالی پژوهش رباتیک امداد و بینایی ماشین.", en: "Fictional foundation for rescue robotics and computer vision." },
    website: site("fjrf"), email: "lab@example.org", language: "en",
  },
  {
    id: "org-ch-mountain", fa: "مرکز فرضی پژوهش کوهستان سوئیس", en: "Fictional Swiss Mountain Research Center", abbr: "FSMRC", country: "ch", city: { fa: "زوریخ", en: "Zürich" },
    type: "university", roles: ["host", "publisher", "funder"], fields: ["climate", "earth-sciences", "environment"],
    desc: { fa: "مرکز خیالی میزبان فرصت‌های مطالعاتی و رساله.", en: "Fictional center hosting fellowships and doctoral research." },
    website: site("fsmrc"), email: "host@example.org", language: "en",
  },
  {
    id: "org-nl-solar", fa: "بنیاد فرضی انرژی خورشیدی هلند", en: "Fictional Dutch Solar Energy Foundation", abbr: "FDSEF", country: "nl", city: { fa: "دلفت", en: "Delft" },
    type: "funder", roles: ["funder", "commissioner"], fields: ["energy", "sustainability", "ai"],
    desc: { fa: "بنیاد خیالی گرنت آغاز پژوهش و پایان‌نامه کارشناسی ارشد.", en: "Fictional foundation for starter grants and master's thesis support." },
    website: site("fdsef"), email: "grants@example.org", language: "en",
  },
  {
    id: "org-us-ai", fa: "بنیاد فرضی هوش مصنوعی آمریکا", en: "Fictional US AI Foundation", abbr: "FUSAI", country: "us", city: { fa: "بوستون", en: "Boston" },
    type: "funder", roles: ["funder", "publisher"], fields: ["ai", "clinical", "neuroscience"],
    desc: { fa: "بنیاد خیالی پژوهش هوش مصنوعی و سلامت.", en: "Fictional foundation for AI and health research." },
    website: site("fusai"), email: "awards@example.org", language: "en",
  },
  {
    id: "org-cn-materials", fa: "مؤسسه فرضی مواد چین", en: "Fictional China Materials Institute", abbr: "FCMI", country: "cn", city: { fa: "پکن", en: "Beijing" },
    type: "research-institute", roles: ["funder", "host"], fields: ["materials", "energy", "engineering"],
    desc: { fa: "مؤسسه خیالی فرصت‌های مواد و زیرساخت محاسباتی.", en: "Fictional institute for materials calls and computing access." },
    website: site("fcmi"), email: "program@example.org", language: "en",
  },
  {
    id: "org-kr-ai", fa: "مرکز فرضی هوش مصنوعی کره", en: "Fictional Korea AI Center", abbr: "FKAC", country: "kr", city: { fa: "سئول", en: "Seoul" },
    type: "research-institute", roles: ["funder", "commissioner"], fields: ["ai", "it", "robotics"],
    desc: { fa: "مرکز خیالی پروژه‌های پژوهش مشترک صنعت و دانشگاه.", en: "Fictional center for industry–university joint research projects." },
    website: site("fkac"), email: "joint@example.org", language: "en",
  },
  {
    id: "org-tr-quake", fa: "بنیاد فرضی پژوهش زلزله ترکیه", en: "Fictional Türkiye Earthquake Research Foundation", abbr: "FTERF", country: "tr", city: { fa: "استانبول", en: "Istanbul" },
    type: "funder", roles: ["funder"], fields: ["civil", "earth-sciences", "environment"],
    desc: { fa: "بنیاد خیالی پژوهش مقاوم‌سازی و مدیریت بحران.", en: "Fictional foundation for seismic resilience and disaster research." },
    website: site("fterf"), email: "research@example.org", language: "en",
  },
  {
    id: "org-in-health", fa: "بنیاد فرضی سلامت عمومی هند", en: "Fictional India Public Health Foundation", abbr: "FIAPHF", country: "in", city: { fa: "دهلی نو", en: "New Delhi" },
    type: "funder", roles: ["funder", "host"], fields: ["public-health", "medical", "ai"],
    desc: { fa: "بنیاد خیالی سلامت عمومی و فناوری سلامت.", en: "Fictional foundation for public health and health technology." },
    website: site("fiaphf"), email: "health@example.org", language: "en",
  },
  {
    id: "org-za-energy", fa: "شورای فرضی پژوهش انرژی آفریقای جنوبی", en: "Fictional South Africa Energy Research Council", abbr: "FSAERC", country: "za", city: { fa: "کیپ‌تاون", en: "Cape Town" },
    type: "funder", roles: ["funder", "publisher"], fields: ["energy", "sustainability", "public-health"],
    desc: { fa: "شورای خیالی پژوهش انرژی و توسعه پایدار.", en: "Fictional council for energy and sustainable development research." },
    website: site("fsaerc"), email: "calls@example.org", language: "en",
  },
  {
    id: "org-se-mobility", fa: "مؤسسه فرضی تحرک سوئد", en: "Fictional Sweden Mobility Institute", abbr: "FSAMI", country: "se", city: { fa: "استکهلم", en: "Stockholm" },
    type: "research-institute", roles: ["funder", "commissioner"], fields: ["civil", "sustainability", "it"],
    desc: { fa: "مؤسسه خیالی حمل‌ونقل پایدار و شهر هوشمند.", en: "Fictional institute for sustainable transport and smart cities." },
    website: site("fsami"), email: "mobility@example.org", language: "en",
  },
  {
    id: "org-university-sample", fa: "دانشگاه نمونه (فرضی)", en: "Sample University (fictional)", abbr: "SU", country: "ir", city: { fa: "تهران", en: "Tehran" },
    type: "university", roles: ["host", "publisher"], fields: ["education", "engineering", "social", "basic"],
    desc: { fa: "دانشگاه خیالی میزبان نمونه برای سناریوهای نیازمند میزبان دانشگاهی.", en: "Fictional sample host university for scenarios requiring an academic host." },
    website: site("su"), email: "research@example.org", language: "fa",
  },
  {
    id: "org-br-agri", fa: "مرکز فرضی کشاورزی برزیل", en: "Fictional Brazil Agricultural Center", abbr: "FBAC", country: "br", city: { fa: "سائوپائولو", en: "São Paulo" },
    type: "research-institute", roles: ["funder", "host"], fields: ["agronomy", "agricultural", "climate"],
    desc: { fa: "مرکز خیالی پژوهش کشاورزی پایدار و اقلیم.", en: "Fictional center for sustainable agriculture and climate research." },
    website: site("fbac"), email: "agri@example.org", language: "en",
  },
];

export const organizationById = Object.fromEntries(organizations.map((o) => [o.id, o]));
export const ORG_TYPES = {
  funder: { fa: "حامی مالی", en: "Funder" },
  commissioner: { fa: "سفارش‌دهنده", en: "Commissioner" },
  "program-manager": { fa: "مدیر برنامه", en: "Program manager" },
  host: { fa: "میزبان", en: "Host" },
  publisher: { fa: "منتشرکننده", en: "Publisher" },
  university: { fa: "دانشگاه", en: "University" },
  "research-institute": { fa: "پژوهشگاه / مؤسسه پژوهشی", en: "Research institute" },
  government: { fa: "سازمان دولتی", en: "Government body" },
  ngo: { fa: "سازمان غیردولتی", en: "NGO" },
  company: { fa: "شرکت", en: "Company" },
  consortium: { fa: "کنسرسیوم", en: "Consortium" },
};
export const ORG_ROLES = {
  funder: { fa: "حامی مالی", en: "Funder" },
  commissioner: { fa: "سفارش‌دهنده", en: "Commissioner" },
  "program-manager": { fa: "مدیر برنامه", en: "Program manager" },
  host: { fa: "میزبان", en: "Host" },
  publisher: { fa: "منتشرکننده", en: "Publisher" },
};

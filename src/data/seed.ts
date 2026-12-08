import type {
  Article,
  AudioBriefing,
  DistrictWeather,
  GovtRecruitmentPortal,
  GovtScheme,
  Language,
  LocalAd,
  LocalJob,
  SaheiIssue,
  SportsMatch,
  SportsStory,
  SubscriptionPlanId,
} from "@/types/news";

export const SEED_ARTICLES: Article[] = [
  {
    id: "art-1",
    slug: "itlf-denounces-attacks-kuki-zo-council-leadership",
    district: "churachandpur",
    category: "cso-desk",
    cso_tag: "ITLF",
    title_en: "ITLF Denounces Attacks on Kuki-Zo Council Leadership, Demands Swift Justice",
    title_kuki: "ITLF in Kuki-Zo Council Lamkaiho Chung'a Khutthahna Dem, Thudik Ngahna Athusah",
    excerpt_en:
      "The Indigenous Tribal Leaders' Forum calls for accountability and coordinated protection of community representatives across the hill districts.",
    excerpt_kuki:
      "Indigenous Tribal Leaders' Forum in Lhanggam lamkaiho venbitna le thudik ding tah a thum.",
    body_en:
      "CHURACHANDPUR — The Indigenous Tribal Leaders' Forum (ITLF) has issued a formal press communiqué condemning recent intimidation and attacks directed at members of the Kuki-Zo Council leadership.\n\nIn a statement released from its Lamka secretariat, the forum underscored that community elders and civil society representatives must be allowed to discharge their humanitarian and civic responsibilities without threat of violence.\n\nITLF urged district authorities and central security coordinators to investigate the incidents promptly and reinforce protective protocols along key transit corridors connecting Churachandpur and neighboring hill subdivisions.",
    body_kuki:
      "CHURACHANDPUR — Indigenous Tribal Leaders' Forum (ITLF) in tunai cha a Kuki-Zo Council lamkaiho chung'a suhgentheina le khutthahna um ho nasatah in adem in ahi.\n\nLamka mun a kon thuphon ah chun, khosung mipite dinga panlahna nei lamkaiho venbitna hi apoimo pen khat ahi ati.",
    quote_highlight:
      "Community elders and civil society representatives must be allowed to discharge their humanitarian duties without threat or intimidation.",
    image_url: "/images/hills-lead.jpg",
    image_caption: "Morning mist over Lamka hill town where CSO representatives convened to issue Tuesday's communiqué.",
    image_credit: "Thinglhang Post / File Photo",
    author_name: "Thinglhang CSO Desk",
    read_minutes: 4,
    is_featured: true,
    is_breaking: true,
    status: "published",
    published_at: "2026-12-02T08:30:00Z",
  },
  {
    id: "art-2",
    slug: "cotu-issues-nh2-shutdown-ultimatum-kangpokpi",
    district: "kangpokpi",
    category: "breaking",
    cso_tag: "CoTU",
    title_en: "CoTU Issues NH-2 Shutdown Ultimatum After Village Arson in Kangpokpi",
    title_kuki: "Kangpokpi Khosung Halna Chungchang'a CoTU in NH-2 Khah Ding Thuphon Nei",
    excerpt_en:
      "Committee on Tribal Unity gives authorities 48 hours to apprehend perpetrators following overnight arson near the foothill buffer zone.",
    excerpt_kuki:
      "Committee on Tribal Unity in thaneihon ni 2 sunga themmo neihon amanchah diu a ngehna nei.",
    body_en:
      "KANGPOKPI — The Committee on Tribal Unity (CoTU), Sadar Hills, has warned of an indefinite shutdown along National Highway-2 unless swift action is taken against those responsible for overnight arson in a peripheral village.\n\nLocal volunteers and village defence teams contained the blaze before it spread to nearby granaries, though three structures sustained heavy damage. Relief volunteers from Kangpokpi town have dispatched emergency tarpaulins and dry rations.",
    body_kuki:
      "KANGPOKPI — Committee on Tribal Unity (CoTU), Sadar Hills in NH-2 lampi khah dinga vauna anei tauve, khosung halna toh kisai a thaneihon pan alah loi lou uleh.",
    quote_highlight:
      "Swift accountability is the only deterrent against repeated attacks on peripheral hill villages.",
    author_name: "Kangpokpi Bureau",
    read_minutes: 3,
    is_featured: false,
    is_breaking: true,
    status: "published",
    published_at: "2026-12-02T07:15:00Z",
  },
  {
    id: "art-3",
    slug: "jiribam-relief-camps-winter-medical-drive",
    district: "jiribam",
    category: "human-interest",
    cso_tag: "KSO",
    title_en: "Mobile Medical & Winter Aid Drive Reaches Displaced Families in Jiribam",
    title_kuki: "Jiribam Mun'a Galjam Inkonho Ding'a Damdoi le Phalbi Pon Hopdohna Nei",
    excerpt_en:
      "Joint volunteer teams and student medics deliver essential medicines, blankets, and solar lamps to remote relief shelters.",
    excerpt_kuki:
      "KSO le volunteer hon damdoi, puanlum le meivah ho relief camp mun chom chom ah ahoplhauve.",
    body_en:
      "JIRIBAM — A joint humanitarian convoy organized by Kuki Students' Organisation (KSO) volunteers and local church relief committees reached three remote relief shelters in Jiribam district this morning.\n\nWith night temperatures dipping across the valley-hill fringe, the medical team screened over 140 elderly residents and children while distributing winter blankets, pediatric ORS, and solar-rechargeable lanterns.",
    body_kuki:
      "JIRIBAM — Kuki Students' Organisation (KSO) le houbung relief committee kithokhom in Jiribam lhanga galjam inkonho kom ah damdoi le phalbi pon ahoplhauve.",
    quote_highlight:
      "Every solar lantern and blanket delivered before winter nightfall restores a measure of dignity and safety to displaced families.",
    image_url: "/images/relief-convoy.jpg",
    image_caption: "Volunteers loading winter blankets and essential medical kits for remote shelters in Jiribam.",
    image_credit: "Jiribam Volunteer Dispatch",
    author_name: "Jiribam Correspondent",
    read_minutes: 5,
    is_featured: false,
    is_breaking: false,
    status: "published",
    published_at: "2026-12-01T16:40:00Z",
  },
  {
    id: "art-4",
    slug: "kuki-inpi-kso-joint-memorandum-chandel",
    district: "chandel",
    category: "official",
    cso_tag: "Kuki Inpi",
    title_en: "Kuki Inpi & KSO: Constitutional Safeguards Remain the Only Path to Lasting Peace",
    title_kuki: "Kuki Inpi & KSO: Danbupi Venbitna Bou Chamna Lampi Ahi",
    excerpt_en:
      "Following a consultative conclave in Chandel, tribal apex bodies reiterate their demand for administrative separation and security guarantees.",
    excerpt_kuki:
      "Chandel a kikhopna neizoh in Kuki Inpi le KSO in danbupi noiya kivaihomna chom dei thu aphong kit uve.",
    body_en:
      "CHANDEL — Leaders of Kuki Inpi and the Kuki Students' Organisation concluded a day-long consultative conclave in Chandel district, adopting a three-point resolution focused on constitutional safeguards, uninterrupted education for displaced students, and border trade livelihood support.",
    body_kuki:
      "CHANDEL — Kuki Inpi le KSO lamkaihon Chandel mun a kikhopna anei nauva danbupi noiya venbitna le simlaiho lekha simna suhbuilou ding thu aphong uve.",
    quote_highlight:
      "Lasting peace requires institutional safeguards that protect identity, land, and equal civic dignity.",
    author_name: "Chandel Desk",
    read_minutes: 4,
    is_featured: false,
    is_breaking: false,
    is_premium: true,
    status: "published",
    published_at: "2026-12-01T11:00:00Z",
  },
  {
    id: "art-5",
    slug: "lamka-community-solar-cold-storage-farmers",
    district: "churachandpur",
    category: "human-interest",
    cso_tag: null,
    title_en: "Youth Engineers Commission Solar Cold-Storage Unit for Hill Farmers in Lamka",
    title_kuki: "Lamka Khangthah Engineer Hon Loubolmiho Ding'a Solar Cold-Storage Semdoh",
    excerpt_en:
      "Off-grid refrigeration hub near Tuibong market helps ginger and vegetable growers cut post-harvest spoilage by half.",
    excerpt_kuki:
      "Tuibong bazar kom'a solar cold-storage thah in loubolmiho thing-thuo le anchang kisia ding avengbit.",
    body_en:
      "CHURACHANDPUR — A team of local engineering graduates has commissioned a 5-metric-ton solar-powered cold storage facility near Tuibong market to support hill farmers struggling with frequent grid outages.\n\nGrowers from surrounding villages can store perishable ginger, passion fruit, and winter greens at nominal cooperative rates while awaiting highway transport.",
    body_kuki:
      "CHURACHANDPUR — Tuibong bazar kom ah khangthah engineer hon meivah boina jeha loubolmiho anchang kisia ding venbitna dinga solar cold-storage asemtauve.",
    quote_highlight:
      "Clean, reliable cold storage lets hill farmers sell on their own terms instead of distress-selling at dusk.",
    image_url: "/images/solar-farm.jpg",
    image_caption: "Community-built solar cold-storage facility serving ginger and winter produce farmers near Tuibong.",
    image_credit: "Lamka Civic Desk",
    author_name: "Lamka Civic Desk",
    read_minutes: 3,
    is_featured: false,
    is_breaking: false,
    status: "published",
    published_at: "2026-12-01T08:45:00Z",
  },
  {
    id: "art-6",
    slug: "kangpokpi-district-hospital-oxygen-plant-upgrade",
    district: "kangpokpi",
    category: "official",
    cso_tag: "CoTU",
    title_en: "Kangpokpi Health Volunteers & Medical Staff Expand Winter Maternal Care Ward",
    title_kuki: "Kangpokpi Damdawi-In Ah Numei Naonei Venbitna Ward Kehlet Ahi",
    excerpt_en:
      "Community donations and district medical officers add 12 heated beds and backup oxygen concentrators ahead of peak winter.",
    excerpt_kuki:
      "Mipi kithopina le doctor hon phalbi sunga numei naoneiho ding'a lupna 12 le oxygen achap beh uve.",
    body_en:
      "KANGPOKPI — Medical staff at Kangpokpi District Hospital, backed by local philanthropic groups and CoTU health coordinators, have operationalized 12 additional heated beds in the maternal and neonatal wing.\n\nThe upgrade includes two solar-hybrid oxygen concentrators to ensure uninterrupted care during cold-weather power fluctuations.",
    body_kuki:
      "KANGPOKPI — Kangpokpi Damdawi-In ah khosung mipi kithopina jal in numei naoneiho ding'a lupna thah 12 le solar oxygen kichap beh tai.",
    quote_highlight:
      "No expectant mother in the hills should have to travel hours in winter darkness for basic oxygen and warmth.",
    author_name: "Kangpokpi Bureau",
    read_minutes: 4,
    is_featured: false,
    is_breaking: false,
    status: "published",
    published_at: "2026-11-30T15:20:00Z",
  },
  {
    id: "art-7",
    slug: "chandel-border-youth-digital-literacy-fellowship",
    district: "chandel",
    category: "human-interest",
    cso_tag: "KSO",
    title_en: "Community Learning Centers Launch Offline Digital Library Across Chandel Villages",
    title_kuki: "Chandel Khosung Simlaiho Ding'a Offline Digital Library Kihong",
    excerpt_en:
      "Solar-powered local servers bring NCERT textbooks, science simulations, and career guides to students in low-connectivity zones.",
    excerpt_kuki:
      "Internet lhatlouna kho ho ah solar server mangcha in simlaiho lekhabu simthei ding kigon ahi.",
    body_en:
      "CHANDEL — Four community learning centers in Chandel district have rolled out pocket-sized offline Wi-Fi libraries preloaded with NCERT curricula, competitive exam prep, and bilingual Kuki-English primers.\n\nEven when mobile data signals drop across ridgelines, students can connect via phones or shared tablets at zero data cost.",
    body_kuki:
      "CHANDEL — Chandel khosung mun li ah internet umlouna jonga phone a lekha simtheina offline library kihong tai.",
    quote_highlight:
      "Patchy mobile networks should never decide which hill student gets access to a library.",
    author_name: "Chandel Desk",
    read_minutes: 3,
    is_featured: false,
    is_breaking: false,
    is_premium: true,
    status: "published",
    published_at: "2026-11-30T09:10:00Z",
  },
];

export const SEED_SAHEI_ISSUES: SaheiIssue[] = [
  {
    id: "sahei-14",
    issue_number: 14,
    published_month: "December 2026",
    title_en: "Sahei — Winter Chronicles of the Hills",
    title_kuki: "Sahei — Phalbi Lhanggam Thusim",
    subtitle_en: "Oral histories of village granaries, traditional weaving cooperatives, and youth rebuilding community schools.",
    subtitle_kuki: "Khosung buh-in thusim, puan-khon kithokhomna le khangthah hon school asemphat dan.",
    cover_image_url: "/images/sahei-cover.jpg",
    editors_note_en:
      "In Issue 14 of Sahei, our writers travel from Chandel's ridgelines to Tuibong's weaving looms to document how hill traditions endure through winter hardship.",
    editors_note_kuki:
      "Sahei Issue 14 ah hin Chandel lhang a kon Tuibong puan-khon mun chan ah khosung chon le khan thusim akisut khom ahi.",
    body_en:
      "PART I — THE LOOMS THAT REMEMBER\nInside a tin-roofed workshop overlooking Lamka's southern ridge, twelve women gather each morning before the mountain fog lifts. On backstrap looms, they weave black-and-crimson motifs whose geometry records clan migrations older than colonial maps.\n\n\"When families were displaced, many left heirlooms behind,\" says workshop coordinator Nemneilhing. \"Teaching our daughters to weave these borders again is how we carry home inside our hands.\"\n\nPART II — GRANARIES OF MUTUAL AID\nAcross Kangpokpi and Chandel, elders have revived the traditional 'Lom' cooperative labor system—pooling youth volunteers to harvest ginger and paddy for widowed or displaced households before December frost arrives.",
    body_kuki:
      "THEN I — PUANKHON MINTHANGHO\nLamka lhang noilanga puan-khon workshop sungah numei som le ni in jingkah matah in puan akhong ji uve. Hiche puan-khuol ho hin khanglui thusim le nam chon asukhah jing ahi.\n\nTHEN II — LOM KITHOKHOMNA\nKangpokpi le Chandel lhang ah khangthah hon 'Lom' kithokhomna mangcha in genthei inchen ho buh le thing-thuo alohpeh ji uve.",
    is_premium: true,
    status: "published",
  },
  {
    id: "sahei-13",
    issue_number: 13,
    published_month: "November 2026",
    title_en: "Sahei — Songs of the Foothill Rivers",
    title_kuki: "Sahei — Vadung Panga Laa Ho",
    subtitle_en: "Folk ballads, archival photographs from 1974–1992, and essays on Kuki-Zo literary journals.",
    subtitle_kuki: "Khanglui laa ho, kum 1974–1992 limlui ho le lekhasutna thusim.",
    cover_image_url: "/images/hills-lead.jpg",
    editors_note_en:
      "A special archival edition preserving early hill newsletters and acoustic folk recordings from Jiribam and Churachandpur.",
    editors_note_kuki:
      "Jiribam le Churachandpur a kon khanglui lekha le laa kikhol khomna issue.",
    body_en:
      "Before fiber cables reached the hills, mimeographed sheets carried poetry, harvest songs, and civic essays from village to village. Sahei Issue 13 digitizes twelve rare issues alongside interviews with surviving editors.",
    body_kuki:
      "Internet umlou lai a kon khosung thuthang le laa kisutna lekha lui ho tunin digital in akikhol khom tai.",
    is_premium: true,
    status: "published",
  },
  {
    id: "sahei-12",
    issue_number: 12,
    published_month: "October 2026",
    title_en: "Sahei — Monsoon & Mountain Roads",
    title_kuki: "Sahei — Gopui Lai le Lhanggam Lampi",
    subtitle_en: "Photo-essays on suspension bridges, community road repairs, and borderland market days.",
    subtitle_kuki: "Lhanggam lei-kah ho, khosung lampi semphatna le bazar ni thusim.",
    cover_image_url: "/images/relief-convoy.jpg",
    editors_note_en:
      "Documenting the resilience of hill commuters, bridge builders, and volunteer convoy drivers who keep lifelines open through heavy rains.",
    editors_note_kuki:
      "Gopui lai a lampi le lei vengbit jing volunteer gari tol ho chungchang thusim.",
    body_en:
      "Every July, landslides along ridge roads test the ingenuity of local youth clubs. Armed with bamboo cribbing, hand-cut timber, and shared tea kettles, village brigades reopen mountain passes within hours so ambulances and market trucks can pass.",
    body_kuki:
      "Kum tin gopui lai le tol kichim lai in khosung khangthah hon lampi asahpha loi ji uve.",
    is_premium: false,
    status: "published",
  },
];

export interface SubscriptionPlanSpec {
  id: SubscriptionPlanId;
  name: string;
  badge: string;
  priceInr: number;
  billingLabel: string;
  exemptionNote: string;
  features: string[];
  recommended?: boolean;
}

export const SUBSCRIPTION_PLANS: SubscriptionPlanSpec[] = [
  {
    id: "one_month_exemption",
    name: "1-Month Exemption Pass",
    badge: "30-Day Grace / Trial",
    priceInr: 0,
    billingLabel: "₹0 for first 30 days",
    exemptionNote: "1-month full exemption for new or displaced hill readers",
    features: [
      "Full access to all premium dispatches for 30 days",
      "Full access to Sahei Local Magazine current issue",
      "No automatic charge — upgrade when ready",
    ],
  },
  {
    id: "monthly_60",
    name: "Monthly Reader Pass",
    badge: "Standard",
    priceInr: 60,
    billingLabel: "₹60 / month",
    exemptionNote: "Supports independent hill reporting every month",
    features: [
      "Unlimited full-text news & investigative reports",
      "Full Sahei Local Magazine digital editions",
      "Downloadable WhatsApp Quote Cards & offline saves",
    ],
  },
  {
    id: "quarterly_120_exempt",
    name: "Quarterly Pass (1 Month Exempt)",
    badge: "Best Value • Save ₹60",
    priceInr: 120,
    billingLabel: "₹120 / quarter (₹180 value)",
    exemptionNote: "Pay for 2 months (₹120), get 1 full month exempt free",
    recommended: true,
    features: [
      "3 full months of all premium news + Sahei Magazine",
      "Includes 1-month fee exemption (save ₹60 per quarter)",
      "Full Sahei archival issues & priority audio briefings",
    ],
  },
];

export const SEED_BRIEFING: AudioBriefing = {
  id: "aud-1",
  title_en: "Daily Hill Briefing — Dec 8: Lamka Solar Hub, NH-2 Advisory & Jiribam Aid",
  title_kuki: "Tunin Lhanggam Thuthang — Dec 8: Lamka Solar Hub, NH-2 & Jiribam Kithopina",
  summary_en:
    "2-minute spoken summary covering today's top regional stories, highway advisories, and community updates across the four hill districts.",
  summary_kuki:
    "Tunin lhanggam district li sunga thuthang, lampi dinmun le khosung kithopina minute 2 sunga ngaikhomna.",
  duration_seconds: 120,
  audio_url_en: null,
  audio_url_kuki: null,
  published_date: "2026-12-08",
  is_active: true,
};

export const SEED_LOCAL_ADS: LocalAd[] = [
  {
    id: "ad-lead-1",
    slot: "leaderboard",
    business_name: "Sadar Hills Express & Medical Courier",
    district: "Kangpokpi ↔ Churachandpur",
    category: "Same-Day Parcel & Pharmacy Dispatch",
    headline: "Reliable Hill Corridor Parcel, Documents & Essential Medicine Delivery",
    description:
      "Daily morning departures connecting Kangpokpi, Lamka, and Jiribam with tracked doorstep handoff.",
    contact_text: "Book Dispatch • 98621-44090",
    badge: "Featured Sponsor",
  },
  {
    id: "ad-1",
    slot: "classifieds",
    business_name: "Lamka Heritage Handloom",
    district: "Churachandpur",
    category: "Local Craft & Apparel",
    headline: "Authentic Winter Puandum & Kuki-Zo Shawls",
    description:
      "Handwoven traditional shawls, warm winter wraps, and custom ceremonial borders crafted by Lamka weavers.",
    contact_text: "Tuibong Bazar • Call 98620-31400",
    badge: "Sponsored Local",
  },
  {
    id: "ad-2",
    slot: "classifieds",
    business_name: "HillSun Solar & Inverter Care",
    district: "Kangpokpi",
    category: "Home & Power Solutions",
    headline: "24/7 Backup Solar Kits for Hill Homes & Shops",
    description:
      "High-efficiency lithium inverters, rooftop panels, and LED lantern packs with doorstep installation across NH-2.",
    contact_text: "Kangpokpi Ward 4 • Call 94360-77120",
    badge: "Local Business",
  },
  {
    id: "ad-3",
    slot: "classifieds",
    business_name: "Zogam Books & Academic Press",
    district: "Chandel & Jiribam",
    category: "Education & Stationery",
    headline: "Board Exam Guides & Bilingual Dictionaries",
    description:
      "Complete NCERT study sets, Thadou-Kuki primers, and school supplies with bulk discounts for community learning centers.",
    contact_text: "Order via WhatsApp • 87940-55219",
    badge: "Community Partner",
  },
  {
    id: "ad-show-1",
    slot: "showcase",
    business_name: "Chandel Agro-Coop & Ginger Export Hub",
    district: "Chandel",
    category: "Agriculture & Farmer Co-op",
    headline: "Direct Fair-Price Procurement for Hill Ginger, Turmeric & Honey",
    description:
      "Zero-middleman village collection centers with instant UPI payouts and free solar drying crate rentals for registered hill farmers.",
    contact_text: "Chandel HQ Collection Desk • 96124-88011",
    badge: "Regional Partner",
  },
  {
    id: "ad-show-2",
    slot: "showcase",
    business_name: "Tuibong Diagnostic & Maternal Care Clinic",
    district: "Churachandpur",
    category: "Healthcare & Pharmacy",
    headline: "Discounted Winter Health Checkups & 24-Hour Essential Pharmacy",
    description:
      "Pediatric care, maternal checkups, and subsidized diagnostic panels for displaced families and senior citizens.",
    contact_text: "New Lamka Road • Helpline 98625-19044",
    badge: "Healthcare Sponsor",
  },
];

export const SEED_SPORTS_MATCHES: SportsMatch[] = [
  {
    id: "sp-m1",
    sport: "Football",
    tournament: "Lamka Inter-Village Winter Cup (Semifinal)",
    district: "Churachandpur",
    home_team: "Tuibong United FC",
    away_team: "Saikot Youth XI",
    score: "2 - 1",
    status: "Final",
    match_date: "Dec 7, 2026",
    venue: "Lamka Public Ground",
  },
  {
    id: "sp-m2",
    sport: "Archery",
    tournament: "Sadar Hills Traditional Bamboo Bow Open",
    district: "Kangpokpi",
    home_team: "Motbung Archers",
    away_team: "Keithelmanbi Guild",
    score: "148 - 142 pts",
    status: "Final",
    match_date: "Dec 6, 2026",
    venue: "Brig. Thomas Ground",
  },
  {
    id: "sp-m3",
    sport: "Badminton",
    tournament: "Chandel District Indoor Singles Final",
    district: "Chandel",
    home_team: "L. Haokip",
    away_team: "S. Anal",
    score: "21-18, 19-21, 21-15",
    status: "Final",
    match_date: "Dec 5, 2026",
    venue: "Chandel Indoor Hall",
  },
  {
    id: "sp-m4",
    sport: "Athletics",
    tournament: "Jiribam Foothill 10K Community Run",
    district: "Jiribam",
    home_team: "180+ Youth Runners",
    away_team: "Open Category",
    score: "Starts 6:30 AM",
    status: "Upcoming",
    match_date: "Dec 12, 2026",
    venue: "Jiribam Town Square",
  },
];

export const SEED_SPORTS_STORIES: SportsStory[] = [
  {
    id: "sp-s1",
    sport: "Football",
    district: "Churachandpur",
    title_en: "Tuibong United Edges Saikot XI 2–1 in Thrilling Lamka Semifinal",
    title_kuki: "Lamka Semifinal Ah Tuibong United In Saikot XI 2–1 In Ajo Tai",
    excerpt_en:
      "A 78th-minute header from captain Mangboi sent over 3,000 spectators into celebration ahead of Saturday's final.",
    excerpt_kuki:
      "Minute 78 na a Captain Mangboi in gol akhum jal in Tuibong United final lut tauve.",
    body_en:
      "CHURACHANDPUR — Under crisp December skies at the Lamka Public Ground, Tuibong United FC booked their place in Saturday's Inter-Village Winter Cup final after overcoming a resilient Saikot Youth XI.\n\nBoth sides traded midfield possession through a tense opening half before Mangboi rose above the penalty box in the 78th minute to nod home a corner kick.",
    image_url: "/images/hills-lead.jpg",
    author: "Thinglhang Sports Desk",
    published_at: "2026-12-07",
  },
  {
    id: "sp-s2",
    sport: "Archery",
    district: "Kangpokpi",
    title_en: "Youth Keep Bamboo Bow Heritage Alive at Kangpokpi Archery Open",
    title_kuki: "Kangpokpi Archery Open Ah Khangthah Hon Thal-Kap Dan Phatsah",
    excerpt_en:
      "Thirty-six village archers competed across 40-meter traditional target rounds using hand-carved seasoned bamboo bows.",
    excerpt_kuki:
      "Kho chom chom a kon thal-kap mi 36 in meter 40 gamlha target kap kitetna anei uve.",
    body_en:
      "KANGPOKPI — Traditional archery drew elders and school athletes alike to Brig. Thomas Ground this weekend, with Motbung Archers edging past Keithelmanbi Guild by six points in the final round.",
    author: "Sadar Hills Sports",
    published_at: "2026-12-06",
  },
  {
    id: "sp-s3",
    sport: "Badminton",
    district: "Chandel",
    title_en: "Chandel Winter Badminton Draws Record Junior Participation",
    title_kuki: "Chandel Phalbi Badminton Kitetna Ah Simlai Tamatah Pang",
    excerpt_en:
      "Under-17 shuttlers from twelve border schools showcased sharp footwork in three-day indoor championships.",
    excerpt_kuki:
      "School 12 a kon U-17 shuttler hon ni thum sung indoor kitetna anei uve.",
    body_en:
      "CHANDEL — Organizers added two extra junior brackets this season after more than ninety school athletes registered for the Chandel District Indoor Badminton meet.",
    author: "Chandel Sports Desk",
    published_at: "2026-12-05",
  },
];

export const SEED_LOCAL_JOBS: LocalJob[] = [
  {
    id: "job-1",
    title_en: "High School Science & Mathematics Teacher",
    title_kuki: "High School Science & Maths Jirtu",
    employer: "Hillcrest Community Academy",
    district: "Churachandpur",
    sector: "Education",
    job_type: "Full-Time",
    salary_text: "₹18,000 – ₹24,000 / mo",
    deadline: "Dec 20, 2026",
    qualification: "B.Sc. (B.Ed. preferred)",
    description:
      "Immediate opening for Classes VIII–X science and mathematics instruction at our Lamka campus. Accommodation support available for outstation teachers.",
    apply_contact: "Email CV to hr@hillcrestlamka.org or Call 98620-41180",
  },
  {
    id: "job-2",
    title_en: "Solar Inverter & Micro-Grid Technician",
    title_kuki: "Solar Inverter & Meivah Technician",
    employer: "HillSun Solar & Inverter Care",
    district: "Kangpokpi",
    sector: "Technical & Solar",
    job_type: "Full-Time",
    salary_text: "₹15,000 – ₹20,000 / mo",
    deadline: "Dec 18, 2026",
    qualification: "ITI Electrician / Diploma + Two-wheeler license",
    description:
      "Install and service rooftop solar panels, lithium battery banks, and cold-storage units across Kangpokpi and Motbung.",
    apply_contact: "Walk-in Ward 4 Kangpokpi or WhatsApp 94360-77120",
  },
  {
    id: "job-3",
    title_en: "Staff Nurse / Maternal Health Coordinator",
    title_kuki: "Staff Nurse / Numei Naonei Jenkol",
    employer: "Tuibong Diagnostic & Maternal Care",
    district: "Churachandpur",
    sector: "Healthcare",
    job_type: "Full-Time",
    salary_text: "₹16,500 – ₹22,000 / mo",
    deadline: "Dec 22, 2026",
    qualification: "GNM / B.Sc. Nursing with valid registration",
    description:
      "Support outpatient maternal checkups, immunization records, and relief-camp mobile medical outreach shifts.",
    apply_contact: "Submit at New Lamka Road Desk • 98625-19044",
  },
  {
    id: "job-4",
    title_en: "Relief Logistics & Inventory Assistant",
    title_kuki: "Kithopina Thil-Khol & Inventory Assistant",
    employer: "Hills Humanitarian Coordination Trust",
    district: "Jiribam",
    sector: "Community & NGO",
    job_type: "Contract",
    salary_text: "₹14,000 / mo + Travel Allowance",
    deadline: "Dec 16, 2026",
    qualification: "Graduate with basic Excel / mobile reporting skills",
    description:
      "Track winter blanket, dry ration, and school textbook distributions across three relief shelters in Jiribam.",
    apply_contact: "WhatsApp Bio-data to 87940-66201",
  },
  {
    id: "job-5",
    title_en: "Bilingual Digital Library & Computer Instructor",
    title_kuki: "Offline Library & Computer Jirtu",
    employer: "Chandel Community Learning Network",
    district: "Chandel",
    sector: "Education",
    job_type: "Part-Time",
    salary_text: "₹10,500 / mo (4 hrs/day)",
    deadline: "Dec 25, 2026",
    qualification: "DCA / BCA or Graduate fluent in English & Thadou-Kuki",
    description:
      "Manage offline solar Wi-Fi learning kiosks and guide high school students through digital NCERT & career prep tools.",
    apply_contact: "Apply at Chandel HQ Desk • 96124-88011",
  },
  {
    id: "job-6",
    title_en: "Hill Corridor Light Commercial Driver",
    title_kuki: "Gari Tol (Delivery Pickup Driver)",
    employer: "Sadar Hills Express & Medical Courier",
    district: "Kangpokpi",
    sector: "Transport & Trade",
    job_type: "Full-Time",
    salary_text: "₹16,000 / mo + Daily Bata",
    deadline: "Dec 19, 2026",
    qualification: "Valid LMV-TR License with 2+ years hill driving experience",
    description:
      "Daily parcel and pharmacy supply runs between Kangpokpi, Lamka, and foothill transit hubs.",
    apply_contact: "Call 98621-44090 (9 AM – 5 PM)",
  },
];

export const SEED_RECRUITMENT_PORTALS: GovtRecruitmentPortal[] = [
  {
    id: "rec-1",
    name: "Manipur Public Service Commission (MPSC)",
    scope: "Manipur State",
    sector: "Civil Services & Gazetted Officers",
    posts_covered: "MCS, MPS, MFS, Medical Officers, Lecturers, Assistant Engineers & State Combined Exams",
    url: "https://mpscmanipur.gov.in",
    domain_label: "mpscmanipur.gov.in",
  },
  {
    id: "rec-2",
    name: "Directorate of Employment Services, Manipur",
    scope: "Manipur State",
    sector: "All State Departments & Exchanges",
    posts_covered: "Employment exchange registration, state vacancy circulars, and district skill drives",
    url: "https://employmentservicemanipur.nic.in",
    domain_label: "employmentservicemanipur.nic.in",
  },
  {
    id: "rec-3",
    name: "e-Seba Manipur Citizen & Recruitment Portal",
    scope: "Manipur State",
    sector: "State Departmental Applications",
    posts_covered: "Online applications for Group C/D posts, police/teacher notifications & certificates",
    url: "https://esebamanipur.mn.gov.in",
    domain_label: "esebamanipur.mn.gov.in",
  },
  {
    id: "rec-4",
    name: "Manipur Police Official Recruitment",
    scope: "Manipur State",
    sector: "Law Enforcement & Home Dept",
    posts_covered: "Constables, Riflemen, Sub-Inspectors, Wireless Operators & Followers notifications",
    url: "https://manipurpolice.gov.in",
    domain_label: "manipurpolice.gov.in",
  },
  {
    id: "rec-5",
    name: "Government of Manipur Official Portal",
    scope: "Manipur State",
    sector: "Health, Education, Agriculture & PWD",
    posts_covered: "Directory of all Manipur state ministries, district collectorate notices & tenders",
    url: "https://www.manipur.gov.in",
    domain_label: "manipur.gov.in",
  },
  {
    id: "rec-6",
    name: "National Career Service (NCS) — Govt of India",
    scope: "All-India / Central",
    sector: "All India Public & Private Vacancies",
    posts_covered: "Pan-India job matching, central PSU openings, skill training & career fairs",
    url: "https://www.ncs.gov.in",
    domain_label: "ncs.gov.in",
  },
  {
    id: "rec-7",
    name: "Staff Selection Commission (SSC)",
    scope: "All-India / Central",
    sector: "Central Ministries, Forces & Clerical",
    posts_covered: "SSC CGL, CHSL, MTS, Constable GD (CAPFs/Assam Rifles) & Junior Engineer posts",
    url: "https://ssc.gov.in",
    domain_label: "ssc.gov.in",
  },
  {
    id: "rec-8",
    name: "Union Public Service Commission (UPSC)",
    scope: "All-India / Central",
    sector: "All-India Civil Services & Defence",
    posts_covered: "IAS/IPS/IFS, CDS, NDA, CAPF Assistant Commandants & Combined Medical Services",
    url: "https://www.upsc.gov.in",
    domain_label: "upsc.gov.in",
  },
];

export const SEED_GOVT_SCHEMES: GovtScheme[] = [
  {
    id: "sch-1",
    title_en: "Post-Matric Scholarship for ST Students (Manipur & Central)",
    title_kuki: "ST Simlaiho Post-Matric Scholarship",
    level: "Central / All-India",
    category: "Students & Youth",
    department: "Ministry of Tribal Affairs / State Tribal Affairs",
    benefit_summary: "Full tuition fee reimbursement + monthly maintenance allowance for Class XI to PhD.",
    eligibility: "Scheduled Tribe students with family annual income below ₹2.5 lakh.",
    documents: "ST Certificate, Income Certificate, Aadhaar, Bonafide & Bank Passbook",
    official_url: "https://www.myscheme.gov.in",
    official_label: "Apply / Check via myscheme.gov.in",
  },
  {
    id: "sch-2",
    title_en: "Manipur Social Welfare Pension & Widow Assistance",
    title_kuki: "Manipur Upa Pension le Meithai Kithopina",
    level: "Manipur State",
    category: "Social Welfare",
    department: "Social Welfare Department, Govt of Manipur",
    benefit_summary: "Monthly direct-benefit financial support for senior citizens, widows, and PwD residents.",
    eligibility: "Domicile residents of Manipur meeting age/income or disability criteria.",
    documents: "Aadhaar, Age/Income Proof, Residence Certificate & Bank Account",
    official_url: "https://socialwelfare.mn.gov.in",
    official_label: "Visit socialwelfare.mn.gov.in",
  },
  {
    id: "sch-3",
    title_en: "PM-KISAN & Hill Horticulture Input Support",
    title_kuki: "Loubolmiho PM-KISAN & Lhanggam Cultivation Support",
    level: "Central / All-India",
    category: "Farmers & Livelihood",
    department: "Ministry of Agriculture & Manipur Horticulture Dept",
    benefit_summary: "₹6,000/year direct income support plus subsidized ginger, turmeric & cold-storage grants.",
    eligibility: "Cultivator landholding families and registered farmer cooperatives.",
    documents: "Aadhaar, Land/Village Authority Certificate & Bank e-KYC",
    official_url: "https://www.myscheme.gov.in",
    official_label: "Explore on myscheme.gov.in",
  },
  {
    id: "sch-4",
    title_en: "CMHT & Ayushman Bharat Health Coverage",
    title_kuki: "Damdawi-In Kithopina (CMHT / Ayushman Card)",
    level: "Manipur State",
    category: "Health & Women",
    department: "State Health Agency, Manipur",
    benefit_summary: "Cashless hospitalization up to ₹5 lakh per family per year at empaneled hospitals.",
    eligibility: "Eligible Manipur households, displaced families & priority ration cardholders.",
    documents: "Ration Card / NFSA ID, Aadhaar & Family Verification",
    official_url: "https://www.manipur.gov.in",
    official_label: "Check on manipur.gov.in",
  },
  {
    id: "sch-5",
    title_en: "PM Vishwakarma & Handloom Artisan Credit Guarantee",
    title_kuki: "Khut-Them Weaver & Artisan Loan Kithopina",
    level: "Central / All-India",
    category: "Farmers & Livelihood",
    department: "Ministry of MSME & Handloom Textiles",
    benefit_summary: "Toolkit grant up to ₹15,000 + collateral-free 5% interest business credit for weavers/carpenters.",
    eligibility: "Traditional artisans, backstrap weavers, bamboo crafters & blacksmiths aged 18+.",
    documents: "Aadhaar, Mobile Number, Bank Details & Craft Verification",
    official_url: "https://www.myscheme.gov.in",
    official_label: "Check Eligibility on myscheme.gov.in",
  },
];

export const SEED_WEATHER: DistrictWeather[] = [
  {
    slug: "churachandpur",
    name: "Churachandpur (Lamka)",
    lat: 24.333,
    lon: 93.683,
    temp_c: 19,
    feels_like_c: 18,
    condition: "Crisp Morning Mist",
    humidity: 68,
    wind_kmh: 7,
    rain_chance: 10,
    highway_advisory: "Clear afternoon visibility; light valley fog before 7:30 AM.",
    farm_tip: "Ideal dry sunshine for curing harvested ginger and winter greens.",
    forecast: [
      { day: "Tue", high: 21, low: 9, condition: "Sunny & Crisp" },
      { day: "Wed", high: 22, low: 10, condition: "Clear Sky" },
      { day: "Thu", high: 20, low: 9, condition: "Partly Cloudy" },
      { day: "Fri", high: 19, low: 8, condition: "Morning Mist" },
      { day: "Sat", high: 21, low: 9, condition: "Sunny" },
    ],
  },
  {
    slug: "kangpokpi",
    name: "Kangpokpi (Sadar Hills)",
    lat: 25.15,
    lon: 93.98,
    temp_c: 16,
    feels_like_c: 14,
    condition: "Cool Ridgeline Breeze",
    humidity: 72,
    wind_kmh: 11,
    rain_chance: 15,
    highway_advisory: "NH-2 ridge bends experience dense morning fog until 8:00 AM; use low beams.",
    farm_tip: "Cover nursery seedlings against overnight frost below 8°C.",
    forecast: [
      { day: "Tue", high: 18, low: 7, condition: "Cool & Breezy" },
      { day: "Wed", high: 19, low: 7, condition: "Mostly Sunny" },
      { day: "Thu", high: 17, low: 6, condition: "Light Clouds" },
      { day: "Fri", high: 17, low: 6, condition: "Morning Fog" },
      { day: "Sat", high: 18, low: 7, condition: "Sunny" },
    ],
  },
  {
    slug: "jiribam",
    name: "Jiribam (Foothills)",
    lat: 24.8,
    lon: 93.12,
    temp_c: 23,
    feels_like_c: 23,
    condition: "Mild Foothill Sun",
    humidity: 74,
    wind_kmh: 6,
    rain_chance: 10,
    highway_advisory: "Smooth daylight travel along NH-37; river mist near bridges at dawn.",
    farm_tip: "Good humidity window for winter vegetable transplanting.",
    forecast: [
      { day: "Tue", high: 25, low: 13, condition: "Warm Sun" },
      { day: "Wed", high: 26, low: 13, condition: "Clear" },
      { day: "Thu", high: 25, low: 12, condition: "Mild Clouds" },
      { day: "Fri", high: 24, low: 12, condition: "Morning Haze" },
      { day: "Sat", high: 25, low: 13, condition: "Sunny" },
    ],
  },
  {
    slug: "chandel",
    name: "Chandel (Border Ridges)",
    lat: 24.33,
    lon: 94.0,
    temp_c: 18,
    feels_like_c: 17,
    condition: "Clear Mountain Air",
    humidity: 64,
    wind_kmh: 9,
    rain_chance: 5,
    highway_advisory: "Dry road surfaces across Chandel–Pallel ridge; crisp visibility.",
    farm_tip: "Low daytime humidity favors solar drying and spice storage.",
    forecast: [
      { day: "Tue", high: 20, low: 8, condition: "Clear Sky" },
      { day: "Wed", high: 21, low: 9, condition: "Sunny" },
      { day: "Thu", high: 20, low: 8, condition: "Partly Cloudy" },
      { day: "Fri", high: 19, low: 8, condition: "Crisp & Cool" },
      { day: "Sat", high: 20, low: 9, condition: "Sunny" },
    ],
  },
];

export function pickLang<T extends string | null | undefined>(
  lang: Language,
  enVal: T,
  kukiVal?: T
): string {
  if (lang === "kuki" && kukiVal && kukiVal.trim().length > 0) {
    return kukiVal;
  }
  return enVal || "";
}


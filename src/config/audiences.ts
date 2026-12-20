export interface AudienceModule {
  title: string;
  items: string[];
}

export interface Audience {
  slug: "diplomats" | "business";
  /** Prefills "I am a" on the demo form. Must be one of the SEGMENTS values. */
  segment: "diplomat" | "professional";
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  headline: string;
  lead: string;
  outcomes: string[];
  modules: AudienceModule[];
  phrases: { hindi: string; english: string }[];
  points: { title: string; body: string }[];
  faqs: { q: string; a: string }[];
}

export const AUDIENCES: Record<Audience["slug"], Audience> = {
  diplomats: {
    slug: "diplomats",
    segment: "diplomat",
    metaTitle: "Hindi for diplomats and embassy staff",
    metaDescription:
      "Personal Hindi tuition for diplomats and embassy staff: formal register, protocol, meetings, press Hindi, official letters and speeches. Taught by an experienced academic, a Ph.D. and former Assistant Professor.",
    eyebrow: "For diplomats and embassy staff",
    headline: "Hindi for diplomats: the language of protocol, meetings and official life in India",
    lead: "Personal tuition with an experienced academic, built around your posting: receptions and calls, meetings with ministries, official correspondence and speeches.",
    outcomes: [
      "Address and introduce officials, ministers and ambassadors with the right honorifics",
      "Make polite conversation at receptions and official events",
      "Take part in formal meetings and follow what is decided",
      "Read Hindi press reports and statements on bilateral relations",
      "Write formal letters and notes in correct official Hindi",
      "Deliver a short address and answer questions in Hindi",
    ],
    modules: [
      {
        title: "Formal register and protocol",
        items: ["Honorifics, titles and forms of address", "Introductions and official small talk", "Polite requests and the right level of formality"],
      },
      {
        title: "Meetings and negotiation",
        items: ["Agenda, chairing and minutes", "Agreeing, disagreeing and proposing compromise", "Role-play: a negotiation in Hindi"],
      },
      {
        title: "Diplomacy and the written word",
        items: ["Vocabulary of bilateral relations", "Reading the Hindi press", "Formal letters and emails"],
      },
      {
        title: "Speaking and culture",
        items: ["Speeches, toasts and expressions of thanks", "Hospitality, etiquette and relationship-building", "Capstone: a three-minute address and questions"],
      },
    ],
    phrases: [
      { hindi: "माननीय राजदूत महोदया, आपका स्वागत है।", english: "Honourable Ambassador, you are welcome." },
      { hindi: "आपसे मिलकर बहुत प्रसन्नता हुई।", english: "I am very pleased to meet you." },
      { hindi: "मैं अगले सप्ताह आपके मंत्रालय में आपसे भेंट करना चाहूँगी।", english: "I would like to meet you at your ministry next week." },
      { hindi: "यह प्रस्ताव सर्वसम्मति से पारित होता है।", english: "The proposal is passed unanimously." },
      { hindi: "द्विपक्षीय सहयोग पर चर्चा हुई।", english: "Bilateral cooperation was discussed." },
    ],
    points: [
      { title: "Formal register first", body: "You learn the Hindi that official settings expect, and when to use it, not only everyday phrases." },
      { title: "Personal and private", body: "Your tutor plans lessons around your role. The chat inside each lesson is a private conversation between you and your tutors." },
      { title: "Fits your duties", body: "Lessons are live online. Tell us your availability and time zone and we will agree a schedule with you." },
    ],
    faqs: [
      {
        q: "Do I need to know Hindi already?",
        a: "The core programme is advanced (B2) and assumes you can read Devanagari and hold a simple conversation. If you are earlier in your journey, book a free demo class: your tutor will place you at the right level and plan the route to this programme.",
      },
      {
        q: "Will I learn formal or spoken Hindi?",
        a: "Both. You learn the formal register of official settings and the everyday Hindi spoken around you, and how to choose between them.",
      },
      {
        q: "Can lessons be arranged around my duties?",
        a: "Yes. Tell us your availability when you book the demo class and we will agree a schedule with you.",
      },
      {
        q: "Can my mission or colleagues learn with me?",
        a: "Call us to discuss arrangements for your embassy or mission.",
      },
    ],
  },
  business: {
    slug: "business",
    segment: "professional",
    metaTitle: "Hindi for business leaders and professionals",
    metaDescription:
      "Personal Hindi tuition for business leaders and professionals working with India: meetings, negotiation, formal emails and letters, presentations and relationship-building. Taught by an experienced academic, a Ph.D. and former Assistant Professor.",
    eyebrow: "For business leaders and professionals",
    headline: "Hindi for business leaders: negotiate, present and build trust in India",
    lead: "Personal tuition with an experienced academic, built around your work: meetings and negotiations, formal emails and letters, presentations and the small talk that builds relationships.",
    outcomes: [
      "Take part in meetings and put forward your own proposals",
      "Negotiate price, terms and deadlines with tact",
      "Write formal emails and letters in correct business Hindi",
      "Open and sustain conversations that build trust",
      "Present and speak to a room with confidence",
      "Understand the etiquette of hospitality and relationships in India",
    ],
    modules: [
      {
        title: "Register and first impressions",
        items: ["Honorifics and the right level of formality", "Introductions and small talk", "Polite requests, softening and refusing gracefully"],
      },
      {
        title: "Meetings and negotiation",
        items: ["Agenda, chairing and minutes", "Contract vocabulary: price, payment, supply, deadline", "Role-play: negotiate a supply agreement"],
      },
      {
        title: "Correspondence and reading",
        items: ["Formal letters and emails", "Reading the Hindi press and market news", "Connectors that carry an argument"],
      },
      {
        title: "Presenting and relationships",
        items: ["Speeches, toasts and expressions of thanks", "Hospitality, gifts, occasions and etiquette", "Capstone: a three-minute presentation and questions"],
      },
    ],
    phrases: [
      { hindi: "मैं आपकी बात समझता हूँ, परंतु ...", english: "I understand your point, but ..." },
      { hindi: "क्या हम बीच का रास्ता निकाल सकते हैं?", english: "Can we find a middle path?" },
      { hindi: "अगर आप आदेश की मात्रा बढ़ा दें, तो हम छूट दे सकते हैं।", english: "If you increase the order quantity, we can give a discount." },
      { hindi: "हम अगले सप्ताह अनुबंध पर हस्ताक्षर कर सकते हैं।", english: "We can sign the contract next week." },
      { hindi: "अगर आपको बुरा न लगे, तो ...", english: "If you do not mind, ..." },
    ],
    points: [
      { title: "Built around your deals", body: "Examples and role-plays come from your industry and your meetings, not a generic textbook." },
      { title: "Relationships, not just words", body: "You learn the courtesy and small talk that make Indian colleagues and partners comfortable with you." },
      { title: "Ask as you go", body: "Every lesson has a private chat with your tutor, so a question from a real meeting gets a real answer." },
    ],
    faqs: [
      {
        q: "I am a complete beginner. Is this for me?",
        a: "The core programme is advanced (B2). If you are starting from zero, book a free demo class: your tutor will plan your route from the script and basics up to business Hindi.",
      },
      {
        q: "Will I learn the script?",
        a: "Yes, if you need it. Beginners learn Devanagari step by step, with Roman transliteration alongside at first.",
      },
      {
        q: "Can the lessons use my industry's vocabulary?",
        a: "That is the idea of personal tuition. Tell us about your work in the demo class and your tutor will shape examples and role-plays around it.",
      },
      {
        q: "Are lessons live?",
        a: "Yes. Lessons are live online with your tutor, supported by recorded lessons, quizzes and a private chat for questions.",
      },
    ],
  },
};

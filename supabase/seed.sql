-- Sample catalog. Prices on paid courses are PLACEHOLDERS: edit them in the admin dashboard.
-- Safe to re-run: existing slugs are skipped.

insert into public.courses (slug, title, subtitle, description, level, audience, price_inr, price_usd, status) values
('hindi-starter-alphabet-and-first-conversations',
 'Hindi Starter: Alphabet and First Conversations',
 'Read the script, greet people and introduce yourself',
 'A free self-paced introduction for complete beginners. Learn the Devanagari vowels and consonants, greetings, how to introduce yourself and the numbers 1 to 10. Includes a speaking task you can submit to a tutor.',
 'A1', '{professional,student,nri,foreigner,diplomat}', 0, 0, 'published'),
('spoken-hindi-for-work-and-daily-life',
 'Spoken Hindi for Work and Daily Life',
 'Live cohort with a tutor: speak confidently at the office and in the market',
 'A live cohort course for learners who know the basics. Build sentences with the present tense, noun gender and postpositions, then practise real situations: meetings, emails, shopping and directions. Weekly live classes with recordings.',
 'A2', '{professional,student,nri,foreigner}', 9999, 149, 'published'),
('formal-hindi-for-diplomats-and-officials',
 'Formal Hindi for Diplomats and Officials',
 'Official register, protocol vocabulary and short addresses',
 'Designed for diplomats, embassy staff and officials who need formal Hindi: forms of address, meeting and protocol vocabulary, reading official notices and delivering a short address.',
 'B1', '{diplomat,professional}', 14999, 199, 'published')
on conflict (slug) do nothing;

-- Course 1 lessons
insert into public.lessons (course_id, position, title, kind, content, duration_min, is_preview)
select c.id, v.position, v.title, v.kind, v.content, v.duration_min, v.is_preview
from public.courses c
join (values
 (1, 'Welcome: how this course works', 'reading',
  E'Welcome! Hindi is written in the Devanagari script, which is phonetic: each letter has one main sound.\n\nHow to use this course:\n1. Do one lesson a day, 15 to 20 minutes.\n2. Say every example out loud.\n3. Submit the speaking task at the end to get feedback from a tutor.', 5, true),
 (2, 'Vowels (स्वर)', 'reading',
  E'The Hindi vowels:\n\nअ (a)   आ (aa)   इ (i)   ई (ee)   उ (u)   ऊ (oo)\nऋ (ri)   ए (e)   ऐ (ai)   ओ (o)   औ (au)\n\nTwo more sounds are written with marks: अं (an) and अः (ah).\n\nPractice: read each vowel aloud three times, slowly, then at normal speed.', 20, true),
 (3, 'Consonants (व्यंजन), part 1', 'reading',
  E'Consonants are grouped by where in the mouth you make the sound.\n\nक ख ग घ ङ\nच छ ज झ ञ\nट ठ ड ढ ण\nत थ द ध न\nप फ ब भ म\n\nNote the pairs: क (k) and ख (kh, with a puff of air); त (t, tongue touches the teeth) and ट (t, tongue curled back). Practise telling them apart.', 25, false),
 (4, 'Greetings and polite phrases', 'reading',
  E'नमस्ते (namaste) - hello / goodbye\nआप कैसे हैं? (aap kaise hain?) - How are you? (formal)\nमैं ठीक हूँ (main theek hoon) - I am fine\nधन्यवाद (dhanyavaad) - thank you\nकृपया (kripya) - please\nमाफ़ कीजिए (maaf kijiye) - excuse me / sorry\nफिर मिलेंगे (phir milenge) - see you again\n\nUse आप (aap) with elders, teachers, clients and anyone you do not know well.', 20, false),
 (5, 'Introducing yourself', 'reading',
  E'आपका नाम क्या है? (aapka naam kya hai?) - What is your name?\nमेरा नाम ___ है। (mera naam ___ hai) - My name is ___.\nमैं ___ से हूँ। (main ___ se hoon) - I am from ___.\nमैं ___ में काम करता हूँ। (main ___ mein kaam karta hoon) - I work in/at ___ (male speaker)\nमैं ___ में काम करती हूँ। (main ___ mein kaam karti hoon) - I work in/at ___ (female speaker)\n\nFill in the blanks about yourself and say each sentence aloud.', 20, false),
 (6, 'Numbers 1 to 10', 'reading',
  E'१ एक (ek)   २ दो (do)   ३ तीन (teen)   ४ चार (chaar)   ५ पाँच (paanch)\n६ छह (chhah)   ७ सात (saat)   ८ आठ (aath)   ९ नौ (nau)   १० दस (das)\n\nPractice: count from one to ten, then backwards.', 15, false),
 (7, 'Speaking task: introduce yourself', 'speaking',
  E'Record a 30 to 60 second introduction in Hindi: your name, where you are from, what you do, and why you are learning Hindi.\n\nUse the sentences from lesson 5. Your tutor will review it.', 15, false)
) as v(position, title, kind, content, duration_min, is_preview) on true
where c.slug = 'hindi-starter-alphabet-and-first-conversations'
  and not exists (select 1 from public.lessons l where l.course_id = c.id);

-- Course 2 lessons
insert into public.lessons (course_id, position, title, kind, content, duration_min, is_preview)
select c.id, v.position, v.title, v.kind, v.content, v.duration_min, v.is_preview
from public.courses c
join (values
 (1, 'The verb "to be" in the present tense', 'reading',
  E'मैं हूँ (main hoon) - I am\nतुम हो (tum ho) - you are (informal)\nआप हैं (aap hain) - you are (formal)\nयह / वह है (yeh / woh hai) - this / that is\nहम हैं (hum hain) - we are\nये / वे हैं (ye / ve hain) - these / those are\n\nExample: मैं दिल्ली में हूँ। (main Dilli mein hoon) - I am in Delhi.', 25, true),
 (2, 'Noun gender: masculine and feminine', 'reading',
  E'Every Hindi noun is masculine or feminine, and adjectives and verbs change to match.\n\nलड़का अच्छा है। (ladka achha hai) - The boy is good.\nलड़की अच्छी है। (ladki achhi hai) - The girl is good.\n\nMany masculine nouns end in -आ, many feminine nouns end in -ई, but there are exceptions. Learn each new noun with its gender.', 25, false),
 (3, 'Postpositions: में, पर, से, को', 'reading',
  E'Hindi uses postpositions that come AFTER the noun:\n\nमें (mein) - in\nपर (par) - on / at\nसे (se) - from / with / by\nको (ko) - to / for\n\nकिताब मेज़ पर है। (kitaab mez par hai) - The book is on the table.\nमैं ऑफ़िस से आ रहा हूँ। (main office se aa raha hoon) - I am coming from the office.', 25, false),
 (4, 'At the office', 'reading',
  E'मीटिंग कब है? (meeting kab hai?) - When is the meeting?\nक्या आप यह ईमेल भेज सकते हैं? (kya aap yeh email bhej sakte hain?) - Can you send this email?\nमुझे एक मिनट दीजिए। (mujhe ek minute dijiye) - Give me a minute.\nमैं बाद में फ़ोन करूँगा। (main baad mein phone karunga) - I will call later (male speaker).', 25, false),
 (5, 'Market and directions', 'reading',
  E'यह कितने का है? (yeh kitne ka hai?) - How much is this?\nथोड़ा कम कीजिए। (thoda kam kijiye) - Please reduce it a little.\nमुझे स्टेशन जाना है। (mujhe station jaana hai) - I need to go to the station.\nसीधे जाइए, फिर बाएँ मुड़िए। (seedhe jaaiye, phir baayein mudiye) - Go straight, then turn left.', 25, false),
 (6, 'Speaking task: a day at work', 'speaking',
  E'Record 60 seconds describing your workday or study day in simple Hindi. Use the verb "to be", postpositions and at least three phrases from this course.', 15, false)
) as v(position, title, kind, content, duration_min, is_preview) on true
where c.slug = 'spoken-hindi-for-work-and-daily-life'
  and not exists (select 1 from public.lessons l where l.course_id = c.id);

-- Course 3 lessons
insert into public.lessons (course_id, position, title, kind, content, duration_min, is_preview)
select c.id, v.position, v.title, v.kind, v.content, v.duration_min, v.is_preview
from public.courses c
join (values
 (1, 'Formal register and forms of address', 'reading',
  E'महोदय (mahodaya) - Sir (formal address)\nमहोदया (mahodaya) - Madam (formal address)\nमाननीय (maananiya) - Honourable\nआप (aap) - the only "you" to use in formal settings\n\nExample: माननीय राजदूत महोदय, आपका स्वागत है। (maananiya raajdoot mahodaya, aapka swaagat hai) - Honourable Ambassador, you are welcome.', 25, true),
 (2, 'Protocol and meeting vocabulary', 'reading',
  E'राजदूत (raajdoot) - ambassador\nदूतावास (dootavaas) - embassy\nविदेश मंत्रालय (videsh mantralaya) - Ministry of External Affairs\nबैठक (baithak) - meeting\nप्रतिनिधिमंडल (pratinidhimandal) - delegation\nसमझौता (samjhauta) - agreement', 30, false),
 (3, 'Speaking task: a short address', 'speaking',
  E'Prepare and record a 60-second welcome address to a visiting delegation, using at least four terms from this course.', 20, false)
) as v(position, title, kind, content, duration_min, is_preview) on true
where c.slug = 'formal-hindi-for-diplomats-and-officials'
  and not exists (select 1 from public.lessons l where l.course_id = c.id);

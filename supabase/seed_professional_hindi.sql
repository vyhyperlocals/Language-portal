-- Flagship sample course: Professional Hindi for Diplomacy and Business (B2).
-- 12 lessons in 4 modules, with vocabulary tables, dialogues, quizzes (explanations and follow-up questions),
-- speaking tasks and places for your own video, audio and downloads. Safe to re-run: it does nothing if the course exists.
-- The course is published with "price on request", so no price is shown. Edit anything in Admin > Courses.

do $seed$
declare
  c_id uuid;
  l_id uuid;
begin
  if exists (select 1 from public.courses where slug = 'professional-hindi-diplomacy-and-business') then
    raise notice 'Course already exists, nothing to do.';
    return;
  end if;

  insert into public.courses (slug, title, subtitle, description, level, audience, price_inr, price_usd, price_on_request, status)
  values (
    'professional-hindi-diplomacy-and-business',
    'Professional Hindi for Diplomacy and Business',
    'An advanced programme in formal register, negotiation, correspondence and public address',
    $t$An advanced programme for learners who already speak everyday Hindi and now need to work in it: in embassies and ministries, in boardrooms and at public events. Taught personally by an experienced academic, it takes you from the formal register to meetings and negotiation, the language of diplomacy and the press, formal correspondence, public address and the etiquette of building relationships in India.

## What you get
- 12 structured lessons in four modules, ending with a capstone address
- Reading, dialogues with transcripts, vocabulary tables and room for your tutor's video, audio and downloads
- Quizzes with explanations and follow-up questions that you can take up with your tutor
- A private support chat on every lesson, answered by your tutor
- Speaking tasks and a negotiation role-play with personal feedback

## Who it is for
Diplomats and embassy staff, senior executives and entrepreneurs doing business in India, and advanced learners who want a professional register.

## Entry level
You can read Devanagari comfortably and use the present, past and future tenses. Not sure? Book a free demo class and your tutor will check your level.$t$,
    'B2', '{diplomat,professional,foreigner,nri}', 0, 0, true, 'published'
  ) returning id into c_id;

  ------------------------------------------------------------------
  -- 1. Welcome
  ------------------------------------------------------------------
  insert into public.lessons (course_id, position, title, kind, duration_min, is_preview, content)
  values (c_id, 1, 'Welcome and programme roadmap (स्वागत)', 'video', 10, true, $t$## Welcome (स्वागत है)

This programme is for learners who already speak everyday Hindi and now need to **work in it**: in embassies, ministries, boardrooms and at public events. Every lesson follows the same rhythm, so you always know what to do next.

### How each lesson works
1. **Watch or listen** to your tutor's recording when one is attached, then read the lesson.
2. **Practise aloud.** Say every example sentence at least three times.
3. **Check yourself** with the quiz. Every answer comes with an explanation and a follow-up question.
4. **Ask your tutor** in the private chat at the bottom of the page. Your tutor reads and answers every message.
5. **Mark the lesson complete** to track your progress.

### Your roadmap
| Module | Lessons | By the end you can |
|---|---|---|
| 1. Formal register | 2 to 3 | Address and introduce people correctly at official events |
| 2. Meetings and negotiation | 4 to 6 | Take part in a meeting and negotiate with tact |
| 3. Diplomacy and the written word | 7 to 9 | Read press and official texts and write formal correspondence |
| 4. Speaking and culture | 10 to 12 | Deliver an address and build relationships with confidence |

> **Tip:** Hindi has a word for politeness at every level: आप, महोदय, माननीय. By the end of this programme you will choose between them without hesitation.

### Before you begin
You should be able to read Devanagari comfortably, use the present, past and future tenses and hold a simple conversation. Not sure? Book a free demo class and your tutor will check your level.

### Your first task
Introduce yourself in the chat below: your name, your work and **one situation** in which you need Hindi. Write in English or in Hindi. Your tutor will use it to shape your lessons.$t$)
  returning id into l_id;

  ------------------------------------------------------------------
  -- 2. Honorifics
  ------------------------------------------------------------------
  insert into public.lessons (course_id, position, title, kind, duration_min, is_preview, content)
  values (c_id, 2, 'Module 1 · Honorifics and forms of address (सम्मानसूचक शब्द)', 'reading', 30, false, $t$## Three levels of "you"

Hindi has three words for "you". At work you will use **आप** almost all the time.

| Pronoun | Use | Example |
|---|---|---|
| आप (aap) | Respectful. Seniors, officials, clients, strangers | आप कैसे हैं? |
| तुम (tum) | Familiar. Friends and colleagues you know well | तुम कहाँ जा रहे हो? |
| तू (too) | Very close, or rude. Avoid it at work | तू क्या कर रहा है? |

With **आप** the verb is always plural: आप **हैं**, आप **जा रहे हैं**, आप **करते हैं**.

> **Common mistake:** आप कहाँ जा रहे हो? mixes a respectful pronoun with a familiar verb. Say आप कहाँ जा रहे हैं?

## Polite requests

To make a request respectful, use the **-इए** form of the verb. Add **कृपया** for extra courtesy.

| Plain | Polite | Meaning |
|---|---|---|
| बैठो (baitho) | बैठिए (baithiye) | Please sit |
| बोलो (bolo) | बोलिए (boliye) | Please speak |
| देखो (dekho) | देखिए (dekhiye) | Please look |
| आओ (aao) | आइए (aaiye) | Please come |
| सुनो (suno) | सुनिए (suniye) | Please listen |

For a request about the future, use **-इएगा**: कृपया कल आइएगा। (kripya kal aaiyega) - Please come tomorrow.

## Titles and honorifics

| Title | Pronunciation | Use |
|---|---|---|
| महामहिम | mahaamahim | Your Excellency: heads of state, governors, ambassadors |
| माननीय | maananeeya | Honourable: ministers, judges, members of parliament |
| आदरणीय | aadarneeya | Respected: teachers, elders, senior figures |
| महोदय | mahodaya | Sir. Formal letters and speeches |
| महोदया | mahodayaa | Madam. Formal letters and speeches |
| श्रीमान | shreemaan | Mr, sir |
| श्रीमती | shreemati | Mrs |
| सुश्री | sushree | Ms |

Add **जी** after a name or title to show respect: शर्मा जी, राजदूत जी, डॉक्टर साहब. In writing, use **श्री** before a man's name: श्री अरुण कुमार.

> **Culture note:** In India people often use a surname with जी rather than a first name. Wait to be invited before using someone's first name.

## Putting it together

| Hindi | Meaning |
|---|---|
| माननीय मंत्री महोदय, आपका स्वागत है। | Honourable Minister, you are welcome. |
| श्रीमान शर्मा जी, कृपया बैठिए। | Mr Sharma, please be seated. |
| आदरणीय प्रोफ़ेसर साहब, मैं आपसे एक प्रश्न पूछना चाहता हूँ। | Respected Professor, I would like to ask you a question. |$t$)
  returning id into l_id;

  insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation, follow_up) values
  (l_id, 1, $t$Which pronoun is right when you speak to an ambassador you have just met?$t$,
   array[$t$तू$t$, $t$तुम$t$, $t$आप$t$, $t$हम$t$], 2,
   $t$आप is the respectful "you" for seniors, officials and strangers. तुम is for people you know well, and तू can sound rude.$t$,
   $t$Think of three people in your working life. Which "you" would you use with each in Hindi, and why? Share your answer with your tutor.$t$),
  (l_id, 2, $t$Choose the correct sentence.$t$,
   array[$t$आप कहाँ जा रहे हो?$t$, $t$आप कहाँ जा रहे हैं?$t$, $t$आप कहाँ जा रहा है?$t$, $t$आप कहाँ जाता है?$t$], 1,
   $t$With आप the verb takes the plural, respectful form: हैं, not हो, है or the singular endings.$t$,
   null),
  (l_id, 3, $t$Which request is the most courteous way to ask someone to come tomorrow?$t$,
   array[$t$कल आओ।$t$, $t$कल आइए।$t$, $t$कृपया कल आइएगा।$t$, $t$कल आ जाओ।$t$], 2,
   $t$कृपया adds courtesy and the -इएगा ending is the politest form for a request about the future.$t$,
   $t$Write two polite requests you might make this week at work, one for now and one for tomorrow, and send them to your tutor.$t$),
  (l_id, 4, $t$You are writing a formal letter to a woman whose name you do not know. Which salutation fits?$t$,
   array[$t$महोदय$t$, $t$महोदया$t$, $t$श्रीमान$t$, $t$तुम$t$], 1,
   $t$महोदया is the formal address for a woman, and महोदय for a man. श्रीमान means "Mr".$t$,
   null),
  (l_id, 5, $t$What does माननीय mean, and for whom is it normally used?$t$,
   array[$t$Friendly; for peers$t$, $t$Honourable; for ministers, judges and members of parliament$t$, $t$Rude; for strangers$t$, $t$Married; for women$t$], 1,
   $t$माननीय means "honourable". It is used for people who hold public office, such as ministers, judges and MPs.$t$,
   null);

  ------------------------------------------------------------------
  -- 3. Introductions
  ------------------------------------------------------------------
  insert into public.lessons (course_id, position, title, kind, duration_min, is_preview, content, transcript)
  values (c_id, 3, 'Module 1 · Introductions and official small talk (परिचय और औपचारिक बातचीत)', 'reading', 30, false, $t$## At an official reception

You will often introduce yourself, be introduced and make a few minutes of polite conversation. Study this dialogue between an ambassador and an official of the Ministry of External Affairs. When your tutor attaches a recording, listen first without reading, then read along.

| Speaker | Hindi | Meaning |
|---|---|---|
| श्री मेहता | नमस्कार, महोदया। मैं अरुण मेहता हूँ और विदेश मंत्रालय में संयुक्त सचिव के पद पर कार्यरत हूँ। | Greetings, Madam. I am Arun Mehta and I work as Joint Secretary in the Ministry of External Affairs. |
| राजदूत | नमस्कार, मेहता जी। आपसे मिलकर बहुत प्रसन्नता हुई। | Greetings, Mr Mehta. I am very pleased to meet you. |
| राजदूत | मुझे भारत आए अभी केवल तीन महीने हुए हैं। | It has been only three months since I came to India. |
| श्री मेहता | भारत में आपका स्वागत है। आपको यहाँ कैसा लग रहा है? | Welcome to India. How are you finding it here? |
| राजदूत | बहुत अच्छा। यहाँ के लोगों का आतिथ्य सचमुच प्रशंसनीय है। | Very good. The hospitality of the people here is truly admirable. |
| श्री मेहता | यह सुनकर हमें बहुत खुशी हुई। अगर आपको किसी चीज़ की ज़रूरत हो, तो कृपया बेझिझक बताइएगा। | We are very glad to hear that. If you need anything, please do tell us without hesitation. |
| राजदूत | धन्यवाद। मैं अगले सप्ताह आपके मंत्रालय में आपसे भेंट करना चाहूँगी। | Thank you. I would like to meet you at your ministry next week. |
| श्री मेहता | अवश्य। मैं अपने कार्यालय से समय की सूचना भिजवा दूँगा। | Certainly. I will have my office send word of the time. |

## Useful phrases

| Hindi | Pronunciation | Meaning |
|---|---|---|
| आपसे मिलकर बहुत प्रसन्नता हुई। | aapse milkar bahut prasannata hui | I am very pleased to meet you. |
| इनसे मिलिए, ये ... हैं। | inse miliye, ye ... hain | Please meet ..., this is ... |
| मैं आपका परिचय ... से कराना चाहूँगा। | main aapka parichay ... se karaana chaahoonga | I would like to introduce you to ... |
| आप कहाँ से पधारे हैं? | aap kahaan se padhaare hain | Where have you come from? (very respectful) |
| आपकी यात्रा कैसी रही? | aapki yaatra kaisi rahi | How was your journey? |
| आपके आने से हमें बहुत खुशी हुई। | aapke aane se hamein bahut khushi hui | We are very happy that you came. |

## Introducing yourself formally

> मेरा नाम ___ है। मैं ___ दूतावास में ___ के पद पर कार्यरत हूँ।

My name is ___. I work at the ___ embassy as ___.

कार्यरत ("employed, working") does not change for a man or a woman, which makes it a safe word to use.

## Grammar spotlight: the speaker's gender

First-person verbs agree with the **speaker**. The ambassador in the dialogue is a woman, so she says चाहूँगी. A man says चाहूँगा. The same applies to दूँगा / दूँगी and करूँगा / करूँगी.

> **Culture note:** Many professionals in India shake hands, and a greeting with folded hands (नमस्ते or नमस्कार) is always respectful, especially with elders. Follow the other person's lead.$t$,
  $t$श्री मेहता: नमस्कार, महोदया। मैं अरुण मेहता हूँ और विदेश मंत्रालय में संयुक्त सचिव के पद पर कार्यरत हूँ।
राजदूत: नमस्कार, मेहता जी। आपसे मिलकर बहुत प्रसन्नता हुई।
राजदूत: मुझे भारत आए अभी केवल तीन महीने हुए हैं।
श्री मेहता: भारत में आपका स्वागत है। आपको यहाँ कैसा लग रहा है?
राजदूत: बहुत अच्छा। यहाँ के लोगों का आतिथ्य सचमुच प्रशंसनीय है।
श्री मेहता: यह सुनकर हमें बहुत खुशी हुई। अगर आपको किसी चीज़ की ज़रूरत हो, तो कृपया बेझिझक बताइएगा।
राजदूत: धन्यवाद। मैं अगले सप्ताह आपके मंत्रालय में आपसे भेंट करना चाहूँगी।
श्री मेहता: अवश्य। मैं अपने कार्यालय से समय की सूचना भिजवा दूँगा।$t$)
  returning id into l_id;

  insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation, follow_up) values
  (l_id, 1, $t$Which sentence means "I am very pleased to meet you" in a formal setting?$t$,
   array[$t$आप कैसे हैं?$t$, $t$आपसे मिलकर बहुत प्रसन्नता हुई।$t$, $t$मैं ठीक हूँ।$t$, $t$फिर मिलेंगे।$t$], 1,
   $t$आपसे मिलकर ... प्रसन्नता हुई is the standard formal way to say you are pleased to meet someone.$t$,
   null),
  (l_id, 2, $t$Which question is the most respectful way to ask where a guest has come from?$t$,
   array[$t$तुम कहाँ से आए?$t$, $t$कहाँ से?$t$, $t$आप कहाँ से पधारे हैं?$t$, $t$आप कहाँ से आया?$t$], 2,
   $t$पधारना is a respectful verb for the arrival of a guest or a senior person. It combines naturally with आप and the plural हैं.$t$,
   null),
  (l_id, 3, $t$In the dialogue the ambassador says "... भेंट करना चाहूँगी". Why चाहूँगी and not चाहूँगा?$t$,
   array[$t$Because the ambassador is a woman and first-person verbs agree with the speaker$t$, $t$Because the official is a woman$t$, $t$Because it means "we"$t$, $t$Because it is a plural form$t$], 0,
   $t$In the first person, the verb shows the gender of the person speaking. A woman says चाहूँगी, a man says चाहूँगा.$t$,
   $t$Write three sentences introducing yourself at an official event: your name, your organisation and your role. Send them to your tutor for feedback.$t$);

  ------------------------------------------------------------------
  -- 4. Meetings
  ------------------------------------------------------------------
  insert into public.lessons (course_id, position, title, kind, duration_min, is_preview, content)
  values (c_id, 4, 'Module 2 · Meetings: agenda, chairing and minutes (बैठक)', 'reading', 30, false, $t$## Meeting vocabulary

| Hindi | Pronunciation | Meaning |
|---|---|---|
| बैठक | baithak | meeting |
| कार्यसूची | kaaryasoochi | agenda |
| अध्यक्षता | adhyakshata | chairing; presidency |
| प्रस्ताव | prastaav | proposal, motion |
| सुझाव | sujhaav | suggestion |
| सर्वसम्मति | sarvasammati | consensus |
| बहुमत | bahumat | majority |
| निर्णय | nirnay | decision |
| कार्यवृत्त | kaaryavritt | minutes of the meeting |
| समय-सीमा | samay-seema | deadline |
| स्थगित करना | sthagit karnaa | to postpone, to adjourn |

## Language for the chair

| Hindi | Meaning |
|---|---|
| आइए, बैठक आरंभ करते हैं। | Let us begin the meeting. |
| आज की कार्यसूची में तीन बिंदु हैं। | Today's agenda has three points. |
| पहला बिंदु बजट से संबंधित है। | The first point concerns the budget. |
| क्या किसी को कोई आपत्ति है? | Does anyone have an objection? |
| यह प्रस्ताव सर्वसम्मति से पारित होता है। | The proposal is passed unanimously. |
| अगली बैठक अगले मंगलवार को होगी। | The next meeting will be next Tuesday. |

## Language for participants

| Hindi | Meaning |
|---|---|
| मैं एक सुझाव देना चाहूँगा। | I would like to make a suggestion. (a woman says चाहूँगी) |
| क्या मैं कुछ जोड़ सकता हूँ? | May I add something? (a woman says सकती हूँ) |
| मैं इस बिंदु पर स्पष्टीकरण चाहता हूँ। | I would like clarification on this point. (a woman says चाहती हूँ) |
| मेरी राय में यह उचित होगा। | In my opinion, this would be appropriate. |
| कृपया इसे कार्यवृत्त में दर्ज किया जाए। | Please let this be recorded in the minutes. |

## Grammar spotlight: the formal passive

Official Hindi prefers the passive, which hides who did the action. Form it with the past participle plus **गया / गई / गए** (or **जाता है / जाएगा** for present and future). The verb agrees with the **object**.

| Hindi | Meaning |
|---|---|
| निर्णय लिया गया। | A decision was taken. |
| प्रस्ताव पारित किया गया। | The proposal was passed. |
| बैठक अगले सप्ताह तक स्थगित की गई। | The meeting was postponed until next week. |
| रिपोर्ट सोमवार को सौंपी जाएगी। | The report will be submitted on Monday. |

> **Common mistake:** बैठक स्थगित किया गया। बैठक is feminine, so the verb must be feminine too: स्थगित **की गई**.$t$)
  returning id into l_id;

  insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation, follow_up) values
  (l_id, 1, $t$What does कार्यवृत्त mean?$t$,
   array[$t$Agenda$t$, $t$Minutes of a meeting$t$, $t$Deadline$t$, $t$Majority$t$], 1,
   $t$कार्यवृत्त is the written record of what was discussed and decided: the minutes.$t$,
   null),
  (l_id, 2, $t$Choose the grammatically correct sentence.$t$,
   array[$t$बैठक स्थगित किया गया।$t$, $t$बैठक स्थगित की गई।$t$, $t$बैठक स्थगित करा गया।$t$, $t$बैठक स्थगित करी गई।$t$], 1,
   $t$In the passive the verb agrees with the object. बैठक is feminine, so the form is की गई.$t$,
   $t$Turn this into a formal passive sentence: "We decided to postpone the meeting." Send your version to your tutor.$t$),
  (l_id, 3, $t$You want to ask politely for clarification during a meeting. Which sentence works best?$t$,
   array[$t$मैं इस बिंदु पर स्पष्टीकरण चाहता हूँ।$t$, $t$यह गलत है।$t$, $t$आप चुप रहिए।$t$, $t$मुझे कुछ नहीं पूछना।$t$], 0,
   $t$It is direct but polite and names the exact point you want explained.$t$,
   $t$Draft the first three sentences you would say if you were chairing tomorrow's meeting. Send them to your tutor.$t$);

  ------------------------------------------------------------------
  -- 5. Negotiation
  ------------------------------------------------------------------
  insert into public.lessons (course_id, position, title, kind, duration_min, is_preview, content, transcript)
  values (c_id, 5, 'Module 2 · The language of negotiation (बातचीत की भाषा)', 'reading', 35, false, $t$## Agreeing and disagreeing with tact

| Hindi | Meaning |
|---|---|
| मैं आपसे सहमत हूँ। | I agree with you. |
| मैं आपकी बात समझता हूँ, परंतु ... | I understand your point, but ... |
| इस पर हमें थोड़ा और विचार करना होगा। | We will need to think about this a little more. |
| यह हमारे लिए कठिन होगा। | That will be difficult for us. (a soft refusal) |
| यह हमारे बजट से बाहर है। | This is beyond our budget. |
| क्या हम बीच का रास्ता निकाल सकते हैं? | Can we find a middle path? |
| हम इस शर्त पर राज़ी हैं कि ... | We agree on the condition that ... |

## Contract vocabulary

| Hindi | Pronunciation | Meaning |
|---|---|---|
| अनुबंध | anubandh | contract |
| शर्तें | shartein | terms and conditions |
| मूल्य | moolya | price |
| लागत | laagat | cost |
| भुगतान | bhugtaan | payment |
| आपूर्ति | aapoorti | supply |
| गुणवत्ता | gunvatta | quality |
| छूट | chhoot | discount |
| हस्ताक्षर | hastaakshar | signature |

## Grammar spotlight: conditions

Use **अगर ... तो ...** for "if ... then ...". The "if" clause takes the subjunctive.

| Hindi | Meaning |
|---|---|
| अगर आप कीमत कम करें, तो हम आदेश बढ़ा देंगे। | If you reduce the price, we will increase the order. |
| अगर आप समय पर भुगतान करें, तो हम छूट देंगे। | If you pay on time, we will give a discount. |

**बशर्ते (कि)** means "provided that" and introduces a firm condition: हम सहमत हैं, बशर्ते आपूर्ति समय पर हो।

## Dialogue: a supply agreement

| Speaker | Hindi | Meaning |
|---|---|---|
| खरीदार | हम आपके प्रस्ताव से प्रभावित हैं, परंतु मूल्य थोड़ा अधिक लग रहा है। | We are impressed by your proposal, but the price seems a little high. |
| विक्रेता | मैं आपकी बात समझता हूँ। अगर आप आदेश की मात्रा बढ़ा दें, तो हम दस प्रतिशत की छूट दे सकते हैं। | I understand. If you increase the quantity of the order, we can give a ten per cent discount. |
| खरीदार | यह एक अच्छा प्रस्ताव है। भुगतान की शर्तों के बारे में आपने क्या सोचा है? | That is a good offer. What have you thought about the payment terms? |
| विक्रेता | हम तीस दिन के भीतर भुगतान स्वीकार करेंगे। | We will accept payment within thirty days. |
| खरीदार | हमें पैंतालीस दिन चाहिए। क्या हम बीच का रास्ता निकाल सकते हैं? | We need forty-five days. Can we find a middle path? |
| विक्रेता | ठीक है, चालीस दिन पर हम सहमत हैं, बशर्ते आपूर्ति की समय-सीमा तय रहे। | Fine, we agree on forty days, provided the supply deadline stays fixed. |
| खरीदार | सहमत हूँ। हम अगले सप्ताह अनुबंध पर हस्ताक्षर कर सकते हैं। | Agreed. We can sign the contract next week. |$t$,
  $t$खरीदार: हम आपके प्रस्ताव से प्रभावित हैं, परंतु मूल्य थोड़ा अधिक लग रहा है।
विक्रेता: मैं आपकी बात समझता हूँ। अगर आप आदेश की मात्रा बढ़ा दें, तो हम दस प्रतिशत की छूट दे सकते हैं।
खरीदार: यह एक अच्छा प्रस्ताव है। भुगतान की शर्तों के बारे में आपने क्या सोचा है?
विक्रेता: हम तीस दिन के भीतर भुगतान स्वीकार करेंगे।
खरीदार: हमें पैंतालीस दिन चाहिए। क्या हम बीच का रास्ता निकाल सकते हैं?
विक्रेता: ठीक है, चालीस दिन पर हम सहमत हैं, बशर्ते आपूर्ति की समय-सीमा तय रहे।
खरीदार: सहमत हूँ। हम अगले सप्ताह अनुबंध पर हस्ताक्षर कर सकते हैं।$t$)
  returning id into l_id;

  insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation, follow_up) values
  (l_id, 1, $t$Which phrase signals disagreement politely?$t$,
   array[$t$आप गलत हैं।$t$, $t$मैं आपकी बात समझता हूँ, परंतु ...$t$, $t$यह बकवास है।$t$, $t$मैं नहीं सुनूँगा।$t$], 1,
   $t$Acknowledging the other person's point first and then adding परंतु keeps the tone respectful.$t$,
   $t$Write two ways to say "No, we cannot accept that price" without sounding blunt. Send them to your tutor.$t$),
  (l_id, 2, $t$What does "बीच का रास्ता" mean?$t$,
   array[$t$A shortcut$t$, $t$A middle path; a compromise$t$, $t$The wrong way$t$, $t$The main road$t$], 1,
   $t$बीच का रास्ता literally means "the way in the middle", which is the idiom for a compromise.$t$,
   null),
  (l_id, 3, $t$What does बशर्ते introduce?$t$,
   array[$t$A question$t$, $t$A firm condition ("provided that")$t$, $t$A greeting$t$, $t$A past event$t$], 1,
   $t$बशर्ते means "provided that". It adds a condition on which your agreement depends.$t$,
   null),
  (l_id, 4, $t$Complete the sentence: "अगर आप आदेश बढ़ा दें, ___ हम छूट दे सकते हैं।"$t$,
   array[$t$लेकिन$t$, $t$तो$t$, $t$और$t$, $t$कि$t$], 1,
   $t$अगर ... तो ... is the standard "if ... then ..." pair.$t$,
   $t$Make your own अगर ... तो ... sentence about a real negotiation you face and send it to your tutor.$t$);

  ------------------------------------------------------------------
  -- 6. Role-play
  ------------------------------------------------------------------
  insert into public.lessons (course_id, position, title, kind, duration_min, is_preview, content)
  values (c_id, 6, 'Module 2 · Speaking task: negotiate a supply agreement (भूमिका-अभ्यास)', 'speaking', 30, false, $t$## The scenario

You represent a foreign company that wants to buy goods from an Indian supplier. Your tutor plays the seller. You must agree **price, quantity, payment terms and a delivery deadline**, in Hindi, in a formal register.

## Prepare (15 minutes)

- Choose your goods and decide your limits: the highest price you will pay, the payment period you need and your delivery deadline.
- Write down **at least six phrases** from lessons 4 and 5 that you plan to use.
- Prepare one polite way to refuse an offer and one way to propose a compromise.

## Perform

Either book a live role-play with your tutor, or record yourself speaking both parts for 3 to 4 minutes, using the recorder below the lesson. Your tutor will listen and send you feedback scored on five criteria.

## How your tutor will respond

| Area | What your tutor listens for |
|---|---|
| Register | आप and respectful verb forms throughout; no slips into तुम |
| Vocabulary | Contract and negotiation terms used accurately |
| Accuracy | Gender agreement, postpositions, conditional sentences |
| Fluency | Natural pace, few long pauses, confident closing |

> **Tip:** Do not try to sound clever. A short, correct, polite sentence is more persuasive than a long one with a mistake in it.

When you are done, write in the chat what felt easy and what felt hard. Your tutor will answer with personal feedback and a plan for the next lesson.$t$);

  ------------------------------------------------------------------
  -- 7. Diplomatic vocabulary
  ------------------------------------------------------------------
  insert into public.lessons (course_id, position, title, kind, duration_min, is_preview, content)
  values (c_id, 7, 'Module 3 · Diplomatic vocabulary and bilateral relations (राजनय)', 'reading', 30, false, $t$## Core vocabulary

| Hindi | Pronunciation | Meaning |
|---|---|---|
| द्विपक्षीय संबंध | dvipakshiya sambandh | bilateral relations |
| बहुपक्षीय | bahupakshiya | multilateral |
| राजनयिक | raajnayik | diplomat; diplomatic |
| राजदूत | raajdoot | ambassador |
| उच्चायुक्त | uchchaayukt | High Commissioner |
| वार्ता | vaartaa | talks, dialogue |
| शिखर सम्मेलन | shikhar sammelan | summit |
| संयुक्त वक्तव्य | sanyukt vaktavya | joint statement |
| प्रतिनिधिमंडल | pratinidhimandal | delegation |
| समझौता ज्ञापन | samjhauta gyaapan | memorandum of understanding (MoU) |
| सहयोग | sahyog | cooperation |
| साझेदारी | saajhedaari | partnership |
| व्यापार | vyaapaar | trade |
| निवेश | nivesh | investment |
| सुरक्षा | suraksha | security |
| जलवायु परिवर्तन | jalvaayu parivartan | climate change |
| सांस्कृतिक आदान-प्रदान | saanskritik aadaan-pradaan | cultural exchange |
| आपसी विश्वास | aapsi vishwaas | mutual trust |

## Reading practice

Read the paragraph below, which was written for practice. First read for the gist, then look up any word you do not know.

> दोनों देशों के नेताओं ने द्विपक्षीय संबंधों की समीक्षा की और व्यापार, निवेश तथा सांस्कृतिक आदान-प्रदान के क्षेत्र में सहयोग बढ़ाने पर सहमति जताई। उन्होंने कहा कि आपसी विश्वास और साझेदारी दोनों देशों के लोगों के हित में है। इस अवसर पर दोनों पक्षों के बीच शिक्षा के क्षेत्र में एक समझौता ज्ञापन पर हस्ताक्षर भी किए गए।

**Meaning:** The leaders of the two countries reviewed bilateral relations and agreed to increase cooperation in trade, investment and cultural exchange. They said that mutual trust and partnership are in the interest of the people of both countries. On this occasion, a memorandum of understanding in the field of education was also signed between the two sides.

## Notice

- **तथा** and **एवं** are formal words for "and".
- **के क्षेत्र में** ("in the field of") is common in official writing.
- **सहमति जताई** means "expressed agreement". Formal Hindi often uses a noun plus a verb instead of a single verb.$t$)
  returning id into l_id;

  insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation, follow_up) values
  (l_id, 1, $t$What did the leaders agree to do in the reading passage?$t$,
   array[$t$Reduce trade$t$, $t$Increase cooperation in trade, investment and cultural exchange$t$, $t$Close their embassies$t$, $t$Postpone the talks$t$], 1,
   $t$The passage says they agreed (सहमति जताई) to increase cooperation (सहयोग बढ़ाने) in trade, investment and cultural exchange.$t$,
   null),
  (l_id, 2, $t$What was signed on this occasion?$t$,
   array[$t$A visa treaty$t$, $t$A memorandum of understanding in the field of education$t$, $t$A trade ban$t$, $t$A loan agreement$t$], 1,
   $t$समझौता ज्ञापन is an MoU, and the passage says it was in the field of education (शिक्षा के क्षेत्र में).$t$,
   null),
  (l_id, 3, $t$What does "द्विपक्षीय" mean?$t$,
   array[$t$Between two sides (bilateral)$t$, $t$Between many countries (multilateral)$t$, $t$Military$t$, $t$Cultural$t$], 0,
   $t$द्वि means "two" and पक्ष means "side". बहुपक्षीय is the word for multilateral.$t$,
   $t$Summarise the reading passage in two sentences of your own, using at least three words from the table. Send them to your tutor.$t$);

  ------------------------------------------------------------------
  -- 8. Reading the press
  ------------------------------------------------------------------
  insert into public.lessons (course_id, position, title, kind, duration_min, is_preview, content)
  values (c_id, 8, 'Module 3 · Reading the Hindi press (समाचार की भाषा)', 'reading', 30, false, $t$## How headlines work

Hindi headlines are short. They drop small words and often leave out the verb.

| Headline (written for practice) | Meaning |
|---|---|
| भारत और जापान के बीच व्यापार समझौते पर बातचीत शुरू | Talks begin between India and Japan on a trade agreement |
| जलवायु परिवर्तन पर वैश्विक सम्मेलन अगले महीने | Global conference on climate change next month |
| राजदूत ने की विदेश मंत्री से मुलाक़ात, द्विपक्षीय सहयोग पर चर्चा | Ambassador meets Foreign Minister, discusses bilateral cooperation |

> **Grammar note:** In राजदूत ने की मुलाक़ात the verb की is feminine because it agrees with the object मुलाक़ात, not with the subject. This is how the past tense with **ने** works.

## Connectors that carry an argument

| Hindi | Meaning |
|---|---|
| इसलिए, अतः | so, therefore |
| क्योंकि, चूँकि | because, since |
| ताकि | so that |
| हालाँकि | although |
| जबकि | whereas, while |
| परंतु, किंतु | but (formal) |
| फिर भी | even so |
| इसके अलावा, साथ ही | in addition |
| दूसरी ओर | on the other hand |

## Reading practice

> हालाँकि दोनों देशों के बीच व्यापार पिछले वर्षों में बढ़ा है, फिर भी विशेषज्ञों का मानना है कि अभी बहुत संभावनाएँ बाकी हैं। इसलिए अगले महीने होने वाली वार्ता में निवेश के नए अवसरों पर विशेष ध्यान दिया जाएगा, ताकि दोनों पक्षों को लाभ हो।

**Meaning:** Although trade between the two countries has grown in recent years, experts believe that many possibilities remain. Therefore the talks next month will give special attention to new investment opportunities, so that both sides benefit.

## Strategy

1. Find the main verb of each sentence first.
2. Mark the connectors: they tell you how the ideas relate.
3. Guess unknown nouns from context before using a dictionary.
4. Re-read once for meaning, once for style.$t$)
  returning id into l_id;

  insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation, follow_up) values
  (l_id, 1, $t$"हालाँकि" is closest in meaning to:$t$,
   array[$t$because$t$, $t$although$t$, $t$so that$t$, $t$therefore$t$], 1,
   $t$हालाँकि introduces a contrast: "although". It is often followed by फिर भी ("even so").$t$,
   null),
  (l_id, 2, $t$Which connector expresses purpose ("so that")?$t$,
   array[$t$ताकि$t$, $t$इसलिए$t$, $t$जबकि$t$, $t$क्योंकि$t$], 0,
   $t$ताकि introduces the purpose of an action and takes the subjunctive: ... ताकि दोनों पक्षों को लाभ हो.$t$,
   null),
  (l_id, 3, $t$In "राजदूत ने की मुलाक़ात", why is the verb की (feminine)?$t$,
   array[$t$Because the ambassador is a woman$t$, $t$Because the verb agrees with the object मुलाक़ात, which is feminine$t$, $t$Because it is plural$t$, $t$It should be किया$t$], 1,
   $t$With ने in the past tense, the verb agrees with the object. मुलाक़ात is feminine, so the verb is की.$t$,
   $t$Find a Hindi news article on a topic from your own work, pick one long sentence and send it to your tutor with your questions about it.$t$);

  ------------------------------------------------------------------
  -- 9. Correspondence
  ------------------------------------------------------------------
  insert into public.lessons (course_id, position, title, kind, duration_min, is_preview, content)
  values (c_id, 9, 'Module 3 · Formal correspondence: letters and emails (औपचारिक पत्र)', 'reading', 35, false, $t$## The shape of a formal letter

| Part | Hindi | Notes |
|---|---|---|
| Addressee | सेवा में | "To", followed by the name and designation |
| Subject | विषय: | One line that states the purpose |
| Reference | संदर्भ: | Optional: earlier letter or file number |
| Salutation | महोदय / महोदया | Sir / Madam |
| Body | सविनय निवेदन है कि ... | "I respectfully submit that ..." |
| Closing line | आपके शीघ्र उत्तर की प्रतीक्षा में | Awaiting your early reply |
| Sign-off | भवदीय / भवदीया | Yours sincerely (man / woman) |

## A model letter

> **सेवा में,**
> संयुक्त सचिव (पूर्व एशिया),
> विदेश मंत्रालय, नई दिल्ली।
>
> **विषय:** द्विपक्षीय व्यापार पर चर्चा हेतु बैठक का अनुरोध।
>
> महोदय,
>
> सविनय निवेदन है कि हमारा प्रतिनिधिमंडल अगले माह भारत की यात्रा पर आ रहा है। इस अवसर पर हम द्विपक्षीय व्यापार के विषय पर आपके साथ एक बैठक करना चाहते हैं।
>
> अतः आपसे अनुरोध है कि कृपया बैठक के लिए उपयुक्त तिथि एवं समय की सूचना देने का कष्ट करें।
>
> आपके शीघ्र उत्तर की प्रतीक्षा में,
>
> भवदीय,
> (हस्ताक्षर)
> नाम, पद और दूतावास

## Phrases for requests and thanks

| Hindi | Meaning |
|---|---|
| ... का कष्ट करें | Kindly (take the trouble to) ... |
| कृपया ... की सूचना दें | Please inform us of ... |
| संलग्न दस्तावेज़ | enclosed document |
| आपके सहयोग के लिए धन्यवाद | Thank you for your cooperation |
| आपकी अनुमति से | With your permission |

## Emails

An email is shorter and slightly warmer. Open with **प्रिय श्री शर्मा जी,** or **आदरणीय महोदया,** and close with **सादर,** ("with respect") or **धन्यवाद सहित,**.

## Your writing task

Write a formal letter, in Hindi, asking an official for a meeting. Use विषय, सविनय निवेदन है कि and a closing line. Then paste it in the chat below. Your tutor will return it with corrections and an improved version.$t$)
  returning id into l_id;

  insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation, follow_up) values
  (l_id, 1, $t$Which word introduces the one-line purpose of a formal letter?$t$,
   array[$t$विषय$t$, $t$सेवा में$t$, $t$भवदीय$t$, $t$संलग्न$t$], 0,
   $t$विषय means "subject". सेवा में addresses the letter, भवदीय signs it off and संलग्न means "enclosed".$t$,
   null),
  (l_id, 2, $t$Which closing is correct for a woman writing a formal letter?$t$,
   array[$t$भवदीय$t$, $t$भवदीया$t$, $t$महोदय$t$, $t$संदर्भ$t$], 1,
   $t$भवदीया is the feminine form of भवदीय ("yours sincerely").$t$,
   null),
  (l_id, 3, $t$What does "कृपया बैठक की तिथि बताने का कष्ट करें" mean?$t$,
   array[$t$Kindly tell us the date of the meeting$t$, $t$Do not tell us the date$t$, $t$I will tell you the date$t$, $t$The meeting is cancelled$t$], 0,
   $t$"... का कष्ट करें" is a very polite way of asking someone to do something for you.$t$,
   $t$Rewrite one request from your own work in the "... का कष्ट करें" style and send it to your tutor.$t$);

  ------------------------------------------------------------------
  -- 10. Speeches
  ------------------------------------------------------------------
  insert into public.lessons (course_id, position, title, kind, duration_min, is_preview, content, transcript)
  values (c_id, 10, 'Module 4 · Speeches, toasts and expressions of thanks (भाषण और आभार)', 'reading', 30, false, $t$## The shape of a short address

| Step | Hindi | Meaning |
|---|---|---|
| 1. Greet the audience | माननीय अतिथिगण, देवियो और सज्जनो | Honourable guests, ladies and gentlemen |
| 2. Thank the hosts | मैं आयोजकों का हृदय से आभार व्यक्त करता हूँ। | I sincerely thank the organisers. (a woman says करती हूँ) |
| 3. State the purpose | आज हम यहाँ ... के लिए एकत्र हुए हैं। | Today we have gathered here for ... |
| 4. Make two or three points | पहला ... दूसरा ... तीसरा ... | First ... second ... third ... |
| 5. Close with thanks | अंत में, मैं आप सभी का बहुत-बहुत धन्यवाद करता हूँ। | Finally, I thank you all very much. |

## A model welcome address

> माननीय अतिथिगण, देवियो और सज्जनो, नमस्कार। आज इस सम्मेलन में आप सभी का स्वागत करते हुए मुझे अत्यंत प्रसन्नता हो रही है। मैं आयोजकों का हृदय से आभार व्यक्त करता हूँ, जिन्होंने इस आयोजन को संभव बनाया। हमारे दोनों देशों के बीच मित्रता की जड़ें बहुत गहरी हैं। हमें विश्वास है कि आज की चर्चा से यह साझेदारी और मज़बूत होगी। अंत में, मैं आप सभी का बहुत-बहुत धन्यवाद करता हूँ।

**Meaning:** Honourable guests, ladies and gentlemen, greetings. It gives me great pleasure to welcome you all to this conference today. I sincerely thank the organisers, who made this event possible. The roots of friendship between our two countries are very deep. We are confident that today's discussion will make this partnership stronger. Finally, I thank you all very much.

## Thanks and good wishes

| Hindi | Meaning |
|---|---|
| आपके सहयोग के लिए हम आपके आभारी हैं। | We are grateful to you for your cooperation. |
| आपका योगदान अमूल्य है। | Your contribution is invaluable. |
| आपके उज्ज्वल भविष्य के लिए हार्दिक शुभकामनाएँ। | Warmest wishes for your bright future. |
| आइए, इस मित्रता के नाम हम सब अपना गिलास उठाएँ। | Let us all raise our glasses to this friendship. |

## Expressions that lift a speech

- **नींव का पत्थर**: a foundation stone. यह समझौता हमारी मित्रता की नींव का पत्थर है।
- **हाथ बँटाना**: to lend a hand. आप सबने इस काम में हाथ बँटाया।
- **एक कदम आगे बढ़ना**: to take a step forward. हम सहयोग की दिशा में एक कदम और आगे बढ़े हैं।

> **Tip:** Keep sentences short and pause after each one. A speech in a second language works best when it is simple, clear and unhurried.$t$,
  $t$माननीय अतिथिगण, देवियो और सज्जनो, नमस्कार। आज इस सम्मेलन में आप सभी का स्वागत करते हुए मुझे अत्यंत प्रसन्नता हो रही है। मैं आयोजकों का हृदय से आभार व्यक्त करता हूँ, जिन्होंने इस आयोजन को संभव बनाया। हमारे दोनों देशों के बीच मित्रता की जड़ें बहुत गहरी हैं। हमें विश्वास है कि आज की चर्चा से यह साझेदारी और मज़बूत होगी। अंत में, मैं आप सभी का बहुत-बहुत धन्यवाद करता हूँ।$t$)
  returning id into l_id;

  insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation, follow_up) values
  (l_id, 1, $t$How do you address a mixed audience formally?$t$,
   array[$t$देवियो और सज्जनो$t$, $t$दोस्तो$t$, $t$लड़को$t$, $t$अरे भाई$t$], 0,
   $t$देवियो और सज्जनो is the standard formal equivalent of "ladies and gentlemen".$t$,
   null),
  (l_id, 2, $t$What does "आभार व्यक्त करना" mean?$t$,
   array[$t$To express gratitude$t$, $t$To complain$t$, $t$To postpone$t$, $t$To agree$t$], 0,
   $t$आभार means gratitude and व्यक्त करना means to express.$t$,
   null),
  (l_id, 3, $t$Which sentence makes the best closing line for a speech?$t$,
   array[$t$अब मैं जा रहा हूँ।$t$, $t$अंत में, मैं आप सभी का बहुत-बहुत धन्यवाद करता हूँ।$t$, $t$बस इतना ही।$t$, $t$मुझे कुछ नहीं कहना।$t$], 1,
   $t$"अंत में" signals that you are closing, and thanking everyone leaves a warm last impression.$t$,
   $t$Write the opening two sentences of a welcome address for an event you might host, and send them to your tutor.$t$);

  ------------------------------------------------------------------
  -- 11. Culture
  ------------------------------------------------------------------
  insert into public.lessons (course_id, position, title, kind, duration_min, is_preview, content)
  values (c_id, 11, 'Module 4 · Culture, etiquette and relationship-building (शिष्टाचार)', 'reading', 25, false, $t$## Relationships first

In many Indian business and official settings, trust is built through conversation before business. A few minutes of small talk is not wasted time. This lesson gives you the Hindi for it. These are general observations: always follow your host's lead.

## Hospitality

Hosts often offer tea or refreshments and may insist. To decline politely, or to accept a little:

| Hindi | Meaning |
|---|---|
| जी, धन्यवाद। अभी नहीं। | No, thank you, not just now. |
| थोड़ा तो लीजिए। | Do have a little. (the host insisting) |
| अच्छा, थोड़ा सा। | All right, just a little. |
| आपकी बड़ी कृपा है। | That is very kind of you. |

## Small talk

| Hindi | Meaning |
|---|---|
| आपका परिवार कैसा है? | How is your family? |
| आपकी यात्रा कैसी रही? | How was your journey? |
| आपको भारत का खाना कैसा लगा? | How did you find Indian food? |
| यहाँ मौसम कैसा रहता है? | What is the weather like here? |

## Softening a request

| Hindi | Meaning |
|---|---|
| अगर आपको बुरा न लगे, तो ... | If you do not mind, ... |
| क्या मैं आपसे एक निवेदन कर सकता हूँ? | May I make a request of you? (a woman says सकती हूँ) |
| आपकी बड़ी कृपा होगी, अगर ... | It would be very kind of you if ... |

## Greetings for occasions

| Hindi | Occasion |
|---|---|
| दीपावली की हार्दिक शुभकामनाएँ। | Diwali |
| होली की शुभकामनाएँ। | Holi |
| नववर्ष की शुभकामनाएँ। | New Year |
| बहुत-बहुत बधाई हो। | Congratulations |

> **Culture note:** Meetings and events may start later than the time on the invitation. A short phone call or message to confirm the time shows courtesy and avoids confusion.$t$)
  returning id into l_id;

  insert into public.quiz_questions (lesson_id, position, prompt, options, correct_index, explanation, follow_up) values
  (l_id, 1, $t$A host offers you tea and you want to decline politely. Which reply is best?$t$,
   array[$t$नहीं चाहिए।$t$, $t$जी, धन्यवाद। अभी नहीं।$t$, $t$मुझे चाय पसंद नहीं है।$t$, $t$(say nothing)$t$], 1,
   $t$जी and धन्यवाद keep the reply warm, and अभी नहीं ("not just now") leaves the offer gracefully open.$t$,
   null),
  (l_id, 2, $t$Which greeting suits Diwali?$t$,
   array[$t$दीपावली की हार्दिक शुभकामनाएँ।$t$, $t$जन्मदिन मुबारक।$t$, $t$शुभ रात्रि।$t$, $t$फिर मिलेंगे।$t$], 0,
   $t$दीपावली is Diwali, and हार्दिक शुभकामनाएँ means "warmest good wishes".$t$,
   null),
  (l_id, 3, $t$What does "अगर आपको बुरा न लगे, तो ..." do in a sentence?$t$,
   array[$t$It gives an order$t$, $t$It softens a question or request ("if you do not mind")$t$, $t$It ends the conversation$t$, $t$It asks for money$t$], 1,
   $t$It is a courtesy formula placed before a request or a sensitive question.$t$,
   $t$Think of your next meeting in India. Write two sentences of small talk you would open with, and send them to your tutor.$t$);

  ------------------------------------------------------------------
  -- 12. Capstone
  ------------------------------------------------------------------
  insert into public.lessons (course_id, position, title, kind, duration_min, is_preview, content)
  values (c_id, 12, 'Module 4 · Capstone: a three-minute address and questions (समापन परियोजना)', 'speaking', 45, false, $t$## The assignment

Deliver a **three-minute address** in Hindi for a real or imagined audience from your own field: for example a welcome speech at a conference, a presentation to a ministry or a briefing to a visiting delegation. Then answer **three questions** from your tutor, in Hindi.

## Build your address

Your address must include:

- a formal greeting with at least one honorific (lesson 2)
- thanks to your hosts or audience (lesson 10)
- at least **four terms** from the diplomacy or negotiation vocabulary (lessons 5 and 7)
- at least **one formal passive sentence** (lesson 4)
- at least **two connectors** such as हालाँकि, इसलिए, ताकि (lesson 8)
- a clear closing line

## Timeline

| Step | What to do |
|---|---|
| Day 1 | Write an outline and send it to your tutor in the chat |
| Day 2 | Write the full text. Your tutor returns corrections |
| Day 3 | Rehearse aloud, then record or deliver it live |
| Day 4 | Answer your tutor's three questions and review the feedback |

## Self-check before you submit

1. Did I use आप and respectful verb forms throughout?
2. Is every sentence short enough to say clearly?
3. Did I check gender agreement in the passive sentences?
4. Did I pause after each point?

## What happens next

Your tutor will give detailed feedback on register, vocabulary, accuracy and delivery, and will suggest what to practise next, whether that is a more advanced programme or sessions tailored to your work. Congratulations on getting this far.$t$);

  -- Group the lessons into modules, tidy their titles and list what learners will be able to do.
  update public.lessons l set
    module = case
      when l.position = 1 then 'Start here'
      when l.position in (2, 3) then 'Module 1 · Formal register and protocol'
      when l.position in (4, 5, 6) then 'Module 2 · Meetings and negotiation'
      when l.position in (7, 8, 9) then 'Module 3 · Diplomacy and the written word'
      else 'Module 4 · Speaking and culture'
    end,
    title = regexp_replace(l.title, '^Module \d+ · ', '')
  where l.course_id = c_id;

  update public.courses set outcomes = array[
    $t$Address and introduce officials, ministers and ambassadors with the right honorifics$t$,
    $t$Take part in formal meetings: raise proposals, ask for clarification and follow the minutes$t$,
    $t$Negotiate with tact: agree, disagree politely and propose a compromise$t$,
    $t$Read Hindi press reports and official statements on bilateral relations$t$,
    $t$Write formal letters and emails in correct official Hindi$t$,
    $t$Deliver a short address, thank your hosts and answer questions$t$,
    $t$Use hospitality and small talk to build relationships in India$t$,
    $t$Use the formal passive, conditions and connectors that official Hindi relies on$t$
  ] where id = c_id;

  raise notice 'Seeded course % with its lessons and quizzes.', c_id;
end
$seed$;

// Area 1 PRD v2, Module M7: the words a founder agrees to.
//
// These live next to POLICY_VERSION, which they belong to, because a recorded
// consent is only meaningful if the exact wording it refers to can be produced
// later. Changing any sentence here means bumping POLICY_VERSION in consent.ts,
// which makes every earlier grant stop counting and asks the founder again.
//
// NOT YET REVIEWED BY A LAWYER. India's Digital Personal Data Protection Act,
// 2023 governs this notice, and the PRD's open question Q6 requires legal
// review before public launch. This is a plain-language draft so the product
// does not record agreement to nothing; it is not legal advice and must not be
// shipped to the public as final.
import { POLICY_VERSION, RETENTION_DAYS } from './consent'

export type ConsentCopy = {
  title: string
  // What is stored, why, and what it changes for them.
  points: string[]
  // How to take it back, and what happens when they do.
  withdraw: string
  agree: string
  decline: string
}

/**
 * The notice shown once, when a signed-in founder first saves an answer that
 * could identify them beyond their business. It has to say three things the
 * DPDP Act expects: what is kept, what for, and how to withdraw.
 */
export const CONSENT_TEXT: Record<'en' | 'hi' | 'mr', ConsentCopy> = {
  en: {
    title: 'May we save your personal answers?',
    points: [
      'A few of your answers are about you, not your business: your category, whether you have a disability, whether you belong to a minority community, your family income, and whether anyone in your family holds a government job.',
      'These decide how much money you get. Under CMEGP, for example, the same project pays 25% to one founder and 35% to another on exactly these answers.',
      'We store whether you have a document, never its number. We never keep your Aadhaar, PAN or bank account number.',
      'If you say no, you still see all your results. We just work them out without keeping these answers on our servers.',
    ],
    withdraw: `You can change your mind at any time. When you withdraw, we delete these answers from our servers the same day. You can also download or delete everything you have told us. Answers we have not used for ${Math.round(RETENTION_DAYS / 365)} years are deleted anyway.`,
    agree: 'Yes, save my answers',
    decline: 'No, do not save them',
  },
  hi: {
    title: 'क्या हम आपके निजी जवाब सहेज सकते हैं?',
    points: [
      'आपके कुछ जवाब आपके बारे में हैं, आपके व्यवसाय के बारे में नहीं: आपका वर्ग, दिव्यांगता, अल्पसंख्यक समुदाय, परिवार की आय, और परिवार में किसी की सरकारी नौकरी।',
      'इन्हीं से तय होता है कि आपको कितना पैसा मिलेगा। उदाहरण के लिए CMEGP में एक ही प्रोजेक्ट पर किसी को 25% और किसी को 35% मिलता है, इन्हीं जवाबों के आधार पर।',
      'हम यह सहेजते हैं कि आपके पास कागज़ है या नहीं, उसका नंबर कभी नहीं। आपका आधार, PAN या बैंक खाता नंबर हम कभी नहीं रखते।',
      'अगर आप मना करते हैं, तो भी आपको पूरे नतीजे दिखेंगे। हम उन्हें निकाल लेंगे, बस ये जवाब अपने सर्वर पर नहीं रखेंगे।',
    ],
    withdraw: `आप कभी भी अपना मन बदल सकते हैं। जब आप सहमति वापस लेंगे, हम ये जवाब उसी दिन अपने सर्वर से मिटा देंगे। आप अपनी सारी जानकारी डाउनलोड या मिटा भी सकते हैं। जो जवाब ${Math.round(RETENTION_DAYS / 365)} साल तक काम में नहीं आते, वे अपने आप मिट जाते हैं।`,
    agree: 'हाँ, मेरे जवाब सहेजें',
    decline: 'नहीं, मत सहेजें',
  },
  mr: {
    title: 'तुमची वैयक्तिक उत्तरे जतन करू का?',
    points: [
      'तुमची काही उत्तरे तुमच्याबद्दल आहेत, व्यवसायाबद्दल नाहीत: तुमचा प्रवर्ग, दिव्यांगत्व, अल्पसंख्याक समुदाय, कुटुंबाचे उत्पन्न, आणि कुटुंबातील कोणाची सरकारी नोकरी.',
      'यावरूनच तुम्हाला किती पैसे मिळतील हे ठरते. उदाहरणार्थ CMEGP मध्ये त्याच प्रकल्पावर एकाला 25% आणि दुसऱ्याला 35% मिळते, याच उत्तरांवरून.',
      'तुमच्याकडे कागदपत्र आहे का हे आम्ही जतन करतो, त्याचा क्रमांक कधीच नाही. तुमचा आधार, PAN किंवा बँक खाते क्रमांक आम्ही कधीच ठेवत नाही.',
      'तुम्ही नाही म्हटले तरी तुम्हाला सर्व निकाल दिसतील. आम्ही ते काढून देऊ, फक्त ही उत्तरे आमच्या सर्व्हरवर ठेवणार नाही.',
    ],
    withdraw: `तुम्ही कधीही मत बदलू शकता. संमती मागे घेतल्यावर आम्ही ही उत्तरे त्याच दिवशी सर्व्हरवरून मिटवतो. तुम्ही तुमची सर्व माहिती डाउनलोड किंवा मिटवूही शकता. ${Math.round(RETENTION_DAYS / 365)} वर्षे न वापरलेली उत्तरे आपोआप मिटवली जातात.`,
    agree: 'होय, माझी उत्तरे जतन करा',
    decline: 'नाही, जतन करू नका',
  },
}

/** True while the wording still needs a lawyer's reading (PRD open question Q6). */
export const CONSENT_TEXT_NEEDS_LEGAL_REVIEW = true

/** The version these words belong to, so a recorded grant can be traced to them. */
export const CONSENT_TEXT_VERSION = POLICY_VERSION

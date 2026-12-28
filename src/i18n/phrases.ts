/**
 * Every sentence that is read aloud to a person.
 * The Hausa is a DRAFT. A Hausa-speaking health worker must check each line before real use.
 * The list is fixed, so each line is recorded once and then played without internet.
 */
export interface Phrase {
  ha: string;
  en: string;
  /** Where it is used, shown in the voice studio. */
  group: PhraseGroup;
}

export type PhraseGroup = 'Agreement' | 'Danger check' | 'Health questions' | 'During the tests' | 'Results' | 'Follow-up call';

export const phrases = {
  consentIntro: {
    group: 'Agreement',
    ha: 'Za mu yi muku tambayoyi game da lafiyarku, mu auna hawan jininku, mu gwada fitsarinku. Kuna iya dainawa a kowane lokaci.',
    en: 'We will ask about your health and test your blood pressure and urine. You can stop at any time.',
  },
  consentTest: { group: 'Agreement', ha: 'Za mu iya gwada ku mu ajiye sakamakon?', en: 'May we test you and keep your results?' },
  consentContact: { group: 'Agreement', ha: 'Za mu iya tuntuɓar ku game da zuwa asibiti?', en: 'May we contact you about visits?' },
  consentShare: { group: 'Agreement', ha: 'Za mu iya ba asibiti sakamakon?', en: 'May we share results with the clinic?' },
  danger: {
    group: 'Danger check',
    ha: 'Shin a yau fitsarinku ya ragu sosai ko ya tsaya, ko kuna fama da wahalar numfashi, ko ruɗewa?',
    en: 'Today, are you passing almost no urine, struggling to breathe, or confused?',
  },
  hospitalNow: {
    group: 'Danger check',
    ha: 'Don Allah ku je asibiti mafi kusa yanzu. Kada ku jira.',
    en: 'Please go to the nearest hospital now. Do not wait.',
  },
  highBloodPressure: {
    group: 'Health questions',
    ha: 'Shin ma’aikacin lafiya ya taɓa gaya muku cewa kuna da hawan jini?',
    en: 'Has a health worker ever told you that you have high blood pressure?',
  },
  diabetes: {
    group: 'Health questions',
    ha: 'Shin ma’aikacin lafiya ya taɓa gaya muku cewa kuna da ciwon sukari?',
    en: 'Has a health worker ever told you that you have diabetes?',
  },
  familyKidneyDisease: {
    group: 'Health questions',
    ha: 'Shin mahaifinku, mahaifiyarku, ɗan’uwanku, ’yar’uwarku ko ɗanku ya taɓa yin ciwon ƙoda ko wankin ƙoda?',
    en: 'Has a parent, brother, sister or child of yours had kidney disease or dialysis?',
  },
  ownKidneyProblem: {
    group: 'Health questions',
    ha: 'Shin kun taɓa samun matsalar ƙoda, ko kun taɓa ganin jini a fitsarinku?',
    en: 'Have you ever had a kidney problem, or seen blood in your urine?',
  },
  heartDiseaseOrStroke: {
    group: 'Health questions',
    ha: 'Shin kun taɓa samun ciwon zuciya ko shanyewar ɓarin jiki?',
    en: 'Have you ever had heart disease or a stroke?',
  },
  giveCup: {
    group: 'During the tests',
    ha: 'Don Allah ku yi fitsari a cikin wannan kofin, sannan ku dawo da shi.',
    en: 'Please pass urine into this cup, then bring it back.',
  },
  restNow: {
    group: 'During the tests',
    ha: 'Don Allah ku zauna ku huta na minti biyar kafin mu auna hawan jininku.',
    en: 'Please sit and rest for five minutes before we measure your blood pressure.',
  },
  stillForBp: {
    group: 'During the tests',
    ha: 'Don Allah ku zauna shiru, kada ku yi magana yayin da muke aunawa.',
    en: 'Please sit quietly and do not talk while we measure.',
  },
  resultNormal: {
    group: 'Results',
    ha: 'Mun gode. Gwajin yau bai nuna matsala ba. Don Allah a sake auna hawan jininku da gwada fitsarinku bayan shekara ɗaya.',
    en: 'Thank you. Today’s tests did not show a problem. Please have your blood pressure and urine checked again in one year.',
  },
  resultRepeat: {
    group: 'Results',
    ha: 'Muna buƙatar sake duba ku. Wannan ba ya nufin kuna da ciwon ƙoda tukuna. Don Allah ku dawo a ranar da muka ba ku.',
    en: 'We need to check you again. This does not yet mean you have kidney disease. Please come back on the date we give you.',
  },
  resultClinic: {
    group: 'Results',
    ha: 'Muna so likita ya duba ku a asibiti. Wannan ba ya nufin kuna da ciwon ƙoda tukuna. Don Allah ku je a ranar da muka ba ku.',
    en: 'We want a doctor to check you at the clinic. This does not yet mean you have kidney disease. Please go on the date we give you.',
  },
  callOpening: {
    group: 'Follow-up call',
    ha: 'Sannu. Ina kira daga ƙungiyar lafiya ta Hadejia. Ina magana da wanda na kira?',
    en: 'Hello. I am calling from the Hadejia health team. Am I speaking with the person I called?',
  },
  callMissed: {
    group: 'Follow-up call',
    ha: 'Kun yi alƙawarin zuwa duba lafiya amma ba ku samu zuwa ba. Wace rana za ku iya zuwa?',
    en: 'You had a health appointment but could not come. Which day can you come?',
  },
} as const satisfies Record<string, Phrase>;

export type PhraseId = keyof typeof phrases;
export const phraseIds = Object.keys(phrases) as PhraseId[];
export const phraseGroups = [...new Set(phraseIds.map((id) => phrases[id].group))];

export const answerWords = {
  yes: { ha: 'Eh', en: 'Yes' },
  no: { ha: 'A’a', en: 'No' },
  unsure: { ha: 'Ban sani ba', en: 'Does not know' },
} as const;

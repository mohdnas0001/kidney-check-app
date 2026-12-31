# Guidelines for health apps and for AI in health

Looked up on 31 December 2026. This list helps the team. It is not legal advice, and it does not replace an approval.

**In short:** the app compares each test number with a fixed limit. No AI gives, changes or explains a result. The only place where AI is allowed is a computer-made Hausa voice, and the app marks it.

## What the app does

| Guideline | What it asks | What the app does |
| --- | --- | --- |
| [WHO, ethics and governance of AI for health](https://who.int/news/item/28-06-2021-who-issues-first-global-report-on-ai-in-health-and-six-guiding-principles-for-its-design-and-use) | People stay in control of medical decisions | "You have the last word" on the result screen: measure again, book the clinic as well, ask the supervisor, or send to hospital. The choice and the reason stay on the visit (`Visit.reviews`) |
| | People can see how a result was made | "Why the app says this" puts each number next to its limit. "How the app decides" in Settings shows all limits, their source and their version |
| | It works for everyone | Hausa first, read aloud, works without internet, and people without a phone can take part |
| [FDA, clinical decision support, January 2026](https://www.fda.gov/media/109618/download) | Show who the tool is for, what goes in, the logic, the sources, and what is missing or unknown | The same two places. "What the app does not know" lists tests that were not done, answers it did not use, and that no blood was tested (`src/domain/explain.ts`) |
| [Nigeria Data Protection Act guidance, GAID 2025](https://ndpc.gov.ng/wp-content/uploads/2025/07/NDP-ACT-GAID-2025-MARCH-20TH.pdf) | Clear consent for health data, with a real way to say no | Three separate answers, nothing chosen in advance, read aloud in Hausa. A no to the first one saves nothing |
| | Taking consent back is as easy as giving it | "What this person agreed to" on the person screen, one switch each. A no to contact stops calls and messages, and a no to testing stops an open visit. Earlier answers are kept (`Visit.earlierConsents`) |
| [Nigeria, National Telemedicine Guidelines 2026](https://fmino.gov.ng/national-council-on-health-approves-2026-national-telemedicine-guidelines/) | AI only supports, a clinician decides. Plain words in the person's language. A written emergency route | No AI in results. Hausa and English phrases. The emergency steps: call, handover words, transport, and a check that the person arrived |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [NHS service manual](https://service-manual.nhs.uk/accessibility/design) | Words are easy to read, and colour never works alone | `src/theme.test.ts` fails when a pair is hard to read: 7 to 1 for main text and labels, 4.5 to 1 at least for the rest, 3 to 1 for shapes that carry meaning. Every colour comes with a word or a sign |
| | Easy to touch, calm movement | Main buttons are 48 or higher. Movement stops when the phone asks for less movement |

The text of the telemedicine guidelines itself was not found online. The points above come from the ministry's news page and a [legal summary](https://www.legal500.com/intelligence/nigeria/food-drugs-healthcare-life-sciences/nigerias-telemedicine-guidelines-2026-regulatory-requirements-for-healthcare-providers-and-healthtech-businesses). Ask the Federal Ministry of Health for the full document.

## Where the limits come from

| Limit | Source |
| --- | --- |
| Blood pressure 140/90 raised, 180/110 very high, measured again after 1 to 4 weeks | [International Society of Hypertension 2020](https://www.aafp.org/afp/2021/0615/p763) |
| Urine albumin 3 mg/mmol raised and repeated in the early morning, 70 mg/mmol without a repeat | NICE guideline NG203, 2021 ([summary](https://gpnotebook.com/pages/renal-medicine/urinary-albumincreatinine-ratio)) |

They are still draft 1. A clinical lead must approve them for Hadejia.

## What people still have to do

- [ ] **NAFDAC:** ask whether this app must be registered. An app with a medical purpose can count as [software as a medical device](https://nafdac.gov.ng/wp-content/uploads/Files/Resources/Guidelines/DR_And_R_Guidelines/Guidelines-for-Registration-of-Software-as-a-Medical-Device-SaMD-in-Nigeria.pdf), and clinical evidence is then needed.
- [ ] **Clinical lead:** approve every limit in `src/domain/rules.ts`, and then change `RULES_VERSION`.
- [ ] **Data protection:** write a data protection impact assessment, name a responsible person, and have a plan to report a leak within 72 hours.
- [ ] **Where records live:** a server in Nigeria, or in a country that the Nigeria Data Protection Commission accepts.
- [ ] **How long records live:** the telemedicine guidelines are reported to ask for at least six years. Decide with the clinic how that fits with a request to delete.
- [ ] **Sharing:** the server must check the third agreement before it sends a result to the clinic.
- [ ] **National systems:** plan the link to the Nigeria Digital Health Architecture.
- [ ] **Hausa:** a Hausa-speaking health worker checks every phrase and every recording.
- [ ] **Encryption:** records on the phone are not encrypted yet.
- [ ] **Larger text:** words grow up to 1.4 times. WCAG asks for 2 times, so large settings still need work.
- [ ] **Real use:** test with health workers on their own phones, in sunlight, and with a screen reader.

/** Says in plain words why the app gives a result, and what it did not know. The numbers come from the rules, so the words can never disagree with them. */
import { classifyBp, classifyUrine, LIMITS, round1 } from './rules';
import { RISK_QUESTIONS, type DelayReasons, type RiskQuestion, type Visit } from './types';

export interface Reason {
  test: 'bp' | 'urine';
  /** The number next to its limit. */
  title: string;
  /** What the limit asks for. */
  sub: string;
}

export interface Explanation {
  reasons: Reason[];
  /** What was not tested, not known or not used. */
  gaps: string[];
}

export const riskNames: Record<RiskQuestion, string> = {
  highBloodPressure: 'high blood pressure',
  diabetes: 'diabetes',
  familyKidneyDisease: 'kidney disease in the family',
  ownKidneyProblem: 'a past kidney problem',
  heartDiseaseOrStroke: 'heart disease or a stroke',
};

const delayNames: Record<keyof DelayReasons, string> = { fever: 'fever', infection: 'a urine infection', period: 'a period' };

const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`);

export function explainResult(visit: Pick<Visit, 'kind' | 'bp' | 'urine' | 'delay' | 'answers'>): Explanation {
  const { bpRaised, bpVeryHigh, acrRaised, acrVeryRaised, bpRecheckAfterDays } = LIMITS;
  const reasons: Reason[] = [];
  const gaps: string[] = [];

  const last = visit.bp.at(-1);
  if (last) {
    const outcome = classifyBp(last);
    const limit = outcome === 'veryHigh' ? bpVeryHigh : bpRaised;
    const line = `${limit.systolic}/${limit.diastolic}`;
    reasons.push({
      test: 'bp',
      title: `${last.systolic}/${last.diastolic} is ${outcome === 'normal' ? 'below' : 'at or above'} ${line}`,
      sub: outcome === 'normal' ? 'No action for blood pressure' : `One raised day is not enough to be sure, so it is measured again after ${bpRecheckAfterDays} days`,
    });
  } else {
    gaps.push(visit.kind === 'urineRepeat' ? 'Blood pressure was not part of this visit.' : 'Blood pressure was not measured.');
  }

  if (visit.urine) {
    const { acr, sample } = visit.urine;
    const outcome = classifyUrine(acr, sample);
    const veryRaised = acr >= acrVeryRaised;
    reasons.push({
      test: 'urine',
      title: `Urine albumin ${round1(acr)} is ${outcome === 'normal' ? `below ${acrRaised}` : `${veryRaised ? acrVeryRaised : acrRaised} or more`}`,
      sub: outcome === 'normal' ? 'No action for urine'
        : veryRaised ? 'High enough for the clinic without a repeat'
        : outcome === 'repeat' ? 'A first raised result is always tested again'
        : 'Raised a second time, so a laboratory must confirm it',
    });
  } else {
    const why = visit.delay ? (Object.keys(delayNames) as (keyof DelayReasons)[]).filter((k) => visit.delay?.[k]).map((k) => delayNames[k]) : [];
    gaps.push(visit.kind === 'bpRecheck' ? 'Urine was not part of this visit.' : why.length > 0 ? `Urine was not tested today, because of ${list(why)}.` : 'Urine was not tested.');
  }

  const said = (answer: 'yes' | 'unsure') => list(RISK_QUESTIONS.filter((q) => visit.answers[q] === answer).map((q) => riskNames[q]));
  if (said('yes')) gaps.push(`This person said yes to ${said('yes')}. The answers do not change this result.`);
  if (said('unsure')) gaps.push(`This person does not know about ${said('unsure')}.`);
  gaps.push('No blood was tested. Some kidney problems only show in blood.');
  return { reasons, gaps };
}

import { Redirect, router, useLocalSearchParams, type Href } from 'expo-router';
import type { ComponentType } from 'react';
import { nextStep } from '../domain/flow';
import type { Emergency, Person, Visit } from '../domain/types';
import { usePerson, useApp, useVisit } from '../store';

export interface VisitProps {
  visit: Visit;
  person: Person;
}

/** Gives a visit screen its records, or goes back to the queue when the visit no longer exists. */
export function withVisit(Component: ComponentType<VisitProps>) {
  return function VisitRoute() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const visit = useVisit(id);
    const person = usePerson(visit?.personId);
    if (!visit || !person) return <Redirect href="/queue" />;
    return <Component visit={visit} person={person} />;
  };
}

export interface EmergencyProps {
  emergency: Emergency;
  person: Person;
}

export function withEmergency(Component: ComponentType<EmergencyProps>) {
  return function EmergencyRoute() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const emergency = useApp((s) => s.emergencies.find((e) => e.id === id));
    const person = usePerson(emergency?.personId);
    if (!emergency || !person) return <Redirect href="/queue" />;
    return <Component emergency={emergency} person={person} />;
  };
}

function stepHref(visitId: string): string {
  const s = useApp.getState();
  const visit = s.visits.find((v) => v.id === visitId);
  if (!visit) return '/queue';
  const step = nextStep(visit, Date.now());
  if (step.key !== 'handover') return `/visit/${visitId}/${step.screen}`;
  const emergency = s.emergencies.find((e) => e.visitId === visitId && !e.closedAt);
  return emergency ? `/emergency/${emergency.id}/${emergency.calledAt ? 'handover' : ''}` : '/queue';
}

/** From the queue: opens the next step, so Back returns to the queue. */
export const openVisitStep = (visitId: string) => router.push(stepHref(visitId) as Href);

/** Inside a visit: each step is saved, so the next one takes its place. */
export const toNextStep = (visitId: string) => router.replace(stepHref(visitId) as Href);

export const replaceWith = (href: string) => router.replace(href as Href);
export const toQueue = () => router.dismissTo('/queue');

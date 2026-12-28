import * as Network from 'expo-network';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { unreadCount } from '../domain/notificationPlan';
import { isSameDay, MINUTE, SECOND } from '../domain/time';
import { useNow } from '../hooks/useNow';
import { chime } from '../services/chime';
import { success, urgent } from '../services/haptics';
import { setUpNotifications, showUnread, syncPlannedAlerts, useAlertResponse } from '../services/notifications';
import { isOffline, planFor, useApp } from '../store';
import { go } from './ui';

const LOCK_AFTER = 5 * MINUTE;
const SYNC_DELAY = 3 * SECOND;

/** The parts that run behind every screen: alerts, sending records, locking and the change of day. It draws nothing. */
export function Engine() {
  useAlerts();
  useSending();
  useLocking();
  return null;
}

function useAlerts() {
  const now = useNow();
  const locked = useApp((s) => s.locked);
  const { visits, appointments, contacts, emergencies, outbox, supplies, day, settings, packLoadedAt } = useApp();
  const unread = useApp((s) => unreadCount(s.notifications));
  const newest = useApp((s) => s.banners.at(-1)?.id);
  const response = useAlertResponse();
  const handled = useRef<string | null>(null);

  useEffect(() => void setUpNotifications(), []);

  // Moves alerts that are due into the notification centre.
  useEffect(() => void useApp.getState().tickNotifications(now), [now]);

  // Keeps the alerts planned on the phone in step with the records.
  useEffect(() => {
    if (!packLoadedAt) return;
    const timer = setTimeout(() => {
      const s = useApp.getState();
      void syncPlannedAlerts(planFor(s, Date.now()), s.settings.notifications.sound);
    }, 400);
    return () => clearTimeout(timer);
  }, [visits, appointments, contacts, emergencies, outbox, supplies, day, settings, packLoadedAt]);

  useEffect(() => void showUnread(unread), [unread]);

  useEffect(() => {
    const s = useApp.getState();
    const banner = s.banners.find((b) => b.id === newest);
    if (!banner || s.locked) return;
    const isUrgent = banner.urgency === 'urgent';
    if (isUrgent) urgent();
    else success();
    const wanted = s.settings.notifications.sound && (banner.category !== 'timers' || s.settings.timerSound);
    if (isUrgent || wanted) chime(isUrgent ? 'urgent' : 'normal');
  }, [newest]);

  // A tap on a phone alert opens its screen, once the app is unlocked.
  useEffect(() => {
    if (locked || !response) return;
    const { identifier, content } = response.notification.request;
    if (handled.current === identifier) return;
    handled.current = identifier;
    const href = content.data?.href;
    if (typeof href !== 'string') return;
    useApp.getState().readNotification(identifier);
    go(href);
  }, [locked, response]);
}

function useSending() {
  const { isConnected } = Network.useNetworkState();
  const waiting = useApp((s) => s.outbox.length);
  const offline = useApp(isOffline);

  useEffect(() => void useApp.getState().setConnected(isConnected !== false), [isConnected]);

  useEffect(() => {
    if (offline || waiting === 0) return;
    // A failed try stays in the list and goes again with the next change, or with the button.
    const timer = setTimeout(() => void useApp.getState().sync().catch(() => undefined), SYNC_DELAY);
    return () => clearTimeout(timer);
  }, [offline, waiting]);
}

function useLocking() {
  const locked = useApp((s) => s.locked);
  const leftAt = useRef<number | null>(null);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') leftAt.current = Date.now();
      if (state !== 'active' || leftAt.current === null) return;
      if (Date.now() - leftAt.current > LOCK_AFTER) useApp.getState().lock();
      leftAt.current = null;
    });
    return () => sub.remove();
  }, []);

  // A new day starts with the place and the equipment check.
  useEffect(() => {
    if (locked) return;
    const { day, welcomed } = useApp.getState();
    if (welcomed && day && !isSameDay(day.date, Date.now())) router.replace('/place');
  }, [locked]);
}

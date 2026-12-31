import type { NotificationCategory } from '../domain/types';
import type { IconName } from './Icon';

export const categoryIcon: Record<NotificationCategory, IconName> = {
  emergency: 'hospital',
  timers: 'clock',
  followUp: 'follow',
  records: 'cloud',
  supplies: 'kit',
};

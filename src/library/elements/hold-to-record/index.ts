import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { holdToRecordSpecs } from './specs';

export const holdToRecord: LibraryExample = {
  id: 'hold-to-record',
  platform: 'elements',
  name: 'Hold to record',
  kind: 'Voice messages',
  category: 'Media',
  size: 'tall',
  inspiredBy: ['WhatsApp', 'Telegram'],
  description:
    'In a chat, holding the mic records a voice message: a red dot, a running timer and a live waveform show with Slide to cancel and a lock above. Letting go sends it; sliding left throws it in the trash.',
  Component: lazyDemo(() => import('./HoldToRecord'), 'HoldToRecord'),
  specs: holdToRecordSpecs,
};

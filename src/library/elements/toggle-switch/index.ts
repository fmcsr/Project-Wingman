import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { toggleSwitchSpecs } from './specs';

export const toggleSwitch: LibraryExample = {
  id: 'toggle-switch',
  platform: 'elements',
  name: 'Toggle switch',
  kind: 'On and off',
  category: 'Forms',
  size: 'small',
  inspiredBy: ['iOS Settings'],
  description:
    'Settings rows in iOS’s grouped list: a finger taps the Reminders switch, its knob slides over as the track turns green, and the Time row under it, gray until then, turns on with it.',
  Component: lazyDemo(() => import('./ToggleSwitch'), 'ToggleSwitch'),
  specs: toggleSwitchSpecs,
};

import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { thermostatDialSpecs } from './specs';

export const thermostatDial: LibraryExample = {
  id: 'thermostat-dial',
  platform: 'elements',
  name: 'Thermostat dial',
  kind: 'Smart thermostat',
  category: 'Forms',
  size: 'tall',
  inspiredBy: ['Google Nest thermostat', 'Apple Home'],
  description:
    'A smart thermostat’s round dial with the target large in the middle and a tick every half degree: dragging the thumb above the room’s temperature turns the arc orange with Heating to 22°, and dragging it below turns it blue with Cooling to 19°.',
  Component: lazyDemo(() => import('./ThermostatDial'), 'ThermostatDial'),
  specs: thermostatDialSpecs,
};

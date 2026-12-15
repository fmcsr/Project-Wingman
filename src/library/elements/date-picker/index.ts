import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { datePickerSpecs } from './specs';

export const datePicker: LibraryExample = {
  id: 'date-picker',
  platform: 'elements',
  name: 'Date picker',
  kind: 'Due date',
  category: 'Forms',
  size: 'big',
  inspiredBy: ['Todoist', 'Google Calendar', 'Linear'],
  description:
    'A task’s due date field that opens a calendar under it: quick picks, the month with arrows, today marked, the chosen day filled and a list of times; the pointer goes to December and picks a day and a time.',
  Component: lazyDemo(() => import('./DatePicker'), 'DatePicker'),
  specs: datePickerSpecs,
};

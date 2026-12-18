import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { chapterSeekBarSpecs } from './specs';

export const chapterSeekBar: LibraryExample = {
  id: 'chapter-seek-bar',
  platform: 'elements',
  name: 'Chapter seek bar',
  kind: 'Video progress',
  category: 'Media',
  size: 'wide',
  inspiredBy: ['YouTube'],
  description:
    'A video’s progress bar split into chapters: on hover the chapter under the pointer swells, a graph of the most replayed moments rises above it and a preview shows the frame, the chapter and the time; a click jumps there.',
  Component: lazyDemo(() => import('./ChapterSeekBar'), 'ChapterSeekBar'),
  specs: chapterSeekBarSpecs,
};

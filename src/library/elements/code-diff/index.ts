import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { codeDiffSpecs } from './specs';

export const codeDiff: LibraryExample = {
  id: 'code-diff',
  platform: 'elements',
  name: 'Code diff',
  kind: 'Change review',
  category: 'Productivity',
  size: 'big',
  inspiredBy: ['GitHub pull requests', 'GitLab merge requests'],
  description:
    'One file’s changes as a reviewer sees them: removed lines in red and added lines in green, the changed words marked more strongly, and a + beside any line to leave a comment right under it.',
  Component: lazyDemo(() => import('./CodeDiff'), 'CodeDiff'),
  specs: codeDiffSpecs,
};

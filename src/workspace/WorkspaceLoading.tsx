import { BrandMark } from '../brand/BrandMark';
import styles from './WorkspaceLoading.module.css';

/**
 * Holds the workspace's place while its code loads (App.tsx loads it separately from the landing page, so this file
 * stays outside it): the header bar where the real one comes in, so nothing moves, and a label where a page's own
 * starts, shown only if the wait runs long.
 */
export function WorkspaceLoading() {
  return (
    // Marked for the end-to-end tests, which wait until the workspace's code is in
    <div className={styles.page} data-workspace-loading="">
      <div className={styles.header}>
        <div className={`container ${styles.headerInner}`}>
          <span className={styles.brand}>
            <BrandMark />
            <span className={styles.brandName}>Project Wingman</span>
          </span>
        </div>
      </div>
      <div className="container">
        <p className={styles.label} role="status">
          [ Loading ]
        </p>
      </div>
    </div>
  );
}

import type { ReactNode } from 'react';
import { BrandMark } from '../brand/BrandMark';
import { ThemeToggle } from '../landing/ThemeToggle';
import { Link, useFocusOnNavigate } from '../router';
import styles from './StatusMessage.module.css';

type StatusMessageProps = {
  /** The bracketed label over the heading, e.g. "404". */
  label: string;
  title: string;
  /** One sentence under the heading. */
  text: string;
  /** Where to go from here: Reload, the home page, the library. */
  actions: ReactNode;
};

/**
 * A message in place of a page (not found, didn't load), set like the top of one: a mono label, a large light heading
 * and a muted sentence, then the ways on. When it shows up after the visitor did something, focus moves to its heading
 * as it does on a new page.
 */
export function StatusMessage({ label, title, text, actions }: StatusMessageProps) {
  useFocusOnNavigate(title);

  return (
    <div className={styles.message}>
      <p className={styles.label}>[ {label} ]</p>
      <h1 className={styles.title} tabIndex={-1}>
        {title}
      </h1>
      <p className={styles.text}>{text}</p>
      <div className={styles.actions}>{actions}</div>
    </div>
  );
}

/** A message as a page of its own, outside the workspace: a minimal header (logo and theme toggle) and the message. */
export function StatusPage({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <header className={`container ${styles.header}`}>
        <Link className={styles.brand} href="/" aria-label="Project Wingman, home">
          <BrandMark />
          <span>Project Wingman</span>
        </Link>
        <ThemeToggle />
      </header>
      <main className={`container ${styles.main}`}>{children}</main>
    </div>
  );
}

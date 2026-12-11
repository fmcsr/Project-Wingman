import buttons from '../landing/ButtonLink.module.css';
import { useDocumentTitle } from '../router';
import { isLoadError } from './loadErrors';
import { StatusMessage, StatusPage } from './StatusMessage';
import styles from './PageError.module.css';

/**
 * A page that failed, in place of it: what happened, in plain words, and Reload. A file that didn't download is most
 * likely a deploy that replaced it or a dropped connection, which a reload fixes; anything else is a bug.
 */
export function PageError({ error }: { error: unknown }) {
  const { title, text } = isLoadError(error)
    ? {
        title: "This page didn't load",
        text: 'Project Wingman was updated, or the connection dropped while the page was loading.',
      }
    : { title: 'Something went wrong', text: 'An unexpected error stopped this page from showing.' };
  useDocumentTitle(`${title} · Project Wingman`);

  return (
    <StatusMessage
      label="Error"
      title={`${title}.`}
      text={text}
      actions={
        <button
          type="button"
          className={`${buttons.button} ${buttons.primary} ${styles.reload}`}
          onClick={() => window.location.reload()}
        >
          Reload
        </button>
      }
    />
  );
}

/** The whole site's fallback: a page that failed, with the logo to go home. */
export function ErrorPage({ error }: { error: unknown }) {
  return (
    <StatusPage>
      <PageError error={error} />
    </StatusPage>
  );
}

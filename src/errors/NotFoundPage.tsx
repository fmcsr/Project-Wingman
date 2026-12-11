import { ButtonLink } from '../landing/ButtonLink';
import { useDocumentTitle, useNoIndex } from '../router';
import { StatusMessage, StatusPage } from './StatusMessage';

/** An address with no page behind it (a typo, an old link): says so and leads home or to the library. */
export function NotFoundPage() {
  useDocumentTitle('Page not found · Project Wingman');
  useNoIndex();

  return (
    <StatusPage>
      <StatusMessage
        label="404"
        title="This page doesn't exist."
        text="The link may be mistyped, or the page has moved."
        actions={
          <>
            <ButtonLink href="/" variant="primary">
              Go to the home page
            </ButtonLink>
            <ButtonLink href="/app">Open the library</ButtonLink>
          </>
        }
      />
    </StatusPage>
  );
}

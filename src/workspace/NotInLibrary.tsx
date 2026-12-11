import { StatusMessage } from '../errors/StatusMessage';
import { ButtonLink } from '../landing/ButtonLink';
import { platformLabel } from '../library';
import type { Platform } from '../library';
import { useDocumentTitle, useNoIndex } from '../router';

/**
 * An address in the workspace with nothing behind it, said where the page would be: an example that isn't in the
 * library (`platform` is the tab it was looked for in, which it leads back to), or no such page at all.
 */
export function NotInLibrary({ platform }: { platform?: Platform }) {
  useDocumentTitle('Not found · Library · Project Wingman');
  useNoIndex();

  return (
    <div className="container">
      {platform ? (
        <StatusMessage
          label="404"
          title="This example isn't in the library."
          text="The link may be mistyped, or the example was renamed or removed."
          actions={
            <ButtonLink href={`/app/${platform}`} variant="primary">
              {platform === 'elements' ? 'See all elements' : `See all ${platformLabel(platform).toLowerCase()} examples`}
            </ButtonLink>
          }
        />
      ) : (
        <StatusMessage
          label="404"
          title="This page isn't in the library."
          text="The link may be mistyped, or the page has moved."
          actions={
            <ButtonLink href="/app/mobile" variant="primary">
              Go to the library
            </ButtonLink>
          }
        />
      )}
    </div>
  );
}

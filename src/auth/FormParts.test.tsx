// @vitest-environment happy-dom
// Focus, ARIA attributes and live regions are DOM behavior, so this test needs a DOM.
import { act, useState } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { Field, FormStatus, showFieldErrors } from './FormParts';
import type { FormStatusMessage } from './FormParts';

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

let root: Root | null = null;

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.replaceChildren();
});

function render(element: ReactNode) {
  const container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  act(() => root?.render(element));
  return container;
}

/** The text a field is described by: the elements its aria-describedby names. */
function descriptionOf(input: Element) {
  const ids = input.getAttribute('aria-describedby')?.split(' ') ?? [];
  return ids.map((id) => document.getElementById(id)?.textContent ?? `(no element #${id})`).join(' ');
}

describe('Field', () => {
  it('is described by its error and marked invalid', () => {
    const input = render(<Field label="Email" error="Enter your email." hint="We never share it." />).querySelector(
      'input',
    );

    expect(input?.getAttribute('aria-invalid')).toBe('true');
    expect(descriptionOf(input!)).toBe('Enter your email.');
  });

  it('is described by its hint, and not invalid, without an error', () => {
    const input = render(<Field label="Password" hint="At least 8 characters." />).querySelector('input');

    expect(input?.hasAttribute('aria-invalid')).toBe(false);
    expect(descriptionOf(input!)).toBe('At least 8 characters.');
  });

  it('has no description without an error or a hint', () => {
    const input = render(<Field label="Name" />).querySelector('input');

    expect(input?.hasAttribute('aria-describedby')).toBe(false);
  });
});

describe('FormStatus', () => {
  it('keeps its alert region on the page without a message, and puts the message in it', () => {
    let show: (status: FormStatusMessage | null) => void = () => {};
    function Probe() {
      const [status, setStatus] = useState<FormStatusMessage | null>(null);
      show = setStatus;
      return <FormStatus status={status} />;
    }
    const container = render(<Probe />);
    const region = container.querySelector('[role="alert"]');

    expect(region).not.toBeNull();
    expect(region?.textContent).toBe('');

    act(() => show({ message: "That email and password don't match an account.", tone: 'error' }));
    // The same region, which screen readers were already watching
    expect(container.querySelector('[role="alert"]')).toBe(region);
    expect(region?.textContent).toBe("That email and password don't match an account.");
    expect(region?.querySelector('[data-tone]')?.getAttribute('data-tone')).toBe('error');

    act(() => show(null));
    expect(container.querySelector('[role="alert"]')).toBe(region);
    expect(region?.textContent).toBe('');
  });
});

describe('showFieldErrors', () => {
  type Errors = { name?: string; email?: string; password?: string };

  /** A form with three fields; each submit shows `errors` and reports what showFieldErrors returned. */
  function renderForm(errors: Errors) {
    const results: boolean[] = [];
    function Form() {
      const [shown, setShown] = useState<Errors>({});
      return (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            results.push(showFieldErrors(event.currentTarget, setShown, errors));
          }}
        >
          <Field label="Name" error={shown.name} />
          <Field label="Email" error={shown.email} />
          <Field label="Password" error={shown.password} hint="At least 8 characters." />
          <button type="submit">Send</button>
        </form>
      );
    }
    const container = render(<Form />);
    const [name, email, password] = container.querySelectorAll('input');
    const button = container.querySelector('button');
    const submit = () => {
      button?.focus();
      act(() => button?.click());
    };
    return { results, name, email, password, button, submit };
  }

  it('moves focus to the first wrong field, already described by its error', () => {
    const { results, email, password, submit } = renderForm({
      name: undefined,
      email: 'Enter a valid email address.',
      password: 'Use at least 8 characters.',
    });
    // What a screen reader gets when the field takes focus
    const announced: { invalid: string | null; description: string }[] = [];
    email.addEventListener('focus', () => {
      announced.push({ invalid: email.getAttribute('aria-invalid'), description: descriptionOf(email) });
    });

    submit();

    expect(results).toEqual([false]);
    expect(document.activeElement).toBe(email);
    expect(announced).toEqual([{ invalid: 'true', description: 'Enter a valid email address.' }]);
    // The other wrong field is marked too, its error in place of its hint
    expect(password.getAttribute('aria-invalid')).toBe('true');
    expect(descriptionOf(password)).toBe('Use at least 8 characters.');
  });

  it('leaves focus where it is when every field is right', () => {
    const { results, name, button, submit } = renderForm({ name: undefined, email: undefined, password: undefined });

    submit();

    expect(results).toEqual([true]);
    expect(document.activeElement).toBe(button);
    expect(name.hasAttribute('aria-invalid')).toBe(false);
  });
});

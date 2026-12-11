import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, navigate } from '../router';
import { AuthLayout } from './AuthLayout';
import { Divider, Field, FormStatus, GoogleButton, showFieldErrors, statusFrom, SubmitButton } from './FormParts';
import type { FormStatusMessage } from './FormParts';
import { authHref, nextPath } from './next';
import { signInWithGoogle, signUp } from './session';
import styles from './AuthForm.module.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

type Errors = { name?: string; email?: string; password?: string };

export function SignUpPage() {
  // The page the visitor asked for before signing up (`?next=`), or the workspace
  const next = nextPath();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<FormStatusMessage | null>(null);
  const [busy, setBusy] = useState<'form' | 'google' | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setStatus(null);
    const valid = showFieldErrors(event.currentTarget, setErrors, {
      name: name.trim() ? undefined : 'Enter your name.',
      email: EMAIL_PATTERN.test(email.trim()) ? undefined : 'Enter a valid email address.',
      password: password.length >= MIN_PASSWORD_LENGTH ? undefined : `Use at least ${MIN_PASSWORD_LENGTH} characters.`,
    });
    if (!valid) return;
    setBusy('form');
    try {
      await signUp({ name: name.trim(), email: email.trim(), password });
      navigate(next);
    } catch (error) {
      setStatus(statusFrom(error));
      setBusy(null);
    }
  };

  const continueWithGoogle = async () => {
    if (busy) return;
    setStatus(null);
    setBusy('google');
    try {
      await signInWithGoogle();
      navigate(next);
    } catch (error) {
      setStatus(statusFrom(error));
      setBusy(null);
    }
  };

  return (
    <AuthLayout
      title="Sign up"
      heading="Create your account."
      lead="Learn the names behind every interface. Free for everyone, always."
      footer={
        <>
          Already have an account? <Link href={authHref('/sign-in', next)}>Sign in</Link>
        </>
      }
    >
      <form className={styles.form} onSubmit={submit} noValidate>
        <Field
          label="Name"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={errors.name}
        />
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="you@company.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          revealable
          hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />
        <FormStatus status={status} />
        <SubmitButton busy={busy === 'form'} busyLabel="Creating your account…">
          Create account
        </SubmitButton>
        <Divider />
        <GoogleButton busy={busy === 'google'} onClick={continueWithGoogle} />
      </form>
    </AuthLayout>
  );
}

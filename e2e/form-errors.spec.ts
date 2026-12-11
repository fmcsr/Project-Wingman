import { expect, test } from '@playwright/test';

// Errors a screen reader has to hear: focus goes to the first wrong field, which is described by its error, and a
// form-level message comes in through a live region that was on the page before it
test.describe('sign-in and sign-up errors', () => {
  test('sign-in moves focus to the first wrong field and reads a wrong password out', async ({ page }) => {
    await page.goto('/sign-in');
    const email = page.getByLabel('Email');
    const password = page.getByLabel('Password', { exact: true });
    const status = page.getByRole('alert');
    await expect(status).toHaveText('');
    const region = await status.elementHandle();

    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(email).toBeFocused();
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(email).toHaveAccessibleDescription('Enter your email.');
    await expect(password).toHaveAttribute('aria-invalid', 'true');
    await expect(password).toHaveAccessibleDescription('Enter your password.');

    await email.fill('someone@example.com');
    await email.press('Enter');
    await expect(password).toBeFocused();
    await expect(email).not.toHaveAttribute('aria-invalid');
    await expect(email).not.toHaveAttribute('aria-describedby');

    await password.fill('not the password');
    await password.press('Enter');
    await expect(status).toHaveText("That email and password don't match an account.");
    // The message went into the region that was already there
    expect(await region?.textContent()).toBe("That email and password don't match an account.");
    await expect(password).not.toHaveAttribute('aria-invalid');
  });

  test('sign-up moves focus to the first wrong field, its error in place of its hint', async ({ page }) => {
    await page.goto('/sign-up');
    const name = page.getByLabel('Name');
    const email = page.getByLabel('Email');
    const password = page.getByLabel('Password', { exact: true });
    await expect(password).toHaveAccessibleDescription('At least 8 characters.');

    await name.fill('Ada');
    await email.fill('ada@');
    await password.fill('short');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(email).toBeFocused();
    await expect(email).toHaveAccessibleDescription('Enter a valid email address.');
    await expect(name).not.toHaveAttribute('aria-invalid');
    await expect(password).toHaveAttribute('aria-invalid', 'true');
    await expect(password).toHaveAccessibleDescription('Use at least 8 characters.');

    await email.fill('ada@example.com');
    await password.fill('long enough');
    await password.press('Enter');
    await expect(page.getByRole('alert')).toHaveText("Sign-ups aren't open yet.");
    await expect(password).toHaveAccessibleDescription('At least 8 characters.');
  });
});

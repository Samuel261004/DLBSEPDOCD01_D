import { faker } from '@faker-js/faker';
import { expect, test } from '@playwright/test';

test('AUTH-05 E2E: Registrierung und erfolgreicher Login', async ({ page }) => {
  const email = faker.internet.email().toLowerCase();
  await page.goto('/');
  await page.getByRole('button', { name: 'Mein Konto' }).click();
  await page.getByRole('button', { name: 'Neues Konto erstellen' }).click();
  await page.getByLabel('E-Mail-Adresse').fill(email);
  await page.getByLabel('Passwort').fill('StrongPass1');
  await page.getByRole('button', { name: 'Registrieren' }).click();

  await expect(page.locator('.simple-panel').getByText(email)).toBeVisible();
});

test('AUTH-06 E2E: falscher Login wird abgelehnt', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Mein Konto' }).click();
  await page.getByLabel('E-Mail-Adresse').fill(faker.internet.email().toLowerCase());
  await page.getByLabel('Passwort').fill('WrongPass1');
  await page.getByRole('button', { name: 'Anmelden' }).click();

  await expect(page.getByRole('alert')).toContainText('Anfrage fehlgeschlagen (401)');
});

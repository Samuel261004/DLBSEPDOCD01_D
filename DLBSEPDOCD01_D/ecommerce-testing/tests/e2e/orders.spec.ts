import { faker } from '@faker-js/faker';
import { expect, test, type Page } from '@playwright/test';

async function registerCustomer(page: Page) {
  const email = faker.internet.email().toLowerCase();
  await page.goto('/');
  await page.getByRole('button', { name: 'Mein Konto' }).click();
  await page.getByRole('button', { name: 'Neues Konto erstellen' }).click();
  await page.getByLabel('E-Mail-Adresse').fill(email);
  await page.getByLabel('Passwort').fill('StrongPass1');
  await page.getByRole('button', { name: 'Registrieren' }).click();
  await expect(page.locator('.simple-panel').getByText(email)).toBeVisible();
}

test('ORDER-05 E2E: erfolgreiche Bestellung wird bestätigt', async ({ page }) => {
  await registerCustomer(page);
  await page.getByRole('button', { name: 'Shop' }).click();
  await page.getByRole('button', { name: 'In den Warenkorb' }).first().click();
  await page.getByRole('button', { name: /^Warenkorb(?:, \d+ Artikel)?$/ }).click();
  await page.getByRole('button', { name: 'Kostenpflichtig bestellen (Demo)' }).click();

  await expect(page.getByText('Status:')).toContainText('Bezahlt');
  await expect(page.getByText('Gesamt:')).toContainText('59,90 €');
});

test('ORDER-06 E2E: fehlgeschlagene Zahlung bleibt unbezahlt', async ({ page }) => {
  await registerCustomer(page);
  await page.getByRole('button', { name: 'Shop' }).click();
  await page.getByRole('button', { name: 'In den Warenkorb' }).first().click();
  await page.getByRole('button', { name: /^Warenkorb(?:, \d+ Artikel)?$/ }).click();
  await page.getByLabel('Zahlungsfehler für den Test simulieren').check();
  await page.getByRole('button', { name: 'Kostenpflichtig bestellen (Demo)' }).click();

  await expect(page.getByText('Status:')).toContainText('Zahlung fehlgeschlagen');
});

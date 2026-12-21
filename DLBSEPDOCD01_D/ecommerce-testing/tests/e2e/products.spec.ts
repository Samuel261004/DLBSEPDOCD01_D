import { expect, test } from '@playwright/test';

test('PROD-05 E2E: Produktsuche zeigt passende Produkte', async ({ page, request }) => {
  const apiResponse = await request.get('http://localhost:8080/api/products?search=Sneaker');
  expect(apiResponse.ok()).toBeTruthy();
  expect(await apiResponse.json()).toEqual(expect.arrayContaining([
    expect.objectContaining({ name: 'Everyday Sneaker' })
  ]));

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Urban Rucksack' })).toBeVisible();
  await page.getByPlaceholder('Produkt suchen …').fill('Sneaker');

  await expect(page.getByRole('heading', { name: 'Everyday Sneaker' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Urban Rucksack' })).toHaveCount(0);
});

test('PROD-06 E2E: Produktdetails werden geöffnet', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Details zu Urban Rucksack' }).click();

  const details = page.getByRole('dialog');
  await expect(details.getByRole('heading', { name: 'Urban Rucksack' })).toBeVisible();
  await expect(details).toContainText('59,90 €');
});

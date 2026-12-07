import { test, expect } from '@playwright/test';

test.beforeEach( async({page}) => {
  await page.goto('/')
  await expect(page.locator('.title')).toHaveText('Welcome to Petclinic')
  await page.getByRole('button', { name: 'Owners' }).click();
  await page.getByRole('link', { name: 'Search' }).click();
  await expect(page.locator('h2')).toHaveText('Owners');

})

test('Validate selected pet types from the list', async ({page}) => {
  await page.getByRole('link', { name: 'George Franklin' }).click();
  await expect(page.locator('.ownerFullName')).toHaveText('George Franklin');
  await page.getByText('Leo').locator('..').getByRole('button', { name: 'Edit Pet' }).click();
  await expect(page.locator('h2')).toHaveText('Pet');
  await expect(page.locator('#owner_name')).toHaveValue('George Franklin');
  await expect(page.locator('#type1')).toHaveValue('cat');
  const allDropDownValues = await page.locator('option').allTextContents()
  for(const singleDropDownValue of allDropDownValues){
    await page.getByRole('combobox').selectOption(singleDropDownValue);
    await expect(page.getByRole('combobox')).toHaveValue(singleDropDownValue);
    await page.getByRole('combobox').click();
  }
});

test('Validate the pet type update', async ({page}) => {
  await page.getByRole('link', { name: 'Eduardo Rodriquez' }).click();
  await page.getByText('Rosy').locator('..').getByRole('button', { name: 'Edit Pet' }).click();
  await expect(page.locator('#name')).toHaveValue('Rosy');
  await expect(page.locator('#type1')).toHaveValue('dog');
  await page.getByRole('combobox').selectOption('bird');
  await expect(page.locator('#type1')).toHaveValue('bird');
  await expect(page.getByRole('combobox')).toHaveValue('bird');
  await page.getByRole('button', { name: 'Update Pet' }).click();
  await expect.poll(() => page.getByText('Rosy').locator('..').locator('dt', { hasText: 'Type' }).locator('..').locator('dd').allTextContents()).toContain('bird');
  await page.getByText('Rosy').locator('..').getByRole('button', { name: 'Edit Pet' }).click();
  await expect(page.locator('#type1')).toHaveValue('bird');
  await page.getByRole('combobox').selectOption('dog');
  await expect(page.locator('#type1')).toHaveValue('dog');
  await expect(page.getByRole('combobox')).toHaveValue('dog');
  await page.getByRole('button', { name: 'Update Pet' }).click();
  await expect.poll(() => page.getByText('Rosy').locator('..').locator('dt', { hasText: 'Type' }).locator('..').locator('dd').allTextContents()).toContain('dog');
});
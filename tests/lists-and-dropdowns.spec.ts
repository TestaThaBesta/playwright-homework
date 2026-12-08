import { test, expect, Locator } from '@playwright/test';

let petTypeInputField: Locator;
let petTypeDropdown: Locator;

test.beforeEach( async({page}) => {
  petTypeInputField = page.locator('#type1');
  petTypeDropdown = page.getByRole('combobox');
  await page.goto('/')
  await expect(page.locator('.title')).toHaveText('Welcome to Petclinic')
  await page.getByRole('button', { name: 'Owners' }).click();
  await page.getByRole('link', { name: 'Search' }).click();
  await expect(page.getByRole('heading')).toHaveText('Owners');

})

test('Validate selected pet types from the list', async ({page}) => {
  await page.getByRole('link', { name: 'George Franklin' }).click();
  await expect(page.locator('.ownerFullName')).toHaveText('George Franklin');
  await page.locator('app-pet-list', { hasText: 'Leo' }).getByRole('button', { name: 'Edit Pet' }).click();
  await expect(page.getByRole('heading')).toHaveText('Pet');
  await expect(page.locator('#owner_name')).toHaveValue('George Franklin');
  await expect(petTypeInputField).toHaveValue('cat');
  const allDropDownValues = await page.locator('option').allTextContents()
  for(const singleDropDownValue of allDropDownValues){
    await petTypeDropdown.selectOption(singleDropDownValue);
    await expect(petTypeDropdown).toHaveValue(singleDropDownValue);
    await expect(petTypeInputField).toHaveValue(singleDropDownValue);
  }
});

test('Validate the pet type update', async ({page}) => {
  await page.getByRole('link', { name: 'Eduardo Rodriquez' }).click();
  const rosyPetSection = page.locator('app-pet-list', { hasText: 'Rosy' });
  rosyPetSection.getByRole('button', { name: 'Edit Pet' }).click();
  await expect(page.locator('#name')).toHaveValue('Rosy');
  await expect(petTypeInputField).toHaveValue('dog');
  await petTypeDropdown.selectOption('bird');
  await expect(petTypeInputField).toHaveValue('bird');
  await expect(petTypeDropdown).toHaveValue('bird');
  await page.getByRole('button', { name: 'Update Pet' }).click();
  await expect(rosyPetSection.locator('dd').nth(2)).toHaveText('bird');
  await page.getByText('Rosy').locator('..').getByRole('button', { name: 'Edit Pet' }).click();
  await expect(petTypeInputField).toHaveValue('bird');
  await petTypeDropdown.selectOption('dog');
  await expect(petTypeInputField).toHaveValue('dog');
  await expect(petTypeDropdown).toHaveValue('dog');
  await page.getByRole('button', { name: 'Update Pet' }).click();
  await expect(rosyPetSection.locator('dd').nth(2)).toHaveText('dog');
});
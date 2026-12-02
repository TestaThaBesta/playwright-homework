import { test, expect, Locator } from '@playwright/test';

let selectedSpecialties: Locator;
let vetRow: Locator;
let vet: Locator;

test.beforeEach( async({page}) => {
  selectedSpecialties = page.locator('.selected-specialties')
  vetRow = page.locator('tr');
  await page.goto('/')
  await expect(page.locator('.title')).toHaveText('Welcome to Petclinic')
  await page.getByRole('button', { name: 'Veterinarians' }).click();
  await page.getByRole('link', { name: 'All' }).click();
})

test('Validate Selected Specialties', async ({page}) => {
  await expect(page.getByRole('heading')).toHaveText('Veterinarians');
  vet = vetRow.filter({has: page.getByRole('cell', { name: 'Helen Leary' })});
  await vet.getByRole('button', { name: 'Edit Vet' }).click();
  await expect(selectedSpecialties).toHaveText('radiology');
  await selectedSpecialties.click();
  await expect(page.getByRole('checkbox', { name: 'radiology' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'surgery' })).not.toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'dentistry' })).not.toBeChecked();
  await page.getByRole('checkbox', { name: 'surgery' }).check();
  await page.getByRole('checkbox', { name: 'radiology' }).uncheck();
  await expect(selectedSpecialties).toHaveText('surgery')
  await page.getByRole('checkbox', { name: 'dentistry' }).check();
  await expect(selectedSpecialties).toHaveText('surgery, dentistry')
});

test('Select All Specialties', async ({page}) => {
  vet = vetRow.filter({has: page.getByRole('cell', { name: 'Rafael Ortega' })});
  await vet.getByRole('button', { name: 'Edit Vet' }).click();
  await expect(selectedSpecialties).toHaveText('surgery');
  await selectedSpecialties.click()
  const checkBoxes = page.getByRole('checkbox')
  for (const box of await checkBoxes.all()) {
    await box.check()
    await expect(box).toBeChecked()
  }
  await expect(selectedSpecialties).toHaveText('surgery, radiology, dentistry')
});

test('Unselect All Specialties', async ({page}) => {
  vet = vetRow.filter({has: page.getByRole('cell', { name: 'Linda Douglas' })});
  await vet.getByRole('button', { name: 'Edit Vet' }).click();
  await expect(selectedSpecialties).toHaveText('dentistry, surgery');
  await selectedSpecialties.click();
  const checkBoxes = page.getByRole('checkbox')
  for (const box of await checkBoxes.all()) {
    await box.uncheck()
    await expect(box).not.toBeChecked()
  }
  await expect(selectedSpecialties).toHaveText('')
});

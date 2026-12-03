import { test, expect, Locator } from '@playwright/test';

let specialtiesDropdown: Locator;

test.beforeEach( async({page}) => {
  specialtiesDropdown = page.locator('.selected-specialties')
  await page.goto('/')
  await expect(page.locator('.title')).toHaveText('Welcome to Petclinic')
  await page.getByRole('button', { name: 'Veterinarians' }).click();
  await page.getByRole('link', { name: 'All' }).click();
})

test('Validate Selected Specialties', async ({page}) => {
  await expect(page.getByRole('heading')).toHaveText('Veterinarians');
  await page.getByRole('row', { name: 'Helen Leary' }).getByRole('button', { name: 'Edit Vet' }).click();
  await expect(specialtiesDropdown).toHaveText('radiology');
  await specialtiesDropdown.click();
  await expect(page.getByRole('checkbox', { name: 'radiology' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'surgery' })).not.toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'dentistry' })).not.toBeChecked();
  await page.getByRole('checkbox', { name: 'surgery' }).check();
  await page.getByRole('checkbox', { name: 'radiology' }).uncheck();
  await expect(specialtiesDropdown).toHaveText('surgery')
  await page.getByRole('checkbox', { name: 'dentistry' }).check();
  await expect(specialtiesDropdown).toHaveText('surgery, dentistry')
});

test('Select All Specialties', async ({page}) => {
  await page.getByRole('row', { name: 'Rafael Ortega' }).getByRole('button', { name: 'Edit Vet' }).click();
  await expect(specialtiesDropdown).toHaveText('surgery');
  await specialtiesDropdown.click()
  for (const box of await  page.getByRole('checkbox').all()) {
    await box.check()
    await expect(box).toBeChecked()
  }
  await expect(specialtiesDropdown).toHaveText('surgery, radiology, dentistry')
});

test('Unselect All Specialties', async ({page}) => {
  await page.getByRole('row', { name: 'Linda Douglas' }).getByRole('button', { name: 'Edit Vet' }).click();
  await expect(specialtiesDropdown).toHaveText('dentistry, surgery');
  await specialtiesDropdown.click();
  for (const box of await  page.getByRole('checkbox').all()) {
    await box.uncheck()
    await expect(box).not.toBeChecked()
  }
  await expect(specialtiesDropdown).toBeEmpty()
});

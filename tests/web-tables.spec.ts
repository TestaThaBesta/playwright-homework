import { test, expect, Locator} from '@playwright/test';

let owners: Locator;
let ownersSearch: Locator;
let specialties: Locator;
let veterinarians: Locator;
let all: Locator;

test.beforeEach( async({page}) => {
  await page.goto('/');
  owners = page.getByRole('button', { name: 'Owners' });
  ownersSearch = page.getByRole('link', { name: 'Search' });
  specialties = page.locator('nav').getByText('Specialties');
  veterinarians = page.getByRole('button', { name: 'Veterinarians' });
  all = page.getByRole('link', { name: 'All' });
  await expect(page.locator('.title')).toHaveText('Welcome to Petclinic');

})

test('Validate the pet name city of the owner', async ({page}) => {
    await owners.click();
    await ownersSearch.click();
    await page.getByRole('row', { name: 'Jeff Black' }).click();
    await expect(page.getByRole('row', { name: 'Jeff Black' }).locator('td').nth(2)).toHaveText('Monona')
    await expect(page.getByRole('row', { name: 'Jeff Black' }).locator('td').nth(4)).toHaveText('Lucky')
});

test('Validate owners count of the Madison city', async ({page}) => {
    await owners.click();
    await ownersSearch.click();
    await expect(page.getByRole('row').filter({ hasText: 'Madison' })).toHaveCount(4);
});

test('Validate search by last name', async ({page}) => {
    await owners.click();
    await ownersSearch.click();
    await page.locator('#search-owner-form').getByRole('textbox').fill('Black');
    await page.getByRole('button', { name: 'Find Owner' }).click();
    await expect(page.getByRole('row', { name: 'Jeff Black' })).toBeVisible();
    await page.locator('#search-owner-form').getByRole('textbox').fill('Davis');
    await page.getByRole('button', { name: 'Find Owner' }).click();
    await expect(page.getByRole('row').filter({ hasText: 'Davis' }).first()).toBeVisible();
    for(const row of await page.getByRole('row').filter({ hasText: 'Davis' }).all()){
      // Verify that each owner's last name is Davis.
      expect((await row.locator('.ownerFullName').locator('a').innerText()).split(' ')[1]).toEqual('Davis');
    }
    await page.locator('#search-owner-form').getByRole('textbox').fill('Es');
    await page.getByRole('button', { name: 'Find Owner' }).click();
    await expect(page.locator('tbody').getByRole('row').filter({ hasText: 'Es' }).first()).toBeVisible();
    for(const row of await page.locator('tbody').getByRole('row').filter({ hasText: 'Es' }).all()){
      // Verify that each owner's last name contains 'Es'.
      expect((await row.locator('.ownerFullName').locator('a').innerText()).split(' ')[1]).toContain('Es');
    }
    await page.locator('#search-owner-form').getByRole('textbox').fill('Playwright');
    await page.getByRole('button', { name: 'Find Owner' }).click();
    await expect(page.locator('app-owner-list').locator('.xd-container').locator('div').last()).toContainText('No owners with LastName starting with "Playwright"');
});

test('Validate phone number and pet name on the Owner Information page', async ({page}) => {
    const phoneNumber = '6085552765';
    await owners.click();
    await ownersSearch.click();
    const petName = await page.getByRole('row').filter({ hasText: phoneNumber }).locator('td').nth(4).locator('tr').innerText();
    await page.getByRole('row').filter({ hasText: phoneNumber }).locator('.ownerFullName').locator('a').click();
    await expect(page.getByRole('row', { name: 'Telephone' })).toContainText(phoneNumber);
    await expect(page.locator('app-pet-list').getByRole('row', { name: 'Name' })).toContainText(petName);
});

test('Validate pets of the Madison city', async ({page}) => {
    const expectedPets = ['Leo', 'George', 'Mulligan', 'Freddy'];
    await owners.click();
    await ownersSearch.click();
    await expect(page.getByRole('row').filter({ hasText: 'Madison' }).first()).toBeVisible();
    for(const petInMadison of await page.getByRole('row').filter({ hasText: 'Madison' }).all()){
      //Verify that each pet from Madison is in the expected list.
      expect(expectedPets).toContain((await petInMadison.locator('td').nth(4).locator('tr').innerText()).trim());
    }
});

test('Validate specialty update', async ({page}) => {
  const editSpecialtyInputField = page.locator('#name');
  await veterinarians.click();
  await all.click();
  await expect(page.getByRole('row').filter({ hasText: 'Rafael Ortega' }).locator('td').nth(1)).toHaveText('surgery');
  await specialties.click();
  await expect(page.locator('app-specialty-list').locator('h2')).toHaveText('Specialties');
  const surgeryRowId = await page.getByRole('row', { name: 'surgery' }).locator('input').getAttribute('id');
  await page.getByRole('row', { name: 'surgery' }).getByRole('button', { name: 'Edit' }).click()
  await expect(page.locator('app-specialty-edit').locator('h2')).toHaveText('Edit Specialty');
  await expect(editSpecialtyInputField).toHaveValue('surgery');
  await editSpecialtyInputField.fill('dermatology');
  await page.getByRole('button', { name: 'Update' }).click();
  await expect(page.getByRole('row', { name: 'radiology' })).toBeVisible();
  await expect(page.locator(`[id="${surgeryRowId}"]`)).toHaveValue('dermatology');
  await expect(page.locator(`[id="${surgeryRowId}"]`)).not.toHaveValue('surgery');
  await veterinarians.click();
  await all.click();
  await expect(page.getByRole('row').filter({ hasText: 'Rafael Ortega' }).locator('td').nth(1)).toHaveText('dermatology');
  await specialties.click();
  await expect(page.locator('app-specialty-list').locator('h2')).toHaveText('Specialties');
  await page.getByRole('row', { name: 'dermatology' }).getByRole('button', { name: 'Edit' }).click()
  await expect(page.locator('app-specialty-edit').locator('h2')).toHaveText('Edit Specialty');
  await expect(editSpecialtyInputField).toHaveValue('dermatology');
  await editSpecialtyInputField.fill('surgery');
  await page.getByRole('button', { name: 'Update' }).click();
  await expect(page.getByRole('row', { name: 'radiology' })).toBeVisible();
  await expect(page.locator(`[id="${surgeryRowId}"]`)).toHaveValue('surgery');
});

test('Validate specialty lists', async ({page}) => {
  const specialtiesList = [];
  const vetSpecialtiesList = [];
  await specialties.click();
  await page.getByRole('button', { name: 'Add' }).click();
  await page.locator('app-specialty-add').getByRole('textbox').fill('oncology');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('cell').getByRole('textbox').nth(3)).toHaveValue('oncology');
  
  for (const specialty of await page.getByRole('cell').getByRole('textbox').all()) {
    specialtiesList.push((await specialty.inputValue()).trim());
  }

  await veterinarians.click();
  await all.click();
  await page.getByRole('row', { name: 'Sharon Jenkins' }).getByRole('button', { name: 'Edit Vet' }).click();
  await page.locator('.control-group').locator('.dropdown').click();
  await expect(page.locator(".dropdown-content").locator('label').first()).toBeVisible();
  for (const vetSpecialty of await page.locator(".dropdown-content").locator('label').all()) {
    vetSpecialtiesList.push((await vetSpecialty.innerText()).trim());
  }
  expect(vetSpecialtiesList.sort()).toEqual(specialtiesList.sort());
  await page.locator('.dropdown-content').locator('label').getByText('oncology').click();
  await page.locator('.selected-specialties').getByText('oncology').click();
  await page.getByText('Save Vet').click();
  await expect(page.getByRole('row', { name: 'Sharon Jenkins' })).toContainText('oncology');
  await specialties.click();
  await page.getByRole('row', { name: 'oncology' }).getByRole('button', { name: 'Delete' }).click();
  await veterinarians.click();
  await all.click();
  await expect(page.getByRole('row', { name: 'Sharon Jenkins' })).not.toContainText('oncology');
});
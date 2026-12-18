import { test, expect, Locator} from '@playwright/test';

test.beforeEach( async({page}) => {
  await page.goto('/');
  await expect(page.locator('.title')).toHaveText('Welcome to Petclinic');

})

test('Validate the pet name city of the owner', async ({page}) => {
    await page.getByRole('button', { name: 'Owners' }).click();
    await page.getByRole('link', { name: 'Search' }).click();
    await expect(page.getByRole('row', { name: 'Jeff Black' }).locator('td').nth(2)).toHaveText('Monona')
    await expect(page.getByRole('row', { name: 'Jeff Black' }).locator('td').nth(4)).toHaveText('Lucky')
});

test('Validate owners count of the Madison city', async ({page}) => {
    await page.getByRole('button', { name: 'Owners' }).click();
    await page.getByRole('link', { name: 'Search' }).click();
    await expect(page.getByRole('row', {name: 'Madison'})).toHaveCount(4);
});

test('Validate search by last name', async ({page}) => {
    const lastNames = ['Black', 'Davis', 'Es', 'Playwright'];
    await page.getByRole('button', { name: 'Owners' }).click();
    await page.getByRole('link', { name: 'Search' }).click();

    for (const lastName of lastNames) {
      await page.locator('#search-owner-form').getByRole('textbox').fill(lastName);
      await page.getByRole('button', { name: 'Find Owner' }).click();
      if (lastName === 'Playwright') {
        await expect(page.locator('app-owner-list').locator('.xd-container').locator('div').last()).toContainText('No owners with LastName starting with "Playwright"');
      } else {
        await expect(page.locator('tbody').getByRole('row').first().filter({ hasText: lastName })).toBeVisible();
        for (const row of await page.locator('tbody').getByRole('row').locator('.ownerFullName').all()) {
          const searchResult = await row.locator('a').allInnerTexts();
          const actualLastName = searchResult[0].split(' ')[1];
          expect(actualLastName).toContain(lastName);
        }
      }
    }
});

test('Validate phone number and pet name on the Owner Information page', async ({page}) => {
    const phoneNumber = '6085552765';
    await page.getByRole('button', { name: 'Owners' }).click();
    await page.getByRole('link', { name: 'Search' }).click();
    const petName = await page.getByRole('row', { name: phoneNumber }).locator('td').last().innerText()
    await page.getByRole('row', { name: phoneNumber }).getByRole('link').click()
    await expect(page.getByRole('row', { name: 'Telephone' })).toContainText(phoneNumber);
    await expect(page.locator('app-pet-list').getByRole('row', { name: 'Name' })).toContainText(petName);
});

test('Validate pets of the Madison city', async ({page}) => {
    const expectedPets = ['Leo', 'George', 'Mulligan', 'Freddy'];
    const actualPets = [];
    await page.getByRole('button', { name: 'Owners' }).click();
    await page.getByRole('link', { name: 'Search' }).click();
    await expect(page.getByRole('row').filter({ hasText: 'Madison' }).first()).toBeVisible();

    for(const petInMadison of await page.getByRole('row').filter({ hasText: 'Madison' }).all()){
      //Grab the name of each pet from Madison and add it to the actualPets list.
      actualPets.push((await petInMadison.locator('td').nth(4).locator('tr').innerText()).trim());
    }
    expect(actualPets).toEqual(expect.arrayContaining(expectedPets));
});

test('Validate specialty update', async ({page}) => {
  const editSpecialtyInputField = page.locator('#name');
  await page.getByRole('button', { name: 'Veterinarians' }).click();
  await page.getByRole('link', { name: 'All' }).click();
  await expect(page.getByRole('row', { name: 'Rafael Ortega' }).locator('td').nth(1)).toHaveText('surgery');
  await page.getByRole('link', { name: 'Specialties' }).click();
  await expect(page.getByRole('heading')).toHaveText('Specialties');
  const surgeryRowId = await page.getByRole('row', { name: 'surgery' }).locator('input').getAttribute('id');
  await page.getByRole('row', { name: 'surgery' }).getByRole('button', { name: 'Edit' }).click()
  await expect(page.getByRole('heading')).toHaveText('Edit Specialty');
  await expect(editSpecialtyInputField).toHaveValue('surgery');
  await editSpecialtyInputField.fill('dermatology');
  await page.getByRole('button', { name: 'Update' }).click();
  await expect(page.locator(`[id="${surgeryRowId}"]`)).toHaveValue('dermatology');
  await expect(page.locator(`[id="${surgeryRowId}"]`)).not.toHaveValue('surgery');
  await page.getByRole('button', { name: 'Veterinarians' }).click();
  await page.getByRole('link', { name: 'All' }).click();
  await expect(page.getByRole('row', { name: 'Rafael Ortega' }).locator('td').nth(1)).toHaveText('dermatology');
  await page.getByRole('link', { name: 'Specialties' }).click();
  await expect(page.getByRole('heading')).toHaveText('Specialties');
  await page.getByRole('row', { name: 'dermatology' }).getByRole('button', { name: 'Edit' }).click()
  await expect(page.getByRole('heading')).toHaveText('Edit Specialty');
  await expect(editSpecialtyInputField).toHaveValue('dermatology');
  await editSpecialtyInputField.fill('surgery');
  await page.getByRole('button', { name: 'Update' }).click();
  await expect(page.getByRole('row', { name: 'radiology' })).toBeVisible();
  await expect(page.locator(`[id="${surgeryRowId}"]`)).toHaveValue('surgery');
});

test('Validate specialty lists', async ({page}) => {
  const specialtiesList = [];
  await page.getByRole('link', { name: 'Specialties' }).click();;
  await page.getByRole('button', { name: 'Add' }).click();
  await page.locator('app-specialty-add').getByRole('textbox').fill('oncology');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('cell').getByRole('textbox').last()).toHaveValue('oncology')
  
  for (const specialty of await page.getByRole('cell').getByRole('textbox').all()) {
    specialtiesList.push((await specialty.inputValue()).trim());
  }

  await page.getByRole('button', { name: 'Veterinarians' }).click();
  await page.getByRole('link', { name: 'All' }).click();
  await page.getByRole('row', { name: 'Sharon Jenkins' }).getByRole('button', { name: 'Edit Vet' }).click();
  await page.locator('.control-group').locator('.dropdown').click();
  await expect(page.locator(".dropdown-content").locator('label').first()).toBeVisible();
  expect((await page.locator(".dropdown-content").locator('label').allTextContents()).sort()).toEqual(specialtiesList.sort());
  await page.getByRole('checkbox', { name: 'oncology' }).check()
  await page.locator('.control-group').locator('.dropdown').click();
  await page.getByText('Save Vet').click();
  await expect(page.getByRole('row', { name: 'Sharon Jenkins' })).toContainText('oncology');
  await page.getByRole('link', { name: 'Specialties' }).click();
  await page.getByRole('row', { name: 'oncology' }).getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Veterinarians' }).click();
  await page.getByRole('link', { name: 'All' }).click();
  await expect(page.getByRole('row', { name: 'Sharon Jenkins' })).not.toContainText('oncology');
});
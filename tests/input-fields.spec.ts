import { test, expect, Locator } from '@playwright/test';
let editPetTypeHeaderLocator: Locator;
let petTypeNameInputField: Locator;
let updateBtnLocator: Locator;

test.beforeEach(async ({ page }) => {
    editPetTypeHeaderLocator = page.getByRole('heading', { name: 'Edit Pet Type' });
    petTypeNameInputField = page.locator('#name')
    updateBtnLocator = page.getByRole('button', { name: 'Update' });
    await page.goto('/')
    await expect(page.locator('.title')).toHaveText('Welcome to Petclinic')
    await page.getByRole('link', { name: 'Pet Types' }).click();
    await expect(page.getByRole('heading')).toHaveText('Pet Types')
    await expect(page.locator('[name="pettype_name"]')).toHaveCount(6);
});

test('Update Pet Type', async ({ page }) => {
    //change cat pet type to rabbit
    await page.getByRole('row', { name: 'cat' }).getByRole('button', { name: 'Edit' }).click()
    await expect(editPetTypeHeaderLocator).toHaveText('Edit Pet Type');
    await expect(petTypeNameInputField).toHaveValue('cat');
    await petTypeNameInputField.fill('rabbit');
    await expect(petTypeNameInputField).toHaveValue('rabbit');
    await updateBtnLocator.click();
    await expect(page.locator('[id="0"]')).toHaveValue('rabbit');

    // Restore to the cat pet type
    await page.getByRole('button', { name: 'Edit' }).first().click();
    await expect(editPetTypeHeaderLocator).toHaveText('Edit Pet Type');
    await expect(petTypeNameInputField).toHaveValue('rabbit');
    await petTypeNameInputField.fill('cat');
    await expect(petTypeNameInputField).toHaveValue('cat');
    await updateBtnLocator.click();
    await expect(page.locator('[id="0"]')).toHaveValue('cat');
});

test('Cancel Pet Type Update', async ({ page }) => {
    //update original pet type to moose
    const dogPetTypeInput = page.getByRole('row', { name: 'dog' });
    const dogPetTypeInputId = await dogPetTypeInput.locator('input').getAttribute('id');
    await dogPetTypeInput.getByRole('button', { name: 'Edit' }).click()
    await expect(editPetTypeHeaderLocator).toHaveText('Edit Pet Type');
    await expect(petTypeNameInputField).toHaveValue('dog');
    await petTypeNameInputField.fill('moose');
    await expect(petTypeNameInputField).toHaveValue('moose');

    //cancel the update and check for original value
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.locator('[name="pettype_name"]')).toHaveCount(6);
    await expect(page.locator(`[id="${dogPetTypeInputId}"]`)).toHaveValue('dog');
});

test('Validation of Pet Type Name is Required', async ({ page }) => {
    //find the lizard pet type and open its edit form
    await page.getByRole('row', { name: 'lizard' }).getByRole('button', { name: 'Edit' }).click()
    await expect(editPetTypeHeaderLocator).toHaveText('Edit Pet Type');
    await expect(petTypeNameInputField).toHaveValue('lizard');

    //clear the name and verify the required validation message
    await petTypeNameInputField.clear();
    await expect(page.locator('.help-block')).toHaveText('Name is required');
    await updateBtnLocator.click();
    await expect(editPetTypeHeaderLocator).toHaveText('Edit Pet Type');
    await expect(page).toHaveURL(/edit/);

    //cancel the edit and verify the pet types list is displayed
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('heading')).toHaveText('Pet Types')
});
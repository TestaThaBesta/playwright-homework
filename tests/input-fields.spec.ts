import { test, expect, Locator } from '@playwright/test';

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.title')).toHaveText('Welcome to Petclinic')
    await page.getByRole('link', { name: 'Pet Types' }).click();
    await expect(page.getByRole('heading')).toHaveText('Pet Types')
    await expect(page.locator('[name="pettype_name"]')).toHaveCount(6);
});

test('Update Pet Type', async ({ page }) => {
    //change cat pet type to rabbit
    await page.getByRole('row', { name: 'cat' }).getByRole('button', { name: 'Edit' }).click()
    await expect(page.getByRole('heading')).toHaveText('Edit Pet Type');
    await expect(page.locator('#name')).toHaveValue('cat');
    await page.locator('#name').fill('rabbit');
    await expect(page.locator('#name')).toHaveValue('rabbit');
    await page.getByRole('button', { name: 'Update' }).click();
    await expect(page.locator('[id="0"]')).toHaveValue('rabbit');

    // Restore to the cat pet type
    await page.getByRole('row', { name: 'rabbit' }).getByRole('button', { name: 'Edit' }).click()
    await expect(page.getByRole('heading')).toHaveText('Edit Pet Type');
    await expect(page.locator('#name')).toHaveValue('rabbit');
    await page.locator('#name').fill('cat');
    await expect(page.locator('#name')).toHaveValue('cat');
    await page.getByRole('button', { name: 'Update' }).click();
    await expect(page.locator('[id="0"]')).toHaveValue('cat');
});

test('Cancel Pet Type Update', async ({ page }) => {
    //update original pet type to moose
    const petTypeRowId = await page.getByRole('row', { name: 'dog' }).locator('input').getAttribute('id');
    await page.getByRole('row', { name: 'dog' }).getByRole('button', { name: 'Edit' }).click()
    await expect(page.getByRole('heading')).toHaveText('Edit Pet Type');
    await expect(page.locator('#name')).toHaveValue('dog');
    await page.locator('#name').fill('moose');
    await expect(page.locator('#name')).toHaveValue('moose');

    //cancel the update and check for original value
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.locator('[name="pettype_name"]')).toHaveCount(6);
    await expect(page.locator(`[id="${petTypeRowId}"]`)).toHaveValue('dog');
});

test('Validation of Pet Type Name is Required', async ({ page }) => {
    //find the lizard pet type and open its edit form
    await page.getByRole('row', { name: 'lizard' }).getByRole('button', { name: 'Edit' }).click()
    await expect(page.getByRole('heading')).toHaveText('Edit Pet Type');
    await expect(page.locator('#name')).toHaveValue('lizard');

    //clear the name and verify the required validation message
    await page.locator('#name').clear();
    await expect(page.locator('.help-block')).toHaveText('Name is required');
    await page.getByRole('button', { name: 'Update' }).click();
    await expect(page.getByRole('heading')).toHaveText('Edit Pet Type');
    await expect(page).toHaveURL(/edit/);

    //cancel the update and verify the pet types list is displayed
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('heading')).toHaveText('Pet Types')
});
import { test, expect } from '@playwright/test';

test('Add and delete pet type', async ({ page }) => {
    await page.goto('/')

    //set event listener for dialog boxes
    page.on('dialog', async dialog => {
        await dialog.accept();
        expect(dialog.message()).toEqual('Delete the pet type?');
    });

    await expect(page.locator('.title')).toHaveText('Welcome to Petclinic');
    await page.getByRole('link', { name: 'Pet Types' }).click();
    await expect(page.getByRole('heading')).toHaveText('Pet Types');
    await page.getByRole('button', { name: 'Add' }).click();
    await expect(page.locator('app-pettype-add').getByRole('heading')).toHaveText('New Pet Type');
    await expect(page.locator('app-pettype-add').getByText('Name')).toBeVisible();
    await expect(page.locator('app-pettype-add').getByRole('textbox')).toBeVisible();
    await page.locator('app-pettype-add').getByRole('textbox').fill('pig');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('row').last().getByRole('textbox')).toHaveValue('pig');
    await page.getByRole('row', { name: 'pig' }).getByRole('button', { name: 'Delete' }).click();
    //wait for pettypes api after clicking the delete button and asserting on row deletion
    await page.waitForResponse('**/pettypes/*');
    await expect(page.getByRole('row').last().getByRole('textbox')).not.toHaveValue('pig');
});
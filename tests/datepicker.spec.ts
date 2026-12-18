import { test, expect } from '@playwright/test';

test.beforeEach( async({page}) => {
  await page.goto('/')
  await expect(page.locator('.title')).toHaveText('Welcome to Petclinic')
})

test('Home page is opened and Welcome message is displayed', async ({page}) => {
  await page.getByRole('button', { name: 'Owners' }).click();
  await page.getByRole('link', { name: 'Search' }).click();
  await page.getByRole('link', { name: 'Harold Davis' }).click();
  await page.getByRole('button', { name: 'Add New Pet' }).click();

});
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
  await page.getByRole('textbox', { name: 'Name' }).fill('Special');
  await expect(page.locator(".glyphicon-ok")).toBeVisible();
  await page.locator('mat-datepicker-toggle').getByRole('button').click();
  await page.getByRole('button', { name: 'Choose month and year' }).click();
  await page.getByRole('button', { name: 'Previous 24 years' }).click();
  await page.getByText('2014').click();
  await page.getByText('May').click();
  await page.getByText('2', { exact: true }).click();
  const date = new Date(2014, 4, 2);
  let formattedBirthDate = date.toLocaleDateString('en-CA').replace(/-/g, '/')
  await expect(page.locator('input[name="birthDate"]')).toHaveValue(formattedBirthDate);
  await page.getByRole('combobox').selectOption('dog');
  await page.getByRole('button', { name: 'Save Pet' }).click();
  await expect(page.locator('app-pet-list').nth(1)).toBeVisible();
  await expect(page.locator('app-pet-list').nth(1).getByRole('row').filter({has: page.getByRole('cell', { name: 'dog' })}).locator('dd').nth(0)).toHaveText('Special');
  formattedBirthDate = date.toLocaleDateString('en-CA');
  await expect(page.locator('app-pet-list').nth(1).getByRole('row').filter({has: page.getByRole('cell', { name: 'dog' })}).locator('dd').nth(1)).toHaveText(formattedBirthDate);
  await page.getByRole('button', { name: 'Delete Pet' }).nth(1).click();
  await expect(page.locator('app-pet-list').nth(1)).not.toBeVisible();
  await expect(page.locator('app-pet-list').getByText('Special')).not.toBeVisible();
});

test('Select dates of visits and validate dates order ', async ({page}) => {
  await page.getByRole('button', { name: 'Owners' }).click();
  await page.getByRole('link', { name: 'Search' }).click();
  await page.getByRole('link', { name: 'Jean Coleman' }).click();
  await page.locator('app-pet-list', {hasText: 'Samantha'}).getByRole('button', { name: 'Add Visit' }).click();
  await expect(page.getByRole('heading')).toHaveText('New Visit');
  await expect(page.locator('.table-striped').getByRole('cell').first()).toHaveText('Samantha');
  await expect(page.locator('.table-striped').getByRole('cell').nth(3)).toHaveText('Jean Coleman');
  await page.locator('mat-datepicker-toggle').getByRole('button').click();
  const today = new Date();
  let todayFormatted = today.toLocaleDateString('en-CA').replace(/-/g, '/');
  await page.locator('.mat-calendar-body-today').click();
  await expect(page.locator('input[name="date"]')).toHaveValue(todayFormatted);
  await page.locator('.has-feedback', {hasText: 'Description'}).getByRole('textbox').fill('routine checkup');
  await page.getByRole('button', { name: 'Add Visit' }).click();
  todayFormatted = today.toLocaleDateString('en-CA');
  await expect(page.locator('app-pet-list', {hasText: 'Samantha'}).locator('app-visit-list').getByRole('cell').first()).toHaveText(todayFormatted);
  await page.locator('app-pet-list', {hasText: 'Samantha'}).getByRole('button', { name: 'Add Visit' }).click();
  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 45);
  const monthInPast = pastDate.getMonth()+1;
  const dayInPast = pastDate.getDate();
  await page.locator('mat-datepicker-toggle').getByRole('button').click();
  let month = (await page.getByLabel('Choose month and year').innerText()).split(" ")[0];
  while (month !== monthInPast.toString()) {
    await page.getByLabel('Previous month').click();
    month = (await page.getByLabel('Choose month and year').innerText()).split(" ")[0];
  }
  await page.locator('.mat-calendar-body-cell').getByText(dayInPast.toString(), { exact: true }).click();
  await page.locator('.has-feedback', {hasText: 'Description'}).getByRole('textbox').fill('massage therapy');
  await page.getByRole('button', { name: 'Add Visit' }).click();
  await expect(page.locator('app-pet-list', {hasText: 'Samantha'}).locator('app-visit-list').getByRole('cell').nth(0)).toHaveText(todayFormatted);
  await expect(page.locator('app-pet-list', {hasText: 'Samantha'}).locator('app-visit-list').getByRole('cell').nth(3)).toHaveText(pastDate.toLocaleDateString('en-CA'));
  await page.locator('app-visit-list').getByRole('row').filter({ hasText: todayFormatted }).getByRole('button', { name: 'Delete Visit' }).click();
  await page.locator('app-visit-list').getByRole('row').filter({ hasText: pastDate.toLocaleDateString('en-CA') }).getByRole('button', { name: 'Delete Visit' }).click();
  await expect(page.locator('app-pet-list', {hasText: 'Samantha'}).locator('app-visit-list').getByRole('button', { name: 'Delete Visit' })).toHaveCount(2);
  await expect(page.locator('app-visit-list').getByRole('row').filter({ hasText: todayFormatted })).not.toBeVisible();
  await expect(page.locator('app-visit-list').getByRole('row').filter({ hasText: pastDate.toLocaleDateString('en-CA') })).not.toBeVisible();
  });
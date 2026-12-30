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
  await expect(page.locator('.col-sm-10').filter({has: page.locator('#name')}).locator('.glyphicon')).toContainClass('glyphicon-remove');
  await page.getByRole('textbox', { name: 'Name' }).fill('Special');
  await expect(page.locator('.col-sm-10').filter({has: page.locator('#name')}).locator('.glyphicon')).toContainClass('glyphicon-ok');
  await page.getByLabel('Open calendar').click();
  await page.getByRole('button', { name: 'Choose month and year' }).click();
  await page.getByRole('button', { name: 'Previous 24 years' }).click();
  await page.getByText('2014').click();
  await page.getByText('May').click();
  await page.getByText('2', { exact: true }).click();
  await expect(page.locator('[name="birthDate"]')).toHaveValue('2014/05/02')
  await page.getByRole('combobox').selectOption('dog');
  await page.getByRole('button', { name: 'Save Pet' }).click();
  await expect(page.locator('app-pet-list').nth(1)).toBeVisible();
  const petSpecialSection = page.locator('app-pet-list', { hasText: 'Special' })
  await expect(petSpecialSection).toContainText('2014-05-02');
  await petSpecialSection.getByRole('button', { name: 'Delete Pet' }).click();
  await expect(page.locator('app-pet-list').nth(1)).not.toBeVisible();
  await expect(petSpecialSection).not.toBeVisible();
});

test('Select dates of visits and validate dates order ', async ({page}) => {
  await page.getByRole('button', { name: 'Owners' }).click();
  await page.getByRole('link', { name: 'Search' }).click();
  await page.getByRole('link', { name: 'Jean Coleman' }).click();
  const samanthaPetSection = page.locator('app-pet-list', {hasText: 'Samantha'});
  await samanthaPetSection.getByRole('button', { name: 'Add Visit' }).click();
  await expect(page.getByRole('heading')).toHaveText('New Visit');
  await expect(page.locator('.table-striped').getByRole('cell').first()).toHaveText('Samantha');
  await expect(page.locator('.table-striped').getByRole('cell').nth(3)).toHaveText('Jean Coleman');
  await page.getByLabel('Open calendar').click();
  const today = new Date();
  let todayDateInVisitForm = today.toLocaleDateString('en-CA').replace(/-/g, '/');
  await page.getByRole('button').locator('.mat-calendar-body-today').click();
  await expect(page.locator('input[name="date"]')).toHaveValue(todayDateInVisitForm);
  await page.locator('.has-feedback', {hasText: 'Description'}).getByRole('textbox').fill('routine checkup');
  await page.getByRole('button', { name: 'Add Visit' }).click();
  const todayDateInVisitList = today.toLocaleDateString('en-CA');
  await expect(samanthaPetSection.locator('app-visit-list').getByRole('cell').first()).toHaveText(todayDateInVisitList);
  await samanthaPetSection.getByRole('button', { name: 'Add Visit' }).click();
  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 45);
  const expectedMonth = pastDate.toLocaleString('en-US', { month: '2-digit' });
  const expectedDay = pastDate.toLocaleString('en-US', { day: 'numeric' });
  const expectedYear = pastDate.getFullYear();
  await page.getByLabel('Open calendar').click();
  const expectedMonthAndYear = `${expectedMonth} ${expectedYear}`
  let calendarMonthAndYear  = await page.getByLabel('Choose month and year').textContent();
  while (calendarMonthAndYear !== expectedMonthAndYear.toString()) {
    await page.getByLabel('Previous month').click();
    calendarMonthAndYear = await page.getByLabel('Choose month and year').textContent();
  }
  await page.getByText(expectedDay.toString(), { exact: true }).click();
  await page.locator('.has-feedback', {hasText: 'Description'}).getByRole('textbox').fill('massage therapy');
  await page.getByRole('button', { name: 'Add Visit' }).click();
  await expect(samanthaPetSection.locator('app-visit-list').getByRole('cell').nth(0)).toHaveText(todayDateInVisitList);
  await expect(samanthaPetSection.locator('app-visit-list').getByRole('cell').nth(3)).toHaveText(pastDate.toLocaleDateString('en-CA'));
  await samanthaPetSection.locator('app-visit-list').getByRole('row').filter({ hasText: todayDateInVisitList }).getByRole('button', { name: 'Delete Visit' }).click();
  await samanthaPetSection.locator('app-visit-list').getByRole('row').filter({ hasText: pastDate.toLocaleDateString('en-CA') }).getByRole('button', { name: 'Delete Visit' }).click();
  await expect(samanthaPetSection.locator('app-visit-list').getByRole('button', { name: 'Delete Visit' })).toHaveCount(2);
  await expect(samanthaPetSection.locator('app-visit-list').getByRole('row').filter({ hasText: todayDateInVisitList })).not.toBeVisible();
  await expect(samanthaPetSection.locator('app-visit-list').getByRole('row').filter({ hasText: pastDate.toLocaleDateString('en-CA') })).not.toBeVisible();
  });
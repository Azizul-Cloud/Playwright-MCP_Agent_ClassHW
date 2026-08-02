import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';
import * as path from 'path';
import { parse } from 'csv-parse/sync';

interface LoginRow {
  Username: string;
  Password: string;
  Expected: string;
}

function loadLoginData(): LoginRow[] {
  const csvPath = path.resolve(__dirname, '../test_data/loginData.csv');
  const content = readFileSync(csvPath, 'utf-8');
  return parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as LoginRow[];
}

const loginRows = loadLoginData();

for (const row of loginRows) {
  test(`login validation: ${row.Username} -> ${row.Expected}`, async ({ page }) => {
    console.log(`Running scenario: ${row.Username} / ${row.Expected}`);

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login', {
      waitUntil: 'domcontentloaded',
    });

    await page.getByRole('textbox', { name: 'Username' }).fill(row.Username);
    await page.getByRole('textbox', { name: 'Password' }).fill(row.Password);
    await page.getByRole('button', { name: 'Login' }).click();

    if (row.Expected === 'Dashboard') {
      await expect(page).toHaveURL(/\/dashboard\/index/);
      await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 15000 });
    } else {
      await expect(page.getByText('Invalid credentials')).toBeVisible({ timeout: 15000 });
    }
  });
}

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'screenshots');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

async function screenshot(page, name) {
  const p = path.join(OUT, name + '.png');
  await page.screenshot({ path: p, fullPage: true });
  console.log('Saved', p);
}

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  async function goto(url) {
    await page.goto(url);
    await page.waitForLoadState('networkidle');
  }

  async function login(username, password) {
    await goto('http://localhost:5173/login');
    await page.waitForSelector('#username', { timeout: 10000 });
    await page.fill('#username', username);
    await page.fill('#password', password);
    await page.click('button[type="submit"]');
    await page.waitForURL('http://localhost:5173/', { timeout: 10000 });
    await page.waitForTimeout(600);
  }

  // 1. Login page
  await goto('http://localhost:5173/login');
  await screenshot(page, '01-login');

  // 2. Register page
  await goto('http://localhost:5173/register');
  await screenshot(page, '02-register');

  // 3. Home (admin)
  await login('admin', 'admin123');
  await screenshot(page, '03-home-admin');

  // 4. Detail / Edit form (admin) — assume first seeded id = 1
  await goto('http://localhost:5173/incidents/1');
  await page.waitForTimeout(800);
  await screenshot(page, '04-detail-admin-edit');

  // 5. Create form (admin)
  await goto('http://localhost:5173/incidents/new');
  await page.waitForTimeout(800);
  await screenshot(page, '05-create-form');

  // 6. Home (user)
  await login('user', 'user123');
  await screenshot(page, '06-home-user');

  // 7. Detail read-only (user)
  await goto('http://localhost:5173/incidents/1');
  await page.waitForTimeout(800);
  await screenshot(page, '07-detail-user-readonly');

  // 8. Pagination / filters
  await goto('http://localhost:5173/');
  await page.waitForTimeout(800);
  const filterInput = page.locator('input[placeholder*="Поиск"]').first();
  if (await filterInput.isVisible().catch(() => false)) {
    await filterInput.fill('SQL');
    await page.waitForTimeout(1200);
    await screenshot(page, '08-filter-pagination');
  }

  // 9. Swagger UI
  await goto('http://localhost:5000/api/docs');
  await page.waitForTimeout(2000);
  await screenshot(page, '09-swagger');

  // 10. 403 / error toast: user tries to access create form
  await goto('http://localhost:5173/incidents/new');
  await page.waitForTimeout(1500);
  await screenshot(page, '10-error-handling');

  await browser.close();
  console.log('All screenshots done in', OUT);
})();

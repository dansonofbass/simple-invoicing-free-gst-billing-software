import { test, expect, clickNavLink } from './fixtures';

for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`quotation navigation restores invoice types at ${viewport.width}`, async ({ authedPage: page }) => {
    await page.setViewportSize(viewport);
    for (const type of ['quotation', 'proforma']) {
      await page.goto(`/invoices?new=${type}`);
      await expect(page).toHaveURL(/\/invoices$/);
      const selector = page.locator('#invoice-voucher-type');
      await expect(page.getByLabel('Document type')).toBeVisible();
      await expect(selector.locator('option')).toHaveCount(2);
      await expect(selector).toHaveValue(type);
      if (viewport.width < 768) await page.locator('.sidebar-toggle').click();
      await clickNavLink(page, '/invoices');
      await expect(page.getByLabel('Voucher type')).toBeVisible();
      await expect(selector.locator('option')).toHaveCount(6);
      await expect(selector).toHaveValue('sales');
      await expect(page.getByRole('heading', { name: 'Invoice composer', exact: true })).toBeVisible();
    }
  });
}

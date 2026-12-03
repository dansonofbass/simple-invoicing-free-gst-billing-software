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
      await page.screenshot({ path: `test-results/quotation-${type}-${viewport.width}.png` });
      if (viewport.width < 768) await page.locator('.sidebar-toggle').click();
      await clickNavLink(page, '/invoices');
      await expect(page.getByLabel('Voucher type')).toBeVisible();
      await expect(selector.locator('option')).toHaveCount(6);
      await expect(selector).toHaveValue('sales');
      await expect(page.getByRole('heading', { name: 'Invoice composer', exact: true })).toBeVisible();
      if (viewport.width < 768) {
        await expect(page.locator('.sidebar')).not.toHaveClass(/sidebar--open/);
        await expect(page.locator('.sidebar')).not.toBeInViewport();
      }
      await page.screenshot({ path: `test-results/quotation-sidebar-${type}-${viewport.width}.png` });
    }
  });

  test(`saved quotation and purchase navigation retain their types at ${viewport.width}`, async ({ authedPage: page }) => {
    await page.setViewportSize(viewport);
    const documents = await page.evaluate(async () => {
      const headers = {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json',
        'X-Company-Id': localStorage.getItem('active_company_id') || '',
      };
      const purchasesResponse = await fetch('/api/invoices/?voucher_type=purchase&page_size=1', { headers });
      if (!purchasesResponse.ok) throw new Error(`Purchase seed lookup: ${purchasesResponse.status}`);
      const purchase = (await purchasesResponse.json()).items[0];
      if (!purchase) throw new Error('Run the documented demo seed before this spec');
      const response = await fetch('/api/quotations/', {
        method: 'POST', headers,
        body: JSON.stringify({
          document_type: 'quotation', ledger_id: purchase.ledger_id,
          items: [{ product_id: purchase.items[0].product_id, quantity: 1, unit_price: 100 }],
        }),
      });
      if (!response.ok) throw new Error(`Quotation seed: ${response.status} ${await response.text()}`);
      return { quotationId: (await response.json()).id, purchaseId: purchase.id };
    });
    const sidebar = async () => {
      if (viewport.width < 768) await page.locator('.sidebar-toggle').click();
      await clickNavLink(page, '/invoices');
    };
    const selector = page.locator('#invoice-voucher-type');
    await page.goto(`/invoices?edit_quotation=${documents.quotationId}`);
    await expect(selector).toHaveValue('quotation');
    await sidebar();
    await expect(page.getByLabel('Document type')).toBeVisible();
    await expect(selector.locator('option')).toHaveCount(2);
    await expect(selector).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Update quotation', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create invoice', exact: true })).toHaveCount(0);

    await page.goto(`/invoices?edit=${documents.purchaseId}`);
    await expect(selector).toHaveValue('purchase');
    await sidebar();
    await expect(selector).toHaveValue('purchase');
    await expect(selector).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Update invoice', exact: true })).toBeVisible();

    await page.goto(`/invoices?duplicate=${documents.purchaseId}`);
    await expect(page).toHaveURL(/\/invoices$/);
    await expect(selector).toHaveValue('purchase');
    const quantity = page.locator('[id^="invoice-quantity-"]').first();
    await quantity.fill('7');
    await sidebar();
    await expect(selector).toHaveValue('purchase');
    await expect(selector).toBeEnabled();
    await expect(quantity).toHaveValue('7');
  });

}

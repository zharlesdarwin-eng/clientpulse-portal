import { test, expect } from '@playwright/test';

test.describe('ClientPulse Portal RBAC & Core Flows', () => {
  test('niet-ingelogde bezoekers worden doorgestuurd naar /login', async ({ page }) => {
    await page.goto('/portal');
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login/);
  });

  test('klant kan inloggen met Demo Account, ziet /portal en wordt geblokkeerd op /admin', async ({
    page,
  }) => {
    await page.goto('/login');

    // Klik op Klant-rol demo knop
    await page.getByRole('button', { name: /Klant-rol/i }).click();
    await page.getByRole('button', { name: /Inloggen met Wachtwoord/i }).click();

    await expect(page).toHaveURL(/\/portal/, { timeout: 15000 });
    await expect(page.getByText(/Mijn Projecten/i).first()).toBeVisible();

    // Klant mag niet naar /admin -> redirect naar /portal
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/portal/);

    // Klant kan facturen en intake openen
    await page.goto('/portal/invoices');
    await expect(page.getByRole('heading', { name: /Facturen & Betalingen/i })).toBeVisible();

    await page.goto('/portal/intake');
    await expect(page.getByRole('heading', { name: /Nieuw Project Aanvragen/i })).toBeVisible();
  });

  test('admin kan inloggen met Demo Account, ziet /admin en wordt vanaf /portal doorgestuurd naar /admin', async ({
    page,
  }) => {
    await page.goto('/login');

    // Klik op Admin-rol demo knop
    await page.getByRole('button', { name: /Admin-rol/i }).click();
    await page.getByRole('button', { name: /Inloggen met Wachtwoord/i }).click();

    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });
    await expect(
      page.getByRole('heading', { name: /Agency Beheerdersdashboard/i })
    ).toBeVisible();

    // Admin op /portal wordt doorgestuurd naar /admin
    await page.goto('/portal');
    await expect(page).toHaveURL(/\/admin/);

    // Admin kan naar klanten, facturen en notificatielog
    await page.goto('/admin/clients');
    await expect(
      page.getByRole('heading', { name: /Klantenbeheer & Uitnodigingen/i })
    ).toBeVisible();

    await page.goto('/admin/invoices');
    await expect(
      page.getByRole('heading', { name: /Facturatie & Omzetbeheer/i })
    ).toBeVisible();

    await page.goto('/admin/notifications');
    await expect(
      page.getByRole('heading', { name: /Notificatie & Webhook Log/i })
    ).toBeVisible();
  });
});

import { expect, test } from "@playwright/test";

test("sends a message in demo mode", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("RN AI Bot")).toBeVisible();
  await page.getByLabel("Mensaje para el bot").fill("Haz un plan para desplegar en Vercel");
  await page.getByRole("button", { name: "Enviar" }).click();
  await expect(page.getByText("Modo demo activo")).toBeVisible();
});

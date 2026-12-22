import { test, expect } from "@playwright/test";

test("Informes protege la ruta y gestiona los errores del servicio sin descargar", async ({ page, context }) => {
  let estado = 503;
  await context.route("**/api/**", route => {
    const ruta = new URL(route.request().url()).pathname;
    if (ruta.endsWith("/login")) return route.fulfill({ json: { token: "prueba", expiresIn: 90 } });
    if (ruta.endsWith("/me")) return route.fulfill({ json: {
      idUsuario: 1, nombre: "Prueba", email: "test@example.invalid", rol: "USER",
    } });
    if (ruta === "/api/recursos") return route.fulfill({ json: [] });
    if (estado === 0) return route.abort("connectionfailed");
    return route.fulfill({ status: estado, contentType: "text/html", body: "Error" });
  });
  await page.goto("/informes");
  await expect(page).toHaveURL(/\/login$/);
  await page.locator("#auth-email").fill("test@example.invalid");
  await page.locator("#auth-password").fill("prueba");
  await page.locator("form button[type=submit]").click();
  await page.locator('header a[href="/informes"]').click();
  const generar = page.getByRole("button", { name: "Generar informe" });
  for (const [codigo, mensaje] of [[503, "no está disponible"], [400, "Revisa"], [403, "permiso"],
    [200, "PDF válido"], [0, "conectar"]]) {
    estado = codigo;
    await generar.click();
    await expect(page.getByRole("alert")).toContainText(mensaje);
    await expect(page.locator("iframe, a[download]")).toHaveCount(0);
  }
  await context.setOffline(true);
  await expect(page.locator(".connection-status")).toContainText("sin conexión");
  await generar.click();
  await expect(page.getByRole("alert")).toContainText("Sin conexión");
  await context.setOffline(false);
  await expect(page.locator(".connection-status")).toBeEmpty();
  estado = 401;
  await generar.click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator("main")).toContainText("caducado");
});

import test from "node:test";
import assert from "node:assert/strict";
import { opcionesInforme, solicitarInforme, usarInforme } from "../src/services/informes.js";

test("el correo envía solo el destinatario y el CSV se descarga por el mismo identificador", async t => {
  const peticiones = t.mock.method(globalThis, "fetch", async (url) =>
    url.endsWith("/correo") ? Response.json({ pruebas: true })
      : new Response("Recurso;Organización", { headers: { "Content-Type": "text/csv;charset=UTF-8" } }));
  const { signal } = new AbortController();
  const email = "test@example.invalid";
  assert.deepEqual(await usarInforme("prueba", "id-test", email, signal), { pruebas: true });
  assert.match(await (await usarInforme("prueba", "id-test", null, signal)).text(), /Organización/);
  const [correo, csv] = peticiones.mock.calls.map(c => c.arguments);
  assert.equal(correo[0], "/api/informes/recursos/id-test/correo");
  assert.equal(correo[1].method, "POST");
  assert.deepEqual(JSON.parse(correo[1].body), { email });
  assert.equal(csv[0], "/api/informes/recursos/id-test/csv");
  assert.equal(csv[1].method, "GET");
  for (const [, config] of [correo, csv]) {
    assert.equal(config.headers.Authorization, "Bearer prueba");
    assert.equal(config.cache, "no-store");
  }
});

test("explica caducidad, límites y errores SMTP", async t => {
  for (const [status, texto] of [[404, /caducado/], [429, /límite/], [502, /confirmar/], [503, /configurado/]]) {
    t.mock.method(globalThis, "fetch", async () => new Response(null, { status }));
    await assert.rejects(usarInforme("prueba", "id-test", "test@example.invalid", new AbortController().signal), texto);
    t.mock.restoreAll();
  }
});
import { createAuthSession } from "../src/auth/session.js";

test("las opciones de recursos activos se ordenan y deduplican por id", () => {
  const org = { id: 8, nombre: "Centro" };
  const categoria = { id: 7, nombre: "Salud" };
  const otra = { id: 9, nombre: "Empleo" };
  assert.deepEqual(opcionesInforme([
    { organizacion: org, categorias: [categoria, otra] },
    { organizacion: org, categorias: [categoria] },
    { organizacion: org, categorias: [] },
  ]), { categorias: [otra, categoria], organizaciones: [org] });
});

test("solicita un PDF autenticado sin caché con los filtros seleccionados", async t => {
  const filtros = { idCategoria: 2, idOrganizacion: null, busqueda: "orientación" };
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    new Response("%PDF-1.7", { headers: { "Content-Type": "application/pdf" } }));
  const { pdf } = await solicitarInforme("prueba", filtros, new AbortController().signal);
  const [url, config] = fetch.mock.calls[0].arguments;
  assert.equal(url, "/api/informes/recursos");
  assert.equal(config.method, "POST");
  assert.equal(config.cache, "no-store");
  assert.deepEqual(JSON.parse(config.body), filtros);
  assert.equal(config.headers.Authorization, "Bearer prueba");
  assert.equal(pdf.type, "application/pdf");
});

test("rechaza respuestas HTML o con firma incorrecta", async t => {
  for (const type of ["text/html", "application/pdf"]) {
    t.mock.method(globalThis, "fetch", async () => new Response("error", { headers: { "Content-Type": type } }));
    await assert.rejects(solicitarInforme("prueba", {}, new AbortController().signal), /PDF válido/);
    t.mock.restoreAll();
  }
});

test("un 401 del informe cierra la sesión sin publicar el JWT", async () => {
  const sesion = createAuthSession({
    submitAuth: async () => ({ token: "prueba", expiresIn: 60 }),
    getProfile: async () => ({ rol: "USER" }),
    solicitarInforme: async () => { throw Object.assign(new Error("caducada"), { status: 401 }); },
  });
  await sesion.login({});
  assert.equal(sesion.getSnapshot().token, undefined);
  await assert.rejects(sesion.generarInforme({}), /caducada/);
  assert.equal(sesion.getSnapshot().user, null);
  assert.match(sesion.getSnapshot().message, /caducado/);
});

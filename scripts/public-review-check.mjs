import assert from "node:assert/strict";
import { chromium } from "playwright";

// Public UI only: no accounts, provider calls, email or payments are submitted.
const origin = "http://127.0.0.1:8081";
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
try {
  for (const width of [1280, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, locale: "pt-BR" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    const paths = ["/", "/conta", "/documentos", "/nuvem", "/contato", "/termos", "/privacidade", "/orcamento", "/conta?modo=cadastro", "/jornal", "/medicao", "/apresentacao", "/versoes", "/simulador", "/quadro", ...["capturar","conectar","guardar"].map(k => "/quadro?atividade=" + k)];
    const headings = new Set();
    const links = new Set();
    for (const path of paths) {
      const response = await page.goto(origin + path, { waitUntil: "networkidle" });
      assert.equal(response.status(), 200, path);
      assert.ok((await page.locator("body").innerText()).length > 100, path);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${width}px overflow at ${path}`);
      const heading = (await page.locator("h1").first().innerText()).trim();
      assert.ok(!headings.has(heading), "Título repetido: " + path);
      headings.add(heading);
      if (path.startsWith("/quadro")) {
        assert.equal(await page.getByText("Nuvinha responde", { exact: true }).count(), 0);
        assert.equal(await page.locator("#capturar, #conectar, #guardar").count(), path.includes("?") ? 1 : 0);
      }
      for (const href of await page.locator("a[href]").evaluateAll(es => es.map(e => e.getAttribute("href")))) {
        if (href.startsWith("/")) links.add(href.split("#")[0]);
        if (href.startsWith("#")) assert.equal(await page.locator(`[id="${href.slice(1)}"]`).count(), 1, `Missing anchor ${path}${href}`);
      }
      for (const href of ["/contato", "/termos", "/privacidade"]) assert.ok(await page.locator(`a[href="${href}"]`).count() > 0, `${path} missing ${href}`);
      if (path === "/") {
        await page.getByRole("link", { name: "Criar conta", exact: true }).click();
        await page.getByRole("button", { name: "Cadastrar e confirmar e-mail", exact: true }).waitFor();
        assert.equal(new URL(page.url()).search, "?modo=cadastro");
        assert.equal(await page.evaluate(() => scrollY), 0);
        await page.goto(origin);
        await page.getByRole("link", { name: "Entrar", exact: true }).click();
        await page.getByRole("button", { name: "Entrar na minha conta", exact: true }).waitFor();
        assert.equal(await page.evaluate(() => scrollY), 0);
        await page.goto(origin);
        await page.screenshot({ path: `/workspace/screenshots/public-home-${width}.png`, fullPage: false });
      }
      if (path === "/contato") assert.ok(await page.locator('a[href="mailto:contato@nuvembot.net"]').count() > 0);
      console.log(`OK ${width}px ${path}`);
    }
    for (const path of links) {
      const response = await context.request.get(origin + path);
      assert.equal(response.status(), 200, `Broken internal link ${path}`);
    }
    await page.goto(origin, { waitUntil: "networkidle" });
    await context.setOffline(true);
    await page.getByRole("status").filter({ hasText: "Você está sem conexão" }).waitFor();
    await context.setOffline(false);
    await page.getByRole("status").filter({ hasText: "Você está sem conexão" }).waitFor({ state: "hidden" });
    const missing = await page.goto(origin + "/pagina-inexistente-de-teste", { waitUntil: "networkidle" });
    assert.equal(missing.status(), 404);
    await page.getByRole("heading", { name: "Vamos encontrar o caminho.", exact: true }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
    await page.getByRole("link", { name: "Voltar ao início", exact: true }).click();
    await page.getByRole("heading", { name: /E se suas ideias ganhassem um espaço para se conectar/ }).waitFor();
    assert.deepEqual(errors, []);
    await context.close();
  }
} finally { await browser.close(); }

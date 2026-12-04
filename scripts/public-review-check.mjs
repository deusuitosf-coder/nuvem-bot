import assert from "node:assert/strict";
import { chromium } from "playwright";

// Public UI only: no accounts, provider calls, email or payments are submitted.
const origin = "http://127.0.0.1:8081";
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
try {
  for (const width of [1440, 1024, 768, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, locale: "pt-BR" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    const paths = ["/", "/conta", "/documentos", "/nuvem", "/contato", "/termos", "/privacidade"];
    const links = new Set();
    for (const path of paths) {
      const response = await page.goto(origin + path, { waitUntil: "networkidle" });
      assert.equal(response.status(), 200, path);
      assert.ok((await page.locator("body").innerText()).length > 100, path);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${width}px overflow at ${path}`);
      for (const href of await page.locator("a[href]").evaluateAll(es => es.map(e => e.getAttribute("href")))) {
        if (href.startsWith("/")) links.add(href.split("#")[0]);
        if (href.startsWith("#")) assert.equal(await page.locator(`[id="${href.slice(1)}"]`).count(), 1, `Missing anchor ${path}${href}`);
      }
      for (const href of ["/contato", "/termos", "/privacidade"]) assert.ok(await page.locator(`a[href="${href}"]`).count() > 0, `${path} missing ${href}`);
      if (path === "/") {
        const pilot = page.getByRole("button", { name: "Nuvem Piloto", exact: true });
        await pilot.focus();
        await page.keyboard.press("Enter");
        const panel = page.getByRole("region", { name: "Nuvem Piloto" });
        await panel.waitFor();
        assert.equal(await panel.getByRole("link").count(), 6);
        assert.equal(await panel.evaluate(el => el.scrollWidth > el.clientWidth + 1), false);
        await panel.getByRole("combobox").selectOption("en");
        await panel.getByRole("link", { name: "Contact support" }).waitFor();
        await panel.getByRole("combobox").selectOption("es");
        await panel.getByRole("link", { name: "Contactar con soporte" }).waitFor();
        await page.keyboard.press("Escape");
        await panel.waitFor({ state: "hidden" });
        assert.equal(await pilot.evaluate(el => document.activeElement === el), true);
        if (width === 768) {
          const zoom = await page.addStyleTag({ content: "html { zoom: 2; }" });
          await pilot.click();
          await panel.waitFor();
          assert.equal(await panel.evaluate(el => {
            const rect = el.getBoundingClientRect();
            return rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= innerHeight;
          }), true);
          await page.keyboard.press("Escape");
          await zoom.evaluate(el => el.remove());
        }
        await page.getByRole("link", { name: "Criar conta", exact: true }).click();
        await page.getByRole("button", { name: "Cadastrar e confirmar e-mail", exact: true }).waitFor();
        await page.getByRole("link", { name: "Entrar", exact: true }).click();
        await page.getByRole("button", { name: "Entrar na minha conta", exact: true }).waitFor();
        await page.screenshot({ path: `/workspace/screenshots/public-home-${width}.png`, fullPage: false });
      }
      if (path === "/contato") {
        assert.ok(await page.locator('a[href="mailto:contato@nuvembot.net"]').count() > 0);
        await page.getByRole("button", { name: "Preparar e-mail" }).waitFor();
        assert.equal(await page.getByLabel("Assunto").evaluate(el => el.validity.valueMissing), true);
        assert.equal(await page.getByLabel("Mensagem").evaluate(el => el.validity.valueMissing), true);
        await page.getByLabel("Assunto").selectOption("Orçamento e pagamento");
        await page.getByLabel("Protocolo do pedido (opcional)").fill("TESTE-123");
        await page.getByLabel("Mensagem").fill("Mensagem fictícia de teste.");
        assert.equal(await page.locator("form").evaluate(el => el.checkValidity()), true);
      }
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
    await page.getByRole("heading", { name: /Antes de investir seu dinheiro/ }).waitFor();
    assert.deepEqual(errors, []);
    await context.close();
  }
} finally { await browser.close(); }

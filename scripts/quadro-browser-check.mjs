import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

const key = "nuven-bot:quadro:v1";
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
try {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    const context = await browser.newContext({ viewport, acceptDownloads: true });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto("http://127.0.0.1:8081/nuvem#quadro", { waitUntil: "networkidle" });
    await page.getByRole("status").filter({ hasText: "Salvo neste navegador" }).waitFor();
    await page.locator("#quadro-chat").fill("Crie uma nota: Projeto seguro");
    await page.getByRole("button", { name: "Enviar", exact: true }).click();
    const notes = page.getByRole("region", { name: "Quadro de notas" }).locator("article");
    await notes.filter({ hasText: "Projeto seguro" }).waitFor();
    assert.equal(await notes.count(), 1);
    await page.reload({ waitUntil: "networkidle" });
    await page.getByRole("status").filter({ hasText: "Salvo neste navegador" }).waitFor();
    assert.equal(await notes.count(), 1, "note must survive reload");
    await page.getByRole("link", { name: "Guarde e leve com você", exact: true }).click();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Exportar quadro JSON" }).click(),
    ]);
    const backup = await readFile(await download.path());
    assert.equal(JSON.parse(backup).notes[0].texto, "Projeto seguro");
    await page.locator('input[type="file"]').setInputFiles({ name: "backup.json", mimeType: "application/json", buffer: backup });
    await page.waitForFunction(() => document.querySelectorAll('[aria-label="Quadro de notas"] article').length === 2);
    assert.equal(await notes.count(), 2, "import must append rather than replace");
    await page.locator('input[type="file"]').setInputFiles({ name: "invalid.json", mimeType: "application/json", buffer: Buffer.from("{invalid") });
    await page.getByRole("status").filter({ hasText: "Backup inválido" }).waitFor();
    assert.equal(await notes.count(), 2, "bad backup must preserve current notes");
    const capture = page.locator("#capturar");
    const connect = page.locator("#conectar");
    const backupGuide = page.locator("#guardar");
    await page.getByRole("link", { name: "Capture e organize", exact: true }).click();
    await capture.getByLabel("Qual ideia você quer tirar da cabeça?").fill("Feira de livros");
    await capture.getByLabel("O que precisa de atenção primeiro?").fill("Encontrar um espaço");
    await capture.getByLabel("Qual é o menor passo que você pode dar?").fill("Perguntar na biblioteca");
    await capture.getByRole("button", { name: "Criar notas organizadas" }).click();
    await capture.getByRole("status").filter({ hasText: "Comece por: Perguntar na biblioteca" }).waitFor();
    await page.getByRole("link", { name: "Conecte suas ideias", exact: true }).click();
    await connect.getByLabel("O que provoca a situação?").fill("Pouca divulgação");
    await connect.getByLabel("Que efeito isso produz?").fill("Poucos visitantes");
    await connect.getByLabel("Que solução você quer tentar?").fill("Convidar turmas vizinhas");
    await connect.getByRole("button", { name: "Montar mapa de conexões" }).click();
    await connect.getByRole("status").filter({ hasText: "Convidar turmas vizinhas" }).waitFor();
    await page.getByRole("link", { name: "Guarde e leve com você", exact: true }).click();
    await backupGuide.getByLabel("Que nome você quer dar à cópia?").fill("Feira de livros");
    const [guidedDownload] = await Promise.all([
      page.waitForEvent("download"),
      backupGuide.getByRole("button", { name: "Exportar quadro JSON" }).click(),
    ]);
    assert.equal(guidedDownload.suggestedFilename(), "Feira de livros.json");
    const guidedBoard = JSON.parse(await readFile(await guidedDownload.path(), "utf8"));
    assert.equal(guidedBoard.notes.length, 5);
    assert.equal(guidedBoard.boxes.length, 3);
    assert.equal(guidedBoard.arrows.length, 2);
    await page.evaluate((storageKey) => localStorage.setItem(storageKey, "{corrupt"), key);
    await page.reload({ waitUntil: "networkidle" });
    await page.getByRole("status").filter({ hasText: "conteúdo armazenado foi preservado" }).waitFor();
    assert.equal(await page.evaluate((storageKey) => localStorage.getItem(storageKey), key), "{corrupt");
    assert.deepEqual(errors, [], "no uncaught browser errors");
    await context.close();
    console.log(`Board create/reload/export/import/reject/corruption checks passed at ${viewport.width}px`);
  }
} finally {
  await browser.close();
}

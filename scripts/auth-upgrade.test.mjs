import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createServer } from "vite";

test("OAuth upgrade preserves account subjects and starts popup login with the existing schema", async () => {
  // The regression uses only an in-memory database and a fictitious broker.
  delete process.env.DATABASE_URL;
  process.env.VITE_AUTH_ENABLED = "true";
  process.env.GROK_AUTH_CLIENT_ID = "upgrade-test-client";
  process.env.GROK_AUTH_CLIENT_SECRET = "upgrade-test-secret";
  process.env.GROK_AUTH_ISSUER = "https://broker.example.test";
  process.env.BETTER_AUTH_URL = "http://localhost:8080";
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true },
    resolve: { alias: { "@": `${process.cwd()}/src` } },
  });
  let database;
  try {
    const { getPglite } = await server.ssrLoadModule("/src/lib/db.ts");
    database = await getPglite();
    await database.exec(await readFile("migrations/auth/0001_auth.sql", "utf8"));
    const { auth } = await server.ssrLoadModule("/src/lib/auth/server.ts");
    const response = await auth.api.signInSocial({
      body: { provider: "grok-google", callbackURL: "http://localhost:8080/" },
      headers: new Headers({ origin: "http://localhost:8080" }),
      asResponse: true,
    });
    const data = await response.json();
    assert.equal(response.status, 200, JSON.stringify(data));
    const destination = new URL(data.url);
    assert.equal(destination.origin, "https://broker.example.test");
    assert.equal(new URL(destination.searchParams.get("redirect_uri")).pathname,
      "/api/auth/callback/grok-google");
    assert.equal(destination.searchParams.get("code_challenge_method"), "S256");

    const context = await auth.$context;
    const provider = context.socialProviders.find(({ id }) => id === "grok-google");
    assert.equal(await provider.accountSubject({
      tokens: {}, profile: { sub: "existing-user", id: "different-id" },
    }), "existing-user");
    await assert.rejects(async () => provider.accountSubject({
      tokens: {}, profile: { id: "different-id" },
    }));

    const { handleAuthPopupRequest } = await server.ssrLoadModule("/src/lib/auth/popup.server.ts");
    const popup = await handleAuthPopupRequest(new Request(
      "http://localhost:8080/auth/popup?providerId=grok-google",
      { headers: { origin: "http://localhost:8080" } },
    ));
    assert.equal(popup.status, 302);
    assert.equal(new URL(popup.headers.get("location")).origin, "https://broker.example.test");
  } finally {
    await server.close();
    await database?.close();
  }
});

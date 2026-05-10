import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const port = 4173;
const baseUrl = `http://127.0.0.1:${port}`;
let server;

async function waitForServer(url, attempts = 40) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Keep polling until the local server is ready.
    }
    await new Promise((resolve) => setTimeout(resolve, 125));
  }
  throw new Error(`Server did not become ready at ${url}`);
}

describe('frontend deployment smoke test', () => {
  before(async () => {
    server = spawn(process.execPath, ['scripts/serve.mjs'], {
      env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    await waitForServer(baseUrl);
  });

  after(() => {
    server?.kill();
  });

  it('serves the homepage with correct headers and visible critical UI content', async () => {
    const response = await fetch(baseUrl);
    const body = await response.text();

    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') ?? '', /text\/html/);
    assert.match(body, /aria-label="Hauptnavigation"/);
    assert.match(body, /Projektarchiv/);
    assert.match(body, /id="kontakt"/);
  });

  it('returns immutable cache headers for image assets', async () => {
    const response = await fetch(`${baseUrl}/assets/hero-pestalozzi.jpg`);

    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'image/jpeg');
    assert.match(response.headers.get('cache-control') ?? '', /immutable/);
  });

  it('rejects path traversal and missing files cleanly', async () => {
    const missing = await fetch(`${baseUrl}/does-not-exist`);
    const traversal = await fetch(`${baseUrl}/..%2FREADME.md`);

    assert.equal(missing.status, 404);
    assert.equal(traversal.status, 404);
  });
});

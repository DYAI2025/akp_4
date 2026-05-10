import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const html = readFileSync(join(root, 'index.html'), 'utf8');

describe('static deployment contract', () => {
  it('serves from a conventional index.html entry point', () => {
    assert.ok(existsSync(join(root, 'index.html')));
    assert.match(html, /<html lang="de">/);
    assert.match(html, /<title>AKP Architekten/);
  });

  it('references only existing local image assets', () => {
    const imageSources = [...html.matchAll(/<img\s+[^>]*src="([^"]+)"/g)].map((match) => match[1]);
    assert.ok(imageSources.length >= 5, 'expected hero and project images');

    for (const src of imageSources) {
      if (/^https?:\/\//.test(src)) continue;
      assert.ok(existsSync(join(root, src)), `Missing image asset: ${src}`);
    }
  });

  it('keeps gallery controls in sync with configured slides', () => {
    const planes = (html.match(/class="image-plane"/g) ?? []).length;
    const cards = (html.match(/<article class="info-card(?: active)?"/g) ?? []).length;
    const dots = (html.match(/<button[^>]+aria-label="Blatt/g) ?? []).length;

    assert.equal(planes, 5);
    assert.equal(cards, planes);
    assert.equal(dots, planes);
    assert.match(html, new RegExp(`Blatt <em id="panelCounter">01<\\/em> \/ ${String(planes).padStart(2, '0')}`));
  });

  it('ships syntactically valid inline JavaScript', () => {
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1]);
    assert.ok(scripts.length > 0, 'expected at least one inline script');

    for (const script of scripts) {
      assert.doesNotThrow(() => new Script(script));
    }
  });

  it('contains responsive layout rules for mobile rendering', () => {
    assert.match(html, /@media \(max-width: 980px\)/);
    assert.match(html, /\.gallery-shell\{grid-template-columns:1fr\}/);
    assert.match(html, /\.project-card\.span-6[^{]+\{grid-column:1\/-1\}/);
  });

  it('contains no launch-blocking placeholders or TODO markers', () => {
    assert.doesNotMatch(html, /TODO|Platzhalter/i);
  });
});

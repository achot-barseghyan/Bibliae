import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contentSha, serializeContent } from '../src/content.ts';

test("le contenu enregistré garde l'ordre des clés et un sha stable", () => {
  const body = serializeContent({ zacharie: 1, abel: { b: 2, a: 1 } });
  assert.equal(body, '{\n  "zacharie": 1,\n  "abel": {\n    "b": 2,\n    "a": 1\n  }\n}\n');
  assert.match(contentSha(body), /^[0-9a-f]{40}$/);
  assert.equal(contentSha(body), contentSha(serializeContent(JSON.parse(body))));
  assert.notEqual(contentSha(body), contentSha(serializeContent({ abel: 1 })));
});

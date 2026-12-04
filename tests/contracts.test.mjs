import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

// Transpile the production modules without introducing a second build or test framework.
function load(path, globals = {}) {
  const exports = {};
  const source = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  vm.runInNewContext(compiled.outputText, {
    exports, URL, Headers, Response, AbortSignal, process: { env: {} }, ...globals,
  });
  return exports;
}

test('rental calendar uses UTC at date boundaries in every browser timezone', () => {
  for (const [instant, offset] of [['2026-12-03T22:30:00Z', -180], ['2026-12-04T02:30:00Z', 480]]) {
    class BrowserDate extends Date {
      constructor(...args) { super(...(args.length ? args : [instant])); }
      getTimezoneOffset() { return offset; }
    }
    const format = load('shared/lib/format.ts', { Date: BrowserDate, Intl });
    assert.equal(format.today(), instant.slice(0, 10));
    assert.equal(format.nights('2026-12-03', '2026-12-04'), 1);
    assert.equal(format.nights('2026-12-03', '2027-12-03'), 365);
  }
});

test('proxy forwards authenticated owner pagination to property service', async () => {
  const { GET } = load('app/api/[...path]/route.ts', {
    fetch: async (url, options) => {
      assert.equal(url.href, 'http://127.0.0.1:8082/api/properties/mine?page=2&size=12');
      assert.equal(options.headers.get('authorization'), 'Bearer test-token');
      assert.equal(options.cache, 'no-store');
      return Response.json({ items: [], totalPages: 0 });
    },
  });
  const response = await GET({
    method: 'GET', headers: new Headers({ authorization: 'Bearer test-token' }),
    nextUrl: new URL('http://localhost/api/properties/mine?page=2&size=12'),
  }, { params: Promise.resolve({ path: ['properties', 'mine'] }) });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('proxy preserves top-up body, idempotency key and accepted status', async () => {
  const body = JSON.stringify({ amountCents: 5000 });
  const { POST } = load('app/api/[...path]/route.ts', {
    fetch: async (url, options) => {
      assert.equal(url.pathname, '/api/balance/top-ups');
      assert.equal(options.method, 'POST');
      assert.equal(options.headers.get('idempotency-key'), 'd1876816-df58-4341-b72a-2d38682010dd');
      assert.equal(new TextDecoder().decode(options.body), body);
      return Response.json({ balanceCents: 5000, currency: 'USD' }, { status: 202 });
    },
  });
  const response = await POST({
    method: 'POST', headers: new Headers({ 'idempotency-key': 'd1876816-df58-4341-b72a-2d38682010dd' }),
    nextUrl: new URL('http://localhost/api/balance/top-ups'), arrayBuffer: async () => new TextEncoder().encode(body).buffer,
  }, { params: Promise.resolve({ path: ['balance', 'top-ups'] }) });
  assert.equal(response.status, 202);
  assert.equal((await response.json()).balanceCents, 5000);
});

test('proxy preserves empty 204 deletion and rejects unknown services', async () => {
  let calls = 0;
  const { DELETE, GET } = load('app/api/[...path]/route.ts', {
    fetch: async () => { calls++; return new Response(null, { status: 204 }); },
  });
  const request = {
    method: 'DELETE', headers: new Headers(), nextUrl: new URL('http://localhost/api/properties/id'),
    arrayBuffer: async () => new ArrayBuffer(0),
  };
  const response = await DELETE(request, { params: Promise.resolve({ path: ['properties', 'id'] }) });
  assert.equal(response.status, 204);
  assert.equal(await response.text(), '');
  assert.equal((await GET(request, { params: Promise.resolve({ path: ['unknown'] }) })).status, 404);
  assert.equal(calls, 1);
});

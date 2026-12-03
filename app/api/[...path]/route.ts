import type { NextRequest } from 'next/server';

// Without API_GATEWAY_URL each request goes straight to the microservice that owns its first path segment.
const services: Record<string, string | undefined> = {
  auth: process.env.USER_SERVICE_URL || 'http://127.0.0.1:8081',
  users: process.env.USER_SERVICE_URL || 'http://127.0.0.1:8081',
  properties: process.env.PROPERTY_SERVICE_URL || 'http://127.0.0.1:8082',
  rentals: process.env.RENTAL_SERVICE_URL || 'http://127.0.0.1:8083',
  balance: process.env.PAYMENT_SERVICE_URL || 'http://127.0.0.1:8084',
};

function upstreamBase(segment: string) {
  return process.env.API_GATEWAY_URL || (Object.hasOwn(services, segment) ? services[segment] : undefined);
}

async function proxy(request: NextRequest, { params }: RouteContext<'/api/[...path]'>) {
  const { path } = await params;
  if (path.some((part) => part === '.' || part === '..')) {
    return Response.json({ message: 'Маршрут не найден.' }, { status: 404 });
  }

  const base = upstreamBase(path[0]);
  if (!base) return Response.json({ message: 'Маршрут не найден.' }, { status: 404 });

  const headers = new Headers();
  for (const name of ['accept', 'authorization', 'content-type', 'idempotency-key']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const url = new URL(base);
    url.pathname = url.pathname.replace(/\/$/, '') + '/api/' + path.map(encodeURIComponent).join('/');
    url.search = request.nextUrl.search;
    const body = ['GET', 'HEAD'].includes(request.method) ? undefined : await request.arrayBuffer();
    const upstream = await fetch(url, {
      method: request.method, headers, body: body?.byteLength ? body : undefined,
      cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(15000),
    });
    const output = new Headers({ 'cache-control': 'no-store' });
    for (const name of ['content-type', 'retry-after', 'www-authenticate']) {
      const value = upstream.headers.get(name);
      if (value) output.set(name, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers: output });
  } catch {
    return Response.json({ message: 'Сервис временно недоступен. Попробуйте ещё раз.' }, {
      status: 502, headers: { 'cache-control': 'no-store' },
    });
  }
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as DELETE };

const DEFAULT_BACKEND_URL = 'https://spring-agy-backend-v1.onrender.com';

function resolveBackendOrigin() {
  const raw =
    process.env.BACKEND_URL ||
    process.env.VITE_BACKEND_URL ||
    process.env.VITE_API_BASE_URL ||
    DEFAULT_BACKEND_URL;
  return raw.trim().replace(/\/+$/, '');
}

async function readRawBody(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string' || Buffer.isBuffer(req.body)) {
      return req.body;
    }
    return JSON.stringify(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return chunks.length > 0 ? Buffer.concat(chunks) : undefined;
}

export default async function handler(req, res) {
  const backendOrigin = resolveBackendOrigin();
  const rawUrl = req.url || '/api';
  const targetPath = rawUrl.startsWith('/api/__actuator')
    ? rawUrl.replace('/api/__actuator', '/actuator')
    : rawUrl;
  const targetUrl = `${backendOrigin}${targetPath}`;

  const forwardHeaders = {};
  for (const key of ['accept', 'content-type', 'cookie', 'authorization']) {
    const val = req.headers[key];
    if (val) {
      forwardHeaders[key] = Array.isArray(val) ? val.join('; ') : val;
    }
  }

  const method = (req.method || 'GET').toUpperCase();
  const body = method === 'GET' || method === 'HEAD' ? undefined : await readRawBody(req);

  try {
    const upstream = await fetch(targetUrl, {
      method,
      headers: forwardHeaders,
      body,
      redirect: 'manual',
    });

    const contentType = upstream.headers.get('content-type');
    if (contentType) {
      res.setHeader('content-type', contentType);
    }

    const cacheControl = upstream.headers.get('cache-control');
    if (cacheControl) {
      res.setHeader('cache-control', cacheControl);
    }

    const setCookies =
      typeof upstream.headers.getSetCookie === 'function'
        ? upstream.headers.getSetCookie()
        : [];
    if (setCookies.length > 0) {
      res.setHeader('set-cookie', setCookies);
    } else {
      const singleCookie = upstream.headers.get('set-cookie');
      if (singleCookie) {
        res.setHeader('set-cookie', singleCookie);
      }
    }

    const responseBuffer = Buffer.from(await upstream.arrayBuffer());
    res.status(upstream.status).send(responseBuffer);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error conectando con el backend';
    res.status(502).json({
      error: 'Bad Gateway',
      message: `No se pudo contactar al backend en ${backendOrigin}: ${message}`,
    });
  }
}

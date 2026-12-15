const DEFAULT_BACKEND_URL = 'https://spring-agy-backend-v1-j0y8.onrender.com';

function normalizeOrigin(url) {
  return (url || '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api$/i, '');
}

function resolveBackendOrigin() {
  const candidates = [
    process.env.BACKEND_URL,
    process.env.VITE_BACKEND_URL,
    process.env.VITE_API_BASE_URL,
    DEFAULT_BACKEND_URL,
  ];
  for (const candidate of candidates) {
    const normalized = normalizeOrigin(candidate);
    if (/^https?:\/\//i.test(normalized)) {
      return normalized;
    }
  }
  return DEFAULT_BACKEND_URL;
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

function resolveTargetPathAndSearch(reqUrl) {
  const parsed = new URL(reqUrl || '/api', 'http://localhost');
  const proxyPath = parsed.searchParams.get('__proxyPath');
  if (proxyPath) {
    parsed.searchParams.delete('__proxyPath');
  }
  const rawPath = proxyPath || parsed.pathname;
  const normalizedPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const targetPath = normalizedPath.startsWith('/api/__actuator')
    ? normalizedPath.replace('/api/__actuator', '/actuator')
    : normalizedPath;
  const search = parsed.searchParams.toString();
  return search ? `${targetPath}?${search}` : targetPath;
}

function rewriteSetCookie(cookieHeader, isHttps) {
  let rewritten = cookieHeader.replace(/;\s*Domain=[^;]*/gi, '');
  if (!isHttps) {
    rewritten = rewritten
      .replace(/;\s*Secure\b/gi, '')
      .replace(/;\s*Partitioned\b/gi, '')
      .replace(/;\s*SameSite=None\b/gi, '; SameSite=Lax');
  }
  return rewritten;
}

export default async function handler(req, res) {
  const backendOrigin = resolveBackendOrigin();
  const targetPathWithQuery = resolveTargetPathAndSearch(req.url);
  const targetUrl = `${backendOrigin}${targetPathWithQuery}`;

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

    const forwardedProto = req.headers['x-forwarded-proto'];
    const isHttps = forwardedProto === 'https' || process.env.VERCEL === '1';

    const setCookies =
      typeof upstream.headers.getSetCookie === 'function'
        ? upstream.headers.getSetCookie()
        : [];
    if (setCookies.length > 0) {
      res.setHeader(
        'set-cookie',
        setCookies.map((c) => rewriteSetCookie(c, isHttps))
      );
    } else {
      const singleCookie = upstream.headers.get('set-cookie');
      if (singleCookie) {
        res.setHeader('set-cookie', rewriteSetCookie(singleCookie, isHttps));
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

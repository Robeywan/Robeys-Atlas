// Cloudflare module Worker. Bind MEDIA to the Atlas R2 Standard bucket.
// This service is a read-only view of versioned profile images. No generic proxy.
const route = /^\/photos\/([0-9a-f]{16})\/([A-Za-z0-9_-][A-Za-z0-9_.-]*\.jpe?g)$/;
const miss = status => new Response(null, { status, headers: {
  'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*',
  ...(status === 405 ? { Allow: 'GET, HEAD' } : {})
}});

export default {
  async fetch(request, env, context) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return miss(405);
    const url = new URL(request.url);
    const match = route.exec(url.pathname);
    if (!match || url.pathname.length > 255) return miss(404);
    const head = request.method === 'HEAD';
    const key = 'preview/' + match[1] + '/assets/profile-visuals/' + match[2];
    const cacheKey = new Request(url.origin + url.pathname);
    let result = await caches.default.match(cacheKey).catch(() => undefined);
    if (!result) {
      let object;
      try {
        object = await (head ? env.MEDIA.head(key) : env.MEDIA.get(key));
      } catch {
        return miss(503);
      }
      if (!object || object.httpMetadata?.contentType !== 'image/jpeg') return miss(404);
      result = new Response(head ? null : object.body, { headers: {
        'Content-Type': 'image/jpeg',
        'Content-Length': String(object.size),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'ETag': object.httpEtag,
        'Last-Modified': object.uploaded.toUTCString(),
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Expose-Headers': 'ETag, Content-Length',
        'Cross-Origin-Resource-Policy': 'cross-origin',
        'X-Content-Type-Options': 'nosniff'
      }});
      if (!head) context.waitUntil(caches.default.put(cacheKey, result.clone()).catch(() => {}));
    }
    const ifNoneMatch = request.headers.get('If-None-Match');
    if (ifNoneMatch === '*' || ifNoneMatch === result.headers.get('etag')) {
      const headers = new Headers(result.headers);
      headers.delete('Content-Length');
      return new Response(null, {status: 304, headers});
    }
    return head ? new Response(null, {headers: result.headers}) : result;
  }
};

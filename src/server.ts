import { createServer } from 'node:http';
import service from './service.mjs';

const { db } = service.load();

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function page(title: string, body: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)} — Street-Pulse</title>
    <style>
      body { font-family: system-ui, sans-serif; margin: 0 auto; max-width: 42rem; padding: 2rem 1rem; background: #14121a; color: #f2eefc; }
      a { color: #f4a9ff; }
      h1 a { color: inherit; text-decoration: none; }
      .piece { border: 1px solid #37304a; border-radius: 8px; margin: 1rem 0; padding: 1rem; }
      .meta { color: #a89fc4; font-size: 0.9rem; }
    </style>
  </head>
  <body>
    <h1><a href="/">Street-Pulse</a></h1>
    <p>Urban street art, mapped and told.</p>
    ${body}
  </body>
</html>`;
}

async function listArtworks(): Promise<string> {
  const artworks = await db.client.orm.public.Artwork.select('id', 'title', 'artist', 'neighborhood', 'createdAt')
    .orderBy((artwork) => artwork.createdAt.desc())
    .limit(50)
    .all();
  if (artworks.length === 0) {
    return '<p>No pieces documented yet. The walls are still waiting.</p>';
  }
  const items = artworks
    .map(
      (artwork) =>
        `<div class="piece"><h2><a href="/artworks/${artwork.id}">${escapeHtml(artwork.title)}</a></h2>` +
        `<p class="meta">by ${escapeHtml(artwork.artist)} — ${escapeHtml(artwork.neighborhood)}</p></div>`,
    )
    .join('\n');
  return items;
}

async function artworkDetail(id: number): Promise<string | undefined> {
  const artwork = await db.client.orm.public.Artwork.first({ id });
  if (!artwork) return undefined;
  const story = artwork.story ? `<p>${escapeHtml(artwork.story)}</p>` : '';
  return (
    `<div class="piece"><h2>${escapeHtml(artwork.title)}</h2>` +
    `<p class="meta">by ${escapeHtml(artwork.artist)} — ${escapeHtml(artwork.neighborhood)}</p>` +
    `${story}<p class="meta">documented ${artwork.createdAt.toISOString()}</p></div>` +
    '<p><a href="/">Back to all pieces</a></p>'
  );
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'content-type': 'text/plain' });
      res.end('method not allowed');
      return;
    }
    if (url.pathname === '/healthz') {
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end('ok');
      return;
    }
    if (url.pathname === '/api/artworks') {
      const artworks = await db.client.orm.public.Artwork.select('id', 'title', 'artist', 'neighborhood', 'createdAt')
        .orderBy((artwork) => artwork.createdAt.desc())
        .limit(50)
        .all();
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ artworks }));
      return;
    }
    if (url.pathname === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(page('Street art pieces', await listArtworks()));
      return;
    }
    const detail = /^\/artworks\/(\d+)$/.exec(url.pathname);
    if (detail) {
      const body = await artworkDetail(Number(detail[1]));
      if (body) {
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        res.end(page('Piece', body));
        return;
      }
    }
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
  } catch (error) {
    console.error(error);
    res.writeHead(500, { 'content-type': 'text/plain' });
    res.end('internal server error');
  }
});

server.listen(service.port(), '0.0.0.0');

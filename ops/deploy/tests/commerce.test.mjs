import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { smoke, commerceMode, commercePages, commerceIndexPaths, retiredPaths, canonicalOrigin } from '../smoke-http.mjs';
test('commerce smoke rejects old media, retired routes, bad canonicals and noindex on public pages', async () => {
  let fault = '';
  const server = createServer((req,res) => {
    const path = new URL(req.url,'http://127.0.0.1').pathname;
    res.setHeader('X-Content-Type-Options','nosniff'); res.setHeader('X-Frame-Options','DENY'); res.setHeader('Referrer-Policy','strict-origin-when-cross-origin'); res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=(), payment=()');
    if (path === '/sitemap.xml') { res.setHeader('Content-Type','application/xml'); return res.end('<urlset>'+[...commerceIndexPaths,...(fault==='old sitemap'?['/effects/ascii-waves']:[])].map(p=>`<url><loc>${canonicalOrigin}${p}</loc></url>`).join('')+'</urlset>'); }
    if (path === '/robots.txt') {res.setHeader('Content-Type','text/plain');return res.end(`User-agent: *\nAllow: /\nDisallow: /lab/\nSitemap: ${canonicalOrigin}/sitemap.xml\n`);}
    if (retiredPaths.includes(path) && !(fault==='public media' && path.includes('/media/'))) {res.statusCode=404;return res.end();}
    if (path.includes('/lab/')) res.setHeader('X-Robots-Tag','noindex, nofollow');
    if (!commercePages.includes(path) && !path.includes('/lab/') && !(fault==='public media' && path.includes('/media/'))) res.statusCode=404;
    res.setHeader('Content-Type','text/html');
    const index = commerceIndexPaths.includes(path) && !(fault==='noindex'&&path==='/studio');
    let html=`<link rel="canonical" href="${canonicalOrigin}${fault==='canonical'&&path==='/studio'?'/':path}"><meta name="robots" content="${index?'index':'noindex'}, follow"><h1>Shopify Beta</h1>`;
    if(path==='/') html += ['signal','press','staple'].map(id=>`<a href="/studio/themes/${id}">Theme</a><a href="https://${id}.nullworx.space/">Demo</a>`).join('')+'<a href="/studio/services">Services</a><section id="live-storefronts"></section>'+(fault==='canvas'?'<canvas></canvas>':'');
    if(path==='/kits/bento-duo' && fault==='retired link') html+='<a href="/effects/impossible-material#spec">Retired</a>';
    if(path==='/kits/bento-duo')html+='Orbit Bento 02 Foil Reactor <a href="https://bikeshedstudios.gumroad.com/l/dordxw">checkout</a>';
    res.end(html);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try {const baseUrl=`http://127.0.0.1:${server.address().port}`;const run=()=>smoke({baseUrl,media:commerceMode});
    const good=await run();assert.equal(good.passed,true,JSON.stringify(good.checks));
    for (const [f,name] of [['old sitemap','sitemap'],['public media','retired /media/ascii/loop30-v2-807bb27e.mp4'],['noindex','page /studio'],['canonical','page /studio'],['canvas','page /'],['retired link','page /kits/bento-duo']]) {fault=f;const result=await run();assert.equal(result.passed,false,f);assert.equal(result.checks.find(c=>c.name===name)?.passed,false,f);}
  } finally {await new Promise(resolve=>server.close(resolve));}
});

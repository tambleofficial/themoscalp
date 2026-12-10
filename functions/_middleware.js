// 관리자에서 바꾼 내용(content/*.json)을 페이지에 넣어주는 클라우드플레어 미들웨어.
// window.__CMS = { text, media } 로 넣고, /assets/sj-cms.js 가 화면에 반영합니다.
// 바꾼 문구는 서버에서도 미리 바꿔서 보내 검색엔진이 새 문구를 읽을 수 있게 합니다(글자 하나로 된 단순 문구만).
const FILES = ['text', 'media'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function loadCms(ctx, url) {
  const data = {};
  await Promise.all(FILES.map(async (name) => {
    try {
      const r = await ctx.env.ASSETS.fetch(new URL('/content/' + name + '.json', url));
      if (r.ok) data[name] = await r.json();
    } catch (e) { /* 파일이 없으면 건너뜀 */ }
  }));
  return data;
}

export function inject(html, data, extraHead = '', serverText = true) {
  const T = serverText ? ((data.text && data.text.t) || {}) : {};
  for (const [from, to] of Object.entries(T)) {
    if (!from || from.includes('\n') || to.includes('\n') || from.length < 2) continue;
    html = html.split('>' + esc(from) + '<').join('>' + esc(to) + '<');
  }
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return html.replace(/<head>/i, (m) => m + extraHead + '<script>window.__CMS=' + json + ';</script>');
}

const SEO_PAGES = { '/': 'index', '/index.html': 'index', '/brand': 'brand', '/smp': 'smp', '/case': 'case', '/process': 'process', '/contact': 'contact', '/education': 'education' };
const MAIN_HOST = 'themoscalp.co.kr';
// 네이버·구글 소유확인 파일: 주소 변경(.html 제거) 없이 바로 200 으로 응답
const VERIFY_FILES = {"/navercee4ffeb1fd657dce8711bc4e002b204.html":"naver-site-verification: navercee4ffeb1fd657dce8711bc4e002b204.html","/google62dbab7ae2046d65.html":"google-site-verification: google62dbab7ae2046d65.html"};


// [모든 방문자 동일 HTML] 미리 그린 본문(seo/*.html)을 방문자 HTML에도 넣고(id="sj-ssr"),
// 화면을 그리는 스크립트가 실제 화면을 다 그리면 미리 그린 본문을 뺍니다. 로봇과 사람이 같은 HTML 을 받습니다.
const SSR_ROOT = 'dc-root';
// 미리 그린 본문은 PC 폭으로 그려져 있어서, 모바일에서 화면이 바뀌기 전 잠깐 동안 PC 전용 요소만 가립니다.
const SSR_MCSS = '#sj-ssr header nav,#sj-ssr header a[href*="pf.kakao.com"],#sj-ssr div[style*="right: 24px; bottom: 24px"]';
const SSR_SWAP = '<script>(function(){document.documentElement.classList.add("sj-ssr-js");var T=0,mo;function n(e){return e?(e.textContent||"").replace(/\\s+/g,"").length:0}function done(){var s=document.getElementById("sj-ssr");if(s){s.remove();try{performance.mark("sj-ssr-done")}catch(e){}}document.documentElement.classList.remove("sj-ssr-on","sj-ssr-js");if(mo)mo.disconnect()}function go(){var s=document.getElementById("sj-ssr");if(!s)return done();if(!T)T=n(s);var r=document.getElementById(SSR_ROOT_ID);if(r&&n(r)>=T*0.6)done()}document.addEventListener("DOMContentLoaded",function(){mo=new MutationObserver(go);mo.observe(document.body,{childList:true,subtree:true});go();setTimeout(function(){var r=document.getElementById(SSR_ROOT_ID);if(r&&n(r)>200)done()},6000)})})();</script>';
async function addSsr(ctx, url, key, html) {
  try {
    const r = await ctx.env.ASSETS.fetch(new URL('/seo/' + key, url));
    if (!r.ok) return html;
    const seo = await r.text();
    const head = seo.slice(0, seo.indexOf('<body'));
    const css = (head.match(/<style[\s\S]*?<\/style>|<link[^>]+rel="stylesheet"[^>]*>/gi) || []).join('');
    const bs = seo.indexOf('>', seo.indexOf('<body')) + 1;
    let body = seo.slice(bs, seo.lastIndexOf('</body>'));
    const nav = (body.match(/<nav class="sj-seo-nav"[\s\S]*?<\/nav>/) || [''])[0];
    if (nav) body = body.replace(nav, '') + nav.replace('<nav class="sj-seo-nav"', '<nav class="sj-seo-nav" style="max-width:1200px;margin:40px auto;padding:0 20px;font-size:13px;line-height:2"');
    body = body.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<\/?x-dc[^>]*>/gi, '')
      .replace(new RegExp(' id="' + SSR_ROOT + '"'), ' data-ssr-root="1"');
    const swap = SSR_SWAP.replace(/SSR_ROOT_ID/g, JSON.stringify(SSR_ROOT));
    html = html.replace(/<\/head>/i, () => css + '<style>html.sj-ssr-on x-dc{display:none}html.sj-ssr-js #sj-ssr{position:absolute;top:0;left:0;right:0;z-index:1}' + (SSR_MCSS ? '@media (max-width:759.98px){' + SSR_MCSS + '{display:none!important}}' : '') + '</style>' + swap + '</head>');
    html = html.replace(/<html([^>]*)>/i, (m, a) => '<html' + a + ' class="sj-ssr-on">');
    const at = html.search(/<x-dc[\s>]/i);
    if (at < 0) return html;
    return html.slice(0, at) + '<div id="sj-ssr">' + body + '</div>' + html.slice(at);
  } catch (e) { return html; }
}

export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  const p = url.pathname;
  if (VERIFY_FILES[p]) return new Response(VERIFY_FILES[p], { headers: { 'content-type': 'text/html; charset=utf-8' } });
  // 임시 주소(pages.dev)·www 로 들어오면 대표 도메인으로 영구 이동 (미리보기 브랜치 주소는 제외)
  if ((url.hostname === 'themoscalp.pages.dev' || url.hostname === 'www.' + MAIN_HOST) && !p.startsWith('/api/')) {
    return Response.redirect('https://' + MAIN_HOST + p + url.search, 301);
  }
  if (p.startsWith('/edit') || p.startsWith('/api/') || p.startsWith('/assets/') || p.startsWith('/content/')) return ctx.next();
  const key = SEO_PAGES[p.replace(/\/$/, '') || '/'];
  const res = await ctx.next();
  const type = res.headers.get('content-type') || '';
  if (!type.includes('text/html') || p.endsWith('.dc.html') || res.status !== 200) return res;
  const data = await loadCms(ctx, url);
  let page = await res.text();
  if (key) page = await addSsr(ctx, url, key + '.html', page);
  const html = inject(page, data);
  const headers = new Headers(res.headers);
  headers.delete('content-length');
  headers.delete('etag');
  headers.set('x-sj-render', key ? 'ssr' : 'plain');
  return new Response(html, { status: res.status, headers });
}

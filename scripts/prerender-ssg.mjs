import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { OCCUPATIONS } from '../src/data/refundEngine.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const baseHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

const SITE_ORIGIN = 'https://freelance.fruitsbasket.kr';
const TODAY = '2026-12-01';

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const pages = [
  {
    route: '',
    title:
      '3.3% 프리랜서 종합소득세 환급 계산기 — 수수료 없이 업종별 단순경비율 5월 환급액 계산',
    description:
      '회원가입·대행 수수료 없이 연간 3.3% 원천징수 수입과 국세청 업종코드별 단순·기준경비율로 5월 종합소득세 예상 환급액·추가납부세액을 법령 산식 그대로 계산합니다.',
    bodyHtml: `
      <main style="max-width:46rem;margin:0 auto;padding:24px 20px;line-height:1.65;">
        <h1>3.3% 프리랜서 종합소득세 환급 계산기 (수수료 0원 · 무로그인)</h1>
        <p>연간 3.3% 원천징수 수입에서 국세청 업종코드별 단순경비율·기준경비율, 기본 인적공제, 국민연금·노란우산공제, 표준세액공제(7만 원) 및 전자신고세액공제(2만 원)를 반영해 5월 예상 환급액과 지방소득세 환급분까지 한 번에 계산합니다.</p>
        <ul>
          ${OCCUPATIONS.map(
            (o) =>
              `<li><a href="/${o.slug}">${escapeHtml(o.label)} 3.3% 환급 계산기 (${escapeHtml(o.description)})</a></li>`,
          ).join('')}
        </ul>
      </main>`,
  },
];

for (const occ of OCCUPATIONS) {
  pages.push({
    route: occ.slug,
    title: `${occ.label} 3.3% 종소세 환급 계산기 — 단순경비율 ${occ.simpleRateBasePct}% 반영`,
    description: `${occ.label}(${occ.ntsCode})의 연간 3.3% 원천징수 세액 대비 5월 종합소득세 예상 환급액을 회원가입·수수료 없이 즉시 계산하세요.`,
    bodyHtml: `
      <main style="max-width:46rem;margin:0 auto;padding:24px 20px;line-height:1.65;">
        <p><a href="/">← 전체 프리랜서 직종 목록</a></p>
        <h1>${escapeHtml(occ.label)} 3.3% 종합소득세 환급 계산기</h1>
        <p><strong>국세청 업종코드:</strong> ${escapeHtml(occ.ntsCode)}</p>
        <p><strong>적용 경비율:</strong> ${escapeHtml(occ.description)}</p>
        <p>4,000만 원 이하분 단순경비율 ${occ.simpleRateBasePct}%, 4,000만 원 초과분 ${occ.simpleRateExcessPct}% 및 소득세법 제55조 누진세율을 정밀 적용해 국세·지방소득세 예상 환급액을 산출합니다.</p>
      </main>`,
  });
}

for (const p of pages) {
  const canonical = p.route ? `${SITE_ORIGIN}/${p.route}` : `${SITE_ORIGIN}/`;
  const html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(p.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeHtml(p.description)}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${canonical}" />`,
    )
    .replace('<div id="root"></div>', `<div id="root">${p.bodyHtml}</div>`);

  const outDir = p.route ? path.join(distDir, p.route) : distDir;
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map((r) => {
    const loc = r.route ? `${SITE_ORIGIN}/${r.route}` : `${SITE_ORIGIN}/`;
    return `  <url><loc>${loc}</loc><lastmod>${TODAY}</lastmod></url>`;
  })
  .join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap, 'utf8');
fs.writeFileSync(
  path.join(distDir, 'robots.txt'),
  `User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`,
  'utf8',
);

console.log(`SSG prerendered ${pages.length} static HTML routes + sitemap.xml + robots.txt.`);

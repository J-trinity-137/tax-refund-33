import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemapXml,
  escapeHtmlAttr,
  injectSeoIntoHtmlTemplate,
  normalizeCanonicalUrl,
} from '../../app-kit/packages/core/src/seoEngine.ts';
import { OCCUPATIONS } from '../src/data/refundEngine.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const baseHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

const SITE_ORIGIN = 'https://fruitsbasket.kr/freelance';
const SITE_NAME = '3.3% 프리랜서 종합소득세 환급 계산기';
const TODAY = new Date().toISOString().slice(0, 10);

const pages = [
  {
    route: '',
    shortTitle: '3.3% 프리랜서 종합소득세 환급 계산기',
    title:
      '3.3% 프리랜서 종합소득세 환급 계산기 — 수수료 없이 업종별 단순경비율 5월 환급액 계산',
    description:
      '회원가입·대행 수수료 없이 연간 3.3% 원천징수 수입과 국세청 업종코드별 단순·기준경비율로 5월 종합소득세 예상 환급액·추가납부세액을 법령 산식 그대로 계산합니다.',
    faqs: [
      {
        question: '3.3% 원천징수된 프리랜서 세금은 왜 5월에 환급이 발생하나요?',
        answer:
          '매월 정산 시에는 경비나 인적공제를 반영하지 않고 총수입의 3.3%(소득세 3% + 지방소득세 0.3%)를 일괄 원천징수하기 때문에, 5월 종합소득세 확정신고 시 단순경비율과 인적공제를 차감한 실제 결정세액이 기납부세액보다 적으면 차액을 전액 돌려받습니다.',
      },
      {
        question: '홈택스에서 직접 신고하면 환급금은 언제 입금되나요?',
        answer:
          '5월 정기 확정신고 기간에 홈택스·위택스로 직접 신청하면 대행 수수료 0원으로 국세는 6월 말경, 지방소득세(국세의 10%)는 7월 초~중순경 신청 계좌로 입금됩니다.',
      },
    ],
    bodyHtml: `
      <main style="max-width:46rem;margin:0 auto;padding:24px 20px;line-height:1.65;">
        <h1>3.3% 프리랜서 종합소득세 환급 계산기 (수수료 0원 · 무로그인)</h1>
        <p>연간 3.3% 원천징수 수입에서 국세청 업종코드별 단순경비율·기준경비율, 기본 인적공제, 국민연금·노란우산공제, 표준세액공제(7만 원) 및 전자신고세액공제(2만 원)를 반영해 5월 예상 환급액과 지방소득세 환급분까지 한 번에 계산합니다.</p>
        <ul>
          ${OCCUPATIONS.map(
            (o) =>
              `<li><a href="/freelance/${o.slug}">${escapeHtmlAttr(o.label)} 3.3% 환급 계산기 (${escapeHtmlAttr(o.description)})</a></li>`,
          ).join('')}
        </ul>
      </main>`,
  },
];

for (const occ of OCCUPATIONS) {
  pages.push({
    route: occ.slug,
    shortTitle: `${occ.label} 3.3% 종소세 환급 계산기`,
    title: `${occ.label} 3.3% 종소세 환급 계산기 — 단순경비율 ${occ.simpleRateBasePct}% 반영`,
    description: `${occ.label}(${occ.ntsCode})의 연간 3.3% 원천징수 세액 대비 5월 종합소득세 예상 환급액을 회원가입·수수료 없이 즉시 계산하세요.`,
    faqs: [
      {
        question: `${occ.label} 직종의 국세청 단순경비율은 몇 퍼센트인가요?`,
        answer: `${occ.ntsCode} 기준 연간 수입 4,000만 원 이하분은 ${occ.simpleRateBasePct}%, 4,000만 원 초과분은 ${occ.simpleRateExcessPct}%의 단순경비율이 적용되며 기준경비율 대상자는 ${occ.standardRatePct}%가 적용됩니다.`,
      },
    ],
    bodyHtml: `
      <main style="max-width:46rem;margin:0 auto;padding:24px 20px;line-height:1.65;">
        <p><a href="/freelance/">← 전체 프리랜서 직종 목록</a></p>
        <h1>${escapeHtmlAttr(occ.label)} 3.3% 종합소득세 환급 계산기</h1>
        <p><strong>국세청 업종코드:</strong> ${escapeHtmlAttr(occ.ntsCode)}</p>
        <p><strong>적용 경비율:</strong> ${escapeHtmlAttr(occ.description)}</p>
        <p>4,000만 원 이하분 단순경비율 ${occ.simpleRateBasePct}%, 4,000만 원 초과분 ${occ.simpleRateExcessPct}% 및 소득세법 제55조 누진세율을 정밀 적용해 국세·지방소득세 예상 환급액을 산출합니다.</p>
      </main>`,
  });
}

for (const p of pages) {
  const html = injectSeoIntoHtmlTemplate(baseHtml, {
    siteOrigin: SITE_ORIGIN,
    siteName: SITE_NAME,
    route: p.route,
    title: p.title,
    description: p.description,
    appCategory: 'FinanceApplication',
    faqs: p.faqs,
    bodyHtml: p.bodyHtml,
  });

  if (p.route) {
    const outFile = path.join(distDir, `${p.route}.html`);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, html, 'utf8');
  } else {
    fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');
  }
}

fs.writeFileSync(
  path.join(distDir, 'sitemap.xml'),
  buildSitemapXml(
    pages.map((r) => ({
      loc: normalizeCanonicalUrl(SITE_ORIGIN, r.route),
      lastmod: TODAY,
    })),
  ),
  'utf8',
);
fs.writeFileSync(
  path.join(distDir, 'robots.txt'),
  buildRobotsTxt({ siteOrigin: SITE_ORIGIN }),
  'utf8',
);
fs.writeFileSync(
  path.join(distDir, 'llms.txt'),
  buildLlmsTxt({
    siteName: SITE_NAME,
    siteOrigin: SITE_ORIGIN,
    tagline:
      '국세청 업종코드별 단순·기준경비율과 소득세법 제55조 누진세율 기반 무료 3.3% 프리랜서 종합소득세 환급 계산기',
    routes: pages.map((r) => ({
      url: normalizeCanonicalUrl(SITE_ORIGIN, r.route),
      title: r.shortTitle,
      summary: r.description,
    })),
  }),
  'utf8',
);

console.log(`SSG prerendered ${pages.length} static SEO routes + sitemap.xml + robots.txt + llms.txt.`);

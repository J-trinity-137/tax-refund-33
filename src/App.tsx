import { useEffect, useMemo, useState } from 'react';
import {
  buildShareableUrl,
  formatKoreanWonWords,
  formatWithCommas,
  readUrlEnumParam,
  readUrlNumberParam,
  type BrandSeed,
  stripMountBase,
  navigateMountPath,
} from '@trinity/app-kit-core';
import {
  AppKitThemeProvider,
  BusinessLegalFooter,
  DualAdSlot,
  EndorsedBrandTitle,
  MoneyInput,
  ResponsiveDataTable,
  ResponsiveSplitShell,
  SeoFaqSection,
  ShareResultBar,
  StatutoryPracticalSection,
  StepBreakdown,
  useDocumentSeo,
} from '@trinity/app-kit-capacitor';
import {
  OCCUPATIONS,
  calculateFreelanceRefund,
  type ExpenseMethod,
  type OccupationSlug,
} from './data/refundEngine.ts';
import { buildFreelanceTaxPracticalKit } from './data/practicalKit.ts';

const REFUND_BRAND: BrandSeed = {
  primary: '#047857',
  onPrimary: '#ffffff',
  accent: '#047857',
  radius: 12,
};

const REVENUE_BENCHMARKS = [
  15_000_000, 24_000_000, 35_000_000, 48_000_000, 65_000_000,
] as const;

function detectOccupationFromPath(): OccupationSlug {
  if (typeof window === 'undefined') return 'it-dev';
  const p = stripMountBase(window.location.pathname, import.meta.env.BASE_URL).replace(/^\/+|\/+$/g, '');
  const found = OCCUPATIONS.find((o) => o.slug === p);
  return found ? found.slug : 'it-dev';
}

export function App() {
  const initSearch =
    typeof window !== 'undefined' ? window.location.search : '';

  const [occSlug, setOccSlug] = useState<OccupationSlug>(detectOccupationFromPath);

  const [annualRevenue, setAnnualRevenue] = useState<number>(() =>
    readUrlNumberParam(initSearch, 'rev', 28_000_000),
  );
  const [expenseMethod, setExpenseMethod] = useState<ExpenseMethod>(() =>
    readUrlEnumParam(initSearch, 'method', ['simple', 'standard'] as const, 'simple'),
  );
  const [actualMajorExpense, setActualMajorExpense] = useState<number>(() =>
    readUrlNumberParam(initSearch, 'exp', 6_000_000),
  );
  const [dependents, setDependents] = useState<'1' | '2' | '3'>(() =>
    readUrlEnumParam(initSearch, 'dep', ['1', '2', '3'] as const, '1'),
  );
  const [pensionDeduction, setPensionDeduction] = useState<number>(() =>
    readUrlNumberParam(initSearch, 'pen', 1_200_000),
  );

  useEffect(() => {
    const onPop = () => setOccSlug(detectOccupationFromPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const handleSelectOccupation = (next: OccupationSlug) => {
    setOccSlug(next);
    const nextPath = `/${next}`;
    navigateMountPath(nextPath, import.meta.env.BASE_URL);
  };

  const res = useMemo(
    () =>
      calculateFreelanceRefund({
        annualRevenue,
        occupationSlug: occSlug,
        expenseMethod,
        actualMajorExpense,
        dependents: Number(dependents),
        pensionAndUmbrellaDeduction: pensionDeduction,
      }),
    [
      annualRevenue,
      occSlug,
      expenseMethod,
      actualMajorExpense,
      dependents,
      pensionDeduction,
    ],
  );

  const benchmarkRows = useMemo(
    () =>
      REVENUE_BENCHMARKS.map((rev) => {
        const r = calculateFreelanceRefund({
          annualRevenue: rev,
          occupationSlug: occSlug,
          expenseMethod,
          actualMajorExpense: expenseMethod === 'standard' ? Math.floor(rev * 0.2) : 0,
          dependents: Number(dependents),
          pensionAndUmbrellaDeduction: pensionDeduction,
        });
        return {
          rev,
          withheld: r.withheldTotal33,
          finalTax: r.finalTotalTax,
          diff: r.netRefundAmount,
          isRefund: r.isRefund,
        };
      }),
    [occSlug, expenseMethod, dependents, pensionDeduction],
  );

  const origin =
    typeof window !== 'undefined'
      ? `${window.location.origin}${(import.meta.env.BASE_URL || '/').replace(/^\./, '').replace(/\/+$/, '')}`
      : 'https://fruitsbasket.kr/freelance';

  const isRootPath =
    typeof window !== 'undefined' && stripMountBase(window.location.pathname, import.meta.env.BASE_URL) === '/';
  const seoTitle = isRootPath
    ? '3.3% 프리랜서 종합소득세 환급 계산기 — 수수료 없이 업종별 단순경비율 5월 환급액 계산'
    : `${res.occupation.label} 3.3% 종소세 환급 계산기 — 단순경비율 ${res.occupation.simpleRateBasePct}% 반영`;
  const seoDesc = isRootPath
    ? '회원가입·대행 수수료 없이 연간 3.3% 원천징수 수입과 국세청 업종코드별 단순·기준경비율로 5월 종합소득세 예상 환급액·추가납부세액을 법령 산식 그대로 계산합니다.'
    : `${res.occupation.label}(${res.occupation.ntsCode})의 연간 3.3% 원천징수 세액 대비 5월 종합소득세 예상 환급액을 회원가입·수수료 없이 즉시 계산하세요.`;

  const faqItems = useMemo(
    () => [
      {
        question: `${res.occupation.label} 프리랜서의 단순경비율 적용 기준은 어떻게 되나요?`,
        answer: `국세청 업종코드 ${res.occupation.ntsCode} 기준 직전연도 수입이 ${(res.occupation.priorYearSimpleLimitKrw / 10000).toLocaleString('ko-KR')}만 원 미만이고 당해 연도 수입이 7,500만 원 미만이면 영수증 증빙 없이도 4,000만 원 이하분 ${res.occupation.simpleRateBasePct}%, 초과분 ${res.occupation.simpleRateExcessPct}% 단순경비율이 적용됩니다.`,
      },
      {
        question: '5월 종합소득세 환급 신청 시 민간 앱 수수료 없이 직접 받을 수 있나요?',
        answer:
          '네. 매년 5월 국세청 홈택스(손택스) 모두채움 서비스를 통해 10~20% 대행 수수료 없이 0원으로 직접 신고할 수 있으며, 환급금은 통상 6월 말~7월 초 등록한 본인 계좌로 입금됩니다.',
      },
    ],
    [res.occupation],
  );

  useDocumentSeo({
    siteOrigin: 'https://fruitsbasket.kr/freelance',
    route: isRootPath ? '' : occSlug,
    title: seoTitle,
    description: seoDesc,
  });

  const adSenseClient = import.meta.env.VITE_ADSENSE_CLIENT as string | undefined;
  const adSenseSlot = import.meta.env.VITE_ADSENSE_SLOT as string | undefined;

  const headerNode = (
    <header className="rf-header">
      <EndorsedBrandTitle
        title="3.3% 프리랜서 종합소득세 환급 계산기"
        subtitle="회원가입 · 수수료(10~20%) 없이 국세청 업종별 경비율로 5월 환급액을 계산해요"
      />
    </header>
  );

  const navNode = (
    <nav className="rf-nav" aria-label="프리랜서 직종 선택">
      {OCCUPATIONS.map((o) => {
        const active = occSlug === o.slug;
        return (
          <button
            key={o.slug}
            type="button"
            aria-current={active ? 'page' : undefined}
            className={active ? 'rf-nav-tab rf-nav-tab--active' : 'rf-nav-tab'}
            onClick={() => handleSelectOccupation(o.slug)}
          >
            {o.label}
          </button>
        );
      })}
    </nav>
  );

  const heroNode = (
    <section className="ak-hero-compact" aria-live="polite">
      <div className="ak-hero-compact-copy">
        <span className="ak-hero-compact-kicker">
          {res.isRefund
            ? '5월 종합소득세 직접 신고 시 예상 환급액 (지방소득세 포함)'
            : '5월 종합소득세 예상 추가납부세액 (지방소득세 포함)'}
        </span>
        <strong
          className={
            res.isRefund
              ? 'ak-hero-compact-value'
              : 'ak-hero-compact-value rf-hero-value--due'
          }
        >
          {res.isRefund
            ? `+${formatWithCommas(res.netRefundAmount)}원 환급`
            : `${formatWithCommas(Math.abs(res.netRefundAmount))}원 추가납부`}
        </strong>
        <span className="ak-hero-compact-sub">
          기납부 3.3% 세금 {formatWithCommas(res.withheldTotal33)}원 − 결정세액{' '}
          {formatWithCommas(res.finalTotalTax)}원 ({res.occupation.ntsCode})
        </span>
      </div>

      <ShareResultBar
        compact
        title="3.3% 프리랜서 종합소득세 환급 계산 결과"
        summaryText={`[3.3% 환급 계산기] 연수입 ${formatKoreanWonWords(annualRevenue)} (${res.occupation.label}) → ${res.isRefund ? `예상 환급액 +${formatWithCommas(res.netRefundAmount)}원` : `추가납부 ${formatWithCommas(Math.abs(res.netRefundAmount))}원`}`}
        shareUrl={buildShareableUrl(`${origin}/${occSlug}`, {
          rev: annualRevenue,
          method: expenseMethod,
          dep: dependents,
          pen: pensionDeduction,
        })}
      />
    </section>
  );

  const controlsNode = (
    <div className="rf-form-stack">
      <MoneyInput
        label="연간 3.3% 세전 총수입금액"
        value={annualRevenue}
        onChange={setAnnualRevenue}
        helpText="1월~12월 동안 3.3% 원천징수되기 전 계약 총수입 합계를 입력해 주세요."
        presets={[
          { label: '+500만', delta: 5_000_000 },
          { label: '+1,000만', delta: 10_000_000 },
          { label: '+3,000만', delta: 30_000_000 },
        ]}
      />

      <div className="ak-seg-field">
        <span className="ak-seg-label">경비율 적용 방식</span>
        <div
          className="ak-seg-group"
          role="group"
          aria-label="경비율 적용 방식 선택"
        >
          <button
            type="button"
            aria-pressed={expenseMethod === 'simple'}
            className={
              expenseMethod === 'simple'
                ? 'ak-seg-btn ak-seg-btn--active'
                : 'ak-seg-btn'
            }
            onClick={() => setExpenseMethod('simple')}
          >
            단순경비율 ({res.occupation.simpleRateBasePct}%)
          </button>
          <button
            type="button"
            aria-pressed={expenseMethod === 'standard'}
            className={
              expenseMethod === 'standard'
                ? 'ak-seg-btn ak-seg-btn--active'
                : 'ak-seg-btn'
            }
            onClick={() => setExpenseMethod('standard')}
          >
            기준경비율 ({res.occupation.standardRatePct}%)
          </button>
        </div>
      </div>

      {expenseMethod === 'standard' ? (
        <MoneyInput
          label="연간 증빙 주요경비 (임차·매입·인건비)"
          value={actualMajorExpense}
          onChange={setActualMajorExpense}
          helpText="세금계산서·현금영수증·사업용카드로 지출한 매입·임차료 합계예요."
          presets={[
            { label: '+200만', delta: 2_000_000 },
            { label: '+500만', delta: 5_000_000 },
          ]}
        />
      ) : null}

      <MoneyInput
        label="연간 국민연금 · 노란우산공제 납입액"
        value={pensionDeduction}
        onChange={setPensionDeduction}
        helpText="지역가입자 국민연금 전액과 노란우산공제 납입액은 과세표준에서 공제돼요."
        presets={[
          { label: '+100만', delta: 1_000_000 },
          { label: '+300만', delta: 3_000_000 },
        ]}
      />

      <div className="ak-seg-field">
        <span className="ak-seg-label">본인 포함 부양가족 수</span>
        <div
          className="ak-seg-group"
          role="group"
          aria-label="본인 포함 부양가족 수 선택"
        >
          {(
            [
              { value: '1', label: '1명(본인)' },
              { value: '2', label: '2명' },
              { value: '3', label: '3명+' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              aria-pressed={dependents === opt.value}
              className={
                dependents === opt.value
                  ? 'ak-seg-btn ak-seg-btn--active'
                  : 'ak-seg-btn'
              }
              onClick={() => setDependents(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const detailNode = (
    <>
      <article className="rf-guide-card">
        <ResponsiveDataTable
          caption={`${res.occupation.label} 연간 수입 구간별 3.3% 원천징수 vs 예상 환급액 비교표`}
          rows={benchmarkRows}
          getRowKey={(r) => String(r.rev)}
          primaryTitle={(r) => `연수입 ${formatKoreanWonWords(r.rev)}`}
          primaryValue={(r) =>
            r.isRefund
              ? `+${formatWithCommas(r.diff)}원`
              : `-${formatWithCommas(Math.abs(r.diff))}원`
          }
          columns={[
            {
              key: 'rev',
              header: '연간 3.3% 수입',
              render: (r) => formatKoreanWonWords(r.rev),
              subRender: (r) =>
                r.isRefund ? '5월 환급 예상 구간' : '추가납부 예상 구간',
            },
            {
              key: 'withheld',
              header: '기납부(3.3%)',
              align: 'end',
              render: (r) => `${formatWithCommas(r.withheld)}원`,
            },
            {
              key: 'final',
              header: '결정세액',
              align: 'end',
              render: (r) => `${formatWithCommas(r.finalTax)}원`,
            },
            {
              key: 'diff',
              header: '환급 · 차액',
              align: 'end',
              render: (r) =>
                r.isRefund
                  ? `+${formatWithCommas(r.diff)}원`
                  : `-${formatWithCommas(Math.abs(r.diff))}원`,
            },
          ]}
        />
      </article>

      <StepBreakdown
        steps={res.steps}
        sources={[
          {
            label: '소득세법 제129조(원천징수세율 3%) · 시행령 제143조(단순·기준경비율)',
            url: 'https://www.law.go.kr/법령/소득세법시행령/제143조',
            effectiveNote: '직전연도 3,600만 원 미만 인적용역 단순경비율 고시 반영',
          },
          {
            label: '조세특례제한법 제104조의8 (홈택스 직접 전자신고세액공제 2만 원)',
            url: 'https://www.law.go.kr/법령/조세특례제한법/제104조의8',
            effectiveNote: '수수료 0원 직접 신고 시 산출세액 20,000원 공제',
          },
        ]}
        excludedNote="근로소득·타 사업소득 합산 여부, 당해 연도 수입 7,500만 원 이상 복식부기의무 전환 여부, 중소기업 취업자/창업 세액감면 등 개별 요건에 따라 실제 결정세액은 달라질 수 있어요."
      />

      <StatutoryPracticalSection
        sectionTitle="소득세법 조문 원문 · 홈택스 무료 직접신고 시트 · 건보료 함정 점검"
        printTitle="3.3% 인적용역 종합소득세 예상 환급 · 정산 명세서"
        printSummaryItems={[
          { label: '업종 구분', value: res.occupation.label },
          { label: '연간 3.3% 총수입', value: `${formatWithCommas(annualRevenue)}원` },
          { label: '기납부 원천징수(3.3%)', value: `${formatWithCommas(res.withheldTotal33)}원` },
          {
            label: res.isRefund ? '예상 환급액' : '예상 추가납부액',
            value: `${res.isRefund ? '+' : '-'}${formatWithCommas(Math.abs(res.netRefundAmount))}원`,
          },
        ]}
        {...buildFreelanceTaxPracticalKit({
          occupationLabel: res.occupation.label,
          annualRevenueKrw: annualRevenue,
          withheld33Krw: res.withheldTotal33,
          finalTaxKrw: res.finalTotalTax,
          diffKrw: res.netRefundAmount,
          isRefund: res.isRefund,
          expenseMethodLabel:
            expenseMethod === 'simple' ? '단순경비율 추계' : '기준경비율 추계',
        })}
      />
    </>
  );

  const footerNode = (
    <>
      <SeoFaqSection items={faqItems} />
      <DualAdSlot
        adSenseClient={adSenseClient}
        adSenseSlot={adSenseSlot}
        placement="footer-banner"
      />
      <BusinessLegalFooter
        serviceName="3.3% 프리랜서 종합소득세 환급 계산기"
        currentServiceId="freelance"
        displayMode="ad-free"
        isGovernmentRelated
        disclaimerText="본 서비스는 국세청이나 세무대행 기관이 아닌 민간 독립 무료 세액 계산 도구이며 어떠한 개인정보나 홈택스 인증서도 요구하지 않습니다. 산출 결과는 참고용 추정치이므로 실제 신고·환급 확정은 국세청 홈택스(위택스) 및 세무 전문가 확인을 거쳐 주세요."
        officialSources={[
          { name: '국세청 홈택스', url: 'https://www.hometax.go.kr' },
          { name: '위택스(지방소득세 환급)', url: 'https://www.wetax.go.kr' },
          { name: '국가법령정보센터(소득세법)', url: 'https://www.law.go.kr' },
        ]}
      />
    </>
  );

  return (
    <AppKitThemeProvider brand={REFUND_BRAND} mode="light" lang="ko">
      <ResponsiveSplitShell
        header={headerNode}
        nav={navNode}
        heroResult={heroNode}
        controls={controlsNode}
        inlineAd={
          <DualAdSlot
            adSenseClient={adSenseClient}
            adSenseSlot={adSenseSlot}
            placement="result-inline"
          />
        }
        detail={detailNode}
        footer={footerNode}
      />
    </AppKitThemeProvider>
  );
}

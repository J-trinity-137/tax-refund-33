import { formatWithCommas } from '@trinity/app-kit-core';
import type { BreakdownStepRow } from '@trinity/app-kit-capacitor';

export type OccupationSlug =
  | 'it-dev'
  | 'creator-design'
  | 'instructor'
  | 'media-creator'
  | 'rider-delivery'
  | 'sales-agent';

export interface OccupationMeta {
  slug: OccupationSlug;
  label: string;
  ntsCode: string;
  description: string;
  /** 단순경비율 기본율 (%) — 4,000만 원 이하분 */
  simpleRateBasePct: number;
  /** 단순경비율 초과율 (%) — 4,000만 원 초과분 */
  simpleRateExcessPct: number;
  /** 기준경비율 일반율 (%) */
  standardRatePct: number;
  /** 직전연도 수입금액 기준 단순경비율 한도 (인적용역 일반 3,600만 / 보험설계 7,500만 등) */
  priorYearSimpleLimitKrw: number;
}

export const OCCUPATIONS: readonly OccupationMeta[] = [
  {
    slug: 'it-dev',
    label: 'IT · 웹 · 앱 외주 개발 프리랜서',
    ntsCode: '940909 (기타 자영업 · 컴퓨터 프로그래머)',
    description: '단순경비율 64.1% (4천만 초과분 49.7%) · 기준경비율 19.0%',
    simpleRateBasePct: 64.1,
    simpleRateExcessPct: 49.7,
    standardRatePct: 19.0,
    priorYearSimpleLimitKrw: 36_000_000,
  },
  {
    slug: 'creator-design',
    label: '디자이너 · 영상편집 · 웹툰 · 작가',
    ntsCode: '940909 / 940100 (시각디자인 · 저술 · 창작)',
    description: '단순경비율 64.1% (4천만 초과분 49.7%) · 기준경비율 19.0%',
    simpleRateBasePct: 64.1,
    simpleRateExcessPct: 49.7,
    standardRatePct: 19.0,
    priorYearSimpleLimitKrw: 36_000_000,
  },
  {
    slug: 'instructor',
    label: '학원 · 과외 · 방과후 · 운동 강사',
    ntsCode: '940903 (학원강사 · 교육 관련 프리랜서)',
    description: '단순경비율 61.7% (4천만 초과분 47.3%) · 기준경비율 18.3%',
    simpleRateBasePct: 61.7,
    simpleRateExcessPct: 47.3,
    standardRatePct: 18.3,
    priorYearSimpleLimitKrw: 36_000_000,
  },
  {
    slug: 'media-creator',
    label: '1인 미디어 크리에이터 · 유튜버',
    ntsCode: '940306 (1인 미디어 콘텐츠 창작자 · 비사업장)',
    description: '단순경비율 64.1% (4천만 초과분 49.7%) · 기준경비율 25.1%',
    simpleRateBasePct: 64.1,
    simpleRateExcessPct: 49.7,
    standardRatePct: 25.1,
    priorYearSimpleLimitKrw: 36_000_000,
  },
  {
    slug: 'rider-delivery',
    label: '배달 · 퀵서비스 · 대리운전 라이더',
    ntsCode: '940918 / 940913 (퀵서비스 · 배달 · 대리운전)',
    description: '단순경비율 79.4% (4천만 초과분 69.6%) · 기준경비율 19.3%',
    simpleRateBasePct: 79.4,
    simpleRateExcessPct: 69.6,
    standardRatePct: 19.3,
    priorYearSimpleLimitKrw: 36_000_000,
  },
  {
    slug: 'sales-agent',
    label: '보험설계사 · 대출 · 카드 모집인',
    ntsCode: '940906 / 940908 (보험설계 · 금융모집 수당)',
    description: '단순경비율 77.6% (4천만 초과분 67.4%) · 직전수입 7,500만 미만 적용',
    simpleRateBasePct: 77.6,
    simpleRateExcessPct: 67.4,
    standardRatePct: 23.2,
    priorYearSimpleLimitKrw: 75_000_000,
  },
];

export type ExpenseMethod = 'simple' | 'standard';

export interface FreelanceRefundInput {
  annualRevenue: number;
  occupationSlug: OccupationSlug;
  expenseMethod: ExpenseMethod;
  /** 실제 지출한 주요경비(매입·임차료·인건비 등, 기준경비율 선택 시 합산) */
  actualMajorExpense: number;
  /** 본인 포함 부양가족 수 (1인당 기본 인적공제 150만 원) */
  dependents: number;
  /** 국민연금 · 노란우산공제 등 연간 소득공제 합계 */
  pensionAndUmbrellaDeduction: number;
}

export interface FreelanceRefundResult {
  occupation: OccupationMeta;
  annualRevenue: number;
  withheldNationalTax: number;
  withheldLocalTax: number;
  withheldTotal33: number;
  recognizedExpense: number;
  businessIncomeAmount: number;
  totalIncomeDeductions: number;
  taxBase: number;
  bracketRatePct: number;
  calculatedNationalTax: number;
  taxCredits: number;
  finalNationalTax: number;
  finalLocalTax: number;
  finalTotalTax: number;
  /** 양수(+)이면 예상 환급액, 음수(-)이면 예상 추가납부세액 */
  netRefundAmount: number;
  isRefund: boolean;
  steps: BreakdownStepRow[];
}

/**
 * 대한민국 소득세법 제55조제1항 현행 종합소득세 8단계 누진세율표
 */
function computeProgressiveIncomeTax(taxBase: number): {
  tax: number;
  ratePct: number;
  deduction: number;
} {
  if (taxBase <= 0) return { tax: 0, ratePct: 6, deduction: 0 };
  if (taxBase <= 14_000_000) {
    return { tax: Math.floor(taxBase * 0.06), ratePct: 6, deduction: 0 };
  }
  if (taxBase <= 50_000_000) {
    return {
      tax: Math.floor(taxBase * 0.15 - 1_260_000),
      ratePct: 15,
      deduction: 1_260_000,
    };
  }
  if (taxBase <= 88_000_000) {
    return {
      tax: Math.floor(taxBase * 0.24 - 5_760_000),
      ratePct: 24,
      deduction: 5_760_000,
    };
  }
  if (taxBase <= 150_000_000) {
    return {
      tax: Math.floor(taxBase * 0.35 - 15_440_000),
      ratePct: 35,
      deduction: 15_440_000,
    };
  }
  if (taxBase <= 300_000_000) {
    return {
      tax: Math.floor(taxBase * 0.38 - 19_940_000),
      ratePct: 38,
      deduction: 19_940_000,
    };
  }
  if (taxBase <= 500_000_000) {
    return {
      tax: Math.floor(taxBase * 0.4 - 25_940_000),
      ratePct: 40,
      deduction: 25_940_000,
    };
  }
  if (taxBase <= 1_000_000_000) {
    return {
      tax: Math.floor(taxBase * 0.42 - 35_940_000),
      ratePct: 42,
      deduction: 35_940_000,
    };
  }
  return {
    tax: Math.floor(taxBase * 0.45 - 65_940_000),
    ratePct: 45,
    deduction: 65_940_000,
  };
}

export function calculateFreelanceRefund(
  input: FreelanceRefundInput,
): FreelanceRefundResult {
  const occ =
    OCCUPATIONS.find((o) => o.slug === input.occupationSlug) ?? OCCUPATIONS[0]!;
  const rev = Math.max(0, Math.floor(input.annualRevenue));
  const deps = Math.max(1, Math.floor(input.dependents));
  const extraDeduct = Math.max(0, Math.floor(input.pensionAndUmbrellaDeduction));
  const majorExp = Math.max(0, Math.floor(input.actualMajorExpense));

  // 1) 이미 떼인 3.3% 원천징수세액 (소득세 3.0% + 지방소득세 0.3%)
  const withheldNationalTax = Math.floor((rev * 0.03) / 10) * 10;
  const withheldLocalTax = Math.floor((rev * 0.003) / 10) * 10;
  const withheldTotal33 = withheldNationalTax + withheldLocalTax;

  // 2) 필요경비 산출 (단순경비율 4,000만 원 이하/초과 이원화 vs 기준경비율 + 주요경비)
  let recognizedExpense = 0;
  let expenseFormula = '';
  if (input.expenseMethod === 'simple') {
    const basePart = Math.min(rev, 40_000_000);
    const excessPart = Math.max(0, rev - 40_000_000);
    recognizedExpense = Math.floor(
      basePart * (occ.simpleRateBasePct / 100) +
        excessPart * (occ.simpleRateExcessPct / 100),
    );
    expenseFormula =
      excessPart > 0
        ? `4천만×${occ.simpleRateBasePct}% + 초과분×${occ.simpleRateExcessPct}%`
        : `${formatWithCommas(rev)}원 × 단순경비율 ${occ.simpleRateBasePct}%`;
  } else {
    recognizedExpense = Math.min(
      rev,
      Math.floor(rev * (occ.standardRatePct / 100)) + majorExp,
    );
    expenseFormula = `수입×기준경비율 ${occ.standardRatePct}% + 증빙 주요경비 ${formatWithCommas(majorExp)}원`;
  }

  const businessIncomeAmount = Math.max(0, rev - recognizedExpense);

  // 3) 종합소득공제 (기본 인적공제 1인당 150만 원 + 국민연금/노란우산공제)
  const personalDeduction = deps * 1_500_000;
  const totalIncomeDeductions = personalDeduction + extraDeduct;

  // 4) 과세표준 및 산출세액
  const taxBase = Math.max(0, businessIncomeAmount - totalIncomeDeductions);
  const { tax: calculatedNationalTax, ratePct: bracketRatePct } =
    computeProgressiveIncomeTax(taxBase);

  // 5) 세액공제 (표준세액공제 7만 원 + 홈택스 직접 전자신고 세액공제 2만 원 = 9만 원)
  const taxCredits = calculatedNationalTax > 0 ? Math.min(calculatedNationalTax, 90_000) : 0;
  const finalNationalTax = Math.max(0, calculatedNationalTax - taxCredits);
  const finalLocalTax = Math.floor(finalNationalTax * 0.1);
  const finalTotalTax = finalNationalTax + finalLocalTax;

  // 6) 예상 환급액(+) 또는 추가납부세액(-)
  const netRefundAmount = withheldTotal33 - finalTotalTax;
  const isRefund = netRefundAmount >= 0;

  const steps: BreakdownStepRow[] = [
    {
      label: '① 연간 3.3% 프리랜서 총수입금액',
      formula: `${occ.label} (${occ.ntsCode})`,
      valueText: `${formatWithCommas(rev)}원`,
    },
    {
      label: '② 이미 원천징수된 기납부세액 (3.3%)',
      formula: `국세 3.0%(${formatWithCommas(withheldNationalTax)}원) + 지방세 0.3%(${formatWithCommas(withheldLocalTax)}원)`,
      valueText: `${formatWithCommas(withheldTotal33)}원`,
    },
    {
      label: `③ 인정 필요경비 차감 (${input.expenseMethod === 'simple' ? '단순경비율' : '기준경비율'})`,
      formula: expenseFormula,
      valueText: `-${formatWithCommas(recognizedExpense)}원`,
      tone: 'deduct',
    },
    {
      label: '④ 종합소득금액 (수입 − 필요경비)',
      formula: `${formatWithCommas(rev)}원 − ${formatWithCommas(recognizedExpense)}원`,
      valueText: `${formatWithCommas(businessIncomeAmount)}원`,
    },
    {
      label: '⑤ 종합소득공제 차감 (인적공제·연금·노란우산)',
      formula: `기본공제 ${deps}명(${formatWithCommas(personalDeduction)}원) + 연금·공제(${formatWithCommas(extraDeduct)}원)`,
      valueText: `-${formatWithCommas(totalIncomeDeductions)}원`,
      tone: 'deduct',
    },
    {
      label: `⑥ 종합소득 과세표준 및 산출세액 (${bracketRatePct}% 구간)`,
      formula: `과세표준 ${formatWithCommas(taxBase)}원 · 소득세법 제55조 누진세율 적용`,
      valueText: `${formatWithCommas(calculatedNationalTax)}원`,
    },
    {
      label: '⑦ 세액공제 후 최종 결정세액 (지방소득세 10% 포함)',
      formula: `표준세액공제(7만) + 전자신고공제(2만) 반영 → 국세 ${formatWithCommas(finalNationalTax)}원 + 지방세 ${formatWithCommas(finalLocalTax)}원`,
      valueText: `${formatWithCommas(finalTotalTax)}원`,
    },
    {
      label: isRefund ? '⑧ 5월 예상 환급액 (기납부 3.3% − 결정세액)' : '⑧ 5월 예상 추가납부세액',
      formula: `${formatWithCommas(withheldTotal33)}원 − ${formatWithCommas(finalTotalTax)}원 (대행 수수료 0원 직접 신고 기준)`,
      valueText: isRefund
        ? `+${formatWithCommas(netRefundAmount)}원 환급`
        : `${formatWithCommas(Math.abs(netRefundAmount))}원 납부`,
      tone: isRefund ? 'highlight' : 'deduct',
    },
  ];

  return {
    occupation: occ,
    annualRevenue: rev,
    withheldNationalTax,
    withheldLocalTax,
    withheldTotal33,
    recognizedExpense,
    businessIncomeAmount,
    totalIncomeDeductions,
    taxBase,
    bracketRatePct,
    calculatedNationalTax,
    taxCredits,
    finalNationalTax,
    finalLocalTax,
    finalTotalTax,
    netRefundAmount,
    isRefund,
    steps,
  };
}

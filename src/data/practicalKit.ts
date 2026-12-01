import {
  buildLawGoKrArticleUrl,
  formatKoreanWonWords,
  formatWithCommas,
  type ChecklistDocItem,
  type PracticalTemplateItem,
  type StatutoryClauseItem,
  type StatutoryTrapCaseItem,
} from '@trinity/app-kit-core';

export function buildFreelanceTaxPracticalKit(params: {
  occupationLabel: string;
  annualRevenueKrw: number;
  withheld33Krw: number;
  finalTaxKrw: number;
  diffKrw: number;
  isRefund: boolean;
  expenseMethodLabel: string;
}): {
  clauses: readonly StatutoryClauseItem[];
  templates: readonly PracticalTemplateItem[];
  checklist: readonly ChecklistDocItem[];
  traps: readonly StatutoryTrapCaseItem[];
} {
  const {
    occupationLabel,
    annualRevenueKrw,
    withheld33Krw,
    finalTaxKrw,
    diffKrw,
    isRefund,
    expenseMethodLabel,
  } = params;

  const nationalWithheld = Math.round((withheld33Krw * 30) / 33);
  const localWithheld = withheld33Krw - nationalWithheld;

  const clauses: StatutoryClauseItem[] = [
    {
      id: 'income-tax-127-129',
      badge: '법률 조문 원문',
      title: '소득세법 제127조제1항제3호 및 제129조제1항제3호 (인적용역 3% + 지방세 0.3%)',
      effectiveMeta: '소득세법 · 지방세법 제103조의13 현행 시행',
      verbatimExcerpt:
        '법 제129조제1항제3호: "부가가치세법 제26조제1항제19호에 따른 인적용역소득에 대한 원천징수세율은 수입금액의 100분의 3으로 한다." (여기에 지방세법 제103조의13에 따라 소득세 원천징수세액의 10%인 0.3%를 특별징수하여 총 3.3%를 선공제함)',
      practicalNote:
        '매달 떼인 3.3%는 확정된 세금이 아니라 "임시 예납금"입니다. 5월 종합소득세 확정신고 때 내 실제 경비율·인적공제를 반영해 결정세액이 기납부액보다 적으면 차액을 100% 환급받습니다.',
      officialUrl: buildLawGoKrArticleUrl('소득세법', '제129조'),
      officialUrlLabel: '소득세법 제129조 원문 열기 ↗',
    },
    {
      id: 'simple-expense-143',
      badge: '시행령 조문 원문',
      title: '소득세법 시행령 제143조제4항 및 제208조제5항 (단순경비율 vs 기준경비율 경계선)',
      effectiveMeta: '인적용역 직전연도 3,600만 원 기준 상향 반영',
      verbatimExcerpt:
        '인적용역 제공 사업자(강사·개발자·디자이너·크리에이터·배달라이더 등)로서 직전 과세기간의 수입금액이 3,600만 원 미만(해당 과세기간 신규 개업자 포함)이고 해당 과세기간 수입금액이 7,500만 원 미만인 경우에는 국세청장이 고시하는 업종별 단순경비율을 적용하여 필요경비를 추계 계산할 수 있다.',
      practicalNote:
        '직전연도 3,600만 원 이상이 되면 기준경비율(10~20%대)로 전환되어 세 부담이 급증하므로, 연수입 3,600만 원 돌파 시점부터는 사업용 신용카드·현금영수증 적격증빙 관리가 필수입니다.',
      officialUrl: buildLawGoKrArticleUrl('소득세법시행령', '제143조'),
      officialUrlLabel: '소득세법 시행령 제143조 원문 열기 ↗',
    },
    {
      id: 'e-filing-credit-104',
      badge: '조특법 조문 원문',
      title: '조세특례제한법 제104조의8제1항 및 시행령 제104조의5 (전자신고세액공제 2만 원)',
      effectiveMeta: '홈택스 · 손택스 직접 신고 시 산출세액 20,000원 즉시 차감',
      verbatimExcerpt:
        '납세자가 직접 전자신고의 방법으로 소득세 과세표준확정신고를 하는 경우에는 산출세액에서 2만 원을 공제한다. (다만 납부할 세액이 음수인 경우 환급액으로 추가 지급하지는 아니하고 결정세액 0원을 한도로 공제함)',
      practicalNote:
        '민간 유료 환급 대행 앱에 수수료 10~20%를 내지 않고 홈택스 [모두채움 신고]에서 직접 전자신고하면 수수료도 0원이고 전자신고세액공제 2만 원까지 자동 반영됩니다.',
      officialUrl: buildLawGoKrArticleUrl('조세특례제한법', '제104조의8'),
      officialUrlLabel: '조특법 제104조의8 원문 열기 ↗',
    },
  ];

  const templates: PracticalTemplateItem[] = [
    {
      id: 'hometax-self-filing-sheet',
      categoryBadge: '홈택스 무료 신고 시트',
      title: '5월 홈택스 · 위택스 수수료 0원 직접 신고 대조 메모',
      usageHint:
        '매년 5월 1일~31일 홈택스 [세금신고 → 종합소득세 신고 → 모두채움/단순경비율 정기신고] 화면에서 아래 금액과 일치하는지 대조하세요.',
      filledBody: `[5월 종합소득세 · 개인지방소득세 직접 신고 대조표]
1. 대상 직종 및 경비 방식: ${occupationLabel} (${expenseMethodLabel})
2. 연간 3.3% 총수입금액: ${formatWithCommas(annualRevenueKrw)}원 (${formatKoreanWonWords(annualRevenueKrw)})
3. 이미 떼인 기납부세액(3.3% 합계): 총 ${formatWithCommas(withheld33Krw)}원
   - 국세(소득세 3.0%): 약 ${formatWithCommas(nationalWithheld)}원 (홈택스 환급/정산 대상)
   - 지방세(개인지방소득세 0.3%): 약 ${formatWithCommas(localWithheld)}원 (위택스 별도 환급/정산 대상)
4. 시뮬레이션 예상 결정세액: ${formatWithCommas(finalTaxKrw)}원
5. 예상 ${isRefund ? '환급 수령액' : '추가 납부액'}: ${isRefund ? '+' : '-'}${formatWithCommas(Math.abs(diffKrw))}원
6. 실행 경로: 홈택스 전자신고 제출 완료 → [위택스(지방소득세) 원클릭 연계 신고]까지 반드시 클릭해야 지방세 0.3%분도 함께 입금됩니다.`,
    },
  ];

  const checklist: ChecklistDocItem[] = [
    {
      id: 'withholding-receipt',
      documentName: '거주자의 사업소득 원천징수영수증 내역 조회',
      issuerAndPath: '국세청 홈택스 → My홈택스 → 연말정산·지급명세서 → 지급명세서 등 제출내역',
      whyNeeded:
        '거래처가 실제로 국세청에 3.3% 지급명세서를 정상 신고했는지(누락·오류 여부) 사전 대조 필수',
      issueUrl: 'https://www.hometax.go.kr',
      issueUrlLabel: '홈택스 열기 ↗',
    },
    {
      id: 'refund-bank-account',
      documentName: '본인 명의 입출금 계좌번호 (국세 + 위택스 지방소득세 환급계좌)',
      issuerAndPath: '홈택스 신고서 하단 [환급금 계좌신고] 및 위택스 환급계좌 입력란',
      whyNeeded:
        '국세(6월 말~7월 초 입금)와 지자체 지방소득세(7월 중~8월 초 입금)는 입금 주체가 달라 두 곳 모두 계좌가 등록되어야 함',
      issueUrl: 'https://www.wetax.go.kr',
      issueUrlLabel: '위택스 열기 ↗',
    },
    {
      id: 'nhis-adjustment-doc',
      documentName: '소득 정산부과 동의서 / 해촉증명서 (수입 감소 프리랜서 해당 시)',
      issuerAndPath: '국민건강보험공단 지사 팩스 또는 The건강보험 앱 민원신청',
      whyNeeded:
        '전년도 일시적 고수입으로 11월 지역 건보료가 폭등했을 때 현재 거래 종료(해촉) 또는 소득 감소를 증빙해 건보료를 즉시 조정',
      issueUrl: buildLawGoKrArticleUrl('국민건강보험법시행령', '제41조'),
      issueUrlLabel: '건보법 시행령 제41조 ↗',
    },
  ];

  const traps: StatutoryTrapCaseItem[] = [
    {
      id: 'nhis-dependent-loss',
      situation: '가족 직장건강보험 피부양자로 올라가 있는 상태에서 3.3% 프리랜서 소득이 발생한 경우',
      rulingOrPenalty: '연간 사업소득금액 500만 원 초과 시 피부양자 박탈 (사업자등록 시 1원 초과 박탈)',
      authorityBasis: '국민건강보험법 시행규칙 별표 1의2 (피부양자 소득요건)',
      actionTip:
        '여기서 500만 원은 총수입이 아니라 "수입 - 필요경비 = 사업소득금액" 기준입니다. 사업자등록이 없는 순수 프리랜서는 경비 차감 후 소득금액이 500만 원 이하이면 피부양자가 유지되지만, 사업자등록증이 있으면 소득금액 1원만 나와도 지역가입자로 전환됩니다.',
    },
    {
      id: 'five-year-retro-claim',
      situation: '예전 5년 동안 5월 종합소득세 신고를 몰라서 한 번도 안 한 경우',
      rulingOrPenalty: '5년 이내 "기한후신고"로 전액 소급 환급 가능 (무신고가산세 없음)',
      authorityBasis: '국세기본법 제45조의3 (기한 후 과세표준신고)',
      actionTip:
        '기납부 원천징수세액(3.3%)이 결정세액보다 큰 "환급 대상자"는 기한이 지났더라도 무신고가산세가 부과되지 않으며, 홈택스 [기한후신고]에서 과거 5개 귀속연도 환급금을 수수료 없이 직접 돌려받을 수 있습니다.',
    },
  ];

  return { clauses, templates, checklist, traps };
}

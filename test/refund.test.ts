import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  OCCUPATIONS,
  calculateFreelanceRefund,
} from '../src/data/refundEngine.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

test('28M KRW IT freelancer under simple expense rate receives full/partial 3.3% refund', () => {
  assert.equal(OCCUPATIONS.length, 6);
  const res = calculateFreelanceRefund({
    annualRevenue: 28_000_000,
    occupationSlug: 'it-dev',
    expenseMethod: 'simple',
    actualMajorExpense: 0,
    dependents: 1,
    pensionAndUmbrellaDeduction: 1_200_000,
  });
  // 28,000,000 * 3.3% = 924,000
  assert.equal(res.withheldTotal33, 924_000);
  assert.equal(res.isRefund, true);
  assert.ok(res.netRefundAmount > 400_000 && res.netRefundAmount <= 924_000);
  assert.equal(res.steps.length, 8);
});

test('high-revenue freelancer under standard expense rate computes additional tax accurately', () => {
  const high = calculateFreelanceRefund({
    annualRevenue: 90_000_000,
    occupationSlug: 'it-dev',
    expenseMethod: 'standard',
    actualMajorExpense: 5_000_000,
    dependents: 1,
    pensionAndUmbrellaDeduction: 2_000_000,
  });
  assert.equal(high.isRefund, false);
  assert.ok(high.netRefundAmount < 0);
});

test('refund.css contains zero raw hex color literals', () => {
  const css = fs.readFileSync(
    path.join(projectRoot, 'src', 'styles', 'refund.css'),
    'utf8',
  );
  assert.equal(css.match(/#[0-9a-fA-F]{3,8}\b/g), null);
});

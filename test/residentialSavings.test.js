import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { calculateResidentialSavings, DEFAULT_MONTHLY_KWH, RESIDENTIAL_RATE, SAVINGS_RATIO } from '../src/web/data/residentialSavings.js';

test('el escenario residencial coincide con los parámetros de la calculadora principal protegida', () => {
  const hero = readFileSync(new URL('../src/web/components/Hero.jsx', import.meta.url), 'utf8');
  const rate = Number(hero.match(/residencial: \{ label: 'Residencial', rate: ([\d.]+)/)[1]);
  const ratio = Number(hero.match(/Math.round\(monthlyKwh \* currentRate \* ([\d.]+)\)/)[1]);
  const consumption = Number(hero.match(/\[monthlyKwh, setMonthlyKwh\] = useState\((\d+)\)/)[1]);
  assert.equal(RESIDENTIAL_RATE, rate);
  assert.equal(SAVINGS_RATIO, ratio);
  assert.equal(DEFAULT_MONTHLY_KWH, consumption);
  for (const kwh of [1, 17, consumption, 1000, 100000]) {
    const savings = calculateResidentialSavings(kwh);
    const monthly = Math.round(kwh * rate * ratio);
    assert.equal(savings.monthlySavings, monthly);
    assert.equal(savings.bimonthlySavings, monthly * 2);
    assert.equal(savings.annualSavings, monthly * 12);
    assert.equal(savings.bimonthlyCost, savings.bimonthlySavings + savings.bimonthlyRemaining);
  }
});

test('el ejemplo de 600 kWh arroja $21,384 anuales y respeta los límites de consumo', () => {
  assert.deepEqual(calculateResidentialSavings(600), {
    monthlyKwh: 600, monthlySavings: 1782, bimonthlyCost: 3600,
    bimonthlySavings: 3564, bimonthlyRemaining: 36, annualSavings: 21384,
  });
  assert.equal(calculateResidentialSavings(-10).monthlyKwh, 1);
  assert.equal(calculateResidentialSavings(100001).monthlyKwh, 100000);
  assert.equal(calculateResidentialSavings('').monthlyKwh, 600);
  assert.equal(calculateResidentialSavings('incorrecto').monthlyKwh, 600);
});

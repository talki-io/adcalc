import { expect, it } from 'vitest';
import { diagnoseAdset } from './diagnosis';

const adset = (spend: number) => ({ name: '', spend, clicks: 20, atc: 0 });

it.each([
  { beCpa: 40, stopLoss: 26 },
  { beCpa: 15.5, stopLoss: 15.5 },
])('保本 CPA 为 $beCpa 时，零加购止损线是 $stopLoss，提示的金额与之一致', ({ beCpa, stopLoss }) => {
  const ref = { beCpa, beAtcMax: beCpa / 4, profitAtcMax: beCpa / 5 };
  const before = diagnoseAdset(adset(stopLoss - 0.01), ref);
  expect(before.code).toBe('below-stop-loss');
  expect(before.text).toContain(`$${stopLoss} `);
  expect(diagnoseAdset(adset(stopLoss), ref).code).toBe('stop-loss');
});

it('有花费但没有点击时提醒检查，到止损线仍判关停', () => {
  const ref = { beCpa: 40, beAtcMax: 10, profitAtcMax: 8 };
  const noClicks = (spend: number) => diagnoseAdset({ name: '', spend, clicks: 0, atc: 0 }, ref);
  expect(noClicks(20)).toMatchObject({ code: 'no-clicks', tone: 'watch' });
  expect(noClicks(26)).toMatchObject({ code: 'stop-loss', tone: 'bad' });
});

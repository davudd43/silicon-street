import assert from 'node:assert/strict';
import { HARDWARE_CATALOG, getSpec } from '../data/hardwareCatalog';
import { createInitialPlots, MAX_BRANCHES_PER_ACCOUNT } from '../data/neighborhoodMap';
import {
  applyRepair,
  getDiscoveredFaults,
  inspectSiliconDie,
  probeRail,
  runStressTest,
} from '../systems/DiagnosticsSystem';
import { buildAssembledPC, validatePcBuild } from '../systems/PcBuilderSystem';
import { defaultMarketMultipliers, generateDailyAuctionLot, generateNewWholesaleItem } from '../systems/EconomySystem';
import { getOfferAcceptanceChance, spawnCustomerForPlot } from '../systems/CustomerAISystem';
import { HardwareItem, PcPartsMap } from '../types/models';

console.log('--- Silikon Məhəlləsi Simulyasiya Testləri Başlayır ---');

// 1. Catalog integrity check
assert.ok(HARDWARE_CATALOG.length >= 45, `Kataloqda az detal var: ${HARDWARE_CATALOG.length}`);
const gpuWithDie = HARDWARE_CATALOG.filter((s) => s.category === 'GPU' && s.siliconDieCode);
assert.ok(gpuWithDie.length >= 8, 'GPU modellərində siliconDieCode olmalıdır');
console.log(`[OK] Kataloq yoxlanıldı: ${HARDWARE_CATALOG.length} detal`);

// 2. Fake BIOS-flashed GPU detection
const fakeGpu: HardwareItem = {
  uid: 'test-fake-1',
  specId: 'gpu-rx-580',
  disguisedAsSpecId: 'gpu-rtx-4070',
  condition: 74,
  isUsed: true,
  isTested: false,
  dieInspected: false,
  railsProbed: false,
  stressTested: false,
  fault: 'FAKE_SILICON_DIE',
  undocumented: false,
  costBasis: 160,
};
assert.equal(getDiscoveredFaults(fakeGpu).length, 0, 'Soyuducu açılmadan saxta çip aşkarlanmamalıdır');
const dieRes = inspectSiliconDie(fakeGpu);
assert.equal(dieRes.isFake, true, 'Soyuducu açılanda saxta çip aşkarlanmalıdır');
assert.equal(dieRes.actualDieCode, 'ELLESMERE-2304');
assert.equal(dieRes.reportedDieCode, 'AD104-250');
assert.ok(getDiscoveredFaults(fakeGpu).includes('FAKE_SILICON_DIE'));
console.log('[OK] Saxta BIOS GPU aşkarlanması təsdiqləndi');

// 3. Multimeter short detection & soldering repair
const brokenCapGpu: HardwareItem = {
  uid: 'test-cap-1',
  specId: 'gpu-rtx-2060',
  condition: 48,
  isUsed: true,
  isTested: false,
  dieInspected: false,
  railsProbed: false,
  stressTested: false,
  fault: 'BLOWN_CAPACITOR',
  undocumented: false,
  costBasis: 95,
};
const r12 = probeRail(brokenCapGpu, '12v');
assert.ok(r12 && !r12.healthy && r12.resistance.includes('0.04'), '12V qısa qapanması ölçülməlidir');
const failStress = runStressTest(brokenCapGpu);
assert.equal(failStress.postPassed, false, 'Qısa qapanmalı kart POST keçməməlidir');
const supplies = { thermalPaste: 2, capacitors: 2, mosfets: 1 };
const repRes = applyRepair(brokenCapGpu, 'SOLDER_CAP', supplies);
assert.equal(repRes.ok, true, 'Kondensator lehimlənməlidir');
assert.equal(brokenCapGpu.fault, 'NONE');
const passStress = runStressTest(brokenCapGpu);
assert.equal(passStress.postPassed, true, 'Təmirdən sonra POST keçməlidir');
console.log('[OK] Multimetr ölçümü, POST uğursuzluğu və lehim təmiri təsdiqləndi');

// 4. PC Builder compatibility & delayed angry return risk
const badBuild: PcPartsMap = {
  CPU: generateNewWholesaleItem('cpu-r5-5600', 225), // AM4
  MOTHERBOARD: generateNewWholesaleItem('mb-z790-d5', 440), // LGA1700 + DDR5
  RAM: generateNewWholesaleItem('ram-16-d4-3200', 62), // DDR4
  GPU: generateNewWholesaleItem('gpu-rtx-4090', 2950), // 336mm + 450W
  STORAGE: generateNewWholesaleItem('st-nvme-1tb', 135),
  PSU: generateNewWholesaleItem('psu-400-noname', 30), // 400W NoName
  CASE_COOLER: generateNewWholesaleItem('cc-office-matx', 62), // max 250mm, mATX
};
const badReport = validatePcBuild(badBuild);
assert.equal(badReport.compatible, false, 'Uyğunsuz PC rədd edilməlidir');
assert.ok(badReport.hardErrors.length >= 4, `Ən azı 4 əngəl olmalıdır, tapıldı: ${badReport.hardErrors.length}`);
assert.ok(badReport.stabilityRisk >= 0.8, '400W NoName blok yüksək risk yaratmalıdır');
console.log(`[OK] Uyğunsuz PC bloklandı (${badReport.hardErrors.length} fiziki xəta, risk ${badReport.stabilityRisk})`);

const goodBuild: PcPartsMap = {
  CPU: generateNewWholesaleItem('cpu-r5-5600', 225),
  MOTHERBOARD: generateNewWholesaleItem('mb-b550-tomahawk', 235),
  RAM: generateNewWholesaleItem('ram-16-d4-3200', 62),
  GPU: generateNewWholesaleItem('gpu-rx-6600', 312),
  STORAGE: generateNewWholesaleItem('st-nvme-500', 68),
  PSU: generateNewWholesaleItem('psu-550-bronze', 80),
  CASE_COOLER: generateNewWholesaleItem('cc-air-atx', 135),
};
const goodReport = validatePcBuild(goodBuild);
assert.equal(goodReport.compatible, true, 'Düzgün PC uyğun olmalıdır');
assert.ok(goodReport.benchmarkScore >= 60);
const pc = buildAssembledPC('Test Oyun PC', goodBuild, goodReport);
assert.equal(pc.stabilityRisk, 0, 'Sağlam sistemin riski 0 olmalıdır');
console.log(`[OK] Sağlam PC yığıldı: ${pc.benchmarkScore} xal, ${pc.estFps1080p} FPS, ${pc.totalWatts}W`);

// 5. Plots, Auction & Bargaining leverage
const plots = createInitialPlots('p1', 'Fazil');
assert.equal(plots.length, 28, '28 obyekt olmalıdır');
assert.equal(MAX_BRANCHES_PER_ACCOUNT, 7, 'Bir hesabla max 7 filial olmalıdır');
assert.equal(plots.filter((p) => p.isPlayerOwned).length, 1);
assert.equal(plots.filter((p) => p.isRivalBot).length, 4);
const auc = generateDailyAuctionLot(1, 840);
assert.ok(auc.items.length >= 3 && auc.currentBid > 0);
const cust = spawnCustomerForPlot(plots[0], defaultMarketMultipliers(), 'SELL_PART');
cust.offeredItem = fakeGpu;
cust.askingPrice = 690;
cust.discoveredFaults = ['FAKE_SILICON_DIE'];
const bargain = getOfferAcceptanceChance(cust, Math.round(getSpec('gpu-rx-580').basePrice * 0.55));
assert.equal(bargain.accepted, true, 'Saxta çip ifşa olunduqda aşağı qiymət qəbul edilməlidir');
console.log('[OK] Məhəllə obyektləri, hərrac və bazarlıq mexanikası təsdiqləndi');

// 6. Zero-cash rescue repair job test
const repairCust = spawnCustomerForPlot(plots[0], defaultMarketMultipliers(), 'REPAIR_JOB', 10);
assert.equal(repairCust.intent, 'REPAIR_JOB');
assert.equal(repairCust.offeredItem?.fault, 'CORRUPT_BIOS', 'Pulsuz təmir üçün CORRUPT_BIOS gəlməlidir');
assert.ok((repairCust.repairReward ?? 0) >= 120);
const freeBiosFix = applyRepair(repairCust.offeredItem!, 'FLASH_BIOS', { thermalPaste: 0, capacitors: 0, mosfets: 0 });
assert.equal(freeBiosFix.ok, true, 'Sıfır ləvazimat və sıfır pulla BIOS təmiri işləməlidir');
console.log(`[OK] Pul bitdikdə çıxış mexanikası (pulsuz BIOS təmiri -> +${repairCust.repairReward} ₼) təsdiqləndi`);

console.log('--- BÜTÜN TESTLƏR UĞURLA KEÇDİ ---');

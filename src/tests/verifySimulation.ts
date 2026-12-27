import assert from 'node:assert/strict';
import { HARDWARE_CATALOG, getSpec } from '../data/hardwareCatalog';
import {
  MAP_COLS,
  MAP_ROWS,
  MAP_ZONES,
  MAX_BRANCHES_PER_ACCOUNT,
  TOTAL_PLOTS_COUNT,
  buildNeighborhoodMap,
  createInitialPlots,
} from '../data/neighborhoodMap';
import { PLAYER_SKINS, SHOP_THEMES, isWinterGiftActive } from '../data/cosmeticsCatalog';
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
assert.equal(MAP_COLS, 77, 'Xəritə eni 77 olmalıdır');
assert.equal(MAP_ROWS, 58, 'Xəritə hündürlüyü 58 olmalıdır');
const plots = createInitialPlots('p1', 'Fazil');
assert.equal(plots.length, TOTAL_PLOTS_COUNT, '32 obyekt olmalıdır');
assert.equal(TOTAL_PLOTS_COUNT, 32, 'TOTAL_PLOTS_COUNT 32 olmalıdır');
assert.equal(MAX_BRANCHES_PER_ACCOUNT, 7, 'Bir hesabla max 7 filial olmalıdır');
assert.equal(plots.filter((p) => p.isPlayerOwned).length, 1);
assert.equal(plots.filter((p) => p.isRivalBot).length, 0, 'Bütün bot dükanları bağlı olmalıdır');
assert.equal(plots.filter((p) => !p.ownerId).length, 31, 'Starterdən başqa bütün obyektlər satılıq/boş olmalıdır');

const rectsOverlap = (
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number }
) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

for (const p of plots) {
  assert.equal(p.w, 8, `Obyekt #${p.plotId} eni 8 olmalıdır`);
  assert.equal(p.h, 6, `Obyekt #${p.plotId} hündürlüyü 6 olmalıdır`);
  assert.ok(p.x >= 0 && p.x + p.w <= MAP_COLS && p.y >= 0 && p.y + p.h <= MAP_ROWS, `Obyekt #${p.plotId} xəritə daxilində olmalıdır`);
}

for (let i = 0; i < plots.length; i++) {
  for (let j = i + 1; j < plots.length; j++) {
    assert.equal(
      rectsOverlap(plots[i], plots[j]),
      false,
      `Obyekt #${plots[i].plotId} və #${plots[j].plotId} üst-üstə düşür`
    );
  }
}

for (const zoneId of ['WHOLESALE', 'BACK_ALLEY', 'PARK'] as const) {
  const zone = MAP_ZONES.find((z) => z.id === zoneId)!;
  for (const p of plots) {
    assert.equal(
      rectsOverlap(p, zone),
      false,
      `Obyekt #${p.plotId} ${zoneId} zonası ilə üst-üstə düşür`
    );
  }
}

const mapData = buildNeighborhoodMap(plots);
const solidPropKinds = new Set(['TREE', 'VAN', 'CRATE', 'FOUNTAIN', 'TRUCK']);
for (const prop of mapData.props) {
  if (!solidPropKinds.has(prop.kind)) continue;
  const pw = prop.kind === 'TRUCK' ? 4 : prop.kind === 'VAN' || prop.kind === 'FOUNTAIN' ? 2 : 1;
  const ph = prop.kind === 'TRUCK' ? 2 : 1;
  for (const p of plots) {
    assert.equal(
      rectsOverlap({ x: prop.tx, y: prop.ty, w: pw, h: ph }, p),
      false,
      `Prop ${prop.kind} (${prop.tx},${prop.ty}) Obyekt #${p.plotId} içindədir`
    );
  }
}

for (const p of plots) {
  assert.equal(mapData.solid[p.doorTileY][p.doorTileX], false, `Obyekt #${p.plotId} qapısı bağlıdır`);
  const doorAtBottom = p.doorTileY === p.y + p.h - 1;
  const entryY = p.doorTileY + (doorAtBottom ? 1 : -1);
  assert.equal(mapData.solid[entryY][p.doorTileX], false, `Obyekt #${p.plotId} giriş önü bağlıdır`);
}

assert.ok(SHOP_THEMES.some((t) => t.id === 'volcanic_forge' && t.price === 4500000), '4.5M Vulkan Ocağı olmalıdır');
assert.ok(SHOP_THEMES.some((t) => t.id === 'dune_oasis' && t.price === 7000000), '7M Səhra Qalası olmalıdır');
assert.ok(SHOP_THEMES.some((t) => t.id === 'solar_marble' && t.price === 10000000), '10M Ağ Mərmər Saray olmalıdır');
assert.ok(SHOP_THEMES.some((t) => t.id === 'carbon_apex' && t.price === 15000000), '15M Karbon F1 Fləqman olmalıdır');
assert.ok(SHOP_THEMES.some((t) => t.id === 'winter_frost_hq' && t.price === 0 && t.exclusive === 'WINTER'), 'Pulsuz Qış filial görünüşü olmalıdır');
assert.ok(PLAYER_SKINS.some((s) => s.id === 'magma_forger' && s.price === 4500000), '4.5M Vulkan Ustası olmalıdır');
assert.ok(PLAYER_SKINS.some((s) => s.id === 'desert_sheikh' && s.price === 7000000), '7M Səhra Hakimi olmalıdır');
assert.ok(PLAYER_SKINS.some((s) => s.id === 'gilded_emperor' && s.price === 10000000), '10M Mərmər İmperator olmalıdır');
assert.ok(PLAYER_SKINS.some((s) => s.id === 'apex_racer' && s.price === 15000000), '15M Karbon Pilot olmalıdır');
assert.ok(PLAYER_SKINS.some((s) => s.id === 'winter_frost_skin' && s.price === 0 && s.exclusive === 'WINTER'), 'Pulsuz Qış skini olmalıdır');
assert.ok(SHOP_THEMES.some((t) => t.id === 'idea_studio_hq' && t.price === 0 && t.exclusive === 'IDEA'), 'Founder-özəl İşıq filial görünüşü olmalıdır');
assert.ok(PLAYER_SKINS.some((s) => s.id === 'idea_innovator' && s.price === 0 && s.exclusive === 'IDEA'), 'Founder-özəl İşıq skini olmalıdır');
assert.equal(isWinterGiftActive(Date.parse('2027-02-28T23:59:59+04:00')), true, '28.02.2027 son saniyədə qış hədiyyəsi aktiv olmalıdır');
assert.equal(isWinterGiftActive(Date.parse('2027-03-01T00:00:00+04:00')), false, '01.03.2027-də qış hədiyyəsi bitməlidir');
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

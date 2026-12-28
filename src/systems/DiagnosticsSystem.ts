import { getSpec } from '../data/hardwareCatalog';
import { FaultType, HardwareItem, MultimeterReading, WorkshopSupplies } from '../types/models';

export const FAULT_LABELS_AZ: Record<FaultType, string> = {
  NONE: 'Tam sağlamdır',
  DRY_PASTE: 'Qurumuş termopasta (qızma)',
  BLOWN_CAPACITOR: 'Partlamış kondensator',
  BURNT_VRM: 'Yanmış VRM MOSFET fazası',
  CORRUPT_BIOS: 'Zədəli / mayninq BIOS',
  FAKE_SILICON_DIE: 'Saxta BIOS yazılmış çip',
  DEGRADED_VRAM: 'Yorğun VRAM (artefakt)',
};

export function createMultimeterReadings(item: HardwareItem): MultimeterReading[] {
  const fault = item.fault;
  return [
    {
      railId: '12v',
      label: '12V Əsas Giriş',
      voltage: fault === 'BLOWN_CAPACITOR' ? '10.8V' : '12.04V',
      resistance: fault === 'BLOWN_CAPACITOR' ? '0.04 Ω' : '420 Ω',
      healthy: fault !== 'BLOWN_CAPACITOR',
      probed: false,
      note:
        fault === 'BLOWN_CAPACITOR'
          ? 'Qısa qapanma aşkarlandı! Filtr kondensatoru partlayıb.'
          : '12V xətti stabildir.',
    },
    {
      railId: '5v',
      label: '5V Standby',
      voltage: '5.01V',
      resistance: '1.2 kΩ',
      healthy: true,
      probed: false,
      note: 'Gözləmə xətti normadadır.',
    },
    {
      railId: 'vcore',
      label: 'Vcore / VRM Fazaları',
      voltage: fault === 'BURNT_VRM' ? '0.18V' : '1.08V',
      resistance: fault === 'BURNT_VRM' ? '0.02 Ω' : '8.4 Ω',
      healthy: fault !== 'BURNT_VRM',
      probed: false,
      note:
        fault === 'BURNT_VRM'
          ? 'Kritik qısa qapanma! VRM MOSFET yanmış vəziyyətdədir.'
          : 'VRM fazaları təmizdir.',
    },
    {
      railId: 'vram',
      label: 'VRAM / Yaddaş Xətti',
      voltage: fault === 'DEGRADED_VRAM' ? '1.19V' : '1.35V',
      resistance: fault === 'DEGRADED_VRAM' ? '18 Ω' : '64 Ω',
      healthy: fault !== 'DEGRADED_VRAM',
      probed: false,
      note:
        fault === 'DEGRADED_VRAM'
          ? 'Gərginlik dalğalanır. Yük altında artefakt ehtimalı yüksəkdir.'
          : 'Yaddaş xətti normadadır.',
    },
    {
      railId: 'pcie',
      label: 'BIOS / Data Xətti',
      voltage: fault === 'CORRUPT_BIOS' ? '2.45V' : '3.31V',
      resistance: '310 Ω',
      healthy: fault !== 'CORRUPT_BIOS',
      probed: false,
      note:
        fault === 'CORRUPT_BIOS'
          ? 'BIOS çipində oxuma səhvi var. Orijinal BIOS yazılmalıdır.'
          : 'Data və PCIe siqnal xətti təmizdir.',
    },
  ];
}

export function ensureDiagnosticState(item: HardwareItem): void {
  if (!item.unscrewedScrews || item.unscrewedScrews.length !== 4) {
    item.unscrewedScrews = [false, false, false, false];
  }
  const probedByRail = new Map<string, boolean>();
  if (item.readings && item.readings.length > 0) {
    for (const r of item.readings) {
      if (r.probed) probedByRail.set(r.railId, true);
    }
  }
  const fresh = createMultimeterReadings(item);
  for (const r of fresh) {
    if (probedByRail.get(r.railId)) {
      r.probed = true;
    }
  }
  item.readings = fresh;
}

function syncAfterRepair(item: HardwareItem): void {
  ensureDiagnosticState(item);
  if (item.stressTested && item.fault === 'NONE') {
    item.stressPostPassed = true;
    item.stressArtifacts = 0;
    item.stressTempPeak = Math.min(item.stressTempPeak ?? 65, 66);
  }
}

export function getDisplaySpecName(item: HardwareItem): string {
  return getSpec(item.disguisedAsSpecId ?? item.specId).name;
}

export function unscrewCorner(item: HardwareItem, screwIndex: number): boolean {
  ensureDiagnosticState(item);
  if (screwIndex < 0 || screwIndex > 3) return false;
  item.unscrewedScrews![screwIndex] = true;
  const allOpen = item.unscrewedScrews!.every(Boolean);
  if (allOpen) {
    item.dieInspected = true;
  }
  return allOpen;
}

export interface DieInspectionResult {
  reportedModel: string;
  reportedDieCode: string;
  actualModel: string;
  actualDieCode: string;
  isFake: boolean;
  pasteDry: boolean;
  summary: string;
}

export function inspectSiliconDie(item: HardwareItem): DieInspectionResult {
  ensureDiagnosticState(item);
  item.unscrewedScrews = [true, true, true, true];
  item.dieInspected = true;

  const actual = getSpec(item.specId);
  const reported = getSpec(item.disguisedAsSpecId ?? item.specId);
  const isFake = Boolean(item.disguisedAsSpecId && item.disguisedAsSpecId !== item.specId);
  const pasteDry = item.fault === 'DRY_PASTE';

  let summary = 'Kristal kodu elan edilən modellə tam uyğundur.';
  if (isFake) {
    summary = `DƏLƏDUZLUQ AŞKARLANDI: BIOS özünü "${reported.name}" kimi göstərir, amma çipin üzərində "${actual.siliconDieCode}" (${actual.name}) həkk olunub!`;
  } else if (pasteDry) {
    summary = 'Kristal orijinaldır, lakin termopasta tamamilə quruyub və çatlayıb.';
  }

  return {
    reportedModel: reported.name,
    reportedDieCode: reported.siliconDieCode ?? 'N/A',
    actualModel: actual.name,
    actualDieCode: actual.siliconDieCode ?? 'N/A',
    isFake,
    pasteDry,
    summary,
  };
}

export function probeRail(item: HardwareItem, railId: string): MultimeterReading | null {
  ensureDiagnosticState(item);
  const reading = item.readings!.find((r) => r.railId === railId);
  if (!reading) return null;
  reading.probed = true;
  if (item.readings!.some((r) => r.probed)) {
    item.railsProbed = true;
  }
  return reading;
}

export interface StressTestResult {
  postPassed: boolean;
  peakTempC: number;
  artifacts: number;
  clockRatio: number;
  faultDetected: FaultType;
  seriesTemps: number[];
  summary: string;
}

export function runStressTest(item: HardwareItem): StressTestResult {
  ensureDiagnosticState(item);
  const fault = item.fault;
  let postPassed = true;
  let peakTempC = 64 + Math.round((100 - item.condition) * 0.12);
  let artifacts = 0;
  let clockRatio = 1.0;
  let summary = 'POST keçdi. İstilik və tezlik stabildir.';

  if (fault === 'BLOWN_CAPACITOR' || fault === 'BURNT_VRM') {
    postPassed = false;
    peakTempC = 28;
    clockRatio = 0;
    summary = 'POST UĞURSUZ (3 uzun siqnal). Ana enerji xətti qısa qapanmadadır.';
  } else if (fault === 'CORRUPT_BIOS') {
    postPassed = false;
    peakTempC = 44;
    clockRatio = 0.25;
    summary = 'BIOS POST xətası: sistem görüntünü açmır və ya aşağı mayninq tezliyində qalır.';
  } else if (fault === 'DRY_PASTE') {
    peakTempC = 96;
    clockRatio = 0.68;
    summary = 'Termal boğulma! İstilik 96°C həddini keçdi, tezlik 32% düşdü.';
  } else if (fault === 'DEGRADED_VRAM') {
    peakTempC = 79;
    artifacts = 18;
    clockRatio = 0.85;
    summary = '74°C-dən sonra ekranda 18 VRAM artefaktı qeydə alındı.';
  } else if (fault === 'FAKE_SILICON_DIE') {
    peakTempC = 73;
    clockRatio = 0.42;
    summary = 'Şübhəli performans: elan edilən modelə görə nəticə 58% aşağıdır. Soyuducunu açıb çipi yoxlayın!';
  }

  const seriesTemps: number[] = [];
  const start = 36;
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    if (!postPassed) {
      seriesTemps.push(start + Math.round(Math.sin(t * 2) * 3));
    } else {
      seriesTemps.push(Math.round(start + (peakTempC - start) * Math.pow(t, 0.7)));
    }
  }

  item.stressTested = true;
  item.stressTempPeak = peakTempC;
  item.stressArtifacts = artifacts;
  item.stressPostPassed = postPassed;
  item.isTested = true;

  return {
    postPassed,
    peakTempC,
    artifacts,
    clockRatio,
    faultDetected: fault,
    seriesTemps,
    summary,
  };
}

export function getDiscoveredFaults(item: HardwareItem): FaultType[] {
  const found: FaultType[] = [];
  if (item.fault === 'NONE') return found;
  if (item.fault === 'FAKE_SILICON_DIE' && item.dieInspected) {
    found.push('FAKE_SILICON_DIE');
  }
  if (item.fault === 'DRY_PASTE' && (item.dieInspected || item.stressTested)) {
    found.push('DRY_PASTE');
  }
  if (item.fault === 'BLOWN_CAPACITOR' && item.readings?.some((r) => r.railId === '12v' && r.probed)) {
    found.push('BLOWN_CAPACITOR');
  }
  if (item.fault === 'BURNT_VRM' && item.readings?.some((r) => r.railId === 'vcore' && r.probed)) {
    found.push('BURNT_VRM');
  }
  if (item.fault === 'DEGRADED_VRAM' && (item.stressTested || item.readings?.some((r) => r.railId === 'vram' && r.probed))) {
    found.push('DEGRADED_VRAM');
  }
  if (item.fault === 'CORRUPT_BIOS' && (item.stressTested || item.readings?.some((r) => r.railId === 'pcie' && r.probed))) {
    found.push('CORRUPT_BIOS');
  }
  return found;
}

export interface RepairResult {
  ok: boolean;
  message: string;
}

export function applyRepair(
  item: HardwareItem,
  action: 'REPASTE' | 'SOLDER_CAP' | 'SOLDER_VRM' | 'FLASH_BIOS' | 'REVEAL_TRUE_BIOS' | 'REPAIR_VRAM',
  supplies: WorkshopSupplies
): RepairResult {
  if (action === 'REPASTE') {
    if (supplies.thermalPaste <= 0) {
      return { ok: false, message: 'Termopasta bitib. Topdan Anbardan al.' };
    }
    supplies.thermalPaste -= 1;
    if (item.fault === 'DRY_PASTE') {
      item.fault = 'NONE';
      item.condition = Math.min(98, item.condition + 24);
      item.stressTempPeak = 65;
      syncAfterRepair(item);
      return { ok: true, message: 'Termopasta yeniləndi. İstilik 65°C səviyyəsinə düşdü.' };
    }
    item.condition = Math.min(100, item.condition + 5);
    return { ok: true, message: 'Termopasta yeniləndi.' };
  }

  if (action === 'SOLDER_CAP') {
    if (item.fault !== 'BLOWN_CAPACITOR') {
      return { ok: false, message: 'Bu detalda kondensator nasazlığı yoxdur.' };
    }
    if (supplies.capacitors <= 0) {
      return { ok: false, message: 'Kondensator ehtiyatı bitib.' };
    }
    supplies.capacitors -= 1;
    item.fault = 'NONE';
    item.condition = Math.min(96, item.condition + 32);
    syncAfterRepair(item);
    return { ok: true, message: 'Yeni kondensator lehimləndi. 12V xətti sağlamdır.' };
  }

  if (action === 'SOLDER_VRM') {
    if (item.fault !== 'BURNT_VRM') {
      return { ok: false, message: 'VRM fazaları zatən sağlamdır.' };
    }
    if (supplies.mosfets <= 0) {
      return { ok: false, message: 'VRM MOSFET ehtiyatı bitib.' };
    }
    supplies.mosfets -= 1;
    item.fault = 'NONE';
    item.condition = Math.min(95, item.condition + 38);
    syncAfterRepair(item);
    return { ok: true, message: 'Yanmış MOSFET dəyişdirildi. VRM xətti bərpa olundu.' };
  }

  if (action === 'REPAIR_VRAM') {
    if (item.fault !== 'DEGRADED_VRAM') {
      return { ok: false, message: 'Bu detalda VRAM nasazlığı yoxdur.' };
    }
    if (supplies.mosfets <= 0) {
      return { ok: false, message: 'VRAM bərpası üçün MOSFET/lehim ehtiyatı bitib.' };
    }
    supplies.mosfets -= 1;
    item.fault = 'NONE';
    item.condition = Math.min(94, item.condition + 30);
    syncAfterRepair(item);
    return { ok: true, message: 'Yorğun VRAM çipləri bərpa olundu. Artefakt yoxdur.' };
  }

  if (action === 'FLASH_BIOS') {
    if (item.fault === 'CORRUPT_BIOS') {
      item.fault = 'NONE';
      item.condition = Math.min(95, item.condition + 28);
      syncAfterRepair(item);
      return { ok: true, message: 'Orijinal zavod BIOS-u uğurla yazıldı.' };
    }
    if (item.fault === 'FAKE_SILICON_DIE') {
      const trueSpec = getSpec(item.specId);
      item.disguisedAsSpecId = undefined;
      item.fault = 'NONE';
      item.condition = Math.min(90, Math.max(70, item.condition));
      item.isTested = true;
      item.dieInspected = true;
      syncAfterRepair(item);
      return {
        ok: true,
        message: `Əsl BIOS yazıldı. Detal artıq "${trueSpec.name}" kimi hazırdır.`,
      };
    }
    return { ok: false, message: 'BIOS faylı zədəli deyil.' };
  }

  if (action === 'REVEAL_TRUE_BIOS') {
    if (item.fault === 'FAKE_SILICON_DIE') {
      const trueSpec = getSpec(item.specId);
      item.disguisedAsSpecId = undefined;
      item.fault = 'NONE';
      item.condition = Math.min(90, Math.max(70, item.condition));
      item.isTested = true;
      item.dieInspected = true;
      syncAfterRepair(item);
      return {
        ok: true,
        message: `Düzgün BIOS yazıldı. Detal artıq dürüst olaraq "${trueSpec.name}" kimi satıla bilər.`,
      };
    }
    return { ok: false, message: 'Bu detalda saxta BIOS yoxdur.' };
  }

  return { ok: false, message: 'Naməlum əməliyyat.' };
}

export function estimateItemMarketValue(
  item: HardwareItem,
  multipliers: Record<string, number>,
  trustActualSpec = true
): number {
  const specId = trustActualSpec ? item.specId : item.disguisedAsSpecId ?? item.specId;
  const spec = getSpec(specId);
  const mult = multipliers[spec.category] ?? 1.0;
  let val = spec.basePrice * mult;
  val *= item.isUsed ? 0.86 : 1.08;
  val *= 0.55 + (item.condition / 100) * 0.5;
  if (trustActualSpec && item.fault !== 'NONE') {
    if (item.fault === 'BURNT_VRM') val *= 0.25;
    else if (item.fault === 'BLOWN_CAPACITOR') val *= 0.38;
    else if (item.fault === 'CORRUPT_BIOS') val *= 0.55;
    else if (item.fault === 'DRY_PASTE') val *= 0.82;
    else if (item.fault === 'DEGRADED_VRAM') val *= 0.32;
    else if (item.fault === 'FAKE_SILICON_DIE') val *= 0.9;
  }
  return Math.max(15, Math.round(val));
}

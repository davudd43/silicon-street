import { getSpec, getSpecsByCategory } from '../data/hardwareCatalog';
import {
  AssembledPC,
  HardwareItem,
  HardwareSpec,
  PartCategory,
  PcPartsMap,
  PcRequirement,
  PcValidationReport,
} from '../types/models';

export function validatePcBuild(parts: PcPartsMap): PcValidationReport {
  const hardErrors: string[] = [];
  const warnings: string[] = [];
  const riskReasons: string[] = [];

  const required: Array<[keyof PcPartsMap, string]> = [
    ['CPU', 'CPU'],
    ['MOTHERBOARD', 'Ana plata'],
    ['RAM', 'RAM'],
    ['GPU', 'GPU'],
    ['STORAGE', 'Disk'],
    ['PSU', 'Blok (PSU)'],
    ['CASE_COOLER', 'Korpus'],
  ];

  for (const [k, label] of required) {
    if (!parts[k]) {
      hardErrors.push(`Seçilməyib: ${label}`);
    }
  }

  const cpu = parts.CPU ? getSpec(parts.CPU.specId) : null;
  const mb = parts.MOTHERBOARD ? getSpec(parts.MOTHERBOARD.specId) : null;
  const ram = parts.RAM ? getSpec(parts.RAM.specId) : null;
  const gpu = parts.GPU ? getSpec(parts.GPU.specId) : null;
  const storage = parts.STORAGE ? getSpec(parts.STORAGE.specId) : null;
  const psu = parts.PSU ? getSpec(parts.PSU.specId) : null;
  const cc = parts.CASE_COOLER ? getSpec(parts.CASE_COOLER.specId) : null;

  // Hard physical compatibility
  if (cpu && mb && cpu.socket !== mb.socket) {
    hardErrors.push(`Soket: ${cpu.socket} ≠ ${mb.socket}`);
  }
  if (ram && mb && ram.ramType !== mb.ramType) {
    hardErrors.push(`RAM: ${ram.ramType} ≠ ${mb.ramType}`);
  }
  if (mb && cc && mb.formFactor === 'ATX' && cc.formFactor === 'mATX') {
    hardErrors.push('ATX plata mATX korpusa sığmır');
  }
  if (gpu && cc && (gpu.gpuLengthMm ?? 0) > (cc.maxGpuLengthMm ?? 999)) {
    hardErrors.push(`GPU uzundur (${gpu.gpuLengthMm}mm > ${cc.maxGpuLengthMm}mm)`);
  }

  // Wattage & thermal physics
  const totalWatts =
    (cpu?.tdpWatts ?? 0) +
    (mb?.tdpWatts ?? 0) +
    (ram?.tdpWatts ?? 0) +
    (gpu?.tdpWatts ?? 0) +
    (storage?.tdpWatts ?? 0) +
    (cc?.tdpWatts ?? 0) +
    25; // fans & USB overhead
  const recommendedPsuWatts = Math.ceil((totalWatts * 1.32) / 50) * 50;

  let stabilityRisk = 0;

  if (psu) {
    const capacity = psu.psuWatts ?? 400;
    if (capacity < totalWatts) {
      stabilityRisk += 0.85;
      riskReasons.push(`Zəif blok (${capacity}W < ${totalWatts}W)`);
      warnings.push(`Zəif blok (${capacity}W < ${totalWatts}W)`);
    } else if (capacity < recommendedPsuWatts) {
      stabilityRisk += 0.35;
      riskReasons.push(`Ehtiyat güc azdır (tövsiyə ${recommendedPsuWatts}W)`);
      warnings.push(`Tövsiyə: ${recommendedPsuWatts}W`);
    }
    if (psu.psuQuality === 'NONAME' && totalWatts > 260) {
      stabilityRisk += 0.55;
      riskReasons.push('Ucuz NoName blok yanma riski yaradır');
      warnings.push('NoName blok riski');
    }
  }

  // Cooling & VRM check
  let peakTempC = 62;
  if (cpu && cc) {
    const diff = cpu.tdpWatts - (cc.coolingTdp ?? 100);
    if (diff > 20) {
      peakTempC += 28;
      stabilityRisk += 0.3;
      riskReasons.push('Zəif soyuducu (90°C+)');
      warnings.push('Soyuducu zəifdir');
    } else if (diff > 0) {
      peakTempC += 12;
    }
  }

  if (cpu && mb && cpu.tdpWatts >= 120 && (mb.vrmTier ?? 1) <= 1) {
    peakTempC += 10;
    stabilityRisk += 0.32;
    riskReasons.push('Zəif VRM qızması');
    warnings.push('Zəif VRM');
  }

  // Hidden or un-repaired faults inside installed parts
  const partEntries = Object.entries(parts) as Array<[keyof PcPartsMap, HardwareItem | null]>;
  for (const [, item] of partEntries) {
    if (!item) continue;
    if (item.fault === 'BURNT_VRM' || item.fault === 'BLOWN_CAPACITOR') {
      hardErrors.push(`Xarab detal: ${getSpec(item.specId).name}`);
    } else if (item.fault === 'CORRUPT_BIOS') {
      hardErrors.push(`BIOS xətası: ${getSpec(item.specId).name}`);
    } else if (item.fault === 'DEGRADED_VRAM') {
      stabilityRisk += 0.65;
      riskReasons.push('Yorğun VRAM artefaktı');
      warnings.push('Yorğun VRAM riski');
    } else if (item.fault === 'DRY_PASTE') {
      peakTempC += 14;
      stabilityRisk += 0.22;
      riskReasons.push('Quru termopasta');
    } else if (item.fault === 'FAKE_SILICON_DIE') {
      stabilityRisk += 0.9;
      riskReasons.push('Saxta çip ifşası');
      warnings.push('Saxta çip!');
    }
  }

  // Performance & Bottleneck
  const cpuScore = cpu?.perfScore ?? 0;
  const gpuScore = gpu?.perfScore ?? 0;
  let bottleneckPct = 0;
  let bottleneckSide: 'NONE' | 'CPU' | 'GPU' = 'NONE';
  if (cpuScore > 0 && gpuScore > 0) {
    const ratio = cpuScore / gpuScore;
    if (ratio < 0.72) {
      bottleneckPct = Math.min(48, Math.round((0.72 - ratio) * 90));
      bottleneckSide = 'CPU';
      warnings.push(`CPU darboğazı ${bottleneckPct}%`);
    } else if (ratio > 1.7) {
      bottleneckPct = Math.min(45, Math.round((ratio - 1.7) * 28));
      bottleneckSide = 'GPU';
    }
  }

  const ramScore = ram?.perfScore ?? 0;
  const stScore = storage?.perfScore ?? 0;
  const benchmarkScore = Math.round(
    (Math.min(cpuScore, gpuScore * 1.15) * 0.42 + gpuScore * 0.4 + ramScore * 0.12 + stScore * 0.06) *
      (1 - bottleneckPct * 0.004)
  );
  const estFps1080p = Math.max(25, Math.round(benchmarkScore * 1.52));
  const estFps1440p = Math.max(18, Math.round(benchmarkScore * 1.04));

  return {
    compatible: hardErrors.length === 0,
    hardErrors,
    warnings,
    totalWatts,
    recommendedPsuWatts,
    cpuScore,
    gpuScore,
    bottleneckPct,
    bottleneckSide,
    benchmarkScore,
    estFps1080p,
    estFps1440p,
    peakTempC: Math.min(104, peakTempC),
    stabilityRisk: Math.min(1, Number(stabilityRisk.toFixed(2))),
    riskReasons,
  };
}

export function buildAssembledPC(name: string, parts: PcPartsMap, report: PcValidationReport): AssembledPC {
  let costBasis = 0;
  const entries = Object.values(parts);
  for (const item of entries) {
    if (item) costBasis += item.costBasis;
  }
  return {
    uid: `pc-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
    name,
    parts: { ...parts },
    totalWatts: report.totalWatts,
    benchmarkScore: report.benchmarkScore,
    estFps1080p: report.estFps1080p,
    peakTempC: report.peakTempC,
    stabilityRisk: report.stabilityRisk,
    riskReasons: [...report.riskReasons],
    costBasis: Math.round(costBasis),
  };
}

export function findBestCompatibleBuild(
  inventory: HardwareItem[],
  req?: PcRequirement
): { parts: PcPartsMap | null; missingCategories: PartCategory[]; reason?: string } {
  const cats: PartCategory[] = [
    'CPU',
    'MOTHERBOARD',
    'RAM',
    'GPU',
    'STORAGE',
    'PSU',
    'CASE_COOLER',
  ];
  const byCat: Record<PartCategory, HardwareItem[]> = {
    CPU: [],
    MOTHERBOARD: [],
    RAM: [],
    GPU: [],
    STORAGE: [],
    PSU: [],
    CASE_COOLER: [],
  };

  for (const item of inventory) {
    if (item.shelfPrice) continue;
    if (
      item.fault === 'BURNT_VRM' ||
      item.fault === 'BLOWN_CAPACITOR' ||
      item.fault === 'CORRUPT_BIOS' ||
      item.fault === 'FAKE_SILICON_DIE'
    ) {
      continue;
    }
    const cat = getSpec(item.specId).category;
    byCat[cat].push(item);
  }

  for (const cat of cats) {
    byCat[cat].sort((a, b) => {
      const diff = getSpec(b.specId).perfScore - getSpec(a.specId).perfScore;
      return diff !== 0 ? diff : b.condition - a.condition;
    });
  }

  const missingCategories = cats.filter((c) => byCat[c].length === 0);
  if (missingCategories.length > 0) {
    return { parts: null, missingCategories, reason: 'Bütün kateqoriyalardan sağlam detal yoxdur.' };
  }

  let bestBuild: PcPartsMap | null = null;
  let bestScore = -1;
  let bestRisk = 99;
  let bestMeetsReq = false;

  for (const cpu of byCat.CPU) {
    const cpuSpec = getSpec(cpu.specId);
    for (const mb of byCat.MOTHERBOARD) {
      const mbSpec = getSpec(mb.specId);
      if (cpuSpec.socket !== mbSpec.socket) continue;

      const compatibleRams = byCat.RAM.filter((r) => getSpec(r.specId).ramType === mbSpec.ramType);
      const ram =
        (req
          ? compatibleRams.find((r) => (getSpec(r.specId).ramGb ?? 0) >= req.minRamGb)
          : compatibleRams[0]) ?? compatibleRams[0];
      if (!ram) continue;

      const compatibleCases = byCat.CASE_COOLER.filter((cc) => {
        const ccSpec = getSpec(cc.specId);
        return !(mbSpec.formFactor === 'ATX' && ccSpec.formFactor === 'mATX');
      });
      if (compatibleCases.length === 0) continue;

      const storage = byCat.STORAGE[0];

      // Pick the strongest GPU that fits into one of the compatible cases
      let chosenGpu: HardwareItem | null = null;
      let chosenCc: HardwareItem | null = null;
      for (const cc of compatibleCases) {
        const maxLen = getSpec(cc.specId).maxGpuLengthMm ?? 999;
        const fitGpu = byCat.GPU.find((g) => (getSpec(g.specId).gpuLengthMm ?? 0) <= maxLen);
        if (!fitGpu) continue;
        if (
          !chosenGpu ||
          getSpec(fitGpu.specId).perfScore > getSpec(chosenGpu.specId).perfScore ||
          (getSpec(fitGpu.specId).perfScore === getSpec(chosenGpu.specId).perfScore &&
            getSpec(cc.specId).perfScore > getSpec(chosenCc!.specId).perfScore)
        ) {
          chosenGpu = fitGpu;
          chosenCc = cc;
        }
      }
      if (!chosenGpu || !chosenCc) continue;

      const draftBase: PcPartsMap = {
        CPU: cpu,
        MOTHERBOARD: mb,
        RAM: ram,
        GPU: chosenGpu,
        STORAGE: storage,
        PSU: byCat.PSU[0],
        CASE_COOLER: chosenCc,
      };
      const baseWatts =
        cpuSpec.tdpWatts +
        mbSpec.tdpWatts +
        getSpec(ram.specId).tdpWatts +
        getSpec(chosenGpu.specId).tdpWatts +
        getSpec(storage.specId).tdpWatts +
        getSpec(chosenCc.specId).tdpWatts +
        25;
      const recWatts = Math.ceil((baseWatts * 1.32) / 50) * 50;

      const psu =
        byCat.PSU.find((p) => {
          const ps = getSpec(p.specId);
          return (ps.psuWatts ?? 400) >= recWatts && ps.psuQuality !== 'NONAME';
        }) ??
        byCat.PSU.find((p) => (getSpec(p.specId).psuWatts ?? 400) >= recWatts) ??
        byCat.PSU.find((p) => (getSpec(p.specId).psuWatts ?? 400) >= baseWatts) ??
        byCat.PSU[0];

      const candidate: PcPartsMap = { ...draftBase, PSU: psu };
      const rep = validatePcBuild(candidate);
      if (!rep.compatible) continue;

      const ramGb = getSpec(ram.specId).ramGb ?? 0;
      const meetsReq = !req || (rep.benchmarkScore >= req.minBenchmark && ramGb >= req.minRamGb);

      const isBetter =
        (meetsReq && !bestMeetsReq) ||
        (meetsReq === bestMeetsReq &&
          (rep.benchmarkScore > bestScore ||
            (rep.benchmarkScore === bestScore && rep.stabilityRisk < bestRisk)));

      if (isBetter) {
        bestBuild = candidate;
        bestScore = rep.benchmarkScore;
        bestRisk = rep.stabilityRisk;
        bestMeetsReq = meetsReq;
      }
    }
  }

  if (!bestBuild) {
    return {
      parts: null,
      missingCategories: [],
      reason: 'Anbardakı detallar bir-birinə uyğun deyil (soket / RAM / korpus).',
    };
  }

  return {
    parts: bestBuild,
    missingCategories: [],
    reason: bestMeetsReq ? undefined : 'Ən güclü uyğun yığım sifariş tələbindən aşağıdır.',
  };
}

export interface MissingPartSuggestion {
  category: PartCategory;
  spec: HardwareSpec;
  price: number;
}

export function suggestMissingParts(
  activeParts: PcPartsMap,
  multipliers: Record<PartCategory, number>,
  req?: PcRequirement
): MissingPartSuggestion[] {
  const chosenCpu = activeParts.CPU ? getSpec(activeParts.CPU.specId) : null;
  const chosenMb = activeParts.MOTHERBOARD ? getSpec(activeParts.MOTHERBOARD.specId) : null;
  const chosenRam = activeParts.RAM ? getSpec(activeParts.RAM.specId) : null;
  const chosenGpu = activeParts.GPU ? getSpec(activeParts.GPU.specId) : null;
  const chosenStorage = activeParts.STORAGE ? getSpec(activeParts.STORAGE.specId) : null;
  const chosenCc = activeParts.CASE_COOLER ? getSpec(activeParts.CASE_COOLER.specId) : null;

  let effCpu = chosenCpu;
  let effMb = chosenMb;
  let effRam = chosenRam;
  let effGpu = chosenGpu;
  let effStorage = chosenStorage;
  let effCc = chosenCc;

  const picked: Partial<Record<PartCategory, HardwareSpec>> = {};
  const byPriceAsc = (cat: PartCategory) =>
    [...getSpecsByCategory(cat)].sort((a, b) => a.basePrice - b.basePrice);

  // 1) Motherboard
  if (!effMb) {
    const mbs = byPriceAsc('MOTHERBOARD');
    const strict = mbs.find(
      (s) =>
        (!effCpu || s.socket === effCpu.socket) &&
        (!effRam || s.ramType === effRam.ramType) &&
        (!effCc || effCc.formFactor !== 'mATX' || s.formFactor === 'mATX') &&
        (!effCpu || effCpu.tdpWatts < 150 || (s.vrmTier ?? 1) >= 3)
    );
    const fallback = mbs.find(
      (s) =>
        (!effCpu || s.socket === effCpu.socket) &&
        (!effRam || s.ramType === effRam.ramType)
    );
    effMb = strict ?? fallback ?? mbs[0];
    picked.MOTHERBOARD = effMb;
  }

  // 2) CPU
  if (!effCpu) {
    const cpus = byPriceAsc('CPU');
    const minCpuScore = req ? Math.min(95, req.minBenchmark * 0.7) : 70;
    const sockMatches = cpus.filter((s) => !effMb || s.socket === effMb.socket);
    effCpu =
      sockMatches.find((s) => s.perfScore >= minCpuScore) ??
      sockMatches[sockMatches.length - 1] ??
      cpus[0];
    picked.CPU = effCpu;
  }

  // 3) RAM
  if (!effRam) {
    const rams = byPriceAsc('RAM');
    const minGb = req?.minRamGb ?? 16;
    const typeMatches = rams.filter((s) => !effMb || s.ramType === effMb.ramType);
    effRam =
      typeMatches.find((s) => (s.ramGb ?? 0) >= minGb) ??
      typeMatches[typeMatches.length - 1] ??
      rams[0];
    picked.RAM = effRam;
  }

  // 4) GPU
  if (!effGpu) {
    const gpus = byPriceAsc('GPU');
    const minGpuScore = req ? Math.min(125, req.minBenchmark * 0.8) : 65;
    const fitMatches = gpus.filter(
      (s) => !effCc || (s.gpuLengthMm ?? 0) <= (effCc.maxGpuLengthMm ?? 999)
    );
    effGpu =
      fitMatches.find((s) => s.perfScore >= minGpuScore) ??
      fitMatches[fitMatches.length - 1] ??
      gpus[0];
    picked.GPU = effGpu;
  }

  // 5) Storage
  if (!effStorage) {
    const sts = byPriceAsc('STORAGE');
    effStorage =
      sts.find((s) => s.id === 'st-nvme-500') ??
      sts.find((s) => s.storageKind === 'NVME_GEN3') ??
      sts[0];
    picked.STORAGE = effStorage;
  }

  // 6) Case + Cooler
  if (!effCc) {
    const ccs = byPriceAsc('CASE_COOLER');
    const fit = ccs.find(
      (s) =>
        (!effMb || effMb.formFactor !== 'ATX' || s.formFactor === 'ATX') &&
        (s.maxGpuLengthMm ?? 999) >= (effGpu?.gpuLengthMm ?? 0) &&
        (s.coolingTdp ?? 0) >= (effCpu?.tdpWatts ?? 65)
    );
    effCc = fit ?? ccs[ccs.length - 1];
    picked.CASE_COOLER = effCc;
  }

  // 7) PSU
  if (!activeParts.PSU) {
    const psus = byPriceAsc('PSU');
    const totalWatts =
      (effCpu?.tdpWatts ?? 0) +
      (effMb?.tdpWatts ?? 0) +
      (effRam?.tdpWatts ?? 0) +
      (effGpu?.tdpWatts ?? 0) +
      (effStorage?.tdpWatts ?? 0) +
      (effCc?.tdpWatts ?? 0) +
      25;
    const recW = Math.ceil((totalWatts * 1.32) / 50) * 50;
    const good = psus.find(
      (s) => s.psuQuality !== 'NONAME' && (s.psuWatts ?? 0) >= recW
    );
    picked.PSU = good ?? psus[psus.length - 1];
  }

  const order: PartCategory[] = [
    'CPU',
    'MOTHERBOARD',
    'RAM',
    'GPU',
    'STORAGE',
    'PSU',
    'CASE_COOLER',
  ];
  const out: MissingPartSuggestion[] = [];
  for (const cat of order) {
    const spec = picked[cat];
    if (!activeParts[cat] && spec) {
      out.push({
        category: cat,
        spec,
        price: Math.round(spec.basePrice * (multipliers[spec.category] ?? 1)),
      });
    }
  }
  return out;
}

export interface ResolvedBuildPlan {
  fromInventory: PcPartsMap;
  missingToBuy: MissingPartSuggestion[];
}

export function resolveBuildWithInventory(
  activeParts: PcPartsMap,
  inventory: HardwareItem[],
  multipliers: Record<PartCategory, number>,
  req?: PcRequirement
): ResolvedBuildPlan {
  const cats: PartCategory[] = [
    'CPU',
    'MOTHERBOARD',
    'RAM',
    'GPU',
    'STORAGE',
    'PSU',
    'CASE_COOLER',
  ];
  const byCat: Record<PartCategory, HardwareItem[]> = {
    CPU: [],
    MOTHERBOARD: [],
    RAM: [],
    GPU: [],
    STORAGE: [],
    PSU: [],
    CASE_COOLER: [],
  };

  for (const item of inventory) {
    if (item.shelfPrice) continue;
    if (
      item.fault === 'BURNT_VRM' ||
      item.fault === 'BLOWN_CAPACITOR' ||
      item.fault === 'CORRUPT_BIOS' ||
      item.fault === 'FAKE_SILICON_DIE'
    ) {
      continue;
    }
    byCat[getSpec(item.specId).category].push(item);
  }

  for (const cat of cats) {
    byCat[cat].sort((a, b) => {
      const diff = getSpec(b.specId).perfScore - getSpec(a.specId).perfScore;
      return diff !== 0 ? diff : b.condition - a.condition;
    });
  }

  const fromInventory: PcPartsMap = { ...activeParts };

  // 1) CPU & Motherboard pairing from inventory
  if (!fromInventory.CPU && !fromInventory.MOTHERBOARD) {
    const chosenRamSpec = fromInventory.RAM ? getSpec(fromInventory.RAM.specId) : null;
    let bestPairScore = -1;
    let bestCpu: HardwareItem | null = null;
    let bestMb: HardwareItem | null = null;
    for (const c of byCat.CPU) {
      const cs = getSpec(c.specId);
      for (const m of byCat.MOTHERBOARD) {
        const ms = getSpec(m.specId);
        if (cs.socket !== ms.socket) continue;
        if (chosenRamSpec && ms.ramType !== chosenRamSpec.ramType) continue;
        const sc = cs.perfScore + ms.perfScore * 0.25;
        if (sc > bestPairScore) {
          bestPairScore = sc;
          bestCpu = c;
          bestMb = m;
        }
      }
    }
    if (bestCpu && bestMb) {
      fromInventory.CPU = bestCpu;
      fromInventory.MOTHERBOARD = bestMb;
    } else if (byCat.CPU.length > 0) {
      fromInventory.CPU = byCat.CPU[0];
    } else if (byCat.MOTHERBOARD.length > 0) {
      fromInventory.MOTHERBOARD = byCat.MOTHERBOARD[0];
    }
  } else if (fromInventory.CPU && !fromInventory.MOTHERBOARD) {
    const cpuSpec = getSpec(fromInventory.CPU.specId);
    const chosenRamSpec = fromInventory.RAM ? getSpec(fromInventory.RAM.specId) : null;
    fromInventory.MOTHERBOARD =
      byCat.MOTHERBOARD.find(
        (m) =>
          getSpec(m.specId).socket === cpuSpec.socket &&
          (!chosenRamSpec || getSpec(m.specId).ramType === chosenRamSpec.ramType)
      ) ?? null;
  } else if (!fromInventory.CPU && fromInventory.MOTHERBOARD) {
    const mbSpec = getSpec(fromInventory.MOTHERBOARD.specId);
    fromInventory.CPU =
      byCat.CPU.find((c) => getSpec(c.specId).socket === mbSpec.socket) ?? null;
  }

  // 2) RAM
  if (!fromInventory.RAM) {
    const mbSpec = fromInventory.MOTHERBOARD ? getSpec(fromInventory.MOTHERBOARD.specId) : null;
    const compatRams = byCat.RAM.filter(
      (r) => !mbSpec || getSpec(r.specId).ramType === mbSpec.ramType
    );
    fromInventory.RAM =
      (req
        ? compatRams.find((r) => (getSpec(r.specId).ramGb ?? 0) >= req.minRamGb)
        : compatRams[0]) ??
      compatRams[0] ??
      null;
  }

  // 3) GPU
  if (!fromInventory.GPU) {
    const ccSpec = fromInventory.CASE_COOLER ? getSpec(fromInventory.CASE_COOLER.specId) : null;
    fromInventory.GPU =
      byCat.GPU.find(
        (g) => !ccSpec || (getSpec(g.specId).gpuLengthMm ?? 0) <= (ccSpec.maxGpuLengthMm ?? 999)
      ) ?? null;
  }

  // 4) Storage
  if (!fromInventory.STORAGE && byCat.STORAGE.length > 0) {
    fromInventory.STORAGE = byCat.STORAGE[0];
  }

  // 5) Case + Cooler
  if (!fromInventory.CASE_COOLER) {
    const mbSpec = fromInventory.MOTHERBOARD ? getSpec(fromInventory.MOTHERBOARD.specId) : null;
    const gpuSpec = fromInventory.GPU ? getSpec(fromInventory.GPU.specId) : null;
    fromInventory.CASE_COOLER =
      byCat.CASE_COOLER.find((cc) => {
        const s = getSpec(cc.specId);
        return (
          (!mbSpec || mbSpec.formFactor !== 'ATX' || s.formFactor === 'ATX') &&
          (s.maxGpuLengthMm ?? 999) >= (gpuSpec?.gpuLengthMm ?? 0)
        );
      }) ?? null;
  }

  // 6) PSU
  if (!fromInventory.PSU && byCat.PSU.length > 0) {
    const totalWatts =
      (fromInventory.CPU ? getSpec(fromInventory.CPU.specId).tdpWatts : 0) +
      (fromInventory.MOTHERBOARD ? getSpec(fromInventory.MOTHERBOARD.specId).tdpWatts : 0) +
      (fromInventory.RAM ? getSpec(fromInventory.RAM.specId).tdpWatts : 0) +
      (fromInventory.GPU ? getSpec(fromInventory.GPU.specId).tdpWatts : 0) +
      (fromInventory.STORAGE ? getSpec(fromInventory.STORAGE.specId).tdpWatts : 0) +
      (fromInventory.CASE_COOLER ? getSpec(fromInventory.CASE_COOLER.specId).tdpWatts : 0) +
      25;
    const recW = Math.ceil((totalWatts * 1.32) / 50) * 50;
    fromInventory.PSU =
      byCat.PSU.find(
        (p) =>
          getSpec(p.specId).psuQuality !== 'NONAME' && (getSpec(p.specId).psuWatts ?? 0) >= recW
      ) ??
      byCat.PSU.find((p) => (getSpec(p.specId).psuWatts ?? 0) >= totalWatts) ??
      null;
  }

  const missingToBuy = suggestMissingParts(fromInventory, multipliers, req);
  return { fromInventory, missingToBuy };
}

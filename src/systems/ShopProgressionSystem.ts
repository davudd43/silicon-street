import { MAX_BRANCHES_PER_ACCOUNT } from '../data/neighborhoodMap';
import { PlayerState, ShopPlot, StaffRole } from '../types/models';

export const MAX_SHOP_FLOORS = 3;

export const FLOOR_NAMES_AZ: Record<number, string> = {
  1: '1F · Əsas Mağaza',
  2: '2F · Pro Showroom & Lab',
  3: '3F · VIP Fləqman Lounge',
};

export interface StaffDefinition {
  role: StaffRole;
  title: string;
  desc: string;
  baseHireCost: number;
  dailySalary: number;
  minFloor: number;
  maxByFloor: [number, number, number];
}

export const STAFF_ROLE_ORDER: StaffRole[] = [
  'cashier',
  'technician',
  'manager',
  'stocker',
  'assembler',
  'marketer',
  'security',
  'vip_consultant',
];

export const STAFF_DEFINITIONS: Record<StaffRole, StaffDefinition> = {
  cashier: {
    role: 'cashier',
    title: 'Kassir',
    desc: 'Vitrin və PC-ləri avto satır, kassadakı ALIR müştərilərini yola salır, səbri qoruyur.',
    baseHireCost: 200,
    dailySalary: 65,
    minFloor: 1,
    maxByFloor: [1, 2, 3],
  },
  technician: {
    role: 'technician',
    title: 'Usta',
    desc: 'Anbardakı detalları avto yoxlayıb təmir edir, saxtanı tapır, TƏMİR müştərisini icra edir.',
    baseHireCost: 320,
    dailySalary: 90,
    minFloor: 1,
    maxByFloor: [1, 2, 3],
  },
  manager: {
    role: 'manager',
    title: 'Müdir',
    desc: '+45% müştəri axını, +15% satış bonusu, 15% icarə/maaş endirimi.',
    baseHireCost: 500,
    dailySalary: 125,
    minFloor: 1,
    maxByFloor: [1, 1, 1],
  },
  stocker: {
    role: 'stocker',
    title: 'Vitrinçi',
    desc: 'Anbardakı hazır PC və sağlam detalları avtomatik boş vitrin rəflərinə düzüb qiymət qoyur.',
    baseHireCost: 280,
    dailySalary: 75,
    minFloor: 1,
    maxByFloor: [1, 2, 3],
  },
  assembler: {
    role: 'assembler',
    title: 'Yığımçı',
    desc: 'Ən Güclünü Al və Yığ funksiyasını avtomatik icra edir: çatışmayan fləqman detalları alıb PC yığır.',
    baseHireCost: 650,
    dailySalary: 140,
    minFloor: 1,
    maxByFloor: [1, 1, 2],
  },
  marketer: {
    role: 'marketer',
    title: 'Marketoloq',
    desc: '+12% müştəri axını və +8% satış qiymət bonusu verir (hər Marketoloq üçün).',
    baseHireCost: 1200,
    dailySalary: 160,
    minFloor: 2,
    maxByFloor: [0, 1, 2],
  },
  security: {
    role: 'security',
    title: 'Mühafizəçi',
    desc: 'Polis reydi cəriməsini və etibar itkisini 65% azaldır, saxta çip aşkarlanmasına kömək edir.',
    baseHireCost: 1600,
    dailySalary: 180,
    minFloor: 3,
    maxByFloor: [0, 0, 1],
  },
  vip_consultant: {
    role: 'vip_consultant',
    title: 'VIP Konsultant',
    desc: 'Hazır PC satışlarına +12% VIP bonus və +15% yüksək büdcəli müştəri axını gətirir.',
    baseHireCost: 2200,
    dailySalary: 220,
    minFloor: 3,
    maxByFloor: [0, 0, 1],
  },
};

export function getShopFloors(plot: ShopPlot): number {
  const f = Math.floor(plot.floors ?? 1);
  return Math.max(1, Math.min(MAX_SHOP_FLOORS, f));
}

export function getBaseMaxShelves(plot: ShopPlot): number {
  return plot.baseMaxShelves ?? plot.maxShelves;
}

export function getEffectiveMaxShelves(plot: ShopPlot): number {
  return getBaseMaxShelves(plot) + (getShopFloors(plot) - 1) * 4;
}

export function getFloorTrafficMultiplier(floors: number): number {
  if (floors >= 3) return 1.55;
  if (floors === 2) return 1.25;
  return 1;
}

export function getFloorSaleBonusMultiplier(floors: number): number {
  if (floors >= 3) return 1.09;
  if (floors === 2) return 1.04;
  return 1;
}

export function getEffectiveDailyRent(plot: ShopPlot): number {
  const floors = getShopFloors(plot);
  const mult = floors >= 3 ? 1.75 : floors === 2 ? 1.35 : 1;
  return Math.round(plot.rentPerDay * mult);
}

export function getStaffCount(plot: ShopPlot, role: StaffRole): number {
  const fromMap = plot.staffCounts?.[role];
  if (fromMap !== undefined && Number.isFinite(fromMap)) {
    return Math.max(0, Math.floor(fromMap));
  }
  return plot.staff?.[role] ? 1 : 0;
}

export function getTotalStaffCount(plot: ShopPlot): number {
  let total = 0;
  for (const role of STAFF_ROLE_ORDER) {
    total += getStaffCount(plot, role);
  }
  return total;
}

export function getStaffMaxForPlot(plot: ShopPlot, role: StaffRole): number {
  const floors = getShopFloors(plot);
  return STAFF_DEFINITIONS[role].maxByFloor[floors - 1];
}

export function getStaffHireCost(role: StaffRole, currentCount: number): number {
  const def = STAFF_DEFINITIONS[role];
  return Math.round(def.baseHireCost * (1 + currentCount * 0.65));
}

export function getEffectivePlotDailySalary(plot: ShopPlot): number {
  let salary = 0;
  for (const role of STAFF_ROLE_ORDER) {
    const count = getStaffCount(plot, role);
    if (count > 0 && !plot.disabledStaff?.[role]) {
      salary += count * STAFF_DEFINITIONS[role].dailySalary;
    }
  }
  return salary;
}

export interface FloorUpgradeStatus {
  canUpgrade: boolean;
  nextFloor: number | null;
  cost: number;
  reasons: string[];
  minRep: number;
  minActivity: number;
  minPcs: number;
  minStaff: number;
}

export function getFloorUpgradeStatus(plot: ShopPlot, player: PlayerState): FloorUpgradeStatus {
  const floors = getShopFloors(plot);
  if (floors >= MAX_SHOP_FLOORS) {
    return {
      canUpgrade: false,
      nextFloor: null,
      cost: 0,
      reasons: ['Maksimum mərtəbə (3F) açılıb'],
      minRep: 0,
      minActivity: 0,
      minPcs: 0,
      minStaff: 0,
    };
  }

  const nextFloor = floors + 1;
  const isTo2F = nextFloor === 2;
  const cost = isTo2F
    ? Math.round(5500 + plot.purchaseDeposit * 2)
    : Math.round(16000 + plot.purchaseDeposit * 5);
  const minRep = isTo2F ? 60 : 74;
  const minActivity = isTo2F ? 10 : 28;
  const minPcs = isTo2F ? 2 : 6;
  const minStaff = isTo2F ? 0 : 3;

  const activity = player.stats.partsSold + player.stats.repairedCount;
  const staffCount = getTotalStaffCount(plot);
  const reasons: string[] = [];

  if (player.cash < cost) {
    reasons.push(`Kassa ≥ ${cost.toLocaleString('en-US')} ₼`);
  }
  if (player.reputation < minRep) {
    reasons.push(`Etibar ≥ ${minRep} (${player.reputation}/${minRep})`);
  }
  if (activity < minActivity) {
    reasons.push(`Satış+Təmir ≥ ${minActivity} (${activity}/${minActivity})`);
  }
  if (player.stats.pcsBuilt < minPcs) {
    reasons.push(`PC yığımı ≥ ${minPcs} (${player.stats.pcsBuilt}/${minPcs})`);
  }
  if (minStaff > 0 && staffCount < minStaff) {
    reasons.push(`Bu filialda işçi ≥ ${minStaff} (${staffCount}/${minStaff})`);
  }

  return {
    canUpgrade: reasons.length === 0,
    nextFloor,
    cost,
    reasons,
    minRep,
    minActivity,
    minPcs,
    minStaff,
  };
}

const BRANCH_DEPOSIT_MULTIPLIERS = [1, 6, 14, 28, 50, 85, 130];

export function getBranchDepositCost(plot: ShopPlot, ownedCount: number): number {
  const idx = Math.max(0, Math.min(BRANCH_DEPOSIT_MULTIPLIERS.length - 1, Math.floor(ownedCount)));
  return Math.round(plot.purchaseDeposit * BRANCH_DEPOSIT_MULTIPLIERS[idx]);
}

export interface NewBranchUnlockStatus {
  canRent: boolean;
  deposit: number;
  minRep: number;
  incompleteBranches: ShopPlot[];
  reasons: string[];
}

export function getNewBranchUnlockStatus(
  plot: ShopPlot,
  ownedPlots: ShopPlot[],
  player: PlayerState
): NewBranchUnlockStatus {
  const deposit = getBranchDepositCost(plot, ownedPlots.length);
  const minRep = Math.min(92, 70 + ownedPlots.length * 5);
  const incompleteBranches = ownedPlots.filter((p) => getShopFloors(p) < MAX_SHOP_FLOORS);
  const reasons: string[] = [];

  if (ownedPlots.length >= MAX_BRANCHES_PER_ACCOUNT) {
    reasons.push(`Maksimum ${MAX_BRANCHES_PER_ACCOUNT} filial limiti dolub`);
  }
  if (incompleteBranches.length > 0) {
    const names = incompleteBranches
      .map((p) => `${p.branchName || p.title} (${getShopFloors(p)}F/3F)`)
      .join(', ');
    reasons.push(`Mövcud dükanlar tam 3F olmalıdır: ${names}`);
  }
  if (player.reputation < minRep) {
    reasons.push(`Etibar ≥ ${minRep} (${player.reputation}/${minRep})`);
  }
  if (player.cash < deposit) {
    reasons.push(`Depozit ≥ ${deposit.toLocaleString('en-US')} ₼`);
  }

  return {
    canRent: reasons.length === 0,
    deposit,
    minRep,
    incompleteBranches,
    reasons,
  };
}

import { getSpec } from '../data/hardwareCatalog';
import {
  buildAssembledPC,
  estimateAssembledPcSalePrice,
  resolveBuildWithInventory,
  validatePcBuild,
} from '../systems/PcBuilderSystem';
import { soundEngine } from '../audio/SoundEngine';
import {
  AssembledPC,
  CustomerNPC,
  PartCategory,
  PcPartsMap,
  PlayerState,
} from '../types/models';

export interface PcBuilderContext {
  player: PlayerState;
  activeParts: PcPartsMap;
  marketMultipliers: Record<PartCategory, number>;
  orderCustomer?: CustomerNPC;
  onRefresh: () => void;
  onToast: (text: string, tone?: 'info' | 'ok' | 'danger') => void;
  onPcBuilt: (pc: AssembledPC, deliverToCustomer?: CustomerNPC) => void;
  onQuickBuyParts: (items: Array<{ category: PartCategory; specId: string; price: number }>) => void;
  onRepairItem?: (uid: string) => void;
  onRejectOrder?: (customer: CustomerNPC) => void;
  onNavigateWholesale?: () => void;
}

const SLOTS: Array<[PartCategory, string]> = [
  ['CPU', 'CPU'],
  ['MOTHERBOARD', 'Ana plata'],
  ['RAM', 'RAM'],
  ['GPU', 'GPU'],
  ['STORAGE', 'Disk'],
  ['PSU', 'Blok (PSU)'],
  ['CASE_COOLER', 'Korpus'],
];

export function renderPcBuilderModal(container: HTMLElement, ctx: PcBuilderContext): void {
  const { player, activeParts, orderCustomer } = ctx;
  const report = validatePcBuild(activeParts);
  const plan = resolveBuildWithInventory(
    activeParts,
    player.inventory,
    ctx.marketMultipliers,
    orderCustomer?.pcRequirement
  );
  const missingList = plan.missingToBuy;
  const missingByCat = new Map(missingList.map((m) => [m.category, m]));
  const missingTotal = missingList.reduce((sum, m) => sum + m.price, 0);

  const slotsHtml = SLOTS.map(([cat, shortLabel]) => {
    const chosen = activeParts[cat];
    const invCandidate = !chosen ? plan.fromInventory[cat] : null;
    const sug = !chosen ? missingByCat.get(cat) : undefined;
    const skipReason = !chosen ? plan.skipReasons[cat] : undefined;
    const brokenUid = !chosen ? plan.brokenUidByCat[cat] : undefined;
    const available = player.inventory.filter(
      (i) => !i.shelfPrice && getSpec(i.specId).category === cat
    );
    const brokenCount = available.filter(
      (i) =>
        i.fault === 'BURNT_VRM' ||
        i.fault === 'BLOWN_CAPACITOR' ||
        i.fault === 'CORRUPT_BIOS' ||
        i.fault === 'FAKE_SILICON_DIE'
    ).length;
    const healthyCount = available.length - brokenCount;
    const emptyLabel =
      brokenCount > 0
        ? `Seç (${healthyCount} sağlam, ${brokenCount} xarab)`
        : `Seç (${available.length})`;

    const options = available
      .map((item) => {
        const sp = getSpec(item.specId);
        const tag = item.fault !== 'NONE' ? ' [XARAB]' : '';
        const meta =
          sp.socket ??
          sp.ramType ??
          (sp.psuWatts ? `${sp.psuWatts}W` : sp.formFactor ?? (sp.gpuLengthMm ? `${sp.gpuLengthMm}mm` : sp.storageGb ? `${sp.storageGb}GB` : ''));
        return `<option value="${item.uid}" ${chosen?.uid === item.uid ? 'selected' : ''}>${sp.name}${meta ? ` · ${meta}` : ''}${tag}</option>`;
      })
      .join('');

    const repairBtn = brokenUid
      ? `<button data-repair-slot-uid="${brokenUid}" title="Xarab detalı test stendində təmir et" style="padding:4px 7px;font-size:11px;white-space:nowrap;flex-shrink:0;border-color:var(--accent-copper);color:var(--accent-copper);">Təmir</button>`
      : '';
    const rightBtn = invCandidate
      ? `<button data-pick-inv-slot="${cat}" title="Anbardan uyğun detalı seç: ${getSpec(invCandidate.specId).name}" style="padding:4px 8px;font-size:11px;white-space:nowrap;flex-shrink:0;border-color:var(--accent-green);color:var(--accent-green);">Seç</button>`
      : sug
        ? `${repairBtn}<button data-quick-buy-slot="${cat}" ${player.cash < sug.price ? 'disabled' : ''} title="${sug.spec.name} al" style="padding:4px 7px;font-size:11px;white-space:nowrap;flex-shrink:0;">+ Al · ${sug.price.toLocaleString('en-US')} ₼</button>`
        : repairBtn;

    return `
      <div style="display:flex;flex-direction:column;gap:3px;padding:5px 6px;background:var(--bg-panel);border:1px solid var(--border-subtle);">
        <div style="display:flex;align-items:center;gap:6px;">
          <strong style="width:72px;font-size:12px;flex-shrink:0;">${shortLabel}</strong>
          <select data-slot="${cat}" style="flex:1;min-width:0;padding:4px 6px;font-size:12px;">
            <option value="">${emptyLabel}</option>
            ${options}
          </select>
          ${rightBtn}
        </div>
        ${skipReason ? `<div style="font-size:10.5px;color:#f59e0b;padding-left:78px;">${skipReason}</div>` : ''}
      </div>
    `;
  }).join('');

  container.innerHTML = `
    ${
      orderCustomer?.pcRequirement
        ? `<div class="box" style="border-color:var(--accent-copper);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:12px;">
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:10px;">
              <strong>Sifariş: ${orderCustomer.name}</strong>
              <span class="mono">Xal ≥ ${orderCustomer.pcRequirement.minBenchmark}</span>
              <span class="mono">RAM ≥ ${orderCustomer.pcRequirement.minRamGb}GB</span>
              <strong class="mono" style="color:var(--accent-green);">${orderCustomer.pcRequirement.budget} ₼</strong>
            </div>
            <button class="btn-danger" data-reject-order style="padding:4px 10px;font-size:11.5px;">Sifarişi Rədd Et</button>
          </div>`
        : ''
    }
    <div class="grid-2">
      <div class="box">
        <div class="box-title" style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
          <span>Hissələr</span>
          <div style="display:flex;gap:5px;">
            <button id="btn-clear-pc-parts" style="padding:3px 8px;font-size:11px;">Təmizlə</button>
            <button class="btn-success" id="btn-auto-build-pc" style="padding:3px 9px;font-size:11px;">Avtomatik Ən Güclü Yığ</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          ${slotsHtml}
        </div>
      </div>

      <div class="box" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
        <div>
          <div class="box-title">Göstəricilər</div>
          <div class="grid-3" style="margin-bottom:8px;">
            <div style="padding:6px;background:var(--bg-panel);border:1px solid var(--border-subtle);">
              <div style="font-size:10px;color:#9aa7b6;">Güc</div>
              <div class="mono" style="font-size:15px;font-weight:700;">${report.totalWatts}W</div>
            </div>
            <div style="padding:6px;background:var(--bg-panel);border:1px solid var(--border-subtle);">
              <div style="font-size:10px;color:#9aa7b6;">Xal / FPS</div>
              <div class="mono" style="font-size:15px;font-weight:700;color:var(--accent-copper);">${report.benchmarkScore} · ${report.estFps1080p}</div>
            </div>
            <div style="padding:6px;background:var(--bg-panel);border:1px solid var(--border-subtle);">
              <div style="font-size:10px;color:#9aa7b6;">İstilik</div>
              <div class="mono" style="font-size:15px;font-weight:700;color:${report.stabilityRisk >= 0.35 ? 'var(--accent-danger)' : 'var(--accent-green)'};">${report.peakTempC}°C</div>
            </div>
          </div>

          ${
            report.hardErrors.length > 0
              ? `<div style="display:flex;flex-direction:column;gap:4px;margin-bottom:6px;">
                  ${report.hardErrors.map((e) => `<div class="tag bad" style="padding:4px 6px;font-size:11px;">${e}</div>`).join('')}
                </div>`
              : `<div class="tag ok" style="padding:4px 8px;font-size:11px;margin-bottom:6px;">Uyğundur</div>`
          }

          ${
            report.warnings.length > 0
              ? `<div style="display:flex;flex-direction:column;gap:4px;">
                  ${report.warnings.map((w) => `<div class="tag warn" style="padding:4px 6px;font-size:11px;">${w}</div>`).join('')}
                </div>`
              : ''
          }
          ${(() => {
            const hasAnyPart = Object.values(activeParts).some(Boolean);
            const estParts = hasAnyPart ? activeParts : plan.fromInventory;
            const estHas = Object.values(estParts).some(Boolean);
            if (!estHas) return '';
            const estRep = validatePcBuild(estParts);
            const { partsMarketValue, salePrice } = estimateAssembledPcSalePrice(
              estParts,
              estRep.benchmarkScore,
              ctx.marketMultipliers
            );
            return `<div style="padding:6px 8px;background:var(--bg-panel);border:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;font-size:11.5px;margin-top:6px;">
              <span style="color:#9aa7b6;">Bazar maya: <strong class="mono">${partsMarketValue.toLocaleString('en-US')} ₼</strong></span>
              <span style="color:var(--accent-green);">Satış: <strong class="mono">${salePrice.toLocaleString('en-US')} ₼</strong></span>
            </div>`;
          })()}
          ${
            missingList.length > 0
              ? `<div style="padding:7px 8px;background:var(--bg-panel);border:1px solid var(--accent-green);display:flex;flex-direction:column;gap:6px;margin-top:8px;">
                  <div style="font-size:11px;color:#cbd5e1;line-height:1.35;">
                    <strong>Çatışmayan ${missingList.length} detal:</strong> ${missingList.map((m) => m.spec.name).join(', ')}
                  </div>
                  <button class="btn-success" id="btn-buy-all-missing" ${player.cash < missingTotal ? 'disabled' : ''} style="padding:6px 10px;font-size:12px;">
                    Çatışmayan Detalları Al (${missingList.length} ədəd · ${missingTotal.toLocaleString('en-US')} ₼)
                  </button>
                </div>`
              : ''
          }
        </div>

        <div style="display:flex;flex-direction:column;gap:6px;">
          <input id="input-pc-name" type="text" maxlength="24" value="${orderCustomer ? `${orderCustomer.name} PC` : 'Sistem #' + (player.stats.pcsBuilt + 1)}" style="padding:6px 8px;" />
          <button class="btn-primary" id="btn-build-save" ${!report.compatible ? 'disabled' : ''}>
            ${orderCustomer ? 'Yığ və Təhvil Ver' : 'Yığ'}
          </button>
          ${
            orderCustomer
              ? `<button class="btn-danger" data-reject-order>Sifarişi Rədd Et</button>`
              : ''
          }
          <button id="btn-nav-ws-pc" style="font-size:11.5px;border-color:var(--accent-info);color:#93c5fd;">
            Çatışmayan detal al → Topdan Anbara yol göstər
          </button>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll<HTMLSelectElement>('[data-slot]').forEach((sel) => {
    sel.addEventListener('change', () => {
      const cat = sel.dataset.slot as PartCategory;
      const uid = sel.value;
      activeParts[cat] = uid ? player.inventory.find((i) => i.uid === uid) ?? null : null;
      soundEngine.click();
      ctx.onRefresh();
    });
  });

  container.querySelector('#btn-clear-pc-parts')?.addEventListener('click', () => {
    for (const [cat] of SLOTS) {
      activeParts[cat] = null;
    }
    soundEngine.click();
    ctx.onRefresh();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-repair-slot-uid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const uid = btn.dataset.repairSlotUid ?? '';
      if (uid) ctx.onRepairItem?.(uid);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pick-inv-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.pickInvSlot as PartCategory;
      const item = plan.fromInventory[cat];
      if (!item) return;
      activeParts[cat] = item;
      soundEngine.click();
      ctx.onRefresh();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-quick-buy-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.quickBuySlot as PartCategory;
      const sug = missingByCat.get(cat);
      if (!sug) return;
      ctx.onQuickBuyParts([{ category: sug.category, specId: sug.spec.id, price: sug.price }]);
    });
  });

  container.querySelector('#btn-buy-all-missing')?.addEventListener('click', () => {
    if (missingList.length === 0) return;
    Object.assign(activeParts, plan.fromInventory);
    ctx.onQuickBuyParts(
      missingList.map((m) => ({ category: m.category, specId: m.spec.id, price: m.price }))
    );
  });

  container.querySelector('#btn-auto-build-pc')?.addEventListener('click', () => {
    const emptyParts: PcPartsMap = {
      CPU: null,
      MOTHERBOARD: null,
      RAM: null,
      GPU: null,
      STORAGE: null,
      PSU: null,
      CASE_COOLER: null,
    };
    const autoPlan = resolveBuildWithInventory(
      emptyParts,
      player.inventory,
      ctx.marketMultipliers,
      orderCustomer?.pcRequirement
    );
    Object.assign(activeParts, autoPlan.fromInventory);

    if (autoPlan.missingToBuy.length > 0) {
      soundEngine.errorBuzz();
      ctx.onToast(
        `Anbardakı ən güclü detallar seçildi. Çatışmayan ${autoPlan.missingToBuy.length} detalı sağdakı düymədən al.`,
        'info'
      );
      ctx.onRefresh();
      return;
    }

    const autoReport = validatePcBuild(activeParts);

    if (orderCustomer?.pcRequirement) {
      const ramSpec = activeParts.RAM ? getSpec(activeParts.RAM.specId) : null;
      if (autoReport.benchmarkScore < orderCustomer.pcRequirement.minBenchmark) {
        soundEngine.errorBuzz();
        ctx.onToast(
          `Ən güclü yığım dolduruldu, amma xal azdır (${autoReport.benchmarkScore}/${orderCustomer.pcRequirement.minBenchmark}).`,
          'danger'
        );
        ctx.onRefresh();
        return;
      }
      if ((ramSpec?.ramGb ?? 0) < orderCustomer.pcRequirement.minRamGb) {
        soundEngine.errorBuzz();
        ctx.onToast(
          `Ən güclü yığım dolduruldu, amma RAM azdır (${ramSpec?.ramGb ?? 0}GB/${orderCustomer.pcRequirement.minRamGb}GB).`,
          'danger'
        );
        ctx.onRefresh();
        return;
      }
    }

    if (!autoReport.compatible) {
      soundEngine.errorBuzz();
      ctx.onRefresh();
      return;
    }

    const nameInput = container.querySelector<HTMLInputElement>('#input-pc-name')?.value.trim();
    const pcName = nameInput || (orderCustomer ? `${orderCustomer.name} PC` : `Sistem #${player.stats.pcsBuilt + 1}`);
    const pc = buildAssembledPC(pcName, activeParts, autoReport);
    soundEngine.biosPostOk();
    soundEngine.cashChime();
    ctx.onPcBuilt(pc, orderCustomer);
  });

  container.querySelector('#btn-nav-ws-pc')?.addEventListener('click', () => {
    ctx.onNavigateWholesale?.();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-reject-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (orderCustomer) {
        ctx.onRejectOrder?.(orderCustomer);
      }
    });
  });

  container.querySelector('#btn-build-save')?.addEventListener('click', () => {
    if (!report.compatible) {
      soundEngine.errorBuzz();
      return;
    }
    const nameInput = (container.querySelector('#input-pc-name') as HTMLInputElement).value.trim();
    const pcName = nameInput || 'Sistem';
    if (orderCustomer?.pcRequirement) {
      const ramSpec = activeParts.RAM ? getSpec(activeParts.RAM.specId) : null;
      if (report.benchmarkScore < orderCustomer.pcRequirement.minBenchmark) {
        soundEngine.errorBuzz();
        ctx.onToast(`Xal azdır (min ${orderCustomer.pcRequirement.minBenchmark})`, 'danger');
        return;
      }
      if ((ramSpec?.ramGb ?? 0) < orderCustomer.pcRequirement.minRamGb) {
        soundEngine.errorBuzz();
        ctx.onToast(`RAM azdır (min ${orderCustomer.pcRequirement.minRamGb}GB)`, 'danger');
        return;
      }
    }
    const pc = buildAssembledPC(pcName, activeParts, report);
    soundEngine.biosPostOk();
    soundEngine.cashChime();
    ctx.onPcBuilt(pc, orderCustomer);
  });
}

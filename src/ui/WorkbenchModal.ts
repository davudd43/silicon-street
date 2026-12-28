import { getSpec } from '../data/hardwareCatalog';
import {
  FAULT_LABELS_AZ,
  applyRepair,
  ensureDiagnosticState,
  estimateItemMarketValue,
  getDiscoveredFaults,
  getDisplaySpecName,
  inspectSiliconDie,
  probeRail,
  runStressTest,
  unscrewCorner,
} from '../systems/DiagnosticsSystem';
import { soundEngine } from '../audio/SoundEngine';
import { CustomerNPC, HardwareItem, PlayerState } from '../types/models';

export interface WorkbenchContext {
  item: HardwareItem;
  player: PlayerState;
  multipliers: Record<string, number>;
  customer?: CustomerNPC;
  onRefresh: () => void;
  onToast: (text: string, tone?: 'info' | 'ok' | 'danger') => void;
  onComplete: () => void;
  onOfferBuy?: (offer: number) => void;
  onDeliverRepair?: () => void;
  onReject?: () => void;
  onNavigateWholesale?: () => void;
}

export function renderWorkbenchModal(
  container: HTMLElement,
  ctx: WorkbenchContext
): void {
  const { item, player, multipliers, customer } = ctx;
  ensureDiagnosticState(item);

  const actualSpec = getSpec(item.specId);
  const shownSpec = getSpec(item.disguisedAsSpecId ?? item.specId);
  const allScrewsOpen = item.unscrewedScrews!.every(Boolean);
  const isFakeRevealed =
    Boolean(item.dieInspected && item.disguisedAsSpecId && item.disguisedAsSpecId !== item.specId);
  const discovered = getDiscoveredFaults(item);
  if (customer) {
    for (const f of discovered) {
      if (!customer.discoveredFaults.includes(f)) {
        customer.discoveredFaults.push(f);
      }
    }
  }

  const perceivedValue = estimateItemMarketValue(item, multipliers, false);
  const trueValue = estimateItemMarketValue(item, multipliers, true);
  const showTrueName = item.dieInspected || !item.disguisedAsSpecId;

  const series = item.stressTested
    ? (() => {
        const peak = item.stressTempPeak ?? 65;
        const post = item.stressPostPassed ?? true;
        return Array.from({ length: 12 }, (_, i) =>
          post ? Math.round(36 + (peak - 36) * Math.pow(i / 11, 0.7)) : 36 + (i % 3)
        );
      })()
    : [];

  container.innerHTML = `
    <div class="grid-2">
      <div class="box">
        <div class="box-title">1 · Çip Yoxlanışı</div>
        <div style="margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;">
          <strong class="mono">${getDisplaySpecName(item)}</strong>
          <span class="tag ${item.undocumented ? 'bad' : 'ok'}">${item.undocumented ? 'Sənədsiz' : `${item.condition}%`}</span>
        </div>
        <div class="pcb-board">
          <div class="pcb-shroud ${allScrewsOpen ? 'open' : ''}">
            ${['tl', 'tr', 'bl', 'br']
              .map((cls, idx) => {
                const rem = item.unscrewedScrews![idx];
                return `<button class="screw-btn ${cls} ${rem ? 'removed' : ''}" data-screw="${idx}">${rem ? '·' : '+'}</button>`;
              })
              .join('')}
            ${
              allScrewsOpen
                ? `<div class="silicon-die ${isFakeRevealed ? 'fake' : ''}">
                    <strong>${actualSpec.siliconDieCode ?? 'PCB'}</strong>
                    <span style="font-size:10px;color:${isFakeRevealed ? '#ff8a87' : '#2ea043'};">
                      ${isFakeRevealed ? `SAXTA (${actualSpec.name})` : 'ORİJİNAL'}
                    </span>
                  </div>`
                : `<span class="mono" style="color:#9aa7b6;font-size:11px;">Qapaq bağlıdır</span>`
            }
          </div>
        </div>
        <div style="margin-top:7px;display:flex;justify-content:space-between;align-items:center;">
          <button id="btn-open-cooler" ${allScrewsOpen ? 'disabled' : ''}>Qapağı aç</button>
          <span class="mono" style="font-size:11px;color:#9aa7b6;">Kod: ${shownSpec.siliconDieCode ?? 'STD'}</span>
        </div>
      </div>

      <div class="box">
        <div class="box-title">2 · Multimetr</div>
        <div class="rail-list">
          ${item
            .readings!.map(
              (r) => `
              <div class="rail-row ${r.probed ? (r.healthy ? 'ok' : 'bad') : ''}">
                <span>${r.label}</span>
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="mono">${r.probed ? `${r.voltage} · ${r.resistance}` : '--'}</span>
                  <button data-rail="${r.railId}" style="padding:2px 8px;font-size:11px;">Ölç</button>
                </div>
              </div>`
            )
            .join('')}
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="box">
        <div class="box-title">3 · Stress Test</div>
        <div class="chart-bar-row">
          ${
            series.length > 0
              ? series
                  .map((temp) => {
                    const h = Math.max(8, Math.min(100, temp));
                    const cls = temp >= 88 ? 'hot' : temp >= 74 ? 'warm' : '';
                    return `<div class="chart-bar ${cls}" style="height:${h}%" title="${temp}°C"></div>`;
                  })
                  .join('')
              : `<span class="mono" style="margin:auto;color:#6e7b8a;font-size:11px;">Yoxlanmayıb</span>`
          }
        </div>
        <div style="margin-top:7px;display:flex;justify-content:space-between;align-items:center;">
          <button class="btn-primary" id="btn-run-stress">Test et</button>
          <span class="mono" style="font-size:11px;">
            ${
              item.stressTested
                ? `${item.stressPostPassed ? 'POST OK' : 'POST XƏTA'} · ${item.stressTempPeak}°C · Art: ${item.stressArtifacts}`
                : ''
            }
          </span>
        </div>
      </div>

      <div class="box">
        <div class="box-title">4 · ${customer?.intent === 'REPAIR_JOB' ? `Müştəri Təmiri (+${customer.repairReward ?? 130} ₼)` : customer ? 'Alış Qərarı' : 'Təmir'}</div>
        <div style="margin-bottom:8px;display:flex;flex-wrap:wrap;gap:4px;align-items:center;">
          <strong class="mono" style="margin-right:4px;">${showTrueName ? actualSpec.name : getDisplaySpecName(item)}</strong>
          ${
            item.fault === 'NONE' && (item.isTested || customer?.intent === 'REPAIR_JOB')
              ? `<span class="tag ok">Tam Sağlam</span>`
              : discovered.length > 0
                ? discovered.map((f) => `<span class="tag bad">${FAULT_LABELS_AZ[f]}</span>`).join('')
                : `<span class="tag ${item.isTested || item.dieInspected || item.railsProbed ? 'ok' : 'warn'}">${item.isTested || item.dieInspected || item.railsProbed ? 'Təmiz' : 'Yoxlanmayıb'}</span>`
          }
        </div>

        ${
          customer && customer.intent !== 'REPAIR_JOB'
            ? `<div style="display:flex;flex-direction:column;gap:8px;">
                <div class="mono" style="display:flex;justify-content:space-between;font-size:12px;">
                  <span>İstəyir: <strong>${customer.askingPrice} ₼</strong></span>
                  <span>Dəyəri: <strong>${discovered.includes('FAKE_SILICON_DIE') ? trueValue : perceivedValue} ₼</strong></span>
                </div>
                <div style="display:flex;gap:6px;">
                  <input id="input-offer-price" type="number" min="10" max="5000" value="${Math.max(25, Math.round((customer.askingPrice ?? 100) * (1 - discovered.length * 0.16)))}" style="width:96px;padding:5px 8px;" class="mono" />
                  <button class="btn-success" id="btn-offer-buy" style="flex:1;">Al</button>
                  <button class="btn-danger" id="btn-reject-cust">Rədd et</button>
                </div>
              </div>`
            : `<div style="display:flex;flex-wrap:wrap;gap:6px;">
                <button id="btn-rep-paste" class="${discovered.includes('DRY_PASTE') ? 'btn-primary' : ''}">Pasta (${player.supplies.thermalPaste})</button>
                <button id="btn-rep-cap" class="${discovered.includes('BLOWN_CAPACITOR') ? 'btn-primary' : ''}">Kondensator (${player.supplies.capacitors})</button>
                <button id="btn-rep-vrm" class="${discovered.includes('BURNT_VRM') ? 'btn-primary' : ''}">MOSFET (${player.supplies.mosfets})</button>
                <button id="btn-rep-vram" class="${discovered.includes('DEGRADED_VRAM') ? 'btn-primary' : ''}">VRAM (${player.supplies.mosfets})</button>
                <button id="btn-rep-bios" class="${discovered.includes('CORRUPT_BIOS') || discovered.includes('FAKE_SILICON_DIE') ? 'btn-primary' : ''}">BIOS Yaz (Pulsuz)</button>
                ${
                  item.fault === 'FAKE_SILICON_DIE' && item.dieInspected
                    ? `<button class="btn-danger" id="btn-rep-truebios">Əsl BIOS (${actualSpec.name})</button>`
                    : ''
                }
              </div>
              ${
                customer?.intent === 'REPAIR_JOB'
                  ? `<div style="display:flex;gap:6px;margin-top:8px;">
                      <button class="btn-success" id="btn-deliver-repair" ${item.fault !== 'NONE' ? 'disabled' : ''} style="flex:1;">
                        Təhvil Ver (+${customer.repairReward ?? 130} ₼)
                      </button>
                      <button class="btn-danger" id="btn-reject-cust">İmtina</button>
                    </div>`
                  : ''
              }
              <div style="margin-top:8px;">
                <button id="btn-nav-ws-wb" style="width:100%;font-size:11.5px;border-color:var(--accent-info);color:#93c5fd;">
                  Pasta / Kondensator / MOSFET al → Topdan Anbara yol göstər
                </button>
              </div>`
        }
      </div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-screw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.screw);
      soundEngine.screwTurn();
      const opened = unscrewCorner(item, idx);
      if (opened) {
        const res = inspectSiliconDie(item);
        player.stats.inspectedCount += 1;
        if (res.isFake) {
          player.stats.fakesCaught += 1;
          soundEngine.raidAlert();
          ctx.onToast(`Saxta çip: əslində ${actualSpec.name}!`, 'danger');
        } else {
          ctx.onToast(res.pasteDry ? 'Termopasta quruyub.' : 'Çip orijinaldır.', 'ok');
        }
      }
      ctx.onRefresh();
    });
  });

  container.querySelector('#btn-open-cooler')?.addEventListener('click', () => {
    soundEngine.screwTurn();
    const res = inspectSiliconDie(item);
    player.stats.inspectedCount += 1;
    if (res.isFake) {
      player.stats.fakesCaught += 1;
      soundEngine.raidAlert();
      ctx.onToast(`Saxta çip: əslində ${actualSpec.name}!`, 'danger');
    } else {
      ctx.onToast(res.pasteDry ? 'Termopasta quruyub.' : 'Çip orijinaldır.', 'ok');
    }
    ctx.onRefresh();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-rail]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const reading = probeRail(item, btn.dataset.rail ?? '');
      if (!reading) return;
      if (reading.healthy) {
        soundEngine.probeOk();
      } else {
        soundEngine.probeShort();
        ctx.onToast(`${reading.label}: nasazlıq tapıldı.`, 'danger');
      }
      ctx.onRefresh();
    });
  });

  container.querySelector('#btn-run-stress')?.addEventListener('click', () => {
    soundEngine.fanSpinUp();
    const res = runStressTest(item);
    player.stats.inspectedCount += 1;
    if (res.postPassed) {
      soundEngine.biosPostOk();
    } else {
      soundEngine.biosPostFail();
      ctx.onToast('POST keçmədi!', 'danger');
    }
    ctx.onRefresh();
  });

  const bindRepair = (sel: string, action: Parameters<typeof applyRepair>[1]) => {
    container.querySelector(sel)?.addEventListener('click', () => {
      const res = applyRepair(item, action, player.supplies);
      if (res.ok) {
        soundEngine.solderSizzle();
        player.stats.repairedCount += 1;
        ctx.onToast(res.message, 'ok');
      } else {
        soundEngine.errorBuzz();
        ctx.onToast(res.message, 'danger');
      }
      ctx.onRefresh();
    });
  };
  bindRepair('#btn-rep-paste', 'REPASTE');
  bindRepair('#btn-rep-cap', 'SOLDER_CAP');
  bindRepair('#btn-rep-vrm', 'SOLDER_VRM');
  bindRepair('#btn-rep-vram', 'REPAIR_VRAM');
  bindRepair('#btn-rep-bios', 'FLASH_BIOS');
  bindRepair('#btn-rep-truebios', 'REVEAL_TRUE_BIOS');

  container.querySelector('#btn-offer-buy')?.addEventListener('click', () => {
    const val = Number((container.querySelector('#input-offer-price') as HTMLInputElement).value);
    ctx.onOfferBuy?.(Math.max(10, Math.round(val)));
  });

  container.querySelector('#btn-deliver-repair')?.addEventListener('click', () => {
    ctx.onDeliverRepair?.();
  });

  container.querySelector('#btn-reject-cust')?.addEventListener('click', () => {
    ctx.onReject?.();
  });

  container.querySelector('#btn-nav-ws-wb')?.addEventListener('click', () => {
    ctx.onNavigateWholesale?.();
  });
}

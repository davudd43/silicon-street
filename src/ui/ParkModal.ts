import { ParkActivityId, PlayerState } from '../types/models';
import { soundEngine } from '../audio/SoundEngine';

export interface ParkModalCallbacks {
  onSpend: (amount: number, reason: string) => boolean;
  onReward: (cash: number, rep: number, message: string) => void;
  onSpeedBoost: (multiplier: number, durationSec: number, label: string) => void;
  onRefreshHud: () => void;
  onSwitchActivity: (id: ParkActivityId) => void;
}

const PARK_TABS: Array<{ id: ParkActivityId; name: string; price: string }> = [
  { id: 'wheel', name: 'Bəxt Çarxı', price: '150 ₼' },
  { id: 'arcade', name: 'Retro Arkada', price: '80 ₼' },
  { id: 'cafe', name: 'Kafe & Çay', price: '60+ ₼' },
  { id: 'shoot', name: 'Hədəf Tir', price: '100 ₼' },
];

const WHEEL_SEGMENTS: Array<{ label: string; color: string; cash: number; rep: number }> = [
  { label: '0 ₼', color: '#262d36', cash: 0, rep: 0 },
  { label: '250 ₼', color: '#2ea043', cash: 250, rep: 0 },
  { label: '50 ₼', color: '#3b4958', cash: 50, rep: 0 },
  { label: '900 ₼', color: '#d9822b', cash: 900, rep: 3 },
  { label: 'BOŞ', color: '#262d36', cash: 0, rep: 0 },
  { label: '+4 ETB', color: '#2f6fad', cash: 0, rep: 4 },
  { label: '100 ₼', color: '#3b4958', cash: 100, rep: 0 },
  { label: '500 ₼', color: '#2ea043', cash: 500, rep: 1 },
];

export function renderParkModal(
  container: HTMLElement,
  activeId: ParkActivityId,
  player: PlayerState,
  callbacks: ParkModalCallbacks
): () => void {
  const cleanups: Array<() => void> = [];
  const dispose = () => {
    for (const fn of cleanups) fn();
    cleanups.length = 0;
  };

  const tabsHtml = PARK_TABS.map(
    (t) => `
      <button type="button" class="park-tab-btn ${t.id === activeId ? 'active' : ''}" data-park-tab="${t.id}">
        <span>${t.name}</span>
        <span class="mono" style="color:var(--accent-copper);">${t.price}</span>
      </button>
    `
  ).join('');

  container.innerHTML = `
    <div class="park-grid">${tabsHtml}</div>
    <div class="box" style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;padding:7px 10px;">
      <span style="font-size:11px;color:var(--text-secondary);">Kassa</span>
      <strong class="mono" id="park-cash-val" style="color:var(--accent-green);">${player.cash.toLocaleString('en-US')} ₼</strong>
    </div>
    <div class="box" id="park-activity-host" style="margin-top:8px;"></div>
  `;

  const updateCashReadout = () => {
    const el = container.querySelector('#park-cash-val');
    if (el) el.textContent = `${player.cash.toLocaleString('en-US')} ₼`;
  };

  container.querySelectorAll<HTMLButtonElement>('[data-park-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.parkTab as ParkActivityId;
      if (next !== activeId) {
        soundEngine.click();
        callbacks.onSwitchActivity(next);
      }
    });
  });

  const host = container.querySelector<HTMLElement>('#park-activity-host')!;

  if (activeId === 'wheel') {
    const sliceDeg = 360 / WHEEL_SEGMENTS.length;
    const svgSlices = WHEEL_SEGMENTS.map((seg, i) => {
      const start = (i * sliceDeg - 90) * (Math.PI / 180);
      const end = ((i + 1) * sliceDeg - 90) * (Math.PI / 180);
      const x1 = 110 + 104 * Math.cos(start);
      const y1 = 110 + 104 * Math.sin(start);
      const x2 = 110 + 104 * Math.cos(end);
      const y2 = 110 + 104 * Math.sin(end);
      const mid = ((i + 0.5) * sliceDeg - 90) * (Math.PI / 180);
      const tx = 110 + 68 * Math.cos(mid);
      const ty = 110 + 68 * Math.sin(mid);
      const rot = (i + 0.5) * sliceDeg;
      return `
        <path d="M110,110 L${x1.toFixed(1)},${y1.toFixed(1)} A104,104 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${seg.color}" stroke="#0b0e12" stroke-width="2"/>
        <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="#f8fafc" font-size="11" font-weight="700" font-family="monospace" text-anchor="middle" dominant-baseline="middle" transform="rotate(${rot}, ${tx.toFixed(1)}, ${ty.toFixed(1)})">${seg.label}</text>
      `;
    }).join('');

    host.innerHTML = `
      <div class="box-title">Bəxt Çarxı · 150 ₼</div>
      <div class="park-wheel-wrap">
        <div class="park-wheel-stage">
          <div class="park-wheel-pointer"></div>
          <svg viewBox="0 0 220 220" class="park-wheel-svg" id="park-wheel-svg">
            ${svgSlices}
            <circle cx="110" cy="110" r="18" fill="#141920" stroke="#f2cc72" stroke-width="2"/>
          </svg>
        </div>
        <div id="wheel-result" class="mono" style="min-height:18px;font-size:12px;color:#cbd5e1;"></div>
        <button class="btn-primary" id="btn-spin-wheel" ${player.cash < 150 ? 'disabled' : ''} style="padding:8px 18px;">
          Fırlat (150 ₼)
        </button>
      </div>
    `;

    let spinning = false;
    let totalRot = 0;
    const svgEl = host.querySelector<SVGElement>('#park-wheel-svg')!;
    const resEl = host.querySelector<HTMLElement>('#wheel-result')!;
    const btn = host.querySelector<HTMLButtonElement>('#btn-spin-wheel')!;
    let spinTimeout: number | null = null;
    cleanups.push(() => {
      if (spinTimeout !== null) window.clearTimeout(spinTimeout);
    });

    btn.addEventListener('click', () => {
      if (spinning) return;
      if (!callbacks.onSpend(150, 'Bəxt Çarxı')) return;
      updateCashReadout();
      spinning = true;
      btn.disabled = true;
      resEl.textContent = 'Fırlanır...';
      soundEngine.tick();

      const winIdx = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
      const targetAngle = 360 - (winIdx + 0.5) * sliceDeg;
      const currentMod = totalRot % 360;
      const delta = 1440 + ((targetAngle - currentMod + 360) % 360);
      totalRot += delta;
      svgEl.style.transform = `rotate(${totalRot}deg)`;

      spinTimeout = window.setTimeout(() => {
        const seg = WHEEL_SEGMENTS[winIdx];
        if (seg.cash > 0 || seg.rep > 0) {
          soundEngine.parkWin();
          const msg =
            seg.cash > 0 && seg.rep > 0
              ? `Çarx: +${seg.cash} ₼, +${seg.rep} Etibar!`
              : seg.cash > 0
                ? `Çarx: +${seg.cash} ₼!`
                : `Çarx: +${seg.rep} Etibar!`;
          resEl.style.color = '#7ee787';
          resEl.textContent = msg;
          callbacks.onReward(seg.cash, seg.rep, msg);
        } else {
          soundEngine.errorBuzz();
          resEl.style.color = '#ff8a87';
          resEl.textContent = 'Bu dəfə boş düşdü.';
        }
        spinning = false;
        btn.disabled = player.cash < 150;
        updateCashReadout();
        callbacks.onRefreshHud();
      }, 1900);
    });
  } else if (activeId === 'arcade') {
    host.innerHTML = `
      <div class="box-title" style="display:flex;justify-content:space-between;">
        <span>Retro Arkada · 80 ₼</span>
        <span class="mono" id="arc-meta">Xal: 0 · 10.0s</span>
      </div>
      <div style="font-size:11px;color:var(--text-secondary);margin-bottom:6px;">Yanan xanalara tez vur. Yaşıl = +1, Qızılı = +2 (hər xal 30 ₼).</div>
      <div class="arcade-grid" id="arcade-grid">
        ${Array.from({ length: 9 }, (_, i) => `<button type="button" class="arcade-cell" data-cell="${i}">·</button>`).join('')}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
        <span class="mono" id="arc-res" style="font-size:12px;color:#cbd5e1;"></span>
        <button class="btn-primary" id="btn-arc-start" ${player.cash < 80 ? 'disabled' : ''}>Oyna (80 ₼)</button>
      </div>
    `;

    let running = false;
    let score = 0;
    let litIdx = -1;
    let isBonus = false;
    let timeLeft = 10;
    let tickInt: number | null = null;
    let hopInt: number | null = null;

    const metaEl = host.querySelector<HTMLElement>('#arc-meta')!;
    const resEl = host.querySelector<HTMLElement>('#arc-res')!;
    const startBtn = host.querySelector<HTMLButtonElement>('#btn-arc-start')!;
    const cells = Array.from(host.querySelectorAll<HTMLButtonElement>('.arcade-cell'));

    const stopTimers = () => {
      if (tickInt !== null) window.clearInterval(tickInt);
      if (hopInt !== null) window.clearInterval(hopInt);
      tickInt = null;
      hopInt = null;
    };
    cleanups.push(stopTimers);

    const paint = () => {
      cells.forEach((c, idx) => {
        c.classList.remove('lit', 'bonus');
        if (idx === litIdx) {
          c.classList.add(isBonus ? 'bonus' : 'lit');
          c.textContent = isBonus ? '+2' : '+1';
        } else {
          c.textContent = '·';
        }
      });
      metaEl.textContent = `Xal: ${score} · ${Math.max(0, timeLeft).toFixed(1)}s`;
    };

    const pickNext = () => {
      let n = Math.floor(Math.random() * 9);
      if (n === litIdx) n = (n + 1) % 9;
      litIdx = n;
      isBonus = Math.random() < 0.24;
      paint();
    };

    const finishGame = () => {
      running = false;
      stopTimers();
      litIdx = -1;
      paint();
      const prize = Math.max(0, score * 30);
      const rep = score >= 10 ? 3 : score >= 7 ? 1 : 0;
      if (prize > 0) {
        soundEngine.parkWin();
        const msg = `Arkada: ${score} xal → +${prize} ₼${rep ? `, +${rep} Etibar` : ''}`;
        resEl.style.color = '#7ee787';
        resEl.textContent = msg;
        callbacks.onReward(prize, rep, msg);
      } else {
        soundEngine.errorBuzz();
        resEl.style.color = '#ff8a87';
        resEl.textContent = `Arkada bitdi: 0 xal.`;
      }
      startBtn.disabled = player.cash < 80;
      updateCashReadout();
      callbacks.onRefreshHud();
    };

    cells.forEach((cell) => {
      cell.addEventListener('click', () => {
        if (!running) return;
        const idx = Number(cell.dataset.cell ?? -1);
        if (idx === litIdx) {
          score += isBonus ? 2 : 1;
          soundEngine.tick();
          pickNext();
        } else {
          score = Math.max(0, score - 1);
          soundEngine.errorBuzz();
          paint();
        }
      });
    });

    startBtn.addEventListener('click', () => {
      if (running) return;
      if (!callbacks.onSpend(80, 'Retro Arkada')) return;
      updateCashReadout();
      running = true;
      score = 0;
      timeLeft = 10;
      resEl.textContent = '';
      startBtn.disabled = true;
      pickNext();
      hopInt = window.setInterval(() => {
        if (running) pickNext();
      }, 880);
      tickInt = window.setInterval(() => {
        timeLeft -= 0.1;
        if (timeLeft <= 0) {
          finishGame();
        } else {
          metaEl.textContent = `Xal: ${score} · ${timeLeft.toFixed(1)}s`;
        }
      }, 100);
    });
  } else if (activeId === 'cafe') {
    const items = [
      { id: 'tea', name: 'Pürrəngi Çay', price: 60, rep: 2, mult: 1.35, sec: 45, note: '+35% sürət (45s) · +2 Etibar' },
      { id: 'esp', name: 'İkiqat Espresso', price: 120, rep: 3, mult: 1.55, sec: 90, note: '+55% sürət (90s) · +3 Etibar' },
      { id: 'menu', name: 'Park Menyusu', price: 200, rep: 6, mult: 1.55, sec: 90, note: '+55% sürət (90s) · +6 Etibar' },
    ];
    host.innerHTML = `
      <div class="box-title">Park Kafesi & Çayxana</div>
      <div style="display:flex;flex-direction:column;gap:7px;">
        ${items
          .map(
            (it) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid var(--border-subtle);background:#141920;">
            <div>
              <strong>${it.name}</strong>
              <div style="font-size:11px;color:var(--text-secondary);">${it.note}</div>
            </div>
            <button class="btn-success" data-cafe="${it.id}" ${player.cash < it.price ? 'disabled' : ''} style="padding:5px 12px;font-size:11px;">${it.price} ₼</button>
          </div>
        `
          )
          .join('')}
      </div>
      <div id="cafe-res" class="mono" style="margin-top:8px;min-height:16px;font-size:12px;color:#7ee787;"></div>
    `;
    const resEl = host.querySelector<HTMLElement>('#cafe-res')!;
    host.querySelectorAll<HTMLButtonElement>('[data-cafe]').forEach((b) => {
      b.addEventListener('click', () => {
        const it = items.find((x) => x.id === b.dataset.cafe);
        if (!it) return;
        if (!callbacks.onSpend(it.price, it.name)) return;
        soundEngine.parkWin();
        callbacks.onReward(0, it.rep, `${it.name}: +${it.rep} Etibar, sürət +${Math.round((it.mult - 1) * 100)}%`);
        callbacks.onSpeedBoost(it.mult, it.sec, it.name);
        resEl.textContent = `${it.name} alındı!`;
        updateCashReadout();
        host.querySelectorAll<HTMLButtonElement>('[data-cafe]').forEach((btn) => {
          const ref = items.find((x) => x.id === btn.dataset.cafe);
          if (ref) btn.disabled = player.cash < ref.price;
        });
        callbacks.onRefreshHud();
      });
    });
  } else {
    // SHOOT (Hədəf Tir) — 5 shots timing bar
    host.innerHTML = `
      <div class="box-title" style="display:flex;justify-content:space-between;">
        <span>Hədəf Tir · 100 ₼</span>
        <span class="mono" id="shoot-meta">Atış: 0/5 · Cəm: 0 ₼</span>
      </div>
      <div style="font-size:11px;color:var(--text-secondary);">Xətti ortada dayandır: Sarı = 250 ₼ · Yaşıl = 120 ₼ · Mis = 50 ₼</div>
      <div class="shoot-track">
        <div class="shoot-zone-outer"></div>
        <div class="shoot-zone-inner"></div>
        <div class="shoot-zone-bull"></div>
        <div class="shoot-cursor" id="shoot-cursor" style="left:5%;"></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="mono" id="shoot-res" style="font-size:12px;color:#cbd5e1;"></span>
        <button class="btn-primary" id="btn-shoot-action" ${player.cash < 100 ? 'disabled' : ''}>Başla (100 ₼)</button>
      </div>
    `;

    let active = false;
    let shots = 0;
    let bulls = 0;
    let earned = 0;
    let pos = 5;
    let dir = 1;
    let rafId = 0;
    let lastTs = 0;

    const metaEl = host.querySelector<HTMLElement>('#shoot-meta')!;
    const resEl = host.querySelector<HTMLElement>('#shoot-res')!;
    const cursorEl = host.querySelector<HTMLElement>('#shoot-cursor')!;
    const btn = host.querySelector<HTMLButtonElement>('#btn-shoot-action')!;

    cleanups.push(() => {
      if (rafId) cancelAnimationFrame(rafId);
      active = false;
    });

    const step = (ts: number) => {
      if (!active) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      const speed = 78 + shots * 16;
      pos += dir * speed * dt;
      if (pos >= 97) {
        pos = 97;
        dir = -1;
      } else if (pos <= 3) {
        pos = 3;
        dir = 1;
      }
      cursorEl.style.left = `${pos.toFixed(1)}%`;
      rafId = requestAnimationFrame(step);
    };

    btn.addEventListener('click', () => {
      if (!active) {
        if (!callbacks.onSpend(100, 'Hədəf Tir')) return;
        updateCashReadout();
        active = true;
        shots = 0;
        bulls = 0;
        earned = 0;
        pos = 5;
        dir = 1;
        lastTs = 0;
        metaEl.textContent = `Atış: 0/5 · Cəm: 0 ₼`;
        resEl.textContent = '';
        btn.textContent = 'AT!';
        rafId = requestAnimationFrame(step);
        return;
      }

      // Take shot
      shots += 1;
      const dist = Math.abs(pos - 50);
      let gain = 0;
      if (dist <= 2.2) {
        gain = 250;
        bulls += 1;
        soundEngine.parkWin();
      } else if (dist <= 6.5) {
        gain = 120;
        soundEngine.cashChime();
      } else if (dist <= 16.5) {
        gain = 50;
        soundEngine.tick();
      } else {
        soundEngine.errorBuzz();
      }
      earned += gain;
      metaEl.textContent = `Atış: ${shots}/5 · Cəm: ${earned} ₼`;
      resEl.style.color = gain > 0 ? '#7ee787' : '#ff8a87';
      resEl.textContent = gain === 250 ? 'Mərkəz! +250 ₼' : gain > 0 ? `+${gain} ₼` : 'Qaçırdın!';

      if (shots >= 5) {
        active = false;
        if (rafId) cancelAnimationFrame(rafId);
        const rep = bulls >= 2 ? 3 : earned >= 300 ? 1 : 0;
        if (earned > 0 || rep > 0) {
          callbacks.onReward(earned, rep, `Tir bitdi: +${earned} ₼${rep ? `, +${rep} Etibar` : ''}`);
        }
        btn.textContent = 'Yenə Oyna (100 ₼)';
        btn.disabled = player.cash < 100;
        updateCashReadout();
        callbacks.onRefreshHud();
      }
    });
  }

  return dispose;
}

/*
 * Home Heating Control Card
 * Zonenkarte für die Integration "Home Heating Control" (Home Assistant).
 * Keine Abhängigkeiten, keine Build-Schritte: eine einzelne Datei.
 */

const CARD_VERSION = "0.5.3"; // x-release-please-version

const MIN_DEFAULT = 5;
const MAX_DEFAULT = 30;
const STEP = 0.5;
const SET_TIMEOUT_MS = 15000;
const LONG_PRESS_MS = 550;
const ARC_START = 135;
const ARC_SWEEP = 270;
const TICKS = 90; // Rändelstriche im Dial-Stil

const REASON_TEXT = {
  zone_disabled: "Zone aus",
  zone_frost_protection: "Zone aus, Frostschutz",
  party: "Party",
  window_open: "Fenster offen",
  heating_disabled: "Heizung aus",
  frost_protection: "Frostschutz",
  eco_forced: "ECO erzwungen",
  away_eco: "Niemand zu Hause, ECO",
  schedule_comfort: "Zeitplan an, Komfort",
  comfort_forced: "Komfort dauerhaft",
  bed_eco: "Bett belegt, ECO",
  preheat: "Vorheizen",
  schedule_off_eco: "Zeitplan aus, ECO",
  manual_override: "Handverstellung",
};

const ECO_REASONS = new Set([
  "away_eco",
  "bed_eco",
  "schedule_off_eco",
  "eco_forced",
  "frost_protection",
  "zone_frost_protection",
]);

const STYLE = `
  :host { display: block; }
  ha-card { padding: 16px; display: flex; flex-direction: column; gap: 14px; overflow: hidden; position: relative; }
  ha-card.bare { padding-top: 12px; }
  ha-card.bare .head { position: absolute; top: 8px; right: 8px; z-index: 2; }
  .head { display: flex; align-items: center; justify-content: space-between; gap: 8px; user-select: none; -webkit-user-select: none; }
  .head .titles { cursor: pointer; min-width: 0; flex: 1; }
  .name { font-size: 16px; font-weight: 500; margin: 0; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sub { font-size: 12px; margin: 2px 0 0; color: var(--secondary-text-color); }
  .iconbtn { background: none; border: none; cursor: pointer; color: var(--secondary-text-color); padding: 6px; border-radius: 50%; display: inline-flex; }
  .iconbtn:hover { background: var(--secondary-background-color); }
  .badge { font-size: 12px; padding: 4px 10px; border-radius: 999px; background: var(--secondary-background-color); color: var(--primary-text-color); white-space: nowrap; }
  .badge.heat { background: rgba(255,152,0,.18); color: var(--hhc-heat, #ff9800); }
  .badge.eco { background: rgba(33,150,243,.16); color: var(--info-color, #2196f3); }
  .badge.warn { background: rgba(244,67,54,.16); color: var(--error-color, #f44336); }
  .dialwrap { position: relative; width: 100%; max-width: 260px; margin: 0 auto; touch-action: none; }
  svg { width: 100%; height: auto; display: block; touch-action: none; }
  .track { stroke: var(--divider-color, #ddd); fill: none; stroke-width: 12; stroke-linecap: round; }
  .val { fill: none; stroke-width: 12; stroke-linecap: round; transition: stroke .3s; }
  .knob { fill: var(--card-background-color, #fff); stroke-width: 4; cursor: grab; }
  .room { stroke: var(--primary-text-color); stroke-width: 3; stroke-linecap: round; }
  .center { position: absolute; left: 0; right: 0; top: 56.1%; transform: translateY(-50%); display: flex; flex-direction: column; align-items: center; pointer-events: none; text-align: center; }
  .pm { position: absolute; left: 50%; top: 86.6%; transform: translate(-50%, -50%); display: flex; gap: 12px; }
  .pm .round { width: 38px; height: 38px; background: var(--card-background-color); }
  .target { font-size: 44px; font-weight: 500; line-height: 1; color: var(--primary-text-color); }
  .target.pending { color: var(--primary-color); }
  .small { font-size: 12px; color: var(--secondary-text-color); margin-top: 4px; }
  .controls { display: flex; align-items: center; justify-content: center; gap: 12px; }
  .round { width: 40px; height: 40px; border-radius: 50%; border: 1px solid var(--divider-color); background: none; color: var(--primary-text-color); font-size: 22px; cursor: pointer; }
  .round:hover { background: var(--secondary-background-color); }
  .apply { padding: 8px 16px; border-radius: 999px; border: none; background: var(--primary-color); color: var(--text-primary-color, #fff); font-size: 14px; cursor: pointer; }
  .cancel { padding: 8px 12px; border-radius: 999px; border: 1px solid var(--divider-color); background: none; color: var(--primary-text-color); font-size: 14px; cursor: pointer; }
  .hint { font-size: 11px; color: var(--secondary-text-color); text-align: center; }
  .hint:empty, .controls:empty, #chips:empty, #offset:empty, #trvs:empty { display: none; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip { font-size: 13px; padding: 6px 12px; border-radius: 999px; border: 1px solid var(--divider-color); background: none; color: var(--primary-text-color); cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
  .chip.on { background: rgba(255,152,0,.18); border-color: rgba(255,152,0,.5); color: var(--hhc-heat, #ff9800); }
  .chip.eco.on { background: rgba(33,150,243,.16); border-color: rgba(33,150,243,.5); color: var(--info-color, #2196f3); }
  .chip.info { cursor: default; }
  .stepper { display: flex; align-items: center; justify-content: space-between; background: var(--secondary-background-color); border-radius: 10px; padding: 8px 12px; font-size: 13px; }
  .stepper .lbl { color: var(--secondary-text-color); }
  .stepper .ctl { display: flex; align-items: center; gap: 10px; }
  .stepper button { width: 28px; height: 28px; border-radius: 50%; border: 1px solid var(--divider-color); background: none; color: var(--primary-text-color); cursor: pointer; font-size: 16px; }
  .trvs { display: flex; flex-direction: column; gap: 4px; font-size: 13px; }
  .trvs .r { display: flex; justify-content: space-between; color: var(--primary-text-color); cursor: pointer; }
  .trvs .r span:last-child { color: var(--secondary-text-color); }
  .foot { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; border-top: 1px solid var(--divider-color); padding-top: 12px; }
  .foot .k { font-size: 11px; color: var(--secondary-text-color); margin: 0; }
  .foot .v { font-size: 13px; margin: 2px 0 0; color: var(--primary-text-color); }
  .err { font-size: 13px; color: var(--error-color, #f44336); }

  /* ---- Stil "dial": Drehknopf mit Rändelring ---- */
  .dial .dialwrap { max-width: 300px; }
  .dial svg { overflow: visible; --c: var(--hhc-heat, #ff9800); }
  .dial .bezel { fill: url(#hhcbezel); stroke: #6a6a70; stroke-width: 1.2; }
  .dial .bezel-in { fill: none; stroke: #050506; stroke-width: 2; }
  .dial .face { fill: url(#hhcface); stroke: #000; stroke-width: 1.5; }
  .dial .tick { stroke: #55555a; stroke-width: 2; stroke-linecap: round; transition: stroke .25s; }
  .dial .tick.lit { stroke: var(--c); }
  .dial .halo { fill: none; stroke: var(--c); stroke-width: 7; opacity: .32; filter: blur(5px); transition: stroke .3s; }
  .dial .track { stroke: none; }
  .dial .val { stroke-width: 2.4; filter: drop-shadow(0 0 3px var(--c)); }
  .dial .knob { fill: var(--c); stroke: #0b0b0c; stroke-width: 1.5; }
  .dial .room { stroke: #e8e8e8; stroke-width: 2.4; }
  .dial .center { top: 51%; }
  .dial .set { font-size: 11px; letter-spacing: .24em; color: var(--c); margin-bottom: 4px; }
  .dial .target { color: #f2f2f2; font-size: 46px; font-weight: 400; }
  .dial .target.pending { color: #64b5f6; }
  .dial .small { color: #9a9a9e; }
  .dial .hrs { position: absolute; left: 0; right: 0; top: 83%; text-align: center; font-size: 10.5px; color: #75757a; pointer-events: none; }
  .dial .icons .ic { display: inline-flex; align-items: center; gap: 3px; }
  .dial .icons .ic small { font-size: 10.5px; color: var(--c); }
  .dial .chips { justify-content: center; }
  .foot [data-info] { cursor: pointer; }
  .dial .state { position: absolute; left: 20%; right: 20%; top: 25%; text-align: center; font-size: 11px; line-height: 1.2; color: #8f8f94; pointer-events: none; }
  .dial .icons { position: absolute; left: 0; right: 0; top: 73%; display: flex; justify-content: center; gap: 8px; pointer-events: none; color: #9a9a9e; --mdc-icon-size: 18px; }
  .dial .icons .heat { color: var(--hhc-heat, #ff9800); }
  .dial .icons .flame { color: #ff5722; filter: drop-shadow(0 0 4px rgba(255,87,34,.7)); }
  .dial .icons .eco { color: var(--info-color, #2196f3); }
  .dial .icons .off { color: #4a4a4e; }
  .dial .icons .on { color: var(--c); }
  .dial .icons .warn { color: var(--error-color, #f44336); }
`;

function fmtTemp(v) {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return "–";
  return `${Number(v).toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}°`;
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function polar(cx, cy, r, deg) {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx, cy, r, fromDeg, sweepDeg) {
  const [x1, y1] = polar(cx, cy, r, fromDeg);
  const [x2, y2] = polar(cx, cy, r, fromDeg + sweepDeg);
  const large = sweepDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

/* ------------------------------------------------------------------------------------------
 * Gemeinsame Entitätssuche
 * ---------------------------------------------------------------------------------------- */

function zoneEntities(hass, decisionId) {
  const own = hass.entities && hass.entities[decisionId];
  const out = {};
  if (!own || !own.device_id) return out;
  for (const e of Object.values(hass.entities)) {
    if (e.device_id === own.device_id && e.translation_key) out[e.translation_key] = e.entity_id;
  }
  return out;
}

function globalEntities(hass, platform) {
  const out = {};
  for (const e of Object.values(hass.entities || {})) {
    if (e.platform === platform && e.translation_key) {
      const domain = e.entity_id.split(".")[0];
      out[`${domain}.${e.translation_key}`] = e.entity_id;
    }
  }
  return out;
}

/* ------------------------------------------------------------------------------------------
 * Popup für die globalen Modi (langer Druck auf den Kartenkopf)
 * ---------------------------------------------------------------------------------------- */

const MODES_STYLE = `
  :host { position: fixed; inset: 0; z-index: 9; display: flex; align-items: center; justify-content: center; }
  .scrim { position: absolute; inset: 0; background: rgba(0,0,0,.5); }
  .panel { position: relative; width: min(440px, calc(100vw - 24px)); max-height: calc(100vh - 48px); overflow: auto; background: var(--card-background-color, #fff); color: var(--primary-text-color, #222); border-radius: 16px; padding: 18px; font-family: var(--paper-font-body1_-_font-family, inherit); display: flex; flex-direction: column; gap: 14px; }
  h2 { margin: 0; font-size: 18px; font-weight: 500; display: flex; justify-content: space-between; align-items: center; position: sticky; top: -18px; margin-top: -18px; padding: 18px 0 10px; background: var(--card-background-color, #fff); z-index: 1; }
  .mode { border: 1px solid var(--divider-color); border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; }
  .mode.on { border-color: rgba(255,152,0,.5); background: rgba(255,152,0,.08); }
  .mode.eco.on { border-color: rgba(33,150,243,.5); background: rgba(33,150,243,.08); }
  .mode.party.on { border-color: rgba(156,39,176,.5); background: rgba(156,39,176,.08); }
  .mh { display: flex; align-items: center; gap: 10px; font-size: 15px; font-weight: 500; }
  .mh .grow { flex: 1; }
  .sw { width: 46px; height: 26px; border-radius: 13px; border: none; background: var(--divider-color); position: relative; cursor: pointer; padding: 0; transition: background .2s; }
  .sw::after { content: ""; position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: transform .2s; }
  .sw.on { background: var(--hhc-heat, #ff9800); }
  .eco .sw.on { background: var(--info-color, #2196f3); }
  .party .sw.on { background: #9c27b0; }
  .sw.on::after { transform: translateX(20px); }
  h3 { margin: 4px 0 0; font-size: 13px; font-weight: 500; color: var(--secondary-text-color); }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .tile { border: 1px solid var(--divider-color); border-radius: 12px; padding: 12px 6px; background: none; color: inherit; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 12px; }
  .tile.on { background: rgba(255,152,0,.18); border-color: rgba(255,152,0,.5); }
  .tile.eco.on { background: rgba(33,150,243,.16); border-color: rgba(33,150,243,.5); }
  .tile.party.on { background: rgba(156,39,176,.16); border-color: rgba(156,39,176,.5); }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 14px; }
  .row .lbl { color: var(--secondary-text-color); font-size: 13px; }
  input { font: inherit; color: inherit; background: var(--secondary-background-color); border: 1px solid var(--divider-color); border-radius: 8px; padding: 6px 8px; max-width: 200px; }
  .dtbox { display: inline-flex; align-items: center; gap: 8px; position: relative; }
  .dtbox .none { font-size: 12px; color: var(--secondary-text-color); font-style: italic; }
  input.empty { color: var(--disabled-text-color, #8a8a8a); opacity: .55; }
  .step { display: flex; align-items: center; gap: 8px; }
  .step button { width: 28px; height: 28px; border-radius: 50%; border: 1px solid var(--divider-color); background: none; color: inherit; cursor: pointer; }
  .x { background: none; border: none; color: inherit; cursor: pointer; font-size: 22px; line-height: 1; padding: 4px 8px; }
`;

class HhcModesDialog extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._hass = null;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.isConnected) return;
    // Nur neu zeichnen, wenn sich ein globaler Zustand geändert hat (sonst gehen Eingaben verloren).
    const sig = this._signature();
    if (sig === this._sig) return;
    this._sig = sig;
    this._render();
  }

  _signature() {
    return Object.values(this._ids || {})
      .map((id) => (this._hass.states[id] ? `${id}:${this._hass.states[id].last_updated}` : ""))
      .join("|");
  }

  open(hass) {
    this._hass = hass;
    this._ids = globalEntities(hass, "home_heating_control");
    this._sig = this._signature();
    document.body.appendChild(this);
    this._render();
  }

  close() {
    this.remove();
  }

  _state(id) {
    return id ? this._hass.states[id] : undefined;
  }

  _num(id) {
    const s = this._state(id);
    return s && !Number.isNaN(Number(s.state)) ? Number(s.state) : null;
  }

  _render() {
    const g = this._ids;
    const hass = this._hass;
    const mode = (key, icon, label, cls, inner = "") => {
      const id = g[`switch.${key}`];
      if (!id) return "";
      const on = this._state(id)?.state === "on";
      return `<div class="mode ${cls} ${on ? "on" : ""}"><div class="mh"><ha-icon icon="${icon}"></ha-icon><span class="grow">${label}</span><button class="sw ${on ? "on" : ""}" role="switch" aria-checked="${on}" aria-label="${label}" data-toggle="${id}"></button></div>${inner}</div>`;
    };
    const stepRow = (key, label, step, unit) => {
      const id = g[`number.${key}`];
      if (!id) return "";
      const v = this._num(id);
      return `<div class="row"><span class="lbl">${label}</span><span class="step"><button data-step="${id}" data-d="${-step}">−</button><span>${v === null ? "–" : v.toLocaleString("de-DE")} ${unit}</span><button data-step="${id}" data-d="${step}">+</button></span></div>`;
    };
    const dtRow = (key, label) => {
      const id = g[`datetime.${key}`];
      if (!id) return "";
      const s = this._state(id)?.state;
      const val = s && s !== "unknown" && s !== "unavailable" ? this._toLocalInput(s) : "";
      // Leer: Safari/Chrome zeigen im Feld ein graues Beispieldatum, deshalb ein klarer Hinweis
      const empty = val === "";
      return `<div class="row"><span class="lbl">${label}</span><span class="dtbox">${empty ? '<span class="none">nicht gesetzt</span>' : ""}<input type="datetime-local" data-dt="${id}" value="${val}" class="${empty ? "empty" : ""}"></span></div>`;
    };
    const timeRow = (key, label) => {
      const id = g[`time.${key}`];
      if (!id) return "";
      const s = this._state(id)?.state || "";
      return `<div class="row"><span class="lbl">${label}</span><input type="time" data-time="${id}" value="${s.slice(0, 5)}"></div>`;
    };
    this.shadowRoot.innerHTML = `
      <style>${MODES_STYLE}</style>
      <div class="scrim" data-close></div>
      <div class="panel">
        <h2>Heizung, alle Zonen<button class="x" data-close aria-label="Schließen">×</button></h2>
        ${mode("winter", "mdi:radiator", "Heizung aktiv", "")}
        ${mode("comfort_always", "mdi:sofa", "Komfort dauerhaft", "")}
        ${mode("eco", "mdi:leaf", "ECO dauerhaft", "eco")}
        ${mode("party", "mdi:party-popper", "Party", "party", stepRow("party_hours", "Dauer", 1, "h") + stepRow("party_temp", "Temperatur (0 = Komfort)", 0.5, "°C"))}
        ${mode("vacation", "mdi:beach", "Urlaub", "", dtRow("vacation_return", "Rückkehr"))}
        ${mode("homeoffice", "mdi:laptop-account", "Home Office", "", dtRow("homeoffice_until", "Bis (leer = bis Ausschalten)") + timeRow("homeoffice_start", "Von (Uhrzeit)") + timeRow("homeoffice_end", "Bis (Uhrzeit)"))}
      </div>`;
    this._bind(hass);
  }

  _toLocalInput(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }

  _bind(hass) {
    const root = this.shadowRoot;
    root.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", () => this.close()));
    root.querySelectorAll("[data-toggle]").forEach((el) =>
      el.addEventListener("click", () => hass.callService("homeassistant", "toggle", { entity_id: el.dataset.toggle })),
    );
    root.querySelectorAll("[data-step]").forEach((el) =>
      el.addEventListener("click", () => {
        const id = el.dataset.step;
        const cur = this._num(id) ?? 0;
        const attrs = this._state(id)?.attributes || {};
        const min = attrs.min ?? -Infinity;
        const max = attrs.max ?? Infinity;
        const next = Math.min(max, Math.max(min, cur + Number(el.dataset.d)));
        hass.callService("number", "set_value", { entity_id: id, value: next });
      }),
    );
    root.querySelectorAll("[data-dt]").forEach((el) =>
      el.addEventListener("change", () => {
        if (!el.value) return;
        hass.callService("datetime", "set_value", { entity_id: el.dataset.dt, datetime: `${el.value.replace("T", " ")}:00` });
      }),
    );
    root.querySelectorAll("[data-time]").forEach((el) =>
      el.addEventListener("change", () => {
        if (!el.value) return;
        hass.callService("time", "set_value", { entity_id: el.dataset.time, time: `${el.value}:00` }).catch((err) => {
          // Ende vor Beginn: die Integration lehnt ab, Anzeige zurücksetzen
          console.warn("Home Heating Control Card:", err);
          this._render();
        });
      }),
    );
  }
}

if (!customElements.get("hhc-modes-dialog")) customElements.define("hhc-modes-dialog", HhcModesDialog);

/* ------------------------------------------------------------------------------------------
 * Die Zonenkarte
 * ---------------------------------------------------------------------------------------- */

class HomeHeatingControlCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._hass = null;
    this._pending = null; // gewählte, noch nicht gesendete Solltemperatur
    this._pendingTimer = null;
    this._sig = "";
    this._dragging = false;
    this._built = false;
  }

  static getConfigElement() {
    return document.createElement("home-heating-control-card-editor");
  }

  static getStubConfig(hass) {
    const sensor = Object.values(hass.entities || {}).find(
      (e) => e.platform === "home_heating_control" && e.translation_key === "decision",
    );
    return { entity: sensor ? sensor.entity_id : "" };
  }

  setConfig(config) {
    if (!config || !config.entity) throw new Error("Bitte den Entscheidungssensor der Zone als 'entity' angeben.");
    this._config = config;
    this._built = false;
    this._pmBound = false;
    this._sig = "";
    if (this._hass) this._update();
  }

  getCardSize() {
    return 6;
  }

  getGridOptions() {
    return { columns: 6, min_columns: 4 };
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const sig = this._signature(hass);
    if (sig === this._sig && this._built) return;
    this._sig = sig;
    this._update();
  }

  _ids() {
    const z = zoneEntities(this._hass, this._config.entity);
    return {
      decision: this._config.entity,
      enabled: z.zone_enabled,
      eco: z.zone_eco,
      offset: z.zone_eco_offset,
      time: z.heating_time,
      problem: z.problem,
    };
  }

  _thermostats() {
    const s = this._hass.states[this._config.entity];
    const list = s && Array.isArray(s.attributes.thermostats) ? s.attributes.thermostats : [];
    return list.filter((id) => this._hass.states[id]);
  }

  _signature(hass) {
    // Nur neu zeichnen, wenn sich ein Zustandsobjekt der beteiligten Entitäten geändert hat.
    const ids = this._ids();
    const watch = [ids.decision, ids.enabled, ids.eco, ids.offset, ids.time, ids.problem, ...this._thermostats()];
    return watch.map((id) => (id && hass.states[id] ? `${id}:${hass.states[id].last_updated}` : "")).join("|");
  }

  /* ---- Aufbau ---------------------------------------------------------------------- */

  _isDial() {
    return this._config && this._config.style === "dial";
  }

  // Anzeige-Optionen: ausdrücklich gesetzte Werte gelten immer; sonst Standard je Stil
  // (klassisch: alles an; Dial: Fußzeile und Thermostat-Liste aus, weil das Zifferblatt sie zeigt).
  _opt(key) {
    const v = this._config[key];
    if (v === true || v === false) return v;
    return !(this._isDial() && (key === "show_footer" || key === "show_thermostats"));
  }

  _dialMarkup() {
    let ticks = "";
    for (let i = 0; i < TICKS; i++) {
      const ang = (360 / TICKS) * i;
      const [x1, y1] = polar(100, 100, 92.5, ang);
      const [x2, y2] = polar(100, 100, 99, ang);
      ticks += `<line class="tick" data-a="${ang}" x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"></line>`;
    }
    return `
          <svg viewBox="-4 -4 208 208" id="svg" role="slider" aria-label="Solltemperatur">
            <defs><radialGradient id="hhcface" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#1c1c1f"></stop><stop offset="1" stop-color="#070708"></stop></radialGradient><linearGradient id="hhcbezel" x1="15%" y1="0%" x2="85%" y2="100%"><stop offset="0" stop-color="#5b5b61"></stop><stop offset=".45" stop-color="#232326"></stop><stop offset="1" stop-color="#3f3f44"></stop></linearGradient></defs>
            <circle class="halo" id="halo" cx="100" cy="100" r="101"></circle>
            <circle class="bezel" cx="100" cy="100" r="102"></circle>
            <circle class="bezel-in" cx="100" cy="100" r="90.5"></circle>
            ${ticks}
            <circle class="face" cx="100" cy="100" r="88"></circle>
            <path class="track" id="track"></path>
            <path class="val" id="val"></path>
            <line class="room" id="room" x1="-50" y1="-50" x2="-50" y2="-50"></line>
            <circle class="knob" id="knob" r="4.5"></circle>
          </svg>
          <div class="icons" id="icons"></div>
          <div class="hrs" id="hrs"></div>
          <div class="state" id="state"></div>
          <div class="center"><div class="set">SOLL</div><div class="target" id="target"></div><div class="small" id="roomtxt"></div></div>`;
  }

  _classicMarkup() {
    return `
          <svg viewBox="0 8 200 164" id="svg" role="slider" aria-label="Solltemperatur">
            <path class="track" id="track"></path>
            <path class="val" id="val"></path>
            <line class="room" id="room" x1="-50" y1="-50" x2="-50" y2="-50"></line>
            <circle class="knob" id="knob" r="10"></circle>
          </svg>
          <div class="center"><div class="target" id="target"></div><div class="small" id="roomtxt"></div></div>
          <div class="pm"><button class="round" id="minus" aria-label="Kälter">−</button><button class="round" id="plus" aria-label="Wärmer">+</button></div>`;
  }

  _build() {
    const dial = this._isDial();
    this._R = dial ? 88 : 80;
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <ha-card class="${dial ? "dial" : ""}">
        <div class="head">
          <div class="titles" id="titles"><p class="name" id="name"></p><p class="sub" id="sub"></p></div>
          <span class="badge" id="badge"></span>
          <button class="iconbtn" id="modes" aria-label="Modi für alle Zonen"><ha-icon icon="mdi:tune-variant"></ha-icon></button>
        </div>
        <div class="dialwrap" id="dialwrap">${dial ? this._dialMarkup() : this._classicMarkup()}
        </div>
        <div class="controls" id="controls"></div>
        <div class="hint" id="hint"></div>
        <div class="chips" id="chips"></div>
        <div id="offset"></div>
        <div class="trvs" id="trvs"></div>
        <div class="foot" id="foot"></div>
      </ha-card>`;
    const root = this.shadowRoot;
    root.getElementById("track").setAttribute("d", arcPath(100, 100, this._R, ARC_START, ARC_SWEEP));
    this._bindHead();
    this._bindDial();
    this._built = true;
  }

  _bindHead() {
    const root = this.shadowRoot;
    const titles = root.getElementById("titles");
    let timer = null;
    let fired = false;
    const start = () => {
      fired = false;
      timer = setTimeout(() => {
        fired = true;
        this._openModes();
      }, LONG_PRESS_MS);
    };
    const cancel = () => clearTimeout(timer);
    titles.addEventListener("pointerdown", start);
    titles.addEventListener("pointerup", cancel);
    titles.addEventListener("pointerleave", cancel);
    titles.addEventListener("pointercancel", cancel);
    titles.addEventListener("contextmenu", (e) => e.preventDefault());
    titles.addEventListener("click", () => {
      if (!fired) this._moreInfo(this._config.entity);
    });
    root.getElementById("modes").addEventListener("click", () => this._openModes());
  }

  _bindDial() {
    const svg = this.shadowRoot.getElementById("svg");
    const move = (ev) => {
      const rect = svg.getBoundingClientRect();
      const x = ev.clientX - (rect.left + rect.width / 2);
      const y = ev.clientY - (rect.top + rect.height / 2);
      let deg = (Math.atan2(y, x) * 180) / Math.PI;
      if (deg < 0) deg += 360;
      let rel = (deg - ARC_START + 360) % 360;
      if (rel > ARC_SWEEP) rel = rel > ARC_SWEEP + (360 - ARC_SWEEP) / 2 ? 0 : ARC_SWEEP;
      const { min, max } = this._range();
      const raw = min + (rel / ARC_SWEEP) * (max - min);
      this._setPending(Math.round(raw / STEP) * STEP);
    };
    svg.addEventListener("pointerdown", (ev) => {
      this._dragging = true;
      svg.setPointerCapture(ev.pointerId);
      move(ev);
    });
    svg.addEventListener("pointermove", (ev) => {
      if (this._dragging) move(ev);
    });
    const end = () => {
      this._dragging = false;
    };
    svg.addEventListener("pointerup", end);
    svg.addEventListener("pointercancel", end);
  }

  /* ---- Zustand --------------------------------------------------------------------- */

  _range() {
    const first = this._thermostats()[0];
    const a = first ? this._hass.states[first].attributes : {};
    const min = Number(a.min_temp);
    const max = Number(a.max_temp);
    return {
      min: Number.isFinite(min) ? min : MIN_DEFAULT,
      max: Number.isFinite(max) ? max : MAX_DEFAULT,
    };
  }

  _target() {
    const s = this._hass.states[this._config.entity];
    const t = s ? Number(s.attributes.target_temperature) : NaN;
    return Number.isFinite(t) ? t : null;
  }

  _setPending(value) {
    const { min, max } = this._range();
    this._pending = Math.min(max, Math.max(min, value));
    clearTimeout(this._pendingTimer);
    this._pendingTimer = setTimeout(() => this._cancelPending(), SET_TIMEOUT_MS);
    this._paint();
  }

  _cancelPending() {
    clearTimeout(this._pendingTimer);
    this._pending = null;
    this._paint();
  }

  async _applyPending() {
    const value = this._pending;
    if (value === null) return;
    const thermostats = this._thermostats();
    this._cancelPending();
    for (const id of thermostats) {
      try {
        await this._hass.callService("climate", "set_temperature", { entity_id: id, temperature: value });
      } catch (err) {
        console.warn("Home Heating Control Card:", err);
        this.shadowRoot.getElementById("hint").textContent = "Senden fehlgeschlagen";
      }
    }
  }

  _moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId } }));
  }

  _openModes() {
    let dialog = document.querySelector("hhc-modes-dialog");
    if (!dialog) dialog = document.createElement("hhc-modes-dialog");
    dialog.open(this._hass);
    this._dialog = dialog;
  }

  /* ---- Zeichnen -------------------------------------------------------------------- */

  _update() {
    if (!this._built) this._build();
    this._paint();
    if (this._dialog && this._dialog.isConnected) this._dialog.hass = this._hass;
  }

  _paintDial(color, sweepDeg, f) {
    const root = this.shadowRoot;
    const svg = root.getElementById("svg");
    svg.style.setProperty("--c", color);
    root.querySelectorAll(".tick").forEach((tick) => {
      const rel = (Number(tick.dataset.a) - ARC_START + 360) % 360;
      tick.classList.toggle("lit", rel <= sweepDeg + 0.5 && rel <= ARC_SWEEP);
    });
    const hass = this._hass;
    const ic = (icon, cls, title) => `<ha-icon icon="${icon}" class="${cls}" title="${title}"></ha-icon>`;
    const items = [];
    const zoneOn = !f.ids.enabled || hass.states[f.ids.enabled]?.state !== "off";
    items.push(ic("mdi:radiator", zoneOn ? "heat" : "off", zoneOn ? "Zone an" : "Zone aus"));
    items.push(f.windowOpen ? ic("mdi:window-open-variant", "warn", "Fenster offen") : ic("mdi:window-closed-variant", "off", "Fenster zu"));
    if (f.heating) items.push(ic("mdi:fire", "flame", "heizt"));
    if (ECO_REASONS.has(f.reason)) items.push(ic("mdi:leaf", "eco", "ECO"));
    if (f.manual) {
      const until = f.a.manual_override_until ? new Date(f.a.manual_override_until) : null;
      const txt = until && !Number.isNaN(until.getTime()) ? `<small>${pad2(until.getHours())}:${pad2(until.getMinutes())}</small>` : "";
      items.push(`<span class="ic">${ic("mdi:hand-back-right", "on", "Handverstellung")}${txt}</span>`);
    }
    if (f.a.sun_active) items.push(ic("mdi:weather-sunny", "", "Sonne"));
    if (f.a.preheat) items.push(ic("mdi:clock-fast", "", "Vorheizen"));
    if (f.a.homeoffice) items.push(ic("mdi:laptop-account", "", "Home Office"));
    if (f.a.bed_occupied) items.push(ic("mdi:bed", "", "Bett belegt"));
    if (f.ids.problem && hass.states[f.ids.problem]?.state === "on") items.push(ic("mdi:alert-circle-outline", "warn", "Problem"));
    root.getElementById("icons").innerHTML = items.join("");
    root.getElementById("state").textContent = f.stateText;
    const ht = f.ids.time ? hass.states[f.ids.time] : null;
    root.getElementById("hrs").textContent = ht && !Number.isNaN(Number(ht.state)) ? `Heizzeit ${Number(ht.state).toLocaleString("de-DE", { maximumFractionDigits: 1 })} h` : "";
  }

  _paint() {
    if (!this._hass || !this._built) return;
    const hass = this._hass;
    const root = this.shadowRoot;
    const ids = this._ids();
    const dec = hass.states[ids.decision];
    if (!dec) {
      root.getElementById("name").textContent = "Entität nicht gefunden";
      root.getElementById("sub").textContent = this._config.entity;
      return;
    }
    const a = dec.attributes;
    const thermostats = this._thermostats();
    const reason = dec.state === "manual_override" ? a.decision_reason : dec.state;
    const manual = dec.state === "manual_override";
    const windowOpen = a.window_open === true;
    const heating = thermostats.some((id) => hass.states[id].attributes.hvac_action === "heating");

    const zoneName = this._config.name || (dec.attributes.friendly_name || "").replace(/\s*Entscheidung\s*$/i, "").replace(/^Heizung\s+/i, "") || "Zone";
    root.getElementById("name").textContent = zoneName;
    root.getElementById("name").style.display = this._opt("show_name") ? "" : "none";
    const text = (hass.formatEntityState ? hass.formatEntityState(dec) : null) || REASON_TEXT[dec.state] || dec.state;
    root.getElementById("sub").style.display = this._opt("show_subtitle") ? "" : "none";
    root.getElementById("sub").textContent = manual ? `Handverstellung, davor: ${REASON_TEXT[reason] || reason}` : text;

    const badge = root.getElementById("badge");
    badge.style.display = this._opt("show_badge") ? "" : "none";
    root.querySelector("ha-card").classList.toggle("bare", !this._opt("show_name") && !this._opt("show_subtitle") && !this._opt("show_badge"));
    badge.className = "badge";
    if (windowOpen) {
      badge.textContent = "Fenster offen";
      badge.classList.add("warn");
    } else if (heating) {
      badge.textContent = "heizt";
      badge.classList.add("heat");
    } else if (ECO_REASONS.has(reason)) {
      badge.textContent = "ECO";
      badge.classList.add("eco");
    } else {
      badge.textContent = "ruht";
    }

    // Ring
    const { min, max } = this._range();
    const target = this._pending !== null ? this._pending : this._target();
    const frac = (v) => Math.min(1, Math.max(0, (v - min) / (max - min)));
    const color = windowOpen ? "var(--error-color,#f44336)" : heating || !ECO_REASONS.has(reason) ? "var(--hhc-heat,#ff9800)" : "var(--info-color,#2196f3)";
    const val = root.getElementById("val");
    const knob = root.getElementById("knob");
    if (target === null) {
      val.setAttribute("d", "");
      knob.setAttribute("cx", "-50");
      knob.setAttribute("cy", "-50");
    } else {
      const sweep = Math.max(0.01, frac(target) * ARC_SWEEP);
      val.setAttribute("d", arcPath(100, 100, this._R, ARC_START, sweep));
      val.style.stroke = color;
      const [kx, ky] = polar(100, 100, this._R, ARC_START + frac(target) * ARC_SWEEP);
      knob.setAttribute("cx", kx.toFixed(2));
      knob.setAttribute("cy", ky.toFixed(2));
      knob.style.stroke = color;
    }
    if (this._isDial()) this._paintDial(color, target === null ? 0 : frac(target) * ARC_SWEEP, { heating, windowOpen, manual, reason, a, ids, stateText: root.getElementById("sub").textContent });
    const roomT = Number(a.room_temperature);
    const roomDot = root.getElementById("room");
    if (Number.isFinite(roomT)) {
      const ang = ARC_START + frac(roomT) * ARC_SWEEP;
      const [x1, y1] = polar(100, 100, this._R - 10, ang);
      const [x2, y2] = polar(100, 100, this._R + 10, ang);
      roomDot.setAttribute("x1", x1.toFixed(2));
      roomDot.setAttribute("y1", y1.toFixed(2));
      roomDot.setAttribute("x2", x2.toFixed(2));
      roomDot.setAttribute("y2", y2.toFixed(2));
    } else {
      roomDot.setAttribute("x1", "-50");
      roomDot.setAttribute("y1", "-50");
      roomDot.setAttribute("x2", "-50");
      roomDot.setAttribute("y2", "-50");
    }
    const t = root.getElementById("target");
    t.textContent = fmtTemp(target);
    t.classList.toggle("pending", this._pending !== null);
    root.getElementById("roomtxt").textContent = Number.isFinite(roomT) ? `${this._isDial() ? "Ist" : "Raum"} ${fmtTemp(roomT)}` : "";

    // Bedienung
    const controls = root.getElementById("controls");
    if (this._pending !== null) {
      controls.innerHTML = `<button class="cancel" id="cancel">Abbrechen</button><button class="apply" id="apply">Übernehmen</button>`;
      root.getElementById("hint").textContent = "Wird erst nach „Übernehmen“ gesendet";
      root.getElementById("apply").addEventListener("click", () => this._applyPending());
      root.getElementById("cancel").addEventListener("click", () => this._cancelPending());
    } else {
      controls.innerHTML = "";
      root.getElementById("hint").textContent = thermostats.length ? "" : "Keine Thermostate gefunden";
    }
    if (!this._pmBound && root.getElementById("minus")) {
      this._pmBound = true;
      root.getElementById("minus").addEventListener("click", () => this._setPending((this._pending ?? this._target() ?? this._range().min) - STEP));
      root.getElementById("plus").addEventListener("click", () => this._setPending((this._pending ?? this._target() ?? this._range().min) + STEP));
    }

    // Chips
    const chips = [];
    const chip = (id, icon, label, cls = "") => {
      if (!id || !hass.states[id]) return;
      const on = hass.states[id].state === "on";
      chips.push(`<button class="chip ${cls} ${on ? "on" : ""}" data-toggle="${id}"><ha-icon icon="${icon}" style="--mdc-icon-size:18px"></ha-icon>${label}</button>`);
    };
    chip(ids.enabled, "mdi:radiator", "Zone an");
    chip(ids.eco, "mdi:leaf", "ECO nur hier", "eco");
    const classic = !this._isDial();
    if (classic && a.sun_active) chips.push(`<span class="chip info"><ha-icon icon="mdi:weather-sunny" style="--mdc-icon-size:18px"></ha-icon>Sonne ${fmtTemp(-Math.abs(Number(a.sun_reduction) || 0))}</span>`);
    if (classic && a.preheat) chips.push(`<span class="chip info"><ha-icon icon="mdi:fire" style="--mdc-icon-size:18px"></ha-icon>Vorheizen</span>`);
    if (classic && a.homeoffice) chips.push(`<span class="chip info"><ha-icon icon="mdi:laptop-account" style="--mdc-icon-size:18px"></ha-icon>Home Office</span>`);
    if (classic && a.bed_occupied) chips.push(`<span class="chip info"><ha-icon icon="mdi:bed" style="--mdc-icon-size:18px"></ha-icon>Bett belegt</span>`);
    if (classic && ids.problem && hass.states[ids.problem]?.state === "on") chips.push(`<span class="chip info" style="color:var(--error-color,#f44336)"><ha-icon icon="mdi:alert-circle-outline" style="--mdc-icon-size:18px"></ha-icon>Problem</span>`);
    const chipBox = root.getElementById("chips");
    chipBox.innerHTML = chips.join("");
    chipBox.querySelectorAll("[data-toggle]").forEach((el) =>
      el.addEventListener("click", () => hass.callService("homeassistant", "toggle", { entity_id: el.dataset.toggle })),
    );

    // ECO-Absenkung
    const offBox = root.getElementById("offset");
    const offState = ids.offset ? hass.states[ids.offset] : null;
    if (offState && !Number.isNaN(Number(offState.state))) {
      const v = Number(offState.state);
      const step = Number(offState.attributes.step) || 0.5;
      const omin = offState.attributes.min ?? -Infinity;
      const omax = offState.attributes.max ?? Infinity;
      offBox.innerHTML = `<div class="stepper"><span class="lbl">ECO-Absenkung</span><span class="ctl"><button id="om" aria-label="Weniger">−</button><span>${fmtTemp(v)}</span><button id="op" aria-label="Mehr">+</button></span></div>`;
      const set = (val) => hass.callService("number", "set_value", { entity_id: ids.offset, value: Math.min(omax, Math.max(omin, val)) });
      root.getElementById("om").addEventListener("click", () => set(v - step));
      root.getElementById("op").addEventListener("click", () => set(v + step));
    } else {
      offBox.innerHTML = "";
    }

    // Thermostate
    const trvBox = root.getElementById("trvs");
    trvBox.style.display = this._opt("show_thermostats") ? "" : "none";
    trvBox.innerHTML = thermostats
      .map((id) => {
        const s = hass.states[id];
        const name = esc(s.attributes.friendly_name || id);
        const cur = fmtTemp(s.attributes.current_temperature);
        const set = fmtTemp(s.attributes.temperature);
        return `<div class="r" data-info="${id}"><span>${name}</span><span>Ist ${cur}, Soll ${set}</span></div>`;
      })
      .join("");
    trvBox.querySelectorAll("[data-info]").forEach((el) => el.addEventListener("click", () => this._moreInfo(el.dataset.info)));

    // Fußzeile
    const heatTime = ids.time ? hass.states[ids.time] : null;
    const until = a.manual_override_until ? new Date(a.manual_override_until) : null;
    const fmtUntil = until && !Number.isNaN(until.getTime()) ? `${pad2(until.getHours())}:${pad2(until.getMinutes())}` : "keine";
    const hours = heatTime && !Number.isNaN(Number(heatTime.state)) ? `${Number(heatTime.state).toLocaleString("de-DE", { maximumFractionDigits: 1 })} h` : "–";
    const foot = root.getElementById("foot");
    foot.style.display = this._opt("show_footer") ? "" : "none";
    foot.innerHTML = `
      <div data-info="${ids.time || ids.decision}"><p class="k">Heizzeit heute</p><p class="v">${hours}</p></div>
      <div data-info="${ids.decision}"><p class="k">Handverstellung</p><p class="v">${manual ? `bis ${fmtUntil}` : "keine"}</p></div>
      <div data-info="${ids.decision}"><p class="k">Fenster</p><p class="v">${windowOpen ? "offen" : "zu"}</p></div>`;
    foot.querySelectorAll("[data-info]").forEach((el) => el.addEventListener("click", () => this._moreInfo(el.dataset.info)));
  }
}

if (!customElements.get("home-heating-control-card")) customElements.define("home-heating-control-card", HomeHeatingControlCard);

/* ------------------------------------------------------------------------------------------
 * Visueller Editor
 * ---------------------------------------------------------------------------------------- */

class HomeHeatingControlCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    else this._render();
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => {
        const config = { ...this._config, ...ev.detail.value };
        this._config = config;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    const dial = this._config.style === "dial";
    this._form.data = { show_name: true, show_subtitle: true, show_badge: true, show_thermostats: !dial, show_footer: !dial, ...this._config };
    this._form.schema = [
      {
        name: "entity",
        required: true,
        selector: { entity: { integration: "home_heating_control", domain: "sensor" } },
      },
      { name: "name", selector: { text: {} } },
      {
        name: "style",
        selector: {
          select: {
            mode: "dropdown",
            options: [
              { value: "classic", label: "Klassisch" },
              { value: "dial", label: "Dial (Drehknopf mit Rändelring)" },
            ],
          },
        },
      },
      { name: "show_name", selector: { boolean: {} } },
      { name: "show_subtitle", selector: { boolean: {} } },
      { name: "show_badge", selector: { boolean: {} } },
      { name: "show_thermostats", selector: { boolean: {} } },
      { name: "show_footer", selector: { boolean: {} } },
    ];
    const labels = { entity: "Entscheidungssensor der Zone", name: "Name (optional)", style: "Darstellung", show_name: "Überschrift (Zonenname) anzeigen",
      show_subtitle: "Untertitel anzeigen",
      show_badge: "Betriebsanzeige oben rechts (heizt/ECO/ruht)",
      show_thermostats: "Thermostat-Liste (Ist/Soll je Ventil)",
      show_footer: "Fußzeile (Heizzeit, Handverstellung, Fenster)",
    };
    this._form.computeLabel = (s) => labels[s.name] || s.name;
  }
}

if (!customElements.get("home-heating-control-card-editor")) {
  customElements.define("home-heating-control-card-editor", HomeHeatingControlCardEditor);
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "home-heating-control-card",
  name: "Home Heating Control Zone",
  description: "Zonenkarte mit Ring-Regler, Thermostaten, ECO und Modi-Popup (langer Druck auf den Titel).",
  preview: false,
});

console.info(`%c HOME-HEATING-CONTROL-CARD %c ${CARD_VERSION} `, "color:white;background:#e65100;font-weight:700", "color:#e65100;background:white");

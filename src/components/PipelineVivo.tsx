import { useEffect, useRef } from "react";
import "../pipeline.css";

// Pipeline Vivo: animação criada pelo Rafael (Drive: gemini-code-francorafael.html).
// Markup estático do arquivo dele; o loop abaixo é o script original adaptado
// para rodar só no desktop, pausar fora da home e respeitar reduced-motion.
const MARKUP = "<div class=\"pipeline-wrap\" aria-label=\"Fluxo animado de entrada de dados, automa\u00e7\u00e3o com IA e resultados em tempo real\">\n  <div class=\"pipeline-stage\" id=\"rf-pipeline\">\n    <div class=\"pipeline-grid\"></div>\n    <div class=\"pipeline-halo\"></div>\n\n    <span class=\"col-label\" style=\"left: 14.06%;\">01 \u00b7 Entradas</span>\n    <span class=\"col-label\" style=\"left: 50%; color: rgba(245, 184, 65, 0.82);\">02 \u00b7 N\u00facleo IA</span>\n    <span class=\"col-label\" style=\"left: 85.94%;\">03 \u00b7 Resultados</span>\n\n    <div class=\"engine-shell\">\n      <div class=\"engine-header\">\n        <span>MOTOR</span>\n        <span class=\"engine-status\"><i class=\"status-dot\"></i>ONLINE</span>\n      </div>\n      <div class=\"engine-footer\">\n        <span>pipeline.py</span>\n        <strong id=\"rf-active-tag\">aguardando</strong>\n      </div>\n    </div>\n\n    <svg class=\"pipeline-svg\" viewBox=\"0 0 640 480\" preserveAspectRatio=\"xMidYMid meet\">\n      <defs>\n        <filter id=\"rf-glow\" filterUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\" width=\"640\" height=\"480\">\n          <feGaussianBlur stdDeviation=\"2.8\" result=\"blur\" />\n          <feMerge>\n            <feMergeNode in=\"blur\" />\n            <feMergeNode in=\"SourceGraphic\" />\n          </feMerge>\n        </filter>\n      </defs>\n\n      <path id=\"in-wa\"  class=\"pipe-base\" d=\"M172 108 C202 108, 206 156, 236 156\" />\n      <path id=\"in-erp\" class=\"pipe-base\" d=\"M172 240 L236 240\" />\n      <path id=\"in-sql\" class=\"pipe-base\" d=\"M172 372 C202 372, 206 324, 236 324\" />\n\n      <path id=\"core-ab\" class=\"pipe-base pipe-base--inner\" d=\"M320 188 L320 208\" />\n      <path id=\"core-bc\" class=\"pipe-base pipe-base--inner\" d=\"M320 272 L320 292\" />\n      <path id=\"core-cb\" class=\"pipe-base pipe-base--inner\" d=\"M320 292 L320 272\" opacity=\"0\" />\n\n      <path id=\"out-a-bi\"  class=\"pipe-base\" d=\"M404 156 C434 156, 438 161, 468 161\" />\n      <path id=\"out-b-bi\"  class=\"pipe-base\" d=\"M404 240 C436 240, 438 161, 468 161\" />\n      <path id=\"out-b-log\" class=\"pipe-base\" d=\"M404 240 C436 240, 438 348, 468 348\" />\n      <path id=\"out-c-log\" class=\"pipe-base\" d=\"M404 324 C434 324, 438 348, 468 348\" />\n\n      <path id=\"trail-in\"   class=\"pipe-trail\" pathLength=\"100\" stroke-width=\"2\" />\n      <path id=\"trail-out\"  class=\"pipe-trail\" pathLength=\"100\" stroke-width=\"2.1\" />\n      <path id=\"trail-side\" class=\"pipe-trail\" pathLength=\"100\" stroke-width=\"1.6\" />\n\n      <circle id=\"dot-in\"   r=\"3.2\" filter=\"url(#rf-glow)\" opacity=\"0\" />\n      <circle id=\"dot-core\" r=\"3.0\" filter=\"url(#rf-glow)\" opacity=\"0\" />\n      <circle id=\"dot-out\"  r=\"3.4\" filter=\"url(#rf-glow)\" opacity=\"0\" />\n      <circle id=\"dot-side\" r=\"2.6\" filter=\"url(#rf-glow)\" opacity=\"0\" />\n\n      <circle class=\"port-dot\" id=\"pt-in-wa\"  cx=\"172\" cy=\"108\" r=\"3.2\" />\n      <circle class=\"port-dot\" id=\"pt-in-erp\" cx=\"172\" cy=\"240\" r=\"3.2\" />\n      <circle class=\"port-dot\" id=\"pt-in-sql\" cx=\"172\" cy=\"372\" r=\"3.2\" />\n      <circle class=\"port-dot\" id=\"pt-out-bi\"  cx=\"468\" cy=\"161\" r=\"3.2\" />\n      <circle class=\"port-dot\" id=\"pt-out-log\" cx=\"468\" cy=\"348\" r=\"3.2\" />\n    </svg>\n\n    <div class=\"p-card p-node\" id=\"node-wa\" style=\"left: 1.25%; top: 15.625%; width: 25.625%; height: 13.75%;\">\n      <div class=\"p-icon p-icon--wa\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n          <path d=\"M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z\" />\n        </svg>\n      </div>\n      <div class=\"p-text\">\n        <span class=\"p-title\">WhatsApp</span>\n        <span class=\"p-sub\">Leads \u00b7 24h</span>\n      </div>\n    </div>\n\n    <div class=\"p-card p-node\" id=\"node-erp\" style=\"left: 1.25%; top: 43.125%; width: 25.625%; height: 13.75%;\">\n      <div class=\"p-icon p-icon--erp\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n          <rect x=\"3\" y=\"4\" width=\"18\" height=\"6\" rx=\"1.5\" />\n          <rect x=\"3\" y=\"14\" width=\"18\" height=\"6\" rx=\"1.5\" />\n          <line x1=\"7\" y1=\"7\" x2=\"7.01\" y2=\"7\" />\n          <line x1=\"7\" y1=\"17\" x2=\"7.01\" y2=\"17\" />\n        </svg>\n      </div>\n      <div class=\"p-text\">\n        <span class=\"p-title\">ERP / CRM</span>\n        <span class=\"p-sub\">Vendas \u00b7 API</span>\n      </div>\n    </div>\n\n    <div class=\"p-card p-node\" id=\"node-sql\" style=\"left: 1.25%; top: 70.625%; width: 25.625%; height: 13.75%;\">\n      <div class=\"p-icon p-icon--sql\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n          <ellipse cx=\"12\" cy=\"5\" rx=\"8\" ry=\"3\" />\n          <path d=\"M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5\" />\n          <path d=\"M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6\" />\n        </svg>\n      </div>\n      <div class=\"p-text\">\n        <span class=\"p-title\">Planilhas</span>\n        <span class=\"p-sub\">Excel \u00b7 SQL</span>\n      </div>\n    </div>\n\n    <div class=\"p-card p-node\" id=\"node-api\" style=\"left: 36.875%; top: 25.833%; width: 26.25%; height: 13.333%;\">\n      <div class=\"p-icon p-icon--core\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n          <polyline points=\"16 18 22 12 16 6\" />\n          <polyline points=\"8 6 2 12 8 18\" />\n        </svg>\n      </div>\n      <div class=\"p-text\">\n        <span class=\"p-title\">API &amp; Webhook</span>\n        <span class=\"p-sub\">REST \u00b7 Node</span>\n      </div>\n    </div>\n\n    <div class=\"p-card p-node p-card--ai\" id=\"node-ai\" style=\"left: 36.875%; top: 43.333%; width: 26.25%; height: 13.333%;\">\n      <div class=\"p-icon p-icon--core\" style=\"color: var(--amber); background: var(--amber-soft); border-color: rgba(245,184,65,0.3);\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n          <path d=\"M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z\" />\n        </svg>\n      </div>\n      <div class=\"p-text\">\n        <span class=\"p-title\">Agente de IA</span>\n        <span class=\"p-sub\">LLM \u00b7 RAG</span>\n      </div>\n    </div>\n\n    <div class=\"p-card p-node\" id=\"node-auto\" style=\"left: 36.875%; top: 60.833%; width: 26.25%; height: 13.333%;\">\n      <div class=\"p-icon p-icon--core\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n          <polygon points=\"13 2 3 14 12 14 11 22 21 10 12 10 13 2\" />\n        </svg>\n      </div>\n      <div class=\"p-text\">\n        <span class=\"p-title\">Automa\u00e7\u00e3o</span>\n        <span class=\"p-sub\">Python \u00b7 SQL</span>\n      </div>\n    </div>\n\n    <div class=\"p-card bi-card\" id=\"card-bi\" style=\"left: 73.125%; top: 13.75%; width: 25.625%; height: 39.583%;\">\n      <div class=\"bi-head\">\n        <span>DASHBOARD BI</span>\n        <span class=\"bi-live\">LIVE</span>\n      </div>\n\n      <svg class=\"bi-chart\" viewBox=\"0 0 140 52\" preserveAspectRatio=\"none\">\n        <defs>\n          <linearGradient id=\"bi-fill\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n            <stop offset=\"0%\" stop-color=\"#F5B841\" stop-opacity=\"0.3\" />\n            <stop offset=\"100%\" stop-color=\"#F5B841\" stop-opacity=\"0\" />\n          </linearGradient>\n        </defs>\n        <line x1=\"0\" y1=\"16\" x2=\"140\" y2=\"16\" stroke=\"rgba(255,255,255,0.06)\" stroke-dasharray=\"2 3\" />\n        <line x1=\"0\" y1=\"34\" x2=\"140\" y2=\"34\" stroke=\"rgba(255,255,255,0.06)\" stroke-dasharray=\"2 3\" />\n        <path fill=\"url(#bi-fill)\" d=\"M4 42 C22 39, 32 30, 50 32 C68 34, 78 20, 96 22 C112 24, 122 10, 136 8 L136 50 L4 50 Z\" />\n        <path class=\"bi-line\" d=\"M4 42 C22 39, 32 30, 50 32 C68 34, 78 20, 96 22 C112 24, 122 10, 136 8\" />\n        <circle class=\"bi-pulse-dot\" cx=\"136\" cy=\"8\" r=\"3.2\" />\n      </svg>\n\n      <div class=\"bi-stats\">\n        <div class=\"bi-stat\">\n          <span>Opera\u00e7\u00e3o</span>\n          <strong>24 / 7</strong>\n        </div>\n        <div class=\"bi-stat\">\n          <span>Fontes</span>\n          <strong id=\"rf-bi-label\">Sync OK</strong>\n        </div>\n      </div>\n    </div>\n\n    <div class=\"p-card log-card\" id=\"card-log\" style=\"left: 73.125%; top: 58.75%; width: 25.625%; height: 27.5%;\">\n      <div class=\"log-head\">Execu\u00e7\u00f5es recentes</div>\n      <div class=\"log-list\">\n        <div class=\"log-row\" id=\"log-0\">\n          <span class=\"log-check\">\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"20 6 9 17 4 12\" /></svg>\n          </span>\n          <div class=\"log-meta\">\n            <strong>Lead respondido</strong>\n            <span>WhatsApp \u00b7 IA</span>\n          </div>\n        </div>\n        <div class=\"log-row\" id=\"log-1\">\n          <span class=\"log-check\">\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"20 6 9 17 4 12\" /></svg>\n          </span>\n          <div class=\"log-meta\">\n            <strong>Pedido integrado</strong>\n            <span>ERP \u00b7 Webhook</span>\n          </div>\n        </div>\n        <div class=\"log-row\" id=\"log-2\">\n          <span class=\"log-check\">\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"20 6 9 17 4 12\" /></svg>\n          </span>\n          <div class=\"log-meta\">\n            <strong>BI atualizado</strong>\n            <span>SQL \u00b7 Power BI</span>\n          </div>\n        </div>\n      </div>\n    </div>\n  </div>\n</div>";

export function PipelineVivo({ active }: { active: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const el = (id: string) => root.querySelector<HTMLElement>(`#${id}`)!;
    const path = (id: string) => root.querySelector<SVGPathElement>(`#${id}`)!;

    const trailIn = path("trail-in");
    const trailOut = path("trail-out");
    const trailSide = path("trail-side");
    const dotIn = el("dot-in");
    const dotCore = el("dot-core");
    const dotOut = el("dot-out");
    const dotSide = el("dot-side");
    const activeTag = el("rf-active-tag");
    const biLabel = el("rf-bi-label");

    const allCards = ["node-wa", "node-erp", "node-sql", "node-api", "node-ai", "node-auto", "card-bi", "card-log"].map(el);
    const allPorts = ["pt-in-wa", "pt-in-erp", "pt-in-sql", "pt-out-bi", "pt-out-log"].map(el);
    const logRows = [el("log-0"), el("log-1"), el("log-2")];

    const FLOWS = [
      { tag: "atendimento", biStatus: "Lead +1", inColor: "#4ADE80", outColor: "#4ADE80",
        inPath: path("in-wa"), corePath: path("core-ab"), outPath: path("out-b-log"), sidePath: path("out-a-bi") as SVGPathElement | null,
        srcNode: el("node-wa"), srcPort: el("pt-in-wa"), mid1: el("node-api"), mid2: el("node-ai"),
        outCard: el("card-log"), outPort: el("pt-out-log"), logIdx: 0, inLen: 0, coreLen: 0, outLen: 0, sideLen: 0 },
      { tag: "integracao", biStatus: "ERP sync", inColor: "#60A5FA", outColor: "#4ADE80",
        inPath: path("in-erp"), corePath: path("core-bc"), outPath: path("out-c-log"), sidePath: null,
        srcNode: el("node-erp"), srcPort: el("pt-in-erp"), mid1: el("node-ai"), mid2: el("node-auto"),
        outCard: el("card-log"), outPort: el("pt-out-log"), logIdx: 1, inLen: 0, coreLen: 0, outLen: 0, sideLen: 0 },
      { tag: "analytics", biStatus: "SQL live", inColor: "#F2B134", outColor: "#4ADE80",
        inPath: path("in-sql"), corePath: path("core-cb"), outPath: path("out-b-bi"), sidePath: null,
        srcNode: el("node-sql"), srcPort: el("pt-in-sql"), mid1: el("node-auto"), mid2: el("node-ai"),
        outCard: el("card-bi"), outPort: el("pt-out-bi"), logIdx: 2, inLen: 0, coreLen: 0, outLen: 0, sideLen: 0 },
    ];
    FLOWS.forEach((f) => {
      f.inLen = f.inPath.getTotalLength();
      f.coreLen = f.corePath.getTotalLength();
      f.outLen = f.outPath.getTotalLength();
      if (f.sidePath) f.sideLen = f.sidePath.getTotalLength();
    });

    const DASH = 18;
    const CYCLE_MS = 3200;
    const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const toggle = (node: HTMLElement, cls: string, on: boolean) => {
      if (node && node.classList.contains(cls) !== on) node.classList.toggle(cls, on);
    };

    function driveTrail(trailEl: SVGPathElement, dotEl: HTMLElement, pathEl: SVGPathElement | null, pathLen: number, color: string, t: number, on: boolean) {
      if (!on || !pathEl) {
        trailEl.setAttribute("opacity", "0");
        dotEl.setAttribute("opacity", "0");
        return;
      }
      const e = ease(Math.max(0, Math.min(1, t)));
      const alpha = t < 0.12 ? t / 0.12 : t > 0.88 ? (1 - t) / 0.12 : 1;
      trailEl.setAttribute("d", pathEl.getAttribute("d") || "");
      trailEl.setAttribute("stroke", color);
      trailEl.setAttribute("stroke-dashoffset", (DASH - 100 * e).toFixed(2));
      trailEl.setAttribute("opacity", (alpha * 0.85).toFixed(3));
      const pt = pathEl.getPointAtLength(e * pathLen);
      dotEl.setAttribute("cx", pt.x.toFixed(2));
      dotEl.setAttribute("cy", pt.y.toFixed(2));
      dotEl.setAttribute("fill", color);
      dotEl.setAttribute("opacity", alpha.toFixed(3));
    }

    function driveDotOnly(dotEl: HTMLElement, pathEl: SVGPathElement, pathLen: number, color: string, t: number, on: boolean) {
      if (!on) {
        dotEl.setAttribute("opacity", "0");
        return;
      }
      const e = ease(Math.max(0, Math.min(1, t)));
      const alpha = t < 0.15 ? t / 0.15 : t > 0.85 ? (1 - t) / 0.15 : 1;
      const pt = pathEl.getPointAtLength(e * pathLen);
      dotEl.setAttribute("cx", pt.x.toFixed(2));
      dotEl.setAttribute("cy", pt.y.toFixed(2));
      dotEl.setAttribute("fill", color);
      dotEl.setAttribute("opacity", alpha.toFixed(3));
    }

    let rafId: number | null = null;

    function applyStaticState() {
      allCards.forEach((c) => c.classList.remove("is-active", "is-active-out"));
      allPorts.forEach((p) => p.classList.remove("is-active", "is-active-out"));
      logRows.forEach((r, i) => toggle(r, "is-live", i === 0));
      el("node-ai").classList.add("is-active");
      el("card-bi").classList.add("is-active-out");
      activeTag.textContent = "ativo 24/7";
      biLabel.textContent = "Sync OK";
      [trailIn, trailOut, trailSide].forEach((t) => t.setAttribute("opacity", "0"));
      [dotIn, dotCore, dotOut, dotSide].forEach((d) => d.setAttribute("opacity", "0"));
    }

    function tick(now: number) {
      const idx = Math.floor(now / CYCLE_MS) % FLOWS.length;
      const p = (now % CYCLE_MS) / CYCLE_MS;
      const f = FLOWS[idx];
      driveTrail(trailIn, dotIn, f.inPath, f.inLen, f.inColor, p / 0.3, p < 0.3);
      driveDotOnly(dotCore, f.corePath, f.coreLen, "#F2B134", (p - 0.28) / 0.28, p >= 0.28 && p < 0.56);
      driveTrail(trailOut, dotOut, f.outPath, f.outLen, f.outColor, (p - 0.54) / 0.3, p >= 0.54 && p < 0.84);
      driveTrail(trailSide, dotSide, f.sidePath, f.sideLen, "#F2B134", (p - 0.32) / 0.4, Boolean(f.sidePath) && p >= 0.32 && p < 0.72);
      allCards.forEach((c) => {
        toggle(c, "is-active", (c === f.srcNode && p < 0.36) || (c === f.mid1 && p >= 0.24 && p < 0.54) || (c === f.mid2 && p >= 0.44 && p < 0.74));
        toggle(c, "is-active-out", (c === f.outCard && p >= 0.8) || (Boolean(f.sidePath) && c === el("card-bi") && p >= 0.66 && p < 0.9));
      });
      allPorts.forEach((pt) => {
        toggle(pt, "is-active", pt === f.srcPort && p < 0.32);
        toggle(pt, "is-active-out", (pt === f.outPort && p >= 0.78) || (Boolean(f.sidePath) && pt === el("pt-out-bi") && p >= 0.66 && p < 0.9));
      });
      logRows.forEach((row, i) => toggle(row, "is-live", i === f.logIdx && p >= 0.78));
      if (activeTag.textContent !== f.tag) activeTag.textContent = f.tag;
      if (p >= 0.68 && biLabel.textContent !== f.biStatus) biLabel.textContent = f.biStatus;
      rafId = requestAnimationFrame(tick);
    }

    function syncLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (active && mqDesktop.matches && !mqReduce.matches) {
        rafId = requestAnimationFrame(tick);
      } else {
        applyStaticState();
      }
    }

    mqDesktop.addEventListener("change", syncLoop);
    mqReduce.addEventListener("change", syncLoop);
    syncLoop();
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      mqDesktop.removeEventListener("change", syncLoop);
      mqReduce.removeEventListener("change", syncLoop);
    };
  }, [active]);

  return <div ref={rootRef} className="pipeline-slot" dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

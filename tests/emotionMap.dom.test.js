// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createEmotionMap } from "../js/emotionMap.jsx";
import { emociones } from "../js/constants.js";
import { on, off } from "../js/bus.js";
import { es } from "../js/i18n/es.js";

/** Resolves "map.relEscalaA"-style keys against the Spanish strings. */
const t = (key) => key.split(".").reduce((o, k) => (o == null ? undefined : o[k]), es) ?? key;

/** Lets requestAnimationFrame callbacks and Preact's deferred effects run. */
const flush = () => new Promise((r) => setTimeout(r, 30));

function setup() {
    document.body.innerHTML = `<div id="map-content"></div>`;
    Element.prototype.scrollIntoView = vi.fn();
    globalThis.CSS = globalThis.CSS ?? { escape: (s) => s };
    const map = createEmotionMap({ emociones, getDisplayName: (n) => n, t });
    map.renderForTab();
    return map;
}

const $ = (sel) => document.querySelector(sel);
const chip = (nombre, scope = "#map-content") => $(`${scope} button[data-nombre="${nombre}"]`);
const sectionText = (type, dir) => $(`#map-rel-${type}-${dir}`)?.closest("section")?.textContent ?? "";

describe("mapa de emociones: vista Conexiones", () => {
    beforeEach(() => setup());

    it("empieza en Conexiones con el selector de emociones", () => {
        expect($("#map-connections-btn").getAttribute("aria-pressed")).toBe("true");
        expect($("#map-picker")).not.toBeNull();
        expect(chip("Enojo").textContent).toContain("relacionadas");
    });

    it("muestra 'Sin relaciones' en emociones sin conexiones", () => {
        expect(chip("Ternura").textContent).toContain(es.map.countNone);
    });

    it("al elegir una emoción muestra de dónde viene y hacia dónde lleva", async () => {
        chip("Enojo").click();
        await flush();
        expect($("#map-selected-title").textContent).toBe("Enojo");
        expect(sectionText("escala_a", "in")).toContain(es.map.relEscalaDesde);
        expect(sectionText("escala_a", "in")).toContain("Irritabilidad");
        expect(sectionText("enmascara", "out")).toContain(es.map.relEnmascara);
        expect(sectionText("enmascara", "out")).toContain("Miedo");
        expect($("#map-rel-escala_a-out")).toBeNull();
    });

    it("las relaciones de entrada van antes de la emoción y las de salida después", async () => {
        chip("Enojo").click();
        await flush();
        const title = $("#map-selected-title");
        const incoming = $("#map-rel-escala_a-in");
        const outgoing = $("#map-rel-enmascara-out");
        expect(incoming.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(outgoing.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
    });

    it("tocar una emoción relacionada navega a ella y le da el foco", async () => {
        chip("Enojo").click();
        await flush();
        chip("Miedo", "#map-info-panel").click();
        await flush();
        expect($("#map-selected-title").textContent).toBe("Miedo");
        expect(document.activeElement).toBe($("#map-selected-title"));
        expect(sectionText("enmascara", "in")).toContain(es.map.relEnmascaradaPor);
        expect(sectionText("enmascara", "in")).toContain("Enojo");
    });

    it("'Todas las emociones' vuelve al selector con el foco en la emoción de origen", async () => {
        chip("Enojo").click();
        await flush();
        $("#map-back-btn").click();
        await flush();
        expect($("#map-picker")).not.toBeNull();
        expect(document.activeElement).toBe(chip("Enojo"));
    });

    it("'Ver emoción' abre el detalle de la emoción elegida", async () => {
        const handler = vi.fn();
        on("emotion:select", handler);
        chip("Enojo").click();
        await flush();
        $("#map-open-btn").click();
        off("emotion:select", handler);
        expect(handler).toHaveBeenCalledWith({ nombre: "Enojo" });
    });

    it("la búsqueda filtra el selector", async () => {
        const input = $("#map-search");
        input.value = "mied";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        await flush();
        expect(chip("Miedo")).not.toBeNull();
        expect(chip("Enojo")).toBeNull();
    });

    it("avisa cuando la búsqueda no encuentra nada", async () => {
        const input = $("#map-search");
        input.value = "zzz";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        await flush();
        expect($("#map-empty").textContent).toBe(es.map.searchEmpty);
    });
});

describe("mapa de emociones: vista Rueda", () => {
    beforeEach(async () => {
        setup();
        $("#map-wheel-btn").click();
        await flush();
    });

    it("dibuja una cuña por emoción, accesible como botón", () => {
        const wedges = document.querySelectorAll("#map-svg .map-node");
        expect(wedges).toHaveLength(emociones.length);
        expect(wedges[0].getAttribute("role")).toBe("button");
        expect($("#map-svg").getAttribute("role")).toBe("group");
    });

    it("tocar una cuña muestra sus conexiones y comparte la selección con Conexiones", async () => {
        $('#map-svg .map-node[data-nombre="Ansiedad"]').dispatchEvent(new MouseEvent("click", { bubbles: true }));
        await flush();
        expect($("#map-selected-title").textContent).toBe("Ansiedad");
        expect($('#map-svg .map-node[data-nombre="Ansiedad"]').getAttribute("aria-pressed")).toBe("true");
        expect($("#map-back-btn")).toBeNull();
        $("#map-connections-btn").click();
        await flush();
        expect($("#map-selected-title").textContent).toBe("Ansiedad");
    });

    it("las relaciones dirigidas llevan flecha", async () => {
        $('#map-svg .map-node[data-nombre="Enojo"]').dispatchEvent(new MouseEvent("click", { bubbles: true }));
        await flush();
        const arrows = document.querySelectorAll('#map-svg path[marker-end]');
        expect(arrows.length).toBeGreaterThan(0);
    });
});

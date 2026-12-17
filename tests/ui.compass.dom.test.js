// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createUI } from "../js/ui.jsx";
import { emociones, MOOD_CATEGORIES } from "../js/constants.js";

const T = {
    "compass.label": "Estados de ánimo",
    "compass.count": "{n} emociones",
    "compass.countOne": "1 emoción",
    "checkin.moodAgitado": "Agitado",
    "checkin.moodTriste": "Triste",
    "checkin.moodConfundido": "Confundido",
    "checkin.moodBien": "Bien",
};
const t = (k) => T[k] ?? k;

function buildDOM() {
    document.body.innerHTML = `
        <div id="mood-compass"></div>
        <div id="recent-section" class="hidden"><div id="recent-grid"></div></div>
        <div id="emotion-grid"></div>
        <dialog id="modal"><div id="modal-panel"><div id="modal-content"></div>
            <button id="share-btn" type="button"></button>
            <button id="diary-add-btn" type="button"></button>
            <button id="close-button" type="button">Cerrar</button>
        </div></dialog>
    `;
    const modal = document.getElementById("modal");
    modal.showModal = vi.fn();
    modal.close = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
}

function makeUI() {
    return createUI({
        emociones,
        getDisplayName: (n) => n,
        getEmotionField: (e, f) => e[f] ?? "",
        t,
        modalAnimationMs: 0,
        moodCategories: MOOD_CATEGORIES,
    });
}

const quadrant = (mood) => document.querySelector(`.compass-quadrant[data-mood="${mood}"]`);
const needleAngle = () => document.querySelector(".compass-needle").style.transform;

describe("inicio — brújula de estados de ánimo", () => {
    let ui;

    beforeEach(() => {
        buildDOM();
        ui = makeUI();
        ui.renderEmociones("");
    });

    it("muestra los cuatro cuadrantes en orden de brújula con su recuento", () => {
        const quads = [...document.querySelectorAll(".compass-quadrant")];
        expect(quads.map((q) => q.dataset.mood)).toEqual(["agitado", "bien", "triste", "confundido"]);
        expect(quadrant("confundido").textContent).toContain("3 emociones");
    });

    it("agrupa las 28 emociones en secciones, una ficha por emoción", () => {
        const sections = document.querySelectorAll("#emotion-grid .mood-section");
        expect(sections).toHaveLength(4);
        expect(document.querySelectorAll("#emotion-grid .emotion-tile")).toHaveLength(emociones.length);
        expect(document.querySelector("#mood-triste-title").textContent).toContain("Triste");
    });

    it("la aguja apunta al norte hasta que se elige un cuadrante", () => {
        expect(needleAngle()).toBe("rotate(0deg)");
    });

    it("tocar un cuadrante gira la aguja, salta a su sección y mueve el foco al título", () => {
        quadrant("triste").click();
        expect(needleAngle()).toBe("rotate(-135deg)");
        expect(quadrant("triste").getAttribute("aria-current")).toBe("true");
        expect(document.getElementById("mood-triste").scrollIntoView).toHaveBeenCalled();
        expect(document.activeElement?.id).toBe("mood-triste-title");
    });

    it("la búsqueda actualiza recuentos, deshabilita cuadrantes vacíos y oculta sus secciones", () => {
        ui.renderEmociones("Tristeza");
        expect(quadrant("triste").disabled).toBe(false);
        expect(quadrant("bien").disabled).toBe(true);
        expect(quadrant("bien").textContent).toContain("0 emociones");
        expect(document.getElementById("mood-bien")).toBeNull();
        expect(document.getElementById("mood-triste")).not.toBeNull();
    });

    it("tocar una ficha abre el detalle de esa emoción", () => {
        const tile = [...document.querySelectorAll(".emotion-tile")].find((b) => b.textContent === "Miedo");
        tile.click();
        expect(document.getElementById("modal").showModal).toHaveBeenCalled();
        expect(document.getElementById("modal-content").textContent).toContain("Miedo");
    });
});

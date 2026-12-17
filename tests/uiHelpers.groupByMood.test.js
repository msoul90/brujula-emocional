import { describe, it, expect } from "vitest";
import { groupEmotionsByMood, COMPASS_ORDER } from "../js/uiHelpers.js";
import { emociones, MOOD_CATEGORIES } from "../js/constants.js";

const cats = [
    { key: "bien", emotions: ["Calma", "Alegría"] },
    { key: "agitado", emotions: ["Enojo", "Miedo"] },
    { key: "triste", emotions: ["Tristeza"] },
    { key: "confundido", emotions: ["Confusión"] },
];
const em = (...names) => names.map((nombre) => ({ nombre }));

describe("groupEmotionsByMood", () => {
    it("ordena los grupos según la brújula", () => {
        const groups = groupEmotionsByMood(em("Calma", "Enojo", "Tristeza", "Confusión"), cats);
        expect(groups.map((g) => g.cat.key)).toEqual(COMPASS_ORDER);
    });

    it("respeta el orden de emociones de cada categoría", () => {
        const groups = groupEmotionsByMood(em("Miedo", "Enojo"), cats);
        expect(groups[0].emotions.map((e) => e.nombre)).toEqual(["Enojo", "Miedo"]);
    });

    it("descarta grupos vacíos (p. ej. tras una búsqueda)", () => {
        const groups = groupEmotionsByMood(em("Calma"), cats);
        expect(groups).toHaveLength(1);
        expect(groups[0].cat.key).toBe("bien");
    });

    it("con keepEmpty conserva los cuatro grupos", () => {
        const groups = groupEmotionsByMood(em("Calma"), cats, { keepEmpty: true });
        expect(groups.map((g) => [g.cat.key, g.emotions.length])).toEqual([
            ["agitado", 0], ["bien", 1], ["triste", 0], ["confundido", 0],
        ]);
    });

    it("las emociones sin categoría van a un grupo final, nunca desaparecen", () => {
        const groups = groupEmotionsByMood(em("Calma", "Nueva"), cats);
        const last = groups.at(-1);
        expect(last.cat).toBeNull();
        expect(last.emotions.map((e) => e.nombre)).toEqual(["Nueva"]);
    });

    it("con los datos reales, las 28 emociones quedan en exactamente un grupo", () => {
        const groups = groupEmotionsByMood(emociones, MOOD_CATEGORIES);
        const names = groups.flatMap((g) => g.emotions.map((e) => e.nombre));
        expect(names).toHaveLength(emociones.length);
        expect(new Set(names).size).toBe(emociones.length);
        expect(groups.every((g) => g.cat !== null)).toBe(true);
    });
});

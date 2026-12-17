import { describe, it, expect } from "vitest";
import { emociones, MOOD_CATEGORIES } from "../js/data/emotions.js";

/** sRGB hex → relative luminance (WCAG 2). */
function luminance(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
    const [x, y] = [luminance(a), luminance(b)];
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** sRGB hex → OKLCH hue in degrees and lightness. */
function oklch(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return { L, h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

/** Hue range (OKLCH degrees, start → end clockwise) each mood family lives in. */
const FAMILY_HUES = {
    agitado: [330, 72],
    confundido: [75, 104],
    bien: [100, 212],
    triste: [215, 322],
};

const inRange = (h, [a, b]) => (a <= b ? h >= a && h <= b : h >= a || h <= b);

describe("paleta de emociones", () => {
    it("cada emoción tiene un color propio", () => {
        const colors = emociones.map((e) => e.color.toLowerCase());
        expect(new Set(colors).size).toBe(colors.length);
    });

    it("el texto sobre el color cumple AAA (7:1)", () => {
        for (const e of emociones) {
            expect(contrast(e.color, e.text), e.nombre).toBeGreaterThanOrEqual(7);
        }
    });

    it("todos los colores comparten una luminosidad parecida", () => {
        for (const e of emociones) {
            const { L } = oklch(e.color);
            expect(L, e.nombre).toBeGreaterThanOrEqual(0.78);
            expect(L, e.nombre).toBeLessThanOrEqual(0.95);
        }
    });

    it("cada emoción usa la gama de su estado de ánimo", () => {
        for (const cat of MOOD_CATEGORIES) {
            for (const nombre of cat.emotions) {
                const e = emociones.find((x) => x.nombre === nombre);
                expect(inRange(oklch(e.color).h, FAMILY_HUES[cat.key]), `${nombre} (${cat.key})`).toBe(true);
            }
        }
    });
});

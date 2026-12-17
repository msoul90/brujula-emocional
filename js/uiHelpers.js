// @ts-check
import { normalizeText } from "./utils.js";

/**
 * @param {string} nombre
 * @returns {string}
 */
export function shortRecentLabel(nombre) {
    return nombre.length > 9 ? `${nombre.slice(0, 9)}...` : nombre;
}

/**
 * @param {any[]} emociones
 * @param {string} filter
 * @param {(nombre: string) => string} getDisplayName
 * @param {(e: any, field: string) => string} getEmotionField
 * @returns {any[]}
 */
export function filterEmotions(emociones, filter, getDisplayName, getEmotionField) {
    const normalized = normalizeText(filter.trim());
    if (!normalized) return emociones;
    return emociones.filter((e) => {
        const searchText = [
            e.nombre, getDisplayName(e.nombre),
            e.siente, e.dispara, e.mensaje,
            getEmotionField(e, "siente"), getEmotionField(e, "dispara"),
            getEmotionField(e, "mensaje"), getEmotionField(e, "respuesta"),
        ].map(normalizeText).join(" ");
        return searchText.includes(normalized);
    });
}

/**
 * @param {Array<{type: string, from: string, to: string}>} relaciones
 * @param {string} emocionNombre
 * @param {any[]} emociones
 * @returns {any[]}
 */
export function filterMaskedEmotions(relaciones, emocionNombre, emociones) {
    return relaciones
        .filter((r) => r.type === "enmascara" && r.from === emocionNombre)
        .map((r) => emociones.find((em) => em.nombre === r.to))
        .filter(Boolean);
}

/**
 * Compass reading order of the mood quadrants: top-left, top-right,
 * bottom-left, bottom-right. Matches the emotion map's quadrant view.
 * @type {readonly string[]}
 */
export const COMPASS_ORDER = ["agitado", "bien", "triste", "confundido"];

/**
 * Groups emotions by mood category, in compass order. Inside a group the
 * category's own emotion order is kept. Emotions that belong to no category
 * are returned in a trailing group with `cat: null`, so none ever disappears.
 * Empty groups are dropped unless `keepEmpty` is true.
 * @template {{ nombre: string }} E
 * @template {{ key: string, emotions: string[] }} C
 * @param {E[]} emociones
 * @param {C[]} moodCategories
 * @param {{ keepEmpty?: boolean }} [opts]
 * @returns {Array<{ cat: C | null, emotions: E[] }>}
 */
export function groupEmotionsByMood(emociones, moodCategories, { keepEmpty = false } = {}) {
    const byName = new Map(emociones.map((e) => [e.nombre, e]));
    const placed = new Set();
    const rank = (/** @type {C} */ c) => {
        const i = COMPASS_ORDER.indexOf(c.key);
        return i === -1 ? COMPASS_ORDER.length : i;
    };
    const groups = [...moodCategories]
        .sort((a, b) => rank(a) - rank(b))
        .map((cat) => {
            const emotions = /** @type {E[]} */ (cat.emotions
                .map((nombre) => byName.get(nombre))
                .filter((e) => e && !placed.has(e.nombre)));
            for (const e of emotions) placed.add(e.nombre);
            return { cat: /** @type {C | null} */ (cat), emotions };
        });
    const rest = emociones.filter((e) => !placed.has(e.nombre));
    if (rest.length) groups.push({ cat: null, emotions: rest });
    return keepEmpty ? groups : groups.filter((g) => g.emotions.length > 0);
}

// @ts-check
import { MOOD_CATEGORIES, EMOTION_RELATIONS } from "./constants.js";
import { getReadableTextColor } from "./utils.js";

/** @typedef {{ nombre: string, label: string, color: string }} MapNode */
/** @typedef {import('./data/emotions.js').EmotionRelation['type']} RelationType */
/** @typedef {{ ai: number, bi: number, type: RelationType }} MapEdge */
/** @typedef {{ color: string, dash: string, labelKey: string, inLabelKey?: string }} RelationStyle */
/** @typedef {{ nombre: string, label: string }} RelationMember */
/** @typedef {{ type: RelationType, incoming: boolean, labelKey: string, members: RelationMember[] }} RelationGroup */
/** @typedef {MapNode & { catIndex: number, startAngle: number, endAngle: number }} WheelNode */
/** @typedef {{ key: string, labelKey: string, color: string, ink: string, startAngle: number, endAngle: number, midAngle: number }} WheelCategory */
/** @typedef {{ nodes: WheelNode[], edges: MapEdge[], nameToIdx: Record<string, number>, categories: WheelCategory[], size: number, cx: number, cy: number, hubRadius: number, emotionRingInner: number, emotionRingOuter: number, catRingInner: number, catRingOuter: number }} WheelData */
/** @typedef {'connections'|'wheel'} MapView */

const WHEEL_MIN_SIZE = 260;
const WHEEL_MAX_SIZE = 460;
const WHEEL_PAD = 4;
const WHEEL_CAT_RING_RATIO = 0.075;
const WHEEL_RING_RATIO = 0.25;
const WHEEL_GAP_RAD = (1.4 * Math.PI) / 180;
export const WHEEL_LABEL_MIN_FONT = 9;
const WHEEL_LABEL_MAX_FONT = 12;

/**
 * Moods clockwise around the wheel, starting at the top-left: the same places
 * they take in the home compass (agitado top-left, bien top-right,
 * confundido bottom-right, triste bottom-left).
 */
const WHEEL_ORDER = ["agitado", "bien", "confundido", "triste"];

/**
 * Relation styles. Types with an `inLabelKey` are directional (from → to):
 * `labelKey` reads from the "from" side, `inLabelKey` from the "to" side.
 * @type {Record<RelationType, RelationStyle>}
 */
export const RELS = {
    coexiste: { color: "#6366f1", dash: "none", labelKey: "map.relCoexiste" },
    escala_a: { color: "#f97316", dash: "none", labelKey: "map.relEscalaA", inLabelKey: "map.relEscalaDesde" },
    enmascara: { color: "#a855f7", dash: "3,3", labelKey: "map.relEnmascara", inLabelKey: "map.relEnmascaradaPor" },
    opuesta: { color: "#14b8a6", dash: "6,3", labelKey: "map.relOpuesta" },
};

/** @param {RelationType} type @returns {boolean} */
export function isDirectional(type) {
    return Boolean(RELS[type].inLabelKey);
}

const ARROW_ID_PREFIX = "map-arrow-";

/** Arrowhead markers for directional relation types. @returns {string} */
function arrowMarkerDefs() {
    const markers = Object.entries(RELS)
        .filter(([, rel]) => rel.inLabelKey)
        .map(
            ([type, rel]) =>
                `<marker id="${ARROW_ID_PREFIX}${type}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${rel.color}"/></marker>`
        )
        .join("");
    return `<defs>${markers}</defs>`;
}

/** @param {RelationType} type @returns {string} */
function arrowAttr(type) {
    return isDirectional(type) ? ` marker-end="url(#${ARROW_ID_PREFIX}${type})"` : "";
}

/** @param {number} v @param {number} lo @param {number} hi @returns {number} */
function clamp(v, lo, hi) {
    return Math.min(Math.max(v, lo), hi);
}

/** @param {unknown} value @returns {string} */
export function escHtml(value) {
    let safe;
    if (value === null || value === undefined) {
        safe = "";
    } else if (typeof value === "string" || typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
        safe = String(value);
    } else {
        try {
            safe = JSON.stringify(value);
        } catch {
            safe = Object.prototype.toString.call(value);
        }
    }
    return safe.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

/** @param {unknown} value @returns {string} */
export function escAttr(value) {
    return escHtml(value).replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

/** @param {Record<string, number>} nameToIdx @returns {MapEdge[]} */
export function buildEdges(nameToIdx) {
    return EMOTION_RELATIONS.flatMap((r) => {
        const ai = nameToIdx[r.from];
        const bi = nameToIdx[r.to];
        if (ai === undefined || bi === undefined) {
            return [];
        }
        return [{ ai, bi, type: r.type }];
    });
}

/**
 * Plain (position-less) nodes and edges for the connections view.
 * @param {import('./data/emotions.js').Emotion[]} emociones
 * @param {import('./types.js').GetDisplayNameFn} getDisplayName
 * @returns {{ nodes: MapNode[], edges: MapEdge[] }}
 */
export function buildRelationGraph(emociones, getDisplayName) {
    /** @type {Record<string, number>} */
    const nameToIdx = {};
    const nodes = emociones.map((e, i) => {
        nameToIdx[e.nombre] = i;
        return { nombre: e.nombre, label: getDisplayName(e.nombre), color: e.color };
    });
    return { nodes, edges: buildEdges(nameToIdx) };
}

/**
 * How many distinct emotions each emotion is related to (two relations with
 * the same emotion count once).
 * @param {MapNode[]} nodes @param {MapEdge[]} edges @returns {Record<string, number>}
 */
export function connectionCounts(nodes, edges) {
    /** @type {Map<string, Set<string>>} */
    const neighbors = new Map(nodes.map((n) => [n.nombre, new Set()]));
    for (const e of edges) {
        const a = nodes[e.ai]?.nombre;
        const b = nodes[e.bi]?.nombre;
        if (!a || !b) continue;
        neighbors.get(a)?.add(b);
        neighbors.get(b)?.add(a);
    }
    return Object.fromEntries([...neighbors].map(([nombre, set]) => [nombre, set.size]));
}

/**
 * Relations of the selected emotion, grouped by type and, for directional
 * types, by direction: "Irritabilidad → Enojo" reads "Puede escalar a: Enojo"
 * from Irritabilidad but "Puede surgir de: Irritabilidad" from Enojo.
 * Groups follow RELS order, outgoing before incoming.
 * @param {string | null} selected @param {MapNode[]} nodes @param {MapEdge[]} edges
 * @returns {RelationGroup[] | null}
 */
export function buildGroupedRelations(selected, nodes, edges) {
    if (!selected) return null;
    /** @type {Map<string, RelationGroup>} */
    const groups = new Map();
    for (const e of edges) {
        const from = nodes[e.ai];
        const to = nodes[e.bi];
        if (!from || !to) continue;
        const isFrom = from.nombre === selected;
        if (!isFrom && to.nombre !== selected) continue;
        const rel = RELS[e.type];
        const incoming = !isFrom && Boolean(rel.inLabelKey);
        const key = `${e.type}:${incoming ? "in" : "out"}`;
        let group = groups.get(key);
        if (!group) {
            group = { type: e.type, incoming, labelKey: (incoming && rel.inLabelKey) || rel.labelKey, members: [] };
            groups.set(key, group);
        }
        const other = isFrom ? to : from;
        group.members.push({ nombre: other.nombre, label: other.label });
    }
    const order = Object.keys(RELS);
    return [...groups.values()].sort(
        (g1, g2) => order.indexOf(g1.type) - order.indexOf(g2.type) || Number(g1.incoming) - Number(g2.incoming)
    );
}

/** @param {number} width @returns {number} */
export function wheelSizeFor(width) {
    return clamp(width, WHEEL_MIN_SIZE, WHEEL_MAX_SIZE);
}

/**
 * Builds the geometry for a compass-style wheel: one full turn split into one
 * equal wedge per emotion, grouped in one arc per mood. Moods follow
 * WHEEL_ORDER clockwise, with the agitado/bien boundary at the top.
 * `categories` is indexed like MOOD_CATEGORIES.
 * @param {import('./data/emotions.js').Emotion[]} emociones
 * @param {import('./types.js').GetDisplayNameFn} getDisplayName
 * @param {number} size
 * @returns {WheelData}
 */
export function buildWheelData(emociones, getDisplayName, size) {
    const cx = size / 2;
    const cy = size / 2;
    const catRingOuter = size / 2 - WHEEL_PAD;
    const catRingInner = catRingOuter - size * WHEEL_CAT_RING_RATIO;
    const emotionRingOuter = catRingInner - 3;
    const emotionRingInner = emotionRingOuter - size * WHEEL_RING_RATIO;
    const hubRadius = emotionRingInner - 3;

    const ordered = WHEEL_ORDER.map((key) => MOOD_CATEGORIES.findIndex((c) => c.key === key))
        .filter((ci) => ci >= 0)
        .map((ci) => ({
            ci,
            cat: MOOD_CATEGORIES[ci],
            emotions: MOOD_CATEGORIES[ci].emotions
                .map((nombre) => emociones.find((e) => e.nombre === nombre))
                .filter((e) => e !== undefined),
        }));
    const total = ordered.reduce((n, o) => n + o.emotions.length, 0);
    const segAngle = (2 * Math.PI) / Math.max(total, 1);
    const firstLen = ordered[0]?.emotions.length ?? 0;
    let angleCursor = -Math.PI / 2 - firstLen * segAngle;

    /** @type {Record<string, number>} */
    const nameToIdx = {};
    /** @type {WheelNode[]} */
    const nodes = [];
    /** @type {WheelCategory[]} */
    const categories = [];

    for (const { ci, cat, emotions } of ordered) {
        const catStart = angleCursor;
        const catEnd = catStart + emotions.length * segAngle;
        emotions.forEach((e, i) => {
            const start = catStart + i * segAngle;
            const end = start + segAngle - WHEEL_GAP_RAD;
            nameToIdx[e.nombre] = nodes.length;
            nodes.push({
                nombre: e.nombre,
                label: getDisplayName(e.nombre),
                color: e.color,
                catIndex: ci,
                startAngle: start,
                endAngle: end,
            });
        });
        categories[ci] = {
            key: cat.key,
            labelKey: cat.labelKey,
            color: cat.color,
            ink: cat.ink,
            startAngle: catStart,
            endAngle: catEnd,
            midAngle: (catStart + catEnd) / 2,
        };
        angleCursor = catEnd;
    }

    return {
        nodes,
        edges: buildEdges(nameToIdx),
        nameToIdx,
        categories,
        size,
        cx,
        cy,
        hubRadius,
        emotionRingInner,
        emotionRingOuter,
        catRingInner,
        catRingOuter,
    };
}

/** @param {number} cx @param {number} cy @param {number} r @param {number} angle @returns {[number, number]} */
function polarPoint(cx, cy, r, angle) {
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
}

/** @param {number} cx @param {number} cy @param {number} rInner @param {number} rOuter @param {number} startAngle @param {number} endAngle @returns {string} */
function donutSegmentPath(cx, cy, rInner, rOuter, startAngle, endAngle) {
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    const [x1, y1] = polarPoint(cx, cy, rOuter, startAngle);
    const [x2, y2] = polarPoint(cx, cy, rOuter, endAngle);
    const [x3, y3] = polarPoint(cx, cy, rInner, endAngle);
    const [x4, y4] = polarPoint(cx, cy, rInner, startAngle);
    return `M${x1.toFixed(2)},${y1.toFixed(2)} A${rOuter.toFixed(2)},${rOuter.toFixed(2)} 0 ${largeArc} 1 ${x2.toFixed(2)},${y2.toFixed(2)} L${x3.toFixed(2)},${y3.toFixed(2)} A${rInner.toFixed(2)},${rInner.toFixed(2)} 0 ${largeArc} 0 ${x4.toFixed(2)},${y4.toFixed(2)} Z`;
}

/**
 * Radial label: reads outward from the hub. On the left half the text is
 * rotated 180° so it never renders upside down; since text always grows
 * from its anchor toward increasing local x, that anchor has to sit at the
 * OUTER edge there (growth then runs back toward the hub) instead of the
 * inner edge used on the right half — anchor="start" in both cases.
 * @param {number} cx @param {number} cy @param {number} midAngle @param {number} rInner @param {number} rOuter
 * @param {string} text @param {number} fontSize @param {string} fill @returns {string}
 */
function radialLabel(cx, cy, midAngle, rInner, rOuter, text, fontSize, fill) {
    const deg = (midAngle * 180) / Math.PI;
    const flip = Math.cos(midAngle) < 0;
    const rotate = flip ? deg + 180 : deg;
    const r = flip ? rOuter - 6 : rInner + 6;
    const [x, y] = polarPoint(cx, cy, r, midAngle);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${rotate.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" text-anchor="start" dominant-baseline="middle" font-size="${fontSize}" font-weight="700" fill="${fill}" pointer-events="none">${escHtml(text)}</text>`;
}

/**
 * Mood label laid along its arc (tangent to the ring), kept upright: on the
 * lower half it is turned the other way so it never reads upside down.
 * @param {number} cx @param {number} cy @param {number} r @param {number} midAngle
 * @param {string} text @param {string} fill @returns {string}
 */
function tangentLabel(cx, cy, r, midAngle, text, fill) {
    const deg = (midAngle * 180) / Math.PI;
    const rotate = Math.sin(midAngle) > 0 ? deg - 90 : deg + 90;
    const [x, y] = polarPoint(cx, cy, r, midAngle);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${rotate.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" text-anchor="middle" dominant-baseline="middle" font-size="12" font-weight="700" fill="${fill}" pointer-events="none">${escHtml(text)}</text>`;
}

/**
 * Picks the largest font size (never above the angular cap, so letters don't
 * bleed into neighboring wedges) that still fits the full label within the
 * available radial thickness; only truncates once the floor size still doesn't fit.
 * @param {string} text @param {number} ringThickness @param {number} angularCap @returns {{ fontSize: number, label: string }}
 */
export function fitWedgeLabel(text, ringThickness, angularCap) {
    const maxFont = clamp(angularCap, WHEEL_LABEL_MIN_FONT, WHEEL_LABEL_MAX_FONT);
    for (let fontSize = maxFont; fontSize >= WHEEL_LABEL_MIN_FONT; fontSize -= 0.5) {
        const maxChars = Math.floor((ringThickness - 10) / (fontSize * 0.58));
        if (text.length <= maxChars) return { fontSize, label: text };
    }
    const maxChars = Math.max(2, Math.floor((ringThickness - 10) / (WHEEL_LABEL_MIN_FONT * 0.58)));
    const label = text.length > maxChars ? text.slice(0, Math.max(1, maxChars - 1)) + "…" : text;
    return { fontSize: WHEEL_LABEL_MIN_FONT, label };
}

/** @param {number} cx @param {number} cy @param {number} r @param {boolean} dark @returns {string} */
function compassGlyph(cx, cy, r, dark) {
    const tickColor = dark ? "#475569" : "#cbd5e1";
    const inner = r * 0.4;
    let s = `<circle cx="${cx}" cy="${cy}" r="${inner.toFixed(1)}" fill="none" stroke="${tickColor}" stroke-width="1.5"/>`;
    for (const deg of [0, 90, 180, 270]) {
        const rad = (deg * Math.PI) / 180;
        const [x1, y1] = polarPoint(cx, cy, inner * 0.55, rad);
        const [x2, y2] = polarPoint(cx, cy, inner * 1.2, rad);
        s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${tickColor}" stroke-width="2" stroke-linecap="round"/>`;
    }
    return s;
}

/**
 * Chord between two wedges: a curve from the inner edge of one to the inner
 * edge of the other, bowed toward the centre.
 * @param {WheelData} wheelData @param {WheelNode} a @param {WheelNode} b @returns {string}
 */
function chordPath({ cx, cy, emotionRingInner }, a, b) {
    const r = emotionRingInner - 1;
    const [x1, y1] = polarPoint(cx, cy, r, (a.startAngle + a.endAngle) / 2);
    const [x2, y2] = polarPoint(cx, cy, r, (b.startAngle + b.endAngle) / 2);
    const qx = cx + ((x1 + x2) / 2 - cx) * 0.25;
    const qy = cy + ((y1 + y2) / 2 - cy) * 0.25;
    return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${qx.toFixed(1)},${qy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

/**
 * The wheel as SVG markup: emotions grouped by mood. With an emotion selected
 * its relations are drawn as chords across the centre (arrows for the
 * directional ones) and unrelated wedges fade.
 * @param {WheelData} wheelData
 * @param {string | null} sel
 * @param {{ t: import('./types.js').TFn }} options
 * @returns {string}
 */
export function buildWheelSvgBody(wheelData, sel, { t }) {
    const { nodes, edges, categories, cx, cy, hubRadius, emotionRingInner, emotionRingOuter, catRingInner, catRingOuter } = wheelData;
    const dark = document.documentElement.classList.contains("dark");
    const myEdges = sel ? edges.filter((e) => nodes[e.ai].nombre === sel || nodes[e.bi].nombre === sel) : [];
    const connectedNames = sel ? new Set(myEdges.flatMap((e) => [nodes[e.ai].nombre, nodes[e.bi].nombre])) : null;

    const catStr = categories
        .map((cat) => {
            const bgC = dark ? cat.ink + "33" : cat.color + "66";
            const strokeC = dark ? "#0f172a" : "#ffffff";
            const catTextC = dark ? "#f1f5f9" : cat.ink;
            const path = donutSegmentPath(cx, cy, catRingInner, catRingOuter, cat.startAngle, cat.endAngle);
            const label = tangentLabel(cx, cy, (catRingInner + catRingOuter) / 2, cat.midAngle, t(cat.labelKey), catTextC);
            return `<path d="${path}" fill="${bgC}" stroke="${strokeC}" stroke-width="1.5"/>${label}`;
        })
        .join("");

    const hubFill = dark ? "#1e293b" : "#f8fafc";
    const hubStroke = dark ? "#334155" : "#e2e8f0";
    let hubStr = `<circle cx="${cx}" cy="${cy}" r="${hubRadius.toFixed(1)}" fill="${hubFill}" stroke="${hubStroke}" stroke-width="1.5"/>`;
    if (!sel) hubStr += compassGlyph(cx, cy, hubRadius * 0.6, dark);

    const eStr = myEdges
        .map((e) => {
            const rel = RELS[e.type];
            return `<path d="${chordPath(wheelData, nodes[e.ai], nodes[e.bi])}" fill="none" stroke="${rel.color}" stroke-width="2.5" stroke-dasharray="${rel.dash}"${arrowAttr(e.type)}/>`;
        })
        .join("");

    const ringThickness = emotionRingOuter - emotionRingInner;
    const wedgeStr = nodes
        .map((n) => {
            const isSel = sel === n.nombre;
            const nodeOp = !connectedNames || isSel || connectedNames.has(n.nombre) ? 1 : 0.3;
            const strokeC = isSel ? (dark ? "#93c5fd" : "#2563eb") : dark ? "#0f172a" : "#ffffff";
            const strokeW = isSel ? 3 : 1.5;
            const path = donutSegmentPath(cx, cy, emotionRingInner, emotionRingOuter, n.startAngle, n.endAngle);
            const midAngle = (n.startAngle + n.endAngle) / 2;
            const arcPx = ((emotionRingInner + emotionRingOuter) / 2) * (n.endAngle - n.startAngle);
            const { fontSize, label: lbl } = fitWedgeLabel(n.label, ringThickness, arcPx * 0.75);
            const wedgeTextC = getReadableTextColor(n.color);
            return `<g class="map-node" data-nombre="${escAttr(n.nombre)}" tabindex="0" role="button" aria-pressed="${isSel}" aria-label="${escAttr(n.label)}" style="cursor:pointer" opacity="${nodeOp}">
            <path d="${path}" fill="${n.color}" stroke="${strokeC}" stroke-width="${strokeW}"/>
            ${radialLabel(cx, cy, midAngle, emotionRingInner, emotionRingOuter, lbl, fontSize, wedgeTextC)}
        </g>`;
        })
        .join("");

    return `${arrowMarkerDefs()}${catStr}${hubStr}<g pointer-events="none">${eStr}</g><g>${wedgeStr}</g>`;
}

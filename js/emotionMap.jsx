// @ts-check
import { render } from "preact";
import {
    buildRelationGraph,
    buildGroupedRelations,
    buildWheelData,
    connectionCounts,
    wheelSizeFor,
} from "./emotionMap.logic.js";
import { EmotionMapPanel } from "./emotionMap.view.jsx";
import { emit } from "./bus.js";

/** @typedef {import('./emotionMap.logic.js').MapView} MapView */
/** @typedef {import('./emotionMap.logic.js').WheelData} WheelData */
/** @typedef {import('./emotionMap.logic.js').MapNode} MapNode */
/** @typedef {import('./emotionMap.logic.js').MapEdge} MapEdge */
/** @typedef {{ click: (ev: MouseEvent) => void, keydown: (ev: KeyboardEvent) => void }} SvgEventHandler */

function containerW() {
    return document.getElementById("map-content")?.clientWidth || 340;
}

/**
 * Emotion map tab: "Conexiones" (pick an emotion, see what leads to it, what
 * it leads to and what goes with it) and "Rueda" (every emotion by mood).
 * Both views share the selected emotion.
 * @param {{
 *   emociones: import('./data/emotions.js').Emotion[],
 *   getDisplayName: import('./types.js').GetDisplayNameFn,
 *   t: import('./types.js').TFn,
 * }} deps
 */
export function createEmotionMap({ emociones, getDisplayName, t }) {
    /** @type {MapView} */
    let view = "connections";
    /** @type {string | null} */
    let selected = null;
    let query = "";
    /** @type {{ nodes: MapNode[], edges: MapEdge[] } | null} */
    let graph = null;
    /** @type {Record<string, number>} */
    let counts = {};
    /** @type {WheelData | null} */
    let wheelData = null;

    function ensureData() {
        if (!graph) {
            graph = buildRelationGraph(emociones, getDisplayName);
            counts = connectionCounts(graph.nodes, graph.edges);
        }
        const size = wheelSizeFor(containerW());
        if (!wheelData || Math.abs(wheelData.size - size) > 20) {
            wheelData = buildWheelData(emociones, getDisplayName, size);
        }
    }

    /**
     * After moving to another emotion, bring its card into view and give it
     * focus so keyboard and screen-reader users land on the new emotion.
     */
    function focusSelected() {
        requestAnimationFrame(() => {
            const title = document.getElementById("map-selected-title");
            if (!title) return;
            title.focus({ preventScroll: true });
            const anchorId = view === "connections" ? "map-content" : "map-info-panel";
            const anchor = document.getElementById(anchorId);
            const top = anchor?.getBoundingClientRect().top ?? 0;
            if (top < 0 || top > window.innerHeight * 0.6) {
                anchor?.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }

    /** @param {string | null} nombre */
    function select(nombre) {
        selected = nombre;
        render_();
        if (nombre) focusSelected();
    }

    /** @param {EventTarget | null} target @returns {string | null | undefined} undefined when not on a wedge */
    function wedgeName(target) {
        if (!(target instanceof Element)) return undefined;
        const node = target.closest(".map-node");
        if (!node) return undefined;
        return /** @type {HTMLElement} */ (node).dataset.nombre ?? null;
    }

    /** @type {SvgEventHandler} */
    const svgEventHandler = {
        click: (ev) => {
            const nombre = wedgeName(ev.target);
            if (nombre === undefined) {
                selected = null;
                render_();
                return;
            }
            if (nombre === selected) select(null);
            else {
                selected = nombre;
                render_();
            }
        },
        keydown: (ev) => {
            if (ev.key !== "Enter" && ev.key !== " ") return;
            const nombre = wedgeName(ev.target);
            if (!nombre) return;
            ev.preventDefault();
            selected = selected === nombre ? null : nombre;
            render_();
        },
    };

    function render_() {
        const wrap = document.getElementById("map-content");
        if (!wrap) return;
        ensureData();
        if (!graph || !wheelData) return;

        render(
            <EmotionMapPanel
                view={view}
                selected={selected}
                query={query}
                emociones={emociones}
                getDisplayName={getDisplayName}
                counts={counts}
                groups={buildGroupedRelations(selected, graph.nodes, graph.edges)}
                wheelData={wheelData}
                t={t}
                onView={(v) => {
                    view = v;
                    render_();
                }}
                onQuery={(q) => {
                    query = q;
                    render_();
                }}
                onPick={select}
                onBack={() => {
                    const from = selected;
                    selected = null;
                    render_();
                    requestAnimationFrame(() => {
                        const chip = from && document.querySelector(`#map-picker [data-nombre="${CSS.escape(from)}"]`);
                        if (chip instanceof HTMLElement) {
                            chip.focus({ preventScroll: true });
                            chip.scrollIntoView({ block: "center" });
                        }
                    });
                }}
                onOpenDetail={() => {
                    if (selected) emit("emotion:select", { nombre: selected });
                }}
                svgEventHandler={svgEventHandler}
            />,
            wrap
        );
    }

    function renderForTab() {
        render_();
    }

    function onLanguageChanged() {
        query = "";
        graph = null;
        wheelData = null;
        if (document.getElementById("map-content")) render_();
    }

    return { renderForTab, onLanguageChanged };
}

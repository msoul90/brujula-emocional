// @ts-check
import { useEffect, useRef } from "preact/hooks";
import { MOOD_CATEGORIES } from "./constants.js";
import { normalizeText } from "./utils.js";
import { groupEmotionsByMood } from "./uiHelpers.js";
import { RELS, isDirectional, buildWheelSvgBody } from "./emotionMap.logic.js";

/** @typedef {import('./emotionMap.logic.js').RelationType} RelationType */
/** @typedef {import('./emotionMap.logic.js').RelationGroup} RelationGroup */
/** @typedef {import('./emotionMap.logic.js').WheelData} WheelData */
/** @typedef {import('./emotionMap.logic.js').MapView} MapView */
/** @typedef {import('./data/emotions.js').Emotion} Emotion */
/** @typedef {import('./types.js').TFn} TFn */
/** @typedef {{ click: (ev: MouseEvent) => void, keydown: (ev: KeyboardEvent) => void }} SvgEventHandler */

/**
 * @typedef {{
 *   view: MapView,
 *   selected: string | null,
 *   query: string,
 *   emociones: Emotion[],
 *   getDisplayName: import('./types.js').GetDisplayNameFn,
 *   counts: Record<string, number>,
 *   groups: RelationGroup[] | null,
 *   wheelData: WheelData,
 *   t: TFn,
 *   onView: (view: MapView) => void,
 *   onQuery: (query: string) => void,
 *   onPick: (nombre: string) => void,
 *   onBack: () => void,
 *   onOpenDetail: () => void,
 *   svgEventHandler: SvgEventHandler,
 * }} EmotionMapPanelProps
 */

/** @param {string} nombre */
function moodOf(nombre) {
    return MOOD_CATEGORIES.find((c) => c.emotions.includes(nombre)) ?? null;
}

/** @param {TFn} t @param {number} n */
function countLabel(t, n) {
    if (n === 0) return t("map.countNone");
    return n === 1 ? t("map.countOne") : t("map.count").replace("{n}", String(n));
}

/**
 * Line sample in the relation's colour and dash; directional types end in an arrowhead.
 * @param {{ type: RelationType }} props
 */
function RelSwatch({ type }) {
    const rel = RELS[type];
    const directed = isDirectional(type);
    return (
        <svg width="22" height="10" viewBox="0 0 22 10" class="shrink-0" aria-hidden="true">
            <line x1="1" y1="5" x2={directed ? 15 : 21} y2="5" stroke={rel.color} stroke-width="2.5" stroke-dasharray={rel.dash} />
            {directed && <path d="M14,1 L21,5 L14,9 z" fill={rel.color} />}
        </svg>
    );
}

/** @param {{ e: Emotion, label: string, sub?: string, onPick: (nombre: string) => void }} props */
function EmotionChip({ e, label, sub, onPick }) {
    return (
        <button
            type="button"
            data-nombre={e.nombre}
            class="emotion-tile w-full min-h-11 px-3 py-2 rounded-xl flex flex-col justify-center text-left"
            style={`--ec:${e.color}; --et:${e.text}`}
            onClick={() => onPick(e.nombre)}
        >
            <span class="text-small font-bold">{label}</span>
            {sub && <span class="text-caption font-medium">{sub}</span>}
        </button>
    );
}

/** @param {{ t: TFn, view: MapView, onView: (view: MapView) => void }} props */
function ViewSwitch({ t, view, onView }) {
    /** @type {[MapView, string, string][]} */
    const tabs = [
        ["connections", "map-connections-btn", "map.viewConnections"],
        ["wheel", "map-wheel-btn", "map.viewWheel"],
    ];
    return (
        <div class="flex gap-1 p-1 mb-4 rounded-2xl bg-fill" role="group" aria-label={t("map.viewLabel")}>
            {tabs.map(([v, id, key]) => (
                <button
                    key={v}
                    id={id}
                    type="button"
                    aria-pressed={view === v}
                    onClick={() => onView(v)}
                    class={`flex-1 py-2 text-small font-bold rounded-xl transition-colors ${
                        view === v ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink-2"
                    }`}
                >
                    {t(key)}
                </button>
            ))}
        </div>
    );
}

/** @param {{ t: TFn, query: string, emociones: Emotion[], getDisplayName: (n: string) => string, counts: Record<string, number>, onQuery: (q: string) => void, onPick: (nombre: string) => void }} props */
function EmotionPicker({ t, query, emociones, getDisplayName, counts, onQuery, onPick }) {
    const norm = normalizeText(query.trim());
    const matches = norm ? emociones.filter((e) => normalizeText(getDisplayName(e.nombre)).includes(norm)) : emociones;
    const groups = groupEmotionsByMood(matches, MOOD_CATEGORIES);
    return (
        <div id="map-picker">
            <p class="text-small text-muted mb-3">{t("map.pickPrompt")}</p>
            <input
                id="map-search"
                type="search"
                autocomplete="off"
                aria-label={t("map.searchPlaceholder")}
                placeholder={t("map.searchPlaceholder")}
                value={query}
                onInput={(ev) => onQuery(/** @type {HTMLInputElement} */ (ev.currentTarget).value)}
                class="w-full mb-5 text-body px-4 py-2.5 rounded-2xl border border-line bg-surface text-ink placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-accent/30"
            />
            {groups.length === 0 && <p id="map-empty" class="text-small text-center text-subtle py-4">{t("map.searchEmpty")}</p>}
            {groups.map(({ cat, emotions }) => (
                <section key={cat?.key ?? "otras"} class="mb-6" aria-labelledby={`map-mood-${cat?.key ?? "otras"}`}>
                    <h3 id={`map-mood-${cat?.key ?? "otras"}`} class="flex items-center gap-2 text-small font-bold text-ink-2 mb-2">
                        {cat && <span class="w-2.5 h-2.5 rounded-full shrink-0" style={`background-color:${cat.color}`} aria-hidden="true" />}
                        {cat ? t(cat.labelKey) : t("compass.other")}
                    </h3>
                    <ul class="grid grid-cols-2 gap-2">
                        {emotions.map((e) => (
                            <li key={e.nombre}>
                                <EmotionChip e={e} label={getDisplayName(e.nombre)} sub={countLabel(t, counts[e.nombre] ?? 0)} onPick={onPick} />
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}

/** @param {{ t: TFn, group: RelationGroup, byName: Map<string, Emotion>, onPick: (nombre: string) => void }} props */
function RelationSection({ t, group, byName, onPick }) {
    const id = `map-rel-${group.type}-${group.incoming ? "in" : "out"}`;
    return (
        <section class="map-relation rounded-2xl border border-line-soft bg-surface p-3" aria-labelledby={id} data-rel-type={group.type}>
            <h4 id={id} class="flex items-center gap-2 text-small font-bold text-ink-2 mb-2">
                <RelSwatch type={group.type} />
                {t(group.labelKey)}
            </h4>
            <ul class="flex flex-wrap gap-2">
                {group.members.map((m) => {
                    const e = byName.get(m.nombre);
                    if (!e) return null;
                    return (
                        <li key={m.nombre}>
                            <EmotionChip e={e} label={m.label} onPick={onPick} />
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

function FlowArrow() {
    return (
        <div class="flex justify-center py-1 text-faint" aria-hidden="true">
            <svg width="16" height="20" viewBox="0 0 16 20">
                <path d="M8 1 V17 M2 11 L8 17 L14 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
        </div>
    );
}

/**
 * The selected emotion between what leads to it (above) and what it leads to
 * (below), then the symmetric relations. Every related emotion is a button.
 * @param {{ t: TFn, selected: string, emociones: Emotion[], getDisplayName: (n: string) => string, groups: RelationGroup[], onPick: (nombre: string) => void, onOpenDetail: () => void, onBack?: () => void }} props
 */
function ConnectionsDetail({ t, selected, emociones, getDisplayName, groups, onPick, onOpenDetail, onBack }) {
    const byName = new Map(emociones.map((e) => [e.nombre, e]));
    const e = byName.get(selected);
    if (!e) return null;
    const mood = moodOf(selected);
    const incoming = groups.filter((g) => g.incoming);
    const outgoing = groups.filter((g) => !g.incoming && isDirectional(g.type));
    const symmetric = groups.filter((g) => !isDirectional(g.type));
    const section = (/** @type {RelationGroup} */ g) => (
        <RelationSection key={`${g.type}:${g.incoming}`} t={t} group={g} byName={byName} onPick={onPick} />
    );
    return (
        <div id="map-info-panel">
            {onBack && (
                <button type="button" id="map-back-btn" onClick={onBack}
                    class="inline-flex items-center gap-1 mb-3 -ml-1 px-2 py-2 rounded-xl text-small font-medium text-muted hover:text-ink hover:bg-fill transition-colors">
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M15 18l-6-6 6-6" />
                    </svg>
                    {t("map.back")}
                </button>
            )}
            {incoming.length > 0 && (
                <div class="space-y-2">
                    {incoming.map(section)}
                    <FlowArrow />
                </div>
            )}
            <div class="emotion-swatch rounded-2xl p-4 flex items-center justify-between gap-3" style={`--ec:${e.color}; --et:${e.text}`}>
                <div class="min-w-0">
                    {mood && <p class="text-caption font-medium">{t(mood.labelKey)}</p>}
                    <h3 id="map-selected-title" tabIndex={-1} class="text-title font-bold outline-none">{getDisplayName(selected)}</h3>
                </div>
                <button type="button" id="map-open-btn" onClick={onOpenDetail}
                    class="shrink-0 px-3 py-2 rounded-xl text-small font-bold bg-surface text-ink border border-line-soft hover:bg-fill transition-colors">
                    {t("map.openEmotion")}
                </button>
            </div>
            {outgoing.length > 0 && (
                <div class="space-y-2">
                    <FlowArrow />
                    {outgoing.map(section)}
                </div>
            )}
            {symmetric.length > 0 && <div class="space-y-2 mt-4">{symmetric.map(section)}</div>}
            {groups.length === 0 && <p class="text-small text-subtle mt-3">{t("map.infoNone")}</p>}
        </div>
    );
}

/** @param {{ t: TFn }} props */
function RelationLegend({ t }) {
    return (
        <ul class="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-3 mb-2" aria-label={t("map.legendLabel")}>
            {Object.entries(RELS).map(([type, rel]) => (
                <li key={type} class="flex items-center gap-2 text-caption text-muted">
                    <RelSwatch type={/** @type {RelationType} */ (type)} />
                    {t(rel.labelKey)}
                </li>
            ))}
        </ul>
    );
}

/** @param {{ t: TFn, wheelData: WheelData, selected: string | null, svgEventHandler: SvgEventHandler }} props */
function Wheel({ t, wheelData, selected, svgEventHandler }) {
    const svgRef = useRef(/** @type {SVGSVGElement | null} */ (null));
    useEffect(() => {
        const svg = svgRef.current;
        if (!svg) return;
        svg.innerHTML = buildWheelSvgBody(wheelData, selected, { t });
        svg.onclick = svgEventHandler.click;
        svg.onkeydown = svgEventHandler.keydown;
    });
    const { size } = wheelData;
    return (
        <svg
            id="map-svg"
            ref={svgRef}
            viewBox={`0 0 ${size} ${size}`}
            class="block w-full max-w-[460px] mx-auto"
            style="touch-action:pan-y"
            role="group"
            aria-label={t("map.wheelLabel")}
        />
    );
}

/** @param {EmotionMapPanelProps} props */
export function EmotionMapPanel({
    view,
    selected,
    query,
    emociones,
    getDisplayName,
    counts,
    groups,
    wheelData,
    t,
    onView,
    onQuery,
    onPick,
    onBack,
    onOpenDetail,
    svgEventHandler,
}) {
    const detail = selected && groups && (
        <ConnectionsDetail
            t={t}
            selected={selected}
            emociones={emociones}
            getDisplayName={getDisplayName}
            groups={groups}
            onPick={onPick}
            onOpenDetail={onOpenDetail}
            onBack={view === "connections" ? onBack : undefined}
        />
    );
    return (
        <div>
            <ViewSwitch t={t} view={view} onView={onView} />
            {view === "connections" ? (
                detail || (
                    <EmotionPicker t={t} query={query} emociones={emociones} getDisplayName={getDisplayName} counts={counts} onQuery={onQuery} onPick={onPick} />
                )
            ) : (
                <div>
                    <Wheel t={t} wheelData={wheelData} selected={selected} svgEventHandler={svgEventHandler} />
                    <RelationLegend t={t} />
                    {detail ? <div class="mt-4">{detail}</div> : <p id="map-hint" class="text-small text-muted text-center mt-2">{t("map.wheelHint")}</p>}
                </div>
            )}
        </div>
    );
}

import { describe, it, expect } from "vitest";
import {
    escHtml, escAttr,
    graphHeightFor,
    hasNodeMatch,
    buildGroupedRelations,
    buildEdges,
    isDirectional,
    pullBack,
    endAtCircle,
    RELS,
    wheelSizeFor,
    buildWheelData,
    fitWedgeLabel,
} from "../js/emotionMap.logic.js";
import { emociones, MOOD_CATEGORIES } from "../js/data/emotions.js";

describe("escHtml", () => {
    it("escapa & < >", () => {
        expect(escHtml("<b>AT&T</b>")).toBe("&lt;b&gt;AT&amp;T&lt;/b&gt;");
    });

    it("convierte números a string", () => {
        expect(escHtml(42)).toBe("42");
    });

    it("devuelve string vacío para null", () => {
        expect(escHtml(null)).toBe("");
    });

    it("devuelve string vacío para undefined", () => {
        expect(escHtml(undefined)).toBe("");
    });

    it("no escapa comillas dobles", () => {
        expect(escHtml('"hola"')).toBe('"hola"');
    });
});

describe("escAttr", () => {
    it("escapa comillas dobles y simples además de < > &", () => {
        expect(escAttr('<a href="x">it\'s</a>')).toBe("&lt;a href=&quot;x&quot;&gt;it&#39;s&lt;/a&gt;");
    });

    it("delega a escHtml para el resto", () => {
        expect(escAttr("<b>")).toBe("&lt;b&gt;");
    });
});

// Constantes internas: GRAPH_H_NARROW=430, GRAPH_H_SMALL=410, GRAPH_H_DEFAULT=460
// BP_NARROW=360, BP_SMALL=420, MIN_H=420, MAX_H=560
describe("graphHeightFor", () => {
    it("usa altura estrecha para anchos pequeños (< 360)", () => {
        const h = graphHeightFor(300, 20, 28);
        expect(h).toBe(430);
    });

    it("usa base estrecha para anchos medianos (360 ≤ w < 420), con piso de 420", () => {
        const h = graphHeightFor(390, 20, 28);
        expect(h).toBe(420);
    });

    it("usa altura por defecto para anchos normales (≥ 420)", () => {
        const h = graphHeightFor(500, 20, 28);
        expect(h).toBe(460);
    });

    it("incrementa la altura con más nodos", () => {
        const base = graphHeightFor(500, 20, 28);
        const more = graphHeightFor(500, 30, 28);
        expect(more).toBeGreaterThan(base);
    });

    it("no supera el máximo de 560", () => {
        expect(graphHeightFor(500, 200, 200)).toBeLessThanOrEqual(560);
    });

    it("no baja del mínimo de 420", () => {
        expect(graphHeightFor(500, 0, 0)).toBeGreaterThanOrEqual(420);
    });
});

const nodes = [
    { nombre: "Calma",    label: "Calma",    color: "#abc", x: 0, y: 0 },
    { nombre: "Ansiedad", label: "Anxiety",  color: "#def", x: 1, y: 1 },
    { nombre: "Alegría",  label: "Alegría",  color: "#f00", x: 2, y: 2 },
];

describe("hasNodeMatch", () => {
    it("devuelve true si hay un nodo seleccionado (sin importar el filtro)", () => {
        expect(hasNodeMatch(nodes, "xyz", "Calma")).toBe(true);
    });

    it("devuelve true si el filtro está vacío", () => {
        expect(hasNodeMatch(nodes, "", null)).toBe(true);
    });

    it("devuelve true si algún label coincide con el filtro", () => {
        expect(hasNodeMatch(nodes, "Calma", null)).toBe(true);
    });

    it("devuelve true con coincidencia parcial insensible a mayúsculas", () => {
        expect(hasNodeMatch(nodes, "anxiety", null)).toBe(true);
    });

    it("devuelve false si ningún label coincide", () => {
        expect(hasNodeMatch(nodes, "zzz_noexiste", null)).toBe(false);
    });
});

const edges = [
    { ai: 0, bi: 1, type: "coexiste"  },
    { ai: 0, bi: 2, type: "escala_a"  },
    { ai: 1, bi: 2, type: "enmascara" },
];

describe("buildGroupedRelations", () => {
    it("devuelve null si no hay nodo seleccionado", () => {
        expect(buildGroupedRelations(null, nodes, edges)).toBeNull();
    });

    /** @param {ReturnType<typeof buildGroupedRelations>} groups @param {string} type @param {boolean} incoming */
    const findGroup = (groups, type, incoming) => groups.find((g) => g.type === type && g.incoming === incoming);

    it("agrupa relaciones por tipo para el nodo seleccionado", () => {
        const result = buildGroupedRelations("Calma", nodes, edges);
        expect(result).not.toBeNull();
        expect(findGroup(result, "coexiste", false).names).toContain("Anxiety");
        expect(findGroup(result, "escala_a", false).names).toContain("Alegría");
    });

    it("no incluye relaciones que no pertenecen al nodo seleccionado", () => {
        const result = buildGroupedRelations("Calma", nodes, edges);
        expect(result.some((g) => g.type === "enmascara")).toBe(false);
    });

    it("usa la etiqueta de salida desde el origen de una relación dirigida", () => {
        const group = findGroup(buildGroupedRelations("Calma", nodes, edges), "escala_a", false);
        expect(group.labelKey).toBe("map.relEscalaA");
    });

    it("usa la etiqueta inversa desde el destino de una relación dirigida", () => {
        const result = buildGroupedRelations(nodes[2].nombre, nodes, edges);
        const escala = findGroup(result, "escala_a", true);
        expect(escala.labelKey).toBe("map.relEscalaDesde");
        expect(escala.names).toEqual([nodes[0].label]);
        const enmascara = findGroup(result, "enmascara", true);
        expect(enmascara.labelKey).toBe("map.relEnmascaradaPor");
        expect(enmascara.names).toEqual([nodes[1].label]);
        expect(findGroup(result, "escala_a", false)).toBeUndefined();
    });

    it("las relaciones simétricas no distinguen dirección", () => {
        const result = buildGroupedRelations(nodes[1].nombre, nodes, edges);
        const coexiste = findGroup(result, "coexiste", false);
        expect(coexiste.labelKey).toBe("map.relCoexiste");
        expect(coexiste.names).toEqual([nodes[0].label]);
    });

    it("ordena según RELS, salida antes que entrada", () => {
        const twoWayEdges = [
            { ai: 2, bi: 0, type: "escala_a" },
            { ai: 0, bi: 1, type: "escala_a" },
            { ai: 0, bi: 2, type: "coexiste" },
        ];
        const result = buildGroupedRelations(nodes[0].nombre, nodes, twoWayEdges);
        expect(result.map((g) => `${g.type}:${g.incoming}`)).toEqual([
            "coexiste:false",
            "escala_a:false",
            "escala_a:true",
        ]);
    });

    it("devuelve lista vacía si el nodo no tiene edges", () => {
        const isolatedNodes = [{ nombre: "Solo", label: "Solo", color: "#000", x: 0, y: 0 }];
        const result = buildGroupedRelations("Solo", isolatedNodes, []);
        expect(result).toEqual([]);
    });
});

describe("relaciones dirigidas con datos reales", () => {
    const realNodes = emociones.map((e) => ({ nombre: e.nombre, label: e.nombre, color: e.color, x: 0, y: 0 }));
    const nameToIdx = Object.fromEntries(realNodes.map((n, i) => [n.nombre, i]));
    const realEdges = buildEdges(nameToIdx);

    it("Enojo puede surgir de Irritabilidad, no escalar a ella", () => {
        const result = buildGroupedRelations("Enojo", realNodes, realEdges);
        const desde = result.find((g) => g.type === "escala_a" && g.incoming);
        expect(desde.names).toContain("Irritabilidad");
        const hacia = result.find((g) => g.type === "escala_a" && !g.incoming);
        expect(hacia?.names ?? []).not.toContain("Irritabilidad");
    });

    it("Miedo puede quedar oculto tras Enojo", () => {
        const result = buildGroupedRelations("Miedo", realNodes, realEdges);
        const tras = result.find((g) => g.type === "enmascara" && g.incoming);
        expect(tras.names).toContain("Enojo");
    });
});

describe("isDirectional", () => {
    it("solo escala_a y enmascara son dirigidas", () => {
        expect(Object.keys(RELS).filter(isDirectional)).toEqual(["escala_a", "enmascara"]);
    });
});

describe("pullBack", () => {
    it("retrocede la distancia indicada desde el destino", () => {
        expect(pullBack(0, 0, 100, 0, 20)).toEqual([80, 0]);
    });

    it("devuelve el destino si el segmento es más corto que la distancia", () => {
        expect(pullBack(0, 0, 10, 0, 20)).toEqual([10, 0]);
    });
});

describe("endAtCircle", () => {
    it("termina donde el segmento entra al círculo desde el destino", () => {
        const [x, y] = endAtCircle(-100, 0, 100, 0, 0, 0, 50);
        expect(x).toBeCloseTo(50);
        expect(y).toBeCloseTo(0);
    });

    it("devuelve el destino si el segmento no cruza el círculo", () => {
        expect(endAtCircle(100, 100, 120, 100, 0, 0, 50)).toEqual([120, 100]);
    });
});

describe("wheelSizeFor", () => {
    it("respeta el mínimo de 260", () => {
        expect(wheelSizeFor(100)).toBe(260);
    });

    it("respeta el máximo de 460", () => {
        expect(wheelSizeFor(900)).toBe(460);
    });

    it("devuelve el ancho tal cual dentro del rango", () => {
        expect(wheelSizeFor(340)).toBe(340);
    });
});

const identity = (nombre) => nombre;

describe("buildWheelData", () => {
    it("incluye un nodo por cada emoción", () => {
        const data = buildWheelData(emociones, identity, 340);
        expect(data.nodes).toHaveLength(emociones.length);
    });

    it("crea una categoría por cada MOOD_CATEGORIES", () => {
        const data = buildWheelData(emociones, identity, 340);
        expect(data.categories).toHaveLength(MOOD_CATEGORIES.length);
    });

    it("asigna a cada nodo el catIndex de su categoría", () => {
        const data = buildWheelData(emociones, identity, 340);
        const catIdxByName = {};
        MOOD_CATEGORIES.forEach((cat, ci) => cat.emotions.forEach((n) => { catIdxByName[n] = ci; }));
        for (const n of data.nodes) {
            expect(n.catIndex).toBe(catIdxByName[n.nombre]);
        }
    });

    it("las categorías cubren un giro completo sin superponerse", () => {
        const data = buildWheelData(emociones, identity, 340);
        const sorted = [...data.categories].sort((a, b) => a.startAngle - b.startAngle);
        for (let i = 1; i < sorted.length; i++) {
            expect(sorted[i].startAngle).toBeCloseTo(sorted[i - 1].endAngle, 5);
        }
        expect(sorted[0].endAngle - sorted[0].startAngle).toBeCloseTo((2 * Math.PI) / MOOD_CATEGORIES.length, 5);
    });

    it("cada nodo cae dentro del rango angular de su categoría", () => {
        const data = buildWheelData(emociones, identity, 340);
        for (const n of data.nodes) {
            const cat = data.categories[n.catIndex];
            expect(n.startAngle).toBeGreaterThanOrEqual(cat.startAngle - 1e-6);
            expect(n.endAngle).toBeLessThanOrEqual(cat.endAngle + 1e-6);
        }
    });

    it("genera edges consistentes con EMOTION_RELATIONS vía nameToIdx", () => {
        const data = buildWheelData(emociones, identity, 340);
        for (const e of data.edges) {
            expect(data.nodes[e.ai]).toBeDefined();
            expect(data.nodes[e.bi]).toBeDefined();
        }
    });
});

describe("fitWedgeLabel", () => {
    it("mantiene el texto completo cuando hay espacio de sobra", () => {
        const { label, fontSize } = fitWedgeLabel("Calma", 90, 12);
        expect(label).toBe("Calma");
        expect(fontSize).toBeGreaterThan(0);
    });

    it("nunca devuelve una fuente mayor que el tope angular", () => {
        const { fontSize } = fitWedgeLabel("Calma", 90, 8);
        expect(fontSize).toBeLessThanOrEqual(8);
    });

    it("reduce la fuente antes de truncar cuando el ancho es limitado", () => {
        const wide = fitWedgeLabel("Frustración", 90, 12);
        const narrow = fitWedgeLabel("Frustración", 40, 12);
        expect(narrow.fontSize).toBeLessThan(wide.fontSize);
    });

    it("trunca con elipsis solo si ni la fuente mínima entra", () => {
        const { label, fontSize } = fitWedgeLabel("Frustración", 12, 12);
        expect(label.endsWith("…")).toBe(true);
        expect(label.length).toBeLessThan("Frustración".length);
        expect(fontSize).toBe(6.5);
    });

    it("no trunca por debajo de 2 caracteres visibles", () => {
        const { label } = fitWedgeLabel("Aburrimiento", 1, 12);
        expect(label.length).toBeGreaterThanOrEqual(2);
    });
});

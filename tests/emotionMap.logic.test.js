import { describe, it, expect } from "vitest";
import {
    escHtml, escAttr,
    buildGroupedRelations,
    buildRelationGraph,
    connectionCounts,
    isDirectional,
    RELS,
    WHEEL_LABEL_MIN_FONT,
    wheelSizeFor,
    buildWheelData,
    fitWedgeLabel,
} from "../js/emotionMap.logic.js";
import { emociones, MOOD_CATEGORIES, EMOTION_RELATIONS } from "../js/data/emotions.js";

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
const nodes = [
    { nombre: "Calma",    label: "Calma",    color: "#abc", x: 0, y: 0 },
    { nombre: "Ansiedad", label: "Anxiety",  color: "#def", x: 1, y: 1 },
    { nombre: "Alegría",  label: "Alegría",  color: "#f00", x: 2, y: 2 },
];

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
        expect(findGroup(result, "coexiste", false).members.map((m) => m.label)).toContain("Anxiety");
        expect(findGroup(result, "escala_a", false).members.map((m) => m.nombre)).toContain("Alegría");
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
        expect(escala.members).toEqual([{ nombre: nodes[0].nombre, label: nodes[0].label }]);
        const enmascara = findGroup(result, "enmascara", true);
        expect(enmascara.labelKey).toBe("map.relEnmascaradaPor");
        expect(enmascara.members).toEqual([{ nombre: nodes[1].nombre, label: nodes[1].label }]);
        expect(findGroup(result, "escala_a", false)).toBeUndefined();
    });

    it("las relaciones simétricas no distinguen dirección", () => {
        const result = buildGroupedRelations(nodes[1].nombre, nodes, edges);
        const coexiste = findGroup(result, "coexiste", false);
        expect(coexiste.labelKey).toBe("map.relCoexiste");
        expect(coexiste.members.map((m) => m.nombre)).toEqual([nodes[0].nombre]);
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
    const { nodes: realNodes, edges: realEdges } = buildRelationGraph(emociones, (n) => n);

    it("Enojo puede surgir de Irritabilidad, no escalar a ella", () => {
        const result = buildGroupedRelations("Enojo", realNodes, realEdges);
        const desde = result.find((g) => g.type === "escala_a" && g.incoming);
        expect(desde.members.map((m) => m.nombre)).toContain("Irritabilidad");
        const hacia = result.find((g) => g.type === "escala_a" && !g.incoming);
        expect((hacia?.members ?? []).map((m) => m.nombre)).not.toContain("Irritabilidad");
    });

    it("Miedo puede ocultarse tras Enojo", () => {
        const result = buildGroupedRelations("Miedo", realNodes, realEdges);
        const tras = result.find((g) => g.type === "enmascara" && g.incoming);
        expect(tras.members.map((m) => m.nombre)).toContain("Enojo");
    });
});

describe("buildRelationGraph", () => {
    it("crea un nodo por emoción con su nombre traducido", () => {
        const { nodes } = buildRelationGraph(emociones, (n) => `x-${n}`);
        expect(nodes).toHaveLength(emociones.length);
        expect(nodes[0].label).toBe(`x-${emociones[0].nombre}`);
    });

    it("conserva la dirección from → to de cada relación", () => {
        const { nodes, edges } = buildRelationGraph(emociones, (n) => n);
        const e = edges.find((x) => x.type === "escala_a" && nodes[x.ai].nombre === "Irritabilidad");
        expect(nodes[e.bi].nombre).toBe("Enojo");
    });
});

describe("connectionCounts", () => {
    it("cuenta emociones distintas, no relaciones", () => {
        const twice = [
            { ai: 0, bi: 1, type: "coexiste" },
            { ai: 0, bi: 1, type: "escala_a" },
            { ai: 2, bi: 0, type: "opuesta" },
        ];
        expect(connectionCounts(nodes, twice)).toEqual({ Calma: 2, Ansiedad: 1, "Alegría": 1 });
    });

    it("da 0 a las emociones sin relaciones", () => {
        expect(connectionCounts(nodes, [])).toEqual({ Calma: 0, Ansiedad: 0, "Alegría": 0 });
    });
});

describe("isDirectional", () => {
    it("solo escala_a y enmascara son dirigidas", () => {
        expect(Object.keys(RELS).filter(isDirectional)).toEqual(["escala_a", "enmascara"]);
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
        expect(sorted.at(-1).endAngle - sorted[0].startAngle).toBeCloseTo(2 * Math.PI, 5);
    });

    it("da a cada emoción el mismo ángulo", () => {
        const data = buildWheelData(emociones, identity, 340);
        const spans = data.nodes.map((n) => n.endAngle - n.startAngle);
        for (const s of spans) expect(s).toBeCloseTo(spans[0], 6);
    });

    it("sigue el orden de la brújula: agitado arriba a la izquierda, bien arriba a la derecha", () => {
        const data = buildWheelData(emociones, identity, 340);
        const cat = (key) => data.categories[MOOD_CATEGORIES.findIndex((c) => c.key === key)];
        const dir = (c) => [Math.cos(c.midAngle), Math.sin(c.midAngle)];
        const [ax, ay] = dir(cat("agitado"));
        const [bx, by] = dir(cat("bien"));
        const [cx, cy] = dir(cat("confundido"));
        const [tx, ty] = dir(cat("triste"));
        expect(ax).toBeLessThan(0); expect(ay).toBeLessThan(0);
        expect(bx).toBeGreaterThan(0); expect(by).toBeLessThan(0);
        expect(cx).toBeGreaterThan(0); expect(cy).toBeGreaterThan(0);
        expect(tx).toBeLessThan(0); expect(ty).toBeGreaterThan(0);
    });

    it("deja espacio para nombres largos a 360 px sin bajar del mínimo", () => {
        const data = buildWheelData(emociones, identity, 358);
        const thickness = data.emotionRingOuter - data.emotionRingInner;
        for (const n of data.nodes) {
            const arc = ((data.emotionRingInner + data.emotionRingOuter) / 2) * (n.endAngle - n.startAngle);
            const { label } = fitWedgeLabel(n.label, thickness, arc * 0.75);
            expect(label).toBe(n.label);
        }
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
        const { fontSize } = fitWedgeLabel("Calma", 90, 10);
        expect(fontSize).toBeLessThanOrEqual(10);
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
        expect(fontSize).toBe(WHEEL_LABEL_MIN_FONT);
    });

    it("no trunca por debajo de 2 caracteres visibles", () => {
        const { label } = fitWedgeLabel("Aburrimiento", 1, 12);
        expect(label.length).toBeGreaterThanOrEqual(2);
    });
});

describe("EMOTION_RELATIONS: integridad de datos", () => {
    const names = new Set(emociones.map((e) => e.nombre));

    it("solo relaciona emociones que existen", () => {
        for (const r of EMOTION_RELATIONS) {
            expect(names.has(r.from), r.from).toBe(true);
            expect(names.has(r.to), r.to).toBe(true);
        }
    });

    it("no relaciona una emoción consigo misma", () => {
        for (const r of EMOTION_RELATIONS) expect(r.from).not.toBe(r.to);
    });

    it("no repite relaciones (en ningún sentido para las simétricas)", () => {
        const seen = new Set();
        for (const r of EMOTION_RELATIONS) {
            const key = isDirectional(r.type) ? `${r.type}:${r.from}>${r.to}` : `${r.type}:${[r.from, r.to].sort().join("|")}`;
            expect(seen.has(key), key).toBe(false);
            seen.add(key);
        }
    });

    it("Celos puede escalar a Enojo (y Enojo lo muestra como origen)", () => {
        const { nodes: n, edges: e } = buildRelationGraph(emociones, (x) => x);
        const desde = buildGroupedRelations("Enojo", n, e).find((g) => g.type === "escala_a" && g.incoming);
        expect(desde.members.map((m) => m.nombre)).toContain("Celos");
    });
});

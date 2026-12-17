/** @type {import('tailwindcss').Config} */

/**
 * Semantic colour tokens. Values live in styles.css as RGB triplets
 * (`--c-<name>: R G B`) with a light set on :root and a dark set on html.dark,
 * so components never branch on the theme. `<alpha-value>` keeps opacity
 * modifiers working (e.g. `bg-surface/80`).
 * @param {string} name
 */
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

module.exports = {
    content: [
        "./index.html",
        "./js/**/*.js",
        "./js/**/*.jsx",
        "./app.js",
        "./loader.js",
    ],
    // `dark:` variants are for rare exceptions only; prefer a token.
    darkMode: "class",
    theme: {
        /*
         * Type scale. Replaces Tailwind's defaults on purpose: only these five
         * sizes and three weights exist, so new UI cannot drift off-scale.
         * Steps follow a ~1.25 ratio from a 16px body; line-heights sit on a
         * 4px grid. One family: Atkinson Hyperlegible Next (self-hosted,
         * pwa/fonts), chosen for legibility (distinct I/l/1, open apertures).
         */
        fontFamily: {
            sans: ["'Atkinson Hyperlegible Next'", "system-ui", "-apple-system", "'Segoe UI'", "Roboto", "sans-serif"],
        },
        fontSize: {
            caption: ["0.75rem",  { lineHeight: "1rem" }],     // 12/16  meta, chips, nav labels
            small:   ["0.875rem", { lineHeight: "1.25rem" }],  // 14/20  labels, secondary text, buttons
            body:    ["1rem",     { lineHeight: "1.5rem" }],   // 16/24  reading text
            title:   ["1.25rem",  { lineHeight: "1.75rem" }],  // 20/28  section and dialog headings
            display: ["1.75rem",  { lineHeight: "2.25rem" }],  // 28/36  emotion name, message quote
        },
        fontWeight: {
            normal: "400",
            medium: "500",
            bold:   "700",
        },
        extend: {
            colors: {
                canvas:  token("canvas"),        // page background
                surface: token("surface"),       // cards, sheets, inputs
                sunken:  token("sunken"),        // recessed areas inside a surface
                fill: {                          // neutral chips and secondary buttons
                    DEFAULT: token("fill"),
                    strong:  token("fill-strong"),
                },
                line: {                          // borders and dividers
                    DEFAULT: token("line"),
                    soft:    token("line-soft"),
                    strong:  token("line-strong"),
                },
                ink: {                           // primary and secondary text
                    DEFAULT: token("ink"),
                    2:       token("ink-2"),
                },
                muted:   token("muted"),         // supporting text
                subtle:  token("subtle"),        // captions, meta, inactive (AA on surface)
                faint:   token("faint"),         // decorative only: never for text
                inverse: {                       // high-emphasis neutral controls
                    DEFAULT: token("inverse"),
                    hover:   token("inverse-hover"),
                },
                "on-inverse": token("on-inverse"),
                accent:  token("accent"),        // brand: focus, active navigation
            },
        },
    },
    plugins: [],
};

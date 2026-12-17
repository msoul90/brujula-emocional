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

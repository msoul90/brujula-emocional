// @ts-check
import { render } from "preact";
import { useState } from "preact/hooks";

const TOTAL_STEPS = 3;

/** International directory of free helplines, searchable by country. */
export const HELPLINE_DIRECTORY_URL = "https://findahelpline.com";

/** @param {{ t: import('./types.js').TFn, step: number }} props */
function Progress({ t, step }) {
    return (
        <div class="flex items-center justify-between mb-5">
            <span class="text-caption font-medium text-subtle">
                {t("crisis.step")} {step} {t("crisis.of")} {TOTAL_STEPS}
            </span>
            <div class="flex gap-1.5" aria-hidden="true">
                {Array.from({ length: TOTAL_STEPS }, (_, i) => i + 1).map((stepNo) => (
                    <div key={`progress-${stepNo}`} class={`h-1.5 w-8 rounded-full ${stepNo <= step ? "bg-inverse" : "bg-fill-strong"}`} />
                ))}
            </div>
        </div>
    );
}

/**
 * Always-visible emergency resources. Shown on every step: someone in danger
 * must not have to finish the exercise to find a phone number.
 * @param {{ t: import('./types.js').TFn }} props
 */
function SafetyNote({ t }) {
    const numbers = t("crisis.emergencyNumbers").split("|");
    return (
        <aside id="crisis-safety" class="crisis-safety mb-6 rounded-2xl p-4" aria-labelledby="crisis-safety-title">
            <p id="crisis-safety-title" class="font-bold text-small text-rose-900">{t("crisis.safetyTitle")}</p>
            <p class="text-small text-rose-900 mt-1 leading-relaxed">{t("crisis.safetyBody")}</p>
            <div class="flex flex-wrap gap-2 mt-3">
                {numbers.map((num) => (
                    <a key={`tel-${num}`} href={`tel:${num}`}
                        class="crisis-call-link bg-rose-700 text-white text-small font-bold px-4 py-2 rounded-xl hover:bg-rose-800 transition-colors">
                        {t("crisis.call")} {num}
                    </a>
                ))}
            </div>
            <a href={HELPLINE_DIRECTORY_URL} target="_blank" rel="noopener noreferrer"
                class="inline-block mt-3 text-small font-bold text-rose-900 underline underline-offset-2">
                {t("crisis.findHelpline")}
            </a>
        </aside>
    );
}

/** @param {{ t: import('./types.js').TFn, onNext: () => void }} props */
function Step1({ t, onNext }) {
    return (
        <div>
            <div class="mb-8">
                <h3 class="text-title font-bold text-ink mb-3">{t("crisis.step1Title")}</h3>
                <p class="text-muted leading-relaxed">{t("crisis.step1Body")}</p>
            </div>
            <button id="crisis-next-btn" type="button" onClick={onNext}
                class="w-full bg-inverse text-on-inverse py-4 rounded-2xl font-bold text-small hover:bg-inverse-hover transition-colors">
                {t("crisis.next")}
            </button>
        </div>
    );
}

/** @param {{ t: import('./types.js').TFn, onNext: () => void }} props */
function Step2({ t, onNext }) {
    const items = t("crisis.step2Items").split("|");
    return (
        <div>
            <div class="mb-6">
                <h3 class="text-title font-bold text-ink mb-1">{t("crisis.step2Title")}</h3>
                <p class="text-muted text-small mb-4">{t("crisis.step2Intro")}</p>
                <ul class="divide-y divide-line-soft">
                    {items.map((item) => (
                        <li key={`step2-${item}`} class="py-3 text-ink-2 font-medium">
                            {item}
                        </li>
                    ))}
                </ul>
            </div>
            <button id="crisis-next-btn" type="button" onClick={onNext}
                class="w-full bg-inverse text-on-inverse py-4 rounded-2xl font-bold text-small hover:bg-inverse-hover transition-colors">
                {t("crisis.done")}
            </button>
        </div>
    );
}

/** @param {{ t: import('./types.js').TFn, onClose: () => void }} props */
function Step3({ t, onClose }) {
    const actions = t("crisis.step3Actions").split("|");
    /** @type {[number | null, (v: number) => void]} */
    const [chosen, setChosen] = useState(/** @type {number | null} */ (null));
    return (
        <div>
            <div class="mb-6">
                <h3 class="text-title font-bold text-ink mb-1">{t("crisis.step3Title")}</h3>
                <p class="text-muted text-small mb-4">{t("crisis.step3Intro")}</p>
                <div class="flex flex-col gap-2">
                    {actions.map((action, i) => (
                        <button key={`step3-${action}`} type="button"
                            class={`crisis-action text-left px-4 py-3 rounded-xl border-2 font-medium text-small transition-colors ${
                                chosen === i
                                    ? "border-inverse bg-inverse text-on-inverse"
                                    : "border-line text-ink-2 hover:border-line-strong"
                            }`}
                            aria-pressed={chosen === i}
                            onClick={() => setChosen(i)}>
                            {action}
                        </button>
                    ))}
                </div>
            </div>
            <p id="crisis-step3-feedback" class="text-muted text-small text-center mb-4 min-h-[1.25rem]" aria-live="polite">
                {chosen === null ? "" : t("crisis.step3Chosen")}
            </p>
            <button id="crisis-close-btn" type="button" onClick={onClose}
                class="w-full bg-inverse text-on-inverse py-4 rounded-2xl font-bold text-small hover:bg-inverse-hover transition-colors">
                {t("crisis.close")}
            </button>
        </div>
    );
}

/** @param {{ t: import('./types.js').TFn, step: number, onNext: () => void, onClose: () => void }} props */
function CrisisFlow({ t, step, onNext, onClose }) {
    return (
        <div>
            <Progress t={t} step={step} />
            <SafetyNote t={t} />
            {step === 1 && <Step1 t={t} onNext={onNext} />}
            {step === 2 && <Step2 t={t} onNext={onNext} />}
            {step === 3 && <Step3 t={t} onClose={onClose} />}
        </div>
    );
}

/**
 * @param {{ t: import('./types.js').TFn }} opts
 * @returns {{ init: () => void, open: (opener?: HTMLElement | null) => void }}
 */
export function createCrisisFlow({ t }) {
    let step = 1;
    /** @type {HTMLElement | null} */
    let contentEl = null;
    /** Element that opened the flow; focus returns here on close. */
    /** @type {HTMLElement | null} */
    let opener = null;

    function rerender() {
        render(
            <CrisisFlow t={t} step={step} onNext={handleNext} onClose={close} />,
            contentEl
        );
    }

    function handleNext() {
        if (step >= TOTAL_STEPS) return;
        step++;
        // Reset step-local state (Step3 selection) by remounting.
        render(null, contentEl);
        rerender();
    }

    /** @param {HTMLElement | null} [from] */
    function open(from = null) {
        const dialog = /** @type {HTMLDialogElement | null} */ (document.getElementById("crisis-panel"));
        contentEl = document.getElementById("crisis-content");
        if (!dialog || !contentEl) return;
        opener = from;
        step = 1;
        render(null, contentEl);
        rerender();
        dialog.showModal();
    }

    function close() {
        /** @type {HTMLDialogElement | null} */ (document.getElementById("crisis-panel"))?.close();
        (opener ?? document.getElementById("crisis-trigger-btn"))?.focus();
    }

    function init() {
        for (const el of document.querySelectorAll("#crisis-trigger-btn, [data-crisis-open]")) {
            el.addEventListener("click", () => open(/** @type {HTMLElement} */ (el)));
        }
        document.getElementById("crisis-panel-close")?.addEventListener("click", close);

        const dialog = document.getElementById("crisis-panel");
        dialog?.addEventListener("click", (ev) => {
            if (ev.target === dialog) close();
        });
        dialog?.addEventListener("cancel", (ev) => {
            ev.preventDefault();
            close();
        });
    }

    return { init, open };
}

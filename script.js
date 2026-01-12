(() => {
  "use strict";

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  const isClose = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

  const formatFraction = (value) => {
    const whole = Math.floor(value);
    const frac = value - whole;

    const parts = [
      { v: 0.25, s: "¼" },
      { v: 0.5, s: "½" },
      { v: 0.75, s: "¾" },
    ];

    for (const p of parts) {
      if (isClose(frac, p.v)) {
        return whole > 0 ? `${whole}${p.s}` : p.s;
      }
    }

    if (isClose(frac, 0)) return String(whole);

    const s = String(Math.round(value * 100) / 100);
    return s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s;
  };

  const formatQuantity = (value, unit) => {
    if (!Number.isFinite(value)) return "";

    if (unit === "g") return String(Math.round(value));
    if (unit === "tsp") return formatFraction(value);

    return formatFraction(value);
  };

  const pluralizeName = (li, rawAmount) => {
    const singular = li.dataset.nameSingular;
    const plural = li.dataset.namePlural;

    if (!singular || !plural) return li.dataset.name || "";

    return isClose(rawAmount, 1) ? singular : plural;
  };

  const roundToStep = (value, step) => {
    if (!step || step <= 0) return value;
    return Math.round(value / step) * step;
  };

  const initPrint = () => {
    const btn = document.querySelector("[data-print]");
    if (!btn) return;

    btn.addEventListener("click", () => {
      window.print();
    });
  };

  const initServings = () => {
    const servingsRoot = document.querySelector("[data-servings]");
    if (!servingsRoot) return;

    const baseServings = Number(servingsRoot.dataset.baseServings || 2);
    const minServings = 1;
    const maxServings = 8;

    const countEl = document.getElementById("servingsCount");
    const liveEl = document.getElementById("servingsLive");
    const btnDec = servingsRoot.querySelector('[data-action="decrease"]');
    const btnInc = servingsRoot.querySelector('[data-action="increase"]');
    const ingredientItems = Array.from(document.querySelectorAll(".ingredient"));

    let currentServings = baseServings;

    const updateButtons = () => {
      if (btnDec) btnDec.disabled = currentServings <= minServings;
      if (btnInc) btnInc.disabled = currentServings >= maxServings;
    };

    const updateIngredients = () => {
      const factor = currentServings / baseServings;

      ingredientItems.forEach((li) => {
        const baseAmount = Number(li.dataset.amount || 0);
        const unit = li.dataset.unit || "";
        const step = Number(li.dataset.round || 0);

        const scaled = baseAmount * factor;
        const rounded = roundToStep(scaled, step);

        const qtyText = formatQuantity(rounded, unit);
        const unitText = unit ? `${unit}` : "";

        const qtyEl = li.querySelector(".ingredient__qty");
        const unitEl = li.querySelector(".ingredient__unit");
        const nameEl = li.querySelector(".ingredient__name");

        if (qtyEl) qtyEl.textContent = qtyText;
        if (unitEl) unitEl.textContent = unitText ? `${unitText}` : "";

        const name = pluralizeName(li, rounded) || li.dataset.name || (nameEl ? nameEl.textContent : "");
        if (nameEl) nameEl.textContent = name;

        const spokenUnit = unitText ? ` ${unitText}` : "";
        li.setAttribute("aria-label", `${qtyText}${spokenUnit} ${name}`);
      });
    };

    const updateUI = () => {
      if (countEl) countEl.textContent = String(currentServings);
      if (liveEl) liveEl.textContent = `Servings set to ${currentServings}.`;

      updateButtons();
      updateIngredients();
    };

    const changeServings = (delta) => {
      currentServings = clamp(currentServings + delta, minServings, maxServings);
      updateUI();
    };

    servingsRoot.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;

      const action = btn.getAttribute("data-action");
      if (action === "decrease") changeServings(-1);
      if (action === "increase") changeServings(1);
    });

    updateUI();
  };

  const init = () => {
    initPrint();
    initServings();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

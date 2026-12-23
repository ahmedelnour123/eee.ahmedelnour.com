/*
 * The "Lose a phase" panel: three-phase waveforms before and after phase A opens.
 *
 * Ideal transformer, balanced load, power factor 0.8, 60 Hz. The breaker opens at 0.05 s, as in the thesis model.
 * With phase A open, no current can flow in winding A.
 *   Wye-delta: the closed delta keeps the load voltages, so B and C carry the whole load. Their currents
 *              become (B - A) and (C - A): 1.73 times larger and 60 degrees apart.
 *   Wye-wye:   load phase A is dead. B and C carry the same current as before, and the two load
 *              voltages that touch phase A fall to 0.58.
 */
(() => {
  const F = 60, T = 0.1, OPEN_AT = 0.05, LAG = Math.acos(0.8), W = 600, H = 220, STEPS = 480, SWEEP_MS = 1800;
  const COLORS = ["var(--phase-a)", "var(--phase-b)", "var(--phase-c)"];

  const panel = document.querySelector(".panel");
  const breaker = document.getElementById("breaker");
  const scopes = { before: document.getElementById("scope-before"), load: document.getElementById("scope-load") };
  const reads = { before: document.getElementById("read-before"), load: document.getElementById("read-load") };
  const verdict = document.getElementById("verdict");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  let open = false, winding = "delta", frame = 0;

  const phases = (t, lag) => [0, 1, 2].map((k) => Math.sin(2 * Math.PI * F * t - lag - (k * 2 * Math.PI) / 3));

  function currents(t, faulted) {
    const [a, b, c] = phases(t, LAG);
    if (!faulted) return [a, b, c];
    return winding === "delta" ? [0, b - a, c - a] : [0, b, c];
  }

  function loadVoltages(t, faulted) {
    let [a, b, c] = phases(t, 0);
    if (faulted && winding === "wye") a = 0;
    return [a - b, b - c, c - a].map((v) => v / Math.sqrt(3));
  }

  // RMS relative to the healthy value, measured over the last full cycle
  function levels(signal) {
    const n = 200, sums = [0, 0, 0];
    for (let i = 0; i < n; i++) signal(T - 1 / F + i / (n * F), open).forEach((v, k) => (sums[k] += v * v));
    return sums.map((s) => Math.sqrt((2 * s) / n));
  }

  function draw(svg, signal, scale, until) {
    const y = (v) => H / 2 - (v / scale) * (H / 2 - 8);
    const lines = ["", "", ""];
    for (let i = 0; i <= STEPS * until; i++) {
      const t = (i / STEPS) * T;
      signal(t, open && t >= OPEN_AT).forEach((v, k) => {
        lines[k] += `${i ? "L" : "M"}${((i / STEPS) * W).toFixed(1)} ${y(v).toFixed(1)}`;
      });
    }
    const grid = [0.25, 0.5, 0.75].map((f) => `<path class="grid" d="M0 ${H * f}H${W}M${W * f} 0V${H}"/>`).join("");
    const mark = open ? `<path class="mark" d="M${(OPEN_AT / T) * W} 0V${H}"/>` : "";
    svg.innerHTML = grid + mark + lines.map((d, k) => `<path class="t t${k}" d="${d}"/>`).join("");
  }

  function render(until) {
    draw(scopes.before, currents, 1.85, until);
    draw(scopes.load, loadVoltages, 1.15, until);
  }

  function readout(el, names, values) {
    el.innerHTML = values.map((v, k) => `<span style="--k:${COLORS[k]}">${names[k]} ${v.toFixed(2)}</span>`).join("");
  }

  function update() {
    panel.classList.toggle("is-open", open);
    panel.classList.toggle("is-wye", winding === "wye");
    breaker.textContent = open ? "Close phase A" : "Open phase A";
    readout(reads.before, ["A", "B", "C"], levels(currents));
    readout(reads.load, ["A to B", "B to C", "C to A"], levels(loadVoltages));
    verdict.textContent = !open
      ? "Healthy. All three phases carry the same current, and every reading is 1.00."
      : winding === "delta"
        ? "Phase A carries nothing and the other two carry 1.73 times their normal current. At the load, everything still reads 1.00."
        : "With a wye-wye transformer the load notices: two of its three voltages fall to 0.58.";
  }

  function play() {
    cancelAnimationFrame(frame);
    update();
    if (calm.matches) return render(1);
    const start = performance.now();
    const step = (now) => {
      const done = Math.min(1, Math.max(0, (now - start) / SWEEP_MS));
      render(done);
      if (done < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function toggle() {
    open = !open;
    panel.classList.remove("invite");
    play();
  }

  breaker.addEventListener("click", toggle);
  document.querySelector(".mimic .hit").addEventListener("click", toggle);

  // The button pulses a few times when the diagram first comes into view, unless it has been used already
  const seen = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    seen.disconnect();
    if (!open) panel.classList.add("invite");
  }, { threshold: 1 });
  seen.observe(breaker);

  document.querySelectorAll('input[name="winding"]').forEach((input) =>
    input.addEventListener("change", () => { winding = input.value; play(); }));

  // Browsers can restore the radio choice after a reload
  winding = document.querySelector('input[name="winding"]:checked').value;
  update();
  render(1);
})();

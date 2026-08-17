function initSurvey(config) {
  const { role, title, totalSteps, questions, shareUrl } = config;

  const state = { step: 0, answers: {} };

  const els = {
    card: document.getElementById("card"),
    helper: document.getElementById("helperText"),
    nextBtn: document.getElementById("nextBtn"),
    progressText: document.getElementById("progressText"),
    success: document.getElementById("success"),
    restartBtn: document.getElementById("restartBtn"),
    shareBtn: document.getElementById("shareBtn"),
  };

  if (els.shareBtn && shareUrl) {
    els.shareBtn.addEventListener("click", () => {
      if (navigator.share) {
        navigator.share({ title: title, url: shareUrl }).catch(() => {});
      } else {
        navigator.clipboard?.writeText(shareUrl);
        els.shareBtn.animate(
          [{ transform: "scale(1)" }, { transform: "scale(1.15)" }, { transform: "scale(1)" }],
          { duration: 300 }
        );
      }
    });
  }

  els.card.addEventListener("click", (e) => {
    const opt = e.target.closest(".option");
    if (!opt) return;
    const v = opt.dataset.value;
    const q = questions[state.step];
    state.answers[q.id] = v;
    els.card.querySelectorAll(".option").forEach(o => {
      o.classList.toggle("selected", o === opt);
    });
    updateNextEnabled();
  });

  els.card.addEventListener("input", (e) => {
    if (e.target.classList.contains("text-input")) {
      const q = questions[state.step];
      state.answers[q.id] = e.target.value.trim();
      updateNextEnabled();
    }
  });

  function render() {
    const q = questions[state.step];
    els.progressText.innerHTML = `第 <span>${state.step + 1}</span> 题 / 共 ${totalSteps} 题`;

    const isLast = state.step === totalSteps - 1;
    els.nextBtn.textContent = isLast ? "提交" : "Next";

    els.card.classList.remove("card-animate");
    void els.card.offsetWidth;
    els.card.classList.add("card-animate");

    if (q.type === "options") renderOptions(q);
    else if (q.type === "text") renderText(q);

    els.helper.textContent = q.helper || "";
    updateNextEnabled();
  }

  function renderOptions(q) {
    const current = state.answers[q.id];
    els.card.innerHTML = `
      <h2 class="question">${q.question}</h2>
      <div class="options">
        ${q.options.map((opt, i) => `
          <div class="option ${current === opt ? "selected" : ""}" data-value="${opt}" tabindex="0">
            <span class="letter">${String.fromCharCode(65 + i)}</span>
            <span>${opt}</span>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderText(q) {
    const current = state.answers[q.id] || "";
    els.card.innerHTML = `
      <h2 class="question">${q.question}</h2>
      <textarea class="text-input" placeholder="${q.placeholder}" maxlength="500">${current}</textarea>
    `;
  }

  function updateNextEnabled() {
    const q = questions[state.step];
    const v = state.answers[q.id];
    let enabled = false;
    if (q.type === "options") enabled = !!v;
    else if (q.type === "text") enabled = true;
    els.nextBtn.disabled = !enabled;
  }

  els.nextBtn.addEventListener("click", () => {
    if (els.nextBtn.disabled) return;
    if (state.step === totalSteps - 1) { submit(); return; }
    state.step += 1;
    render();
  });

  els.restartBtn.addEventListener("click", () => {
    state.step = 0;
    state.answers = {};
    els.success.hidden = true;
    render();
  });

  function submit() {
    console.log("Answers:", { role, answers: state.answers });
    els.success.hidden = false;
    els.success.scrollIntoView({ behavior: "smooth" });
  }

  render();
}

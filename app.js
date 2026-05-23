const form = document.querySelector("#builderForm");
const promptInput = document.querySelector("#prompt");
const grid = document.querySelector("#designGrid");
const stageTitle = document.querySelector("#stageTitle");
const buildStatus = document.querySelector("#buildStatus");
const activityLine = document.querySelector("#activityLine");
const modelList = document.querySelector("#modelList");
const acceptButton = document.querySelector("#acceptButton");

const models = [
  {
    name: "Model A",
    mode: "Editorial",
    accent: "#b55a30",
    bg: "#fff8ec",
    ink: "#1f1d1a",
    muted: "#6d6254",
  },
  {
    name: "Model B",
    mode: "Product",
    accent: "#0f766e",
    bg: "#eef5f1",
    ink: "#102320",
    muted: "#526b66",
  },
  {
    name: "Model C",
    mode: "Signal",
    accent: "#2f6f9f",
    bg: "#f1f6f8",
    ink: "#14202a",
    muted: "#596875",
  },
];

let selectedIndex = 0;
let currentDesigns = [];

function titleFromPrompt(prompt) {
  const cleaned = prompt
    .replace(/website|page|landing|for|make|build|create|a |an |the /gi, " ")
    .replace(/[^a-z0-9\s-]/gi, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const usefulWords = cleaned.filter((word) => word.length > 3).slice(0, 3);
  if (!usefulWords.length) return "Designed Live";

  return usefulWords
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function inferDetails(prompt, model, index) {
  const lower = prompt.toLowerCase();
  const isPricing = lower.includes("pricing") || lower.includes("subscription");
  const isPortfolio = lower.includes("portfolio") || lower.includes("studio");
  const isSaas = lower.includes("saas") || lower.includes("developer") || lower.includes("tool");
  const isFood = lower.includes("restaurant") || lower.includes("coffee") || lower.includes("bakery");

  const baseName = titleFromPrompt(prompt);
  const headlineOptions = [
    `${baseName}, made clear.`,
    `A sharper ${baseName} experience.`,
    `${baseName} with less noise.`,
  ];

  const primary =
    isPricing ? "View plans" : isPortfolio ? "See work" : isFood ? "Reserve a table" : "Start building";
  const secondary = isPricing ? "Compare features" : isPortfolio ? "Read process" : "Explore details";

  const proof = isPricing
    ? [
        ["3", "Plans"],
        ["14d", "Trial"],
        ["99.9%", "Uptime"],
      ]
    : isPortfolio
      ? [
          ["28", "Launches"],
          ["6", "Studios"],
          ["4.9", "Client score"],
        ]
      : isFood
        ? [
            ["42", "Seats"],
            ["8pm", "Last seating"],
            ["12", "Seasonal plates"],
          ]
        : [
            ["18k", "Users"],
            ["4.8x", "Faster"],
            ["24/7", "Coverage"],
          ];

  const copy = isSaas
    ? "A precise interface that explains the product quickly, earns trust, and keeps every decision easy to compare."
    : "A focused page with strong hierarchy, practical copy, and enough visual character to feel built for this audience.";

  return {
    ...model,
    index,
    brand: baseName,
    headline: headlineOptions[index] || headlineOptions[0],
    copy,
    primary,
    secondary,
    proof,
  };
}

function setLoading(count) {
  buildStatus.textContent = "Building";
  activityLine.textContent =
    count === 1
      ? "Model A is shaping one focused direction."
      : "Three models are exploring distinct directions.";
  modelList.innerHTML = models
    .slice(0, count)
    .map(
      (model) => `
        <div class="model-row" data-model="${model.name}">
          <span>${model.name}</span>
          <div class="model-meter"><span></span></div>
          <span>${model.mode} pass</span>
        </div>
      `,
    )
    .join("");
}

function renderDesigns(designs) {
  currentDesigns = designs;
  grid.classList.toggle("single", designs.length === 1);
  stageTitle.textContent = designs.length === 1 ? "One design ready" : "Three designs ready";

  grid.innerHTML = designs
    .map(
      (design, index) => `
        <article class="design-card ${index === selectedIndex ? "selected" : ""}" data-index="${index}">
          <header class="card-top">
            <div>
              <span>${design.mode}</span>
              <span class="model-name"> - ${design.name}</span>
            </div>
            <button class="select-design" type="button" data-select="${index}">
              ${index === selectedIndex ? "Selected" : "Select"}
            </button>
          </header>

          <div
            class="preview"
            style="--preview-bg: ${design.bg}; --preview-ink: ${design.ink}; --preview-muted: ${design.muted}; --preview-accent: ${design.accent};"
          >
            <header class="preview-nav">
              <strong>${design.brand}</strong>
              <nav aria-label="${design.brand} demo navigation">
                <span>Overview</span>
                <span>Proof</span>
                <span>Contact</span>
              </nav>
            </header>

            <section class="preview-main">
              <p class="preview-kicker">${design.mode} direction</p>
              <h3 class="preview-title">${design.headline}</h3>
              <p class="preview-copy">${design.copy}</p>
              <div class="preview-actions">
                <button class="preview-primary" type="button">${design.primary}</button>
                <button class="preview-secondary" type="button">${design.secondary}</button>
              </div>
            </section>

            <section class="preview-proof" aria-label="Generated proof points">
              ${design.proof
                .map(
                  ([value, label]) => `
                    <div class="proof-item">
                      <span class="proof-value">${value}</span>
                      <span class="proof-label">${label}</span>
                    </div>
                  `,
                )
                .join("")}
            </section>

            <footer class="preview-footer">
              <span>Built with Impeccable Live</span>
              <span>${design.name}</span>
            </footer>
          </div>
        </article>
      `,
    )
    .join("");
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("show"));
  window.setTimeout(() => {
    toast.classList.remove("show");
    window.setTimeout(() => toast.remove(), 220);
  }, 1800);
}

async function buildLive(event) {
  event.preventDefault();
  const count = Number(new FormData(form).get("designs"));
  const prompt = promptInput.value.trim() || "A useful website with strong hierarchy.";

  selectedIndex = 0;
  setLoading(count);
  renderDesigns([]);

  const rows = [...document.querySelectorAll(".model-row")];
  for (const [index, row] of rows.entries()) {
    activityLine.textContent = `${models[index].name} is reading the prompt and applying Impeccable design rules.`;
    await new Promise((resolve) => window.setTimeout(resolve, 420));
    row.classList.add("done");
  }

  const designs = models.slice(0, count).map((model, index) => inferDetails(prompt, model, index));
  renderDesigns(designs);
  buildStatus.textContent = "Ready";
  activityLine.textContent =
    count === 1
      ? "One live design is ready to accept."
      : "Three live designs are ready to compare.";
}

grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-select]");
  if (!button) return;

  selectedIndex = Number(button.dataset.select);
  renderDesigns(currentDesigns);
});

acceptButton.addEventListener("click", () => {
  if (!currentDesigns.length) {
    showToast("Build a design first.");
    return;
  }

  const design = currentDesigns[selectedIndex];
  showToast(`${design.name} accepted. Variant written to source.`);
});

form.addEventListener("submit", buildLive);

renderDesigns([inferDetails(promptInput.value, models[0], 0)]);

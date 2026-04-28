const builderTypes = {
  cars: {
    label: "Cars",
    sample:
      "I need a luxury import dealership car pack for a serious RP server with realistic handling, balanced pricing, and a clean civilian look.",
    buildOutput: (prompt) => `Vehicle Pack Concept

Focus:
${prompt}

Recommended Direction:
- Premium street and executive imports for civilian roleplay
- Realistic handling tuned for city driving and highway pulls
- Balanced pricing tiers so economy progression still matters

Suggested Deliverables:
- 6 to 10 imported vehicles
- Individual dealership-ready descriptions
- Handling profiles and vehicle class balancing
- Lore-friendly naming pass for server branding`
  },
  mlos: {
    label: "MLOs",
    sample:
      "Build me a modern police headquarters MLO with an intake area, evidence room, detective floor, underground garage, and training zone.",
    buildOutput: (prompt) => `MLO Concept

Focus:
${prompt}

Recommended Layout:
- Public intake and reception
- Secure processing and holding
- Evidence and armory wing
- Detective offices and briefing room
- Underground vehicle bay

Add-On Ideas:
- Rooftop access
- Firing range
- Press conference corner`
  },
  scripts: {
    label: "Scripts",
    sample:
      "I want a QBCore trucking script with legal jobs, cargo tiers, truck ownership progression, fuel costs, and dispatch alerts.",
    buildOutput: (prompt) => `Script Blueprint

Focus:
${prompt}

Core Loop:
- Player signs in for contract jobs
- Dispatch generates delivery routes and cargo tiers
- Rewards scale by distance, cargo value, and reputation
- Ownership progression unlocks better trucks and routes

Recommended Systems:
- QBCore job integration
- Rep-based payout multiplier
- Fuel usage and maintenance costs`
  }
};

const sceneTypes = {
  car: {
    label: "3D Car",
    sample:
      "Create a widebody civilian import with premium street styling, realistic ride height, polished wheels, and a luxury roleplay showroom look.",
    output: (prompt) => `3D Vehicle Concept

Focus:
${prompt}

3D Direction:
- Low, premium street silhouette
- Clean roofline and aggressive front fascia
- Balanced civilian-luxury styling for serious RP

Modeling Notes:
- Prioritize body proportions before details
- Keep wheel fitment tight but realistic
- Use trim accents and light signatures to sell the silhouette

Production Next Steps:
- Block out body shell
- Refine cabin and bumper forms
- Add material zones and handling notes`
  },
  mlo: {
    label: "3D MLO",
    sample:
      "Create a modern downtown police headquarters MLO with a public lobby, evidence processing, upstairs detective offices, and a secure underground garage.",
    output: (prompt) => `3D MLO Concept

Focus:
${prompt}

3D Blockout Direction:
- Strong public-to-secure flow
- Clear footprint separation by roleplay use
- Vertical layering for command, intake, and vehicle storage

Modeling Notes:
- Start with massing and room adjacencies
- Keep corridors readable for navigation
- Build focal rooms for screenshots and active scenes

Production Next Steps:
- Rough blockout of primary floors
- Add staircase and garage access logic
- Mark interaction nodes for doors, storage, and garage points`
  }
};

const promptField = document.getElementById("builder-prompt");
const outputPanel = document.getElementById("output-panel");
const outputType = document.getElementById("output-type");
const botBadge = document.getElementById("bot-badge");
const typeButtons = Array.from(document.querySelectorAll("[data-type]"));
const builderForm = document.getElementById("builder-form");
const loadSampleButton = document.getElementById("load-sample");
const generatedPreview = document.getElementById("generated-preview");
const previewTitle = document.getElementById("preview-title");
const previewSummary = document.getElementById("preview-summary");
const previewCoords = document.getElementById("preview-coords");
const downloadJsZipButton = document.getElementById("download-js-zip");
const downloadCoordsButton = document.getElementById("download-coords");
const sceneForm = document.getElementById("scene-form");
const scenePrompt = document.getElementById("scene-prompt");
const sceneOutput = document.getElementById("scene-output");
const sceneStage = document.getElementById("scene-stage");
const sceneTypeLabel = document.getElementById("scene-type-label");
const sceneSampleButton = document.getElementById("scene-sample");
const sceneButtons = Array.from(document.querySelectorAll("[data-scene-type]"));

let currentType = "cars";
let currentSceneType = "car";
let latestExport = {
  type: "scripts",
  prompt: "",
  coords: {
    x: 441.12,
    y: -981.41,
    z: 30.69,
    heading: 91.0
  }
};

function setType(type) {
  currentType = type;

  if (outputType) {
    outputType.textContent = builderTypes[type].label;
  }

  if (botBadge) {
    botBadge.textContent = type === "scripts" ? "OpenAI Script Bot" : "3D Build Bot";
  }

  typeButtons.forEach((button) => {
    const isActive = button.dataset.type === type;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });
}

function syncInitialType() {
  const activeTypeButton = typeButtons.find((button) => button.classList.contains("active"));

  if (activeTypeButton?.dataset.type) {
    currentType = activeTypeButton.dataset.type;
  }

  setType(currentType);
}

async function generateOutput(event) {
  event.preventDefault();

  if (!promptField || !outputPanel) {
    return;
  }

  const prompt = promptField.value.trim();

  if (!prompt) {
    outputPanel.textContent = "Add a build idea first so the AI studio has something to work from.";
    return;
  }

  try {
    const response = await fetch("/api/ai/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        type: currentType,
        prompt
      })
    });

    if (!response.ok) {
      throw new Error("Generate failed");
    }

    const data = await response.json();
    outputPanel.textContent = data.result;
    if (botBadge && data.bot?.label) {
      botBadge.textContent = data.bot.label;
    }
    const preview = data.preview || buildFallbackPreview(currentType, prompt);
    updatePreview(preview);
    latestExport = {
      type: currentType,
      prompt,
      coords: preview.coords
    };
    return;
  } catch (error) {
    outputPanel.textContent = builderTypes[currentType].buildOutput(prompt);
    if (botBadge) {
      botBadge.textContent = currentType === "scripts" ? "OpenAI Script Bot" : "3D Build Bot";
    }
    const preview = buildFallbackPreview(currentType, prompt);
    updatePreview(preview);
    latestExport = {
      type: currentType,
      prompt,
      coords: preview.coords
    };
  }
}

function loadSample() {
  if (!promptField || !outputPanel) {
    return;
  }

  promptField.value = builderTypes[currentType].sample;
  outputPanel.textContent = builderTypes[currentType].buildOutput(builderTypes[currentType].sample);
  if (botBadge) {
    botBadge.textContent = currentType === "scripts" ? "OpenAI Script Bot" : "3D Build Bot";
  }
  const preview = buildFallbackPreview(currentType, builderTypes[currentType].sample);
  updatePreview(preview);
  latestExport = {
    type: currentType,
    prompt: builderTypes[currentType].sample,
    coords: preview.coords
  };
}

function buildFallbackPreview(type, prompt) {
  if (type === "mlos") {
    return {
      kind: "mlo",
      title: "MLO Preview",
      summary: `Five-floor blockout preview for: ${prompt}`,
      coords: { x: -436.25, y: 6023.18, z: 31.49, heading: 44.0 }
    };
  }

  if (type === "scripts") {
    return {
      kind: "script",
      title: "Resource Preview",
      summary: `JS resource package preview for: ${prompt}`,
      coords: { x: 441.12, y: -981.41, z: 30.69, heading: 91.0 }
    };
  }

  return {
    kind: "car",
    title: "Vehicle Preview",
    summary: `Vehicle concept preview for: ${prompt}`,
    coords: { x: -56.84, y: -1096.62, z: 26.42, heading: 71.0 }
  };
}

function updatePreview(preview) {
  if (!generatedPreview || !previewTitle || !previewSummary || !previewCoords) {
    return;
  }

  generatedPreview.dataset.previewKind = preview.kind;
  previewTitle.textContent = preview.title;
  previewSummary.textContent = preview.summary;
  previewCoords.textContent =
    `Coords: x ${preview.coords.x}, y ${preview.coords.y}, z ${preview.coords.z}, h ${preview.coords.heading}`;
}

setType(currentType);

async function downloadJsZip() {
  if (!latestExport.prompt) {
    outputPanel.textContent = "Generate something first so the JS zip has content.";
    return;
  }

  try {
    const response = await fetch("/api/ai/export-js-resource", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(latestExport)
    });

    if (!response.ok) {
      throw new Error("Export failed");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `hjms_${latestExport.type}.zip`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  } catch (error) {
    outputPanel.textContent = "Could not build the JS zip right now. Make sure the local backend is running.";
  }
}

function downloadCoordsFile() {
  if (!latestExport.prompt) {
    outputPanel.textContent = "Generate something first so the coords file has content.";
    return;
  }

  const coordsPayload = {
    type: latestExport.type,
    prompt: latestExport.prompt,
    coords: latestExport.coords
  };

  const blob = new Blob([JSON.stringify(coordsPayload, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `hjms_${latestExport.type}_coords.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function setSceneType(type) {
  currentSceneType = type;

  if (sceneTypeLabel) {
    sceneTypeLabel.textContent = sceneTypes[type].label;
  }

  if (sceneStage) {
    sceneStage.dataset.scene = type;
  }

  sceneButtons.forEach((button) => {
    const isActive = button.dataset.sceneType === type;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });
}

function generateSceneOutput(event) {
  event.preventDefault();

  if (!scenePrompt || !sceneOutput) {
    return;
  }

  const prompt = scenePrompt.value.trim();

  if (!prompt) {
    sceneOutput.textContent = "Add a 3D idea first so the studio can build a concept preview.";
    return;
  }

  sceneOutput.textContent = sceneTypes[currentSceneType].output(prompt);
}

function loadSceneSample() {
  if (!scenePrompt || !sceneOutput) {
    return;
  }

  scenePrompt.value = sceneTypes[currentSceneType].sample;
  sceneOutput.textContent = sceneTypes[currentSceneType].output(sceneTypes[currentSceneType].sample);
}

typeButtons.forEach((button) => {
  button.addEventListener("click", () => setType(button.dataset.type));
});

sceneButtons.forEach((button) => {
  button.addEventListener("click", () => setSceneType(button.dataset.sceneType));
});

if (builderForm) {
  builderForm.addEventListener("submit", generateOutput);
}

if (loadSampleButton) {
  loadSampleButton.addEventListener("click", loadSample);
}

if (downloadJsZipButton) {
  downloadJsZipButton.addEventListener("click", downloadJsZip);
}

if (downloadCoordsButton) {
  downloadCoordsButton.addEventListener("click", downloadCoordsFile);
}

if (sceneForm) {
  sceneForm.addEventListener("submit", generateSceneOutput);
}

if (sceneSampleButton) {
  sceneSampleButton.addEventListener("click", loadSceneSample);
}

syncInitialType();

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

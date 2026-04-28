import fs from "fs/promises";
import os from "os";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

function buildPromptResponse(type, prompt) {
  const shared = `Focus:\n${prompt}\n`;

  if (type === "scripts") {
    return `${shared}
Suggested Systems:
- QBCore integration
- Economy balancing
- Progression rewards
- Clean player-facing loop

Recommended Add-Ons:
- Notifications
- Config options
- Logging hooks`;
  }

  return `${shared}
Script Bot:
- OpenAI script planner selected this request
- Best for gameplay loops, framework logic, exports, configs, and roleplay systems

Recommended Add-Ons:
- Command hooks
- Config options
- Logging hooks`;
}

function build3DPromptResponse(type, prompt) {
  const shared = `Focus:\n${prompt}\n`;

  if (type === "mlo") {
    return `${shared}
3D Blockout:
- Layered floor plan with readable access points
- Strong silhouette for the overall building mass
- Zones mapped for public, restricted, and service access

3D Priorities:
- Establish scale and circulation first
- Reserve high-detail passes for key rooms
- Plan interaction points before decoration`;
  }

  return `${shared}
3D Vehicle Direction:
- Establish body massing and stance first
- Keep silhouette readable from front, side, and rear angles
- Define trim, light signatures, and roleplay fit before detailing

3D Priorities:
- Block out primary shell
- Refine cabin and wheel proportions
- Prepare material zones for production polish`;
}

function buildPreviewData(type, prompt) {
  if (type === "mlos") {
    return {
      kind: "mlo",
      title: "MLO Preview",
      summary: "Concept blockout preview for navigation flow, room layout, and interaction zones.",
      coords: {
        x: -436.25,
        y: 6023.18,
        z: 31.49,
        heading: 44.0
      }
    };
  }

  if (type === "scripts") {
    return {
      kind: "script",
      title: "Resource Preview",
      summary: "JS resource package preview with starter config, command hook, and interaction points.",
      coords: {
        x: 441.12,
        y: -981.41,
        z: 30.69,
        heading: 91.0
      }
    };
  }

  return {
    kind: "car",
    title: "Vehicle Preview",
    summary: "Showroom-style silhouette preview with spawn position and build direction.",
    coords: {
      x: -56.84,
      y: -1096.62,
      z: 26.42,
      heading: 71.0
    }
  };
}

function getBotForType(type) {
  if (type === "scripts") {
    return {
      id: "openai-script-bot",
      label: "OpenAI Script Bot"
    };
  }

  return {
    id: "3d-build-bot",
    label: "3D Build Bot"
  };
}

function buildClientScript(type, prompt, coords) {
  return `const resourceType = "${type}";
const buildPrompt = ${JSON.stringify(prompt)};
const previewCoords = ${JSON.stringify(coords, null, 2)};

on("onClientResourceStart", (resourceName) => {
  if (GetCurrentResourceName() !== resourceName) {
    return;
  }

  console.log("[HJMS] Resource started:", resourceType);
});

RegisterCommand("hjms_preview", () => {
  const ped = PlayerPedId();
  SetEntityCoords(ped, previewCoords.x, previewCoords.y, previewCoords.z, false, false, false, false);
  SetEntityHeading(ped, previewCoords.heading);
  emit("chat:addMessage", {
    color: [92, 160, 255],
    args: ["HJMS", \`Loaded ${resourceType} preview for: ${buildPrompt}\`]
  });
}, false);
`;
}

function buildServerScript(type, prompt) {
  return `const resourceType = "${type}";
const buildPrompt = ${JSON.stringify(prompt)};

on("onResourceStart", (resourceName) => {
  if (GetCurrentResourceName() !== resourceName) {
    return;
  }

  console.log("[HJMS] Server resource ready:", resourceType, "-", buildPrompt);
});
`;
}

function buildSharedConfig(type, prompt, coords) {
  return `globalThis.HJMSConfig = {
  resourceType: "${type}",
  buildPrompt: ${JSON.stringify(prompt)},
  previewCoords: ${JSON.stringify(coords, null, 2)}
};
`;
}

function buildResourceManifest(type) {
  return `fx_version 'cerulean'
game 'gta5'

author 'Hunter Jacobs Mods Store'
description 'Generated ${type} resource'
version '1.0.0'

shared_script 'config.js'
client_script 'client.js'
server_script 'server.js'
`;
}

async function exportJsResource(req, res) {
  const { type = "scripts", prompt = "", coords } = req.body || {};
  const trimmedPrompt = String(prompt || "").trim();

  if (!trimmedPrompt) {
    res.status(400).json({ error: "Prompt is required." });
    return;
  }

  const preview = buildPreviewData(type, trimmedPrompt);
  const safeCoords = coords && typeof coords === "object" ? coords : preview.coords;
  const resourceName = `hjms_${type}_${Date.now()}`;
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), "hjms-export-"));
  const resourceDir = path.join(tempRoot, resourceName);
  const zipPath = path.join(tempRoot, `${resourceName}.zip`);

  await fs.mkdir(resourceDir, { recursive: true });

  const coordsJson = {
    type,
    prompt: trimmedPrompt,
    coords: safeCoords
  };

  const coordsLua = `Config = {}
Config.Preview = {
  x = ${safeCoords.x},
  y = ${safeCoords.y},
  z = ${safeCoords.z},
  heading = ${safeCoords.heading}
}
`;

  await Promise.all([
    fs.writeFile(path.join(resourceDir, "fxmanifest.lua"), buildResourceManifest(type), "utf8"),
    fs.writeFile(path.join(resourceDir, "config.js"), buildSharedConfig(type, trimmedPrompt, safeCoords), "utf8"),
    fs.writeFile(path.join(resourceDir, "client.js"), buildClientScript(type, trimmedPrompt, safeCoords), "utf8"),
    fs.writeFile(path.join(resourceDir, "server.js"), buildServerScript(type, trimmedPrompt), "utf8"),
    fs.writeFile(path.join(resourceDir, "coords.json"), JSON.stringify(coordsJson, null, 2), "utf8"),
    fs.writeFile(path.join(resourceDir, "coords.lua"), coordsLua, "utf8"),
    fs.writeFile(
      path.join(resourceDir, "README.txt"),
      `Hunter Jacobs Mods Store generated resource\n\nType: ${type}\nPrompt: ${trimmedPrompt}\n\nIncluded files:\n- fxmanifest.lua\n- config.js\n- client.js\n- server.js\n- coords.json\n- coords.lua\n\nUse /hjms_preview in-game after starting the resource.`,
      "utf8"
    )
  ]);

  try {
    await execFileAsync("powershell", [
      "-NoProfile",
      "-Command",
      `Compress-Archive -Path '${resourceDir}\\*' -DestinationPath '${zipPath}' -Force`
    ]);

    res.download(zipPath, `${resourceName}.zip`, async () => {
      await fs.rm(tempRoot, { recursive: true, force: true });
    });
  } catch (error) {
    await fs.rm(tempRoot, { recursive: true, force: true });
    res.status(500).json({ error: "Failed to build zip export." });
  }
}

function generateConcept(req, res) {
  const { type = "cars", prompt = "" } = req.body || {};
  const trimmedPrompt = prompt.trim();

  if (!trimmedPrompt) {
    res.status(400).json({ error: "Prompt is required." });
    return;
  }

  if (type === "cars" || type === "mlos") {
    const mappedType = type === "mlos" ? "mlo" : "car";

    res.json({
      type,
      bot: getBotForType(type),
      result: build3DPromptResponse(mappedType, trimmedPrompt),
      preview: buildPreviewData(type, trimmedPrompt)
    });
    return;
  }

  res.json({
    type,
    bot: getBotForType(type),
    result: buildPromptResponse(type, trimmedPrompt),
    preview: buildPreviewData(type, trimmedPrompt)
  });
}

function generate3DConcept(req, res) {
  const { type = "car", prompt = "" } = req.body || {};

  if (!prompt.trim()) {
    res.status(400).json({ error: "Prompt is required." });
    return;
  }

  res.json({
    type,
    result: build3DPromptResponse(type, prompt.trim())
  });
}

export { exportJsResource, generateConcept, generate3DConcept };

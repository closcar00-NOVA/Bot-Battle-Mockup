/**
 * BATTLEBOTS SIMULATOR UI CONTROLLER (v3)
 * Live playback, 100-Fight Batch Tester, and Full Roster Matrix + Clipboard Export.
 */

const botASelect = document.getElementById("botASelect");
const botBSelect = document.getElementById("botBSelect");
const fightBtn = document.getElementById("fightBtn");
const batchBtn = document.getElementById("batchBtn");
const matrixBtn = document.getElementById("matrixBtn");
const resetBtn = document.getElementById("resetBtn");
const pauseBtn = document.getElementById("pauseBtn");
const skipBtn = document.getElementById("skipBtn");
const speedBtns = document.querySelectorAll(".speed-btn");

const combatLogEl = document.getElementById("combatLog");
const matchClockEl = document.getElementById("matchClock");
const resultBanner = document.getElementById("resultBanner");
const resultWinner = document.getElementById("resultWinner");
const resultMethod = document.getElementById("resultMethod");
const scorecardBox = document.getElementById("scorecardBox");
const batchPanel = document.getElementById("batchPanel");
const matrixPanel = document.getElementById("matrixPanel");
const matrixTableWrap = document.getElementById("matrixTableWrap");
const copyMatrixBtn = document.getElementById("copyMatrixBtn");
const closeMatrixBtn = document.getElementById("closeMatrixBtn");

// Playback & Matrix state
let playbackTimer = null;
let currentResult = null;
let currentFrameIdx = 0;
let isPaused = false;
let playbackSpeed = 1;
let latestMatrixMarkdown = "";

const SPEED_MS = { 1: 700, 2: 350, 4: 150 };

function getBotById(id) {
  return BOT_ROSTER.find((b) => b.id === id) || BOT_ROSTER[0];
}

function populateSelectors() {
  BOT_ROSTER.forEach((bot) => {
    botASelect.add(new Option(`${bot.name} (${bot.archetype})`, bot.id));
    botBSelect.add(new Option(`${bot.name} (${bot.archetype})`, bot.id));
  });
  botASelect.selectedIndex = 0;
  botBSelect.selectedIndex = Math.min(1, BOT_ROSTER.length - 1);
}

function getBarClass(pct) {
  if (pct > 60) return "fill-high";
  if (pct > 25) return "fill-mid";
  return "fill-low";
}

function renderBar(label, current, max) {
  const safeMax = Math.max(1, max);
  const pct = Math.max(0, Math.min(100, Math.round((current / safeMax) * 100)));
  return `
    <div class="bar-row">
      <div class="bar-meta">
        <span>${label}</span>
        <span>${Math.round(current)} / ${safeMax} (${pct}%)</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill ${getBarClass(pct)}" style="width: ${pct}%"></div>
      </div>
    </div>
  `;
}

function renderBotCard(side, state, isPreMatch = false) {
  const spec = state.spec;
  document.getElementById(`name${side}`).textContent = spec.name;
  document.getElementById(`type${side}`).textContent =
    `${spec.archetype} • ${spec.drive.type} • ${spec.weapon.weightLbs} lb Weapon`;

  const statusEl = document.getElementById(`status${side}`);
  if (isPreMatch) {
    statusEl.textContent = "READY";
    statusEl.className = "status-pill ready";
  } else if (state.isKo) {
    statusEl.textContent = "KNOCKED OUT";
    statusEl.className = "status-pill ko";
  } else {
    statusEl.textContent = "OPERATIONAL";
    statusEl.className = "status-pill active";
  }

  const rpmPct = Math.round(state.weaponRpmPct * 100);

  document.getElementById(`telemetry${side}`).innerHTML = `
    <div class="group-label">Weapon & Internals</div>
    ${renderBar(`Primary Weapon (${rpmPct}% RPM)`, state.weaponHp, spec.weapon.maxHp)}
    ${renderBar("Electronics / ESC", state.electronicsHp, 100)}

    <div class="group-label">Drivetrain</div>
    ${renderBar("Left Drive", state.leftDriveHp, spec.drive.leftDriveHp)}
    ${renderBar("Right Drive", state.rightDriveHp, spec.drive.rightDriveHp)}

    <div class="group-label">Directional Armor</div>
    <div class="armor-grid">
      ${renderBar("Front", state.armor.front, spec.armor.front)}
      ${renderBar("Side", state.armor.side, spec.armor.side)}
      ${renderBar("Rear", state.armor.rear, spec.armor.rear)}
      ${renderBar("Top", state.armor.top, spec.armor.top)}
    </div>
  `;
}

function stopPlayback() {
  if (playbackTimer) {
    clearTimeout(playbackTimer);
    playbackTimer = null;
  }
  isPaused = false;
  pauseBtn.textContent = "PAUSE";
  pauseBtn.disabled = true;
  skipBtn.disabled = true;
}

function previewSelectedBots() {
  stopPlayback();
  const botA = getBotById(botASelect.value);
  const botB = getBotById(botBSelect.value);
  const previewEngine = new BattleEngine(botA, botB);

  renderBotCard("A", previewEngine.stateA, true);
  renderBotCard("B", previewEngine.stateB, true);

  resultBanner.classList.add("hidden");
  scorecardBox.classList.add("hidden");
  batchPanel.classList.add("hidden");
  matchClockEl.textContent = "0:00 / 3:00";
  combatLogEl.innerHTML =
    `<p class="log-placeholder">Ready: <strong>${botA.name}</strong> vs. <strong>${botB.name}</strong>. Press <strong>FIGHT</strong>, <strong>RUN 100x</strong>, or <strong>RUN MATRIX</strong>.</p>`;
}

function classifyLogLine(line) {
  if (line.includes("KNOCKOUT")) return "event-ko";
  if (line.includes("SHOCK") || line.includes("WEAPON-ON-WEAPON") || line.includes("FLIP!")) return "event-shock";
  if (line.startsWith("===")) return "event-sys";
  return "event-hit";
}

function appendLogLines(lines) {
  lines.forEach((line) => {
    const div = document.createElement("div");
    div.className = `log-line ${classifyLogLine(line)}`;
    div.textContent = line;
    combatLogEl.appendChild(div);
  });
  combatLogEl.scrollTop = combatLogEl.scrollHeight;
}

function renderScorecard(scorecard) {
  if (!scorecard) {
    scorecardBox.classList.add("hidden");
    return;
  }
  const rows = Object.entries(scorecard)
    .map(
      ([name, s]) => `
      <tr>
        <td><strong>${name}</strong></td>
        <td>${s.damage} / 5</td>
        <td>${s.aggression} / 3</td>
        <td>${s.control} / 3</td>
        <td><strong>${s.total} / 11</strong></td>
      </tr>`
    )
    .join("");

  scorecardBox.innerHTML = `
    <strong>JUDGES' SCORECARD (11-POINT SYSTEM)</strong>
    <table>
      <thead>
        <tr><th>ROBOT</th><th>DAMAGE</th><th>AGGR.</th><th>CONTROL</th><th>TOTAL</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
  scorecardBox.classList.remove("hidden");
}

function finalizeMatchUI() {
  stopPlayback();
  resultWinner.textContent = `🏆 WINNER: ${currentResult.winner.toUpperCase()}`;
  resultMethod.textContent = currentResult.method;
  resultBanner.classList.remove("hidden");
  renderScorecard(currentResult.scorecard);
}

function stepPlayback() {
  if (isPaused || !currentResult) return;

  const frame = currentResult.frames[currentFrameIdx];
  renderBotCard("A", frame.stateA, false);
  renderBotCard("B", frame.stateB, false);
  matchClockEl.textContent = `${frame.timeStr} / 3:00`;
  appendLogLines(frame.events);

  currentFrameIdx++;
  if (currentFrameIdx >= currentResult.frames.length) {
    finalizeMatchUI();
    return;
  }

  playbackTimer = setTimeout(stepPlayback, SPEED_MS[playbackSpeed]);
}

function startLiveSimulation() {
  stopPlayback();
  batchPanel.classList.add("hidden");
  matrixPanel.classList.add("hidden");
  resultBanner.classList.add("hidden");
  scorecardBox.classList.add("hidden");
  combatLogEl.innerHTML = "";

  const botA = getBotById(botASelect.value);
  const botB = getBotById(botBSelect.value);
  const engine = new BattleEngine(botA, botB);

  currentResult = engine.runMatch();
  currentFrameIdx = 0;
  pauseBtn.disabled = false;
  skipBtn.disabled = false;

  stepPlayback();
}

function skipToEnd() {
  if (!currentResult) return;
  if (playbackTimer) clearTimeout(playbackTimer);

  for (let i = currentFrameIdx; i < currentResult.frames.length; i++) {
    appendLogLines(currentResult.frames[i].events);
  }
  const lastFrame = currentResult.frames[currentResult.frames.length - 1];
  renderBotCard("A", lastFrame.stateA, false);
  renderBotCard("B", lastFrame.stateB, false);
  matchClockEl.textContent = `${lastFrame.timeStr} / 3:00`;
  finalizeMatchUI();
}

function simulatePair(botA, botB, runs = 100) {
  let winsA = 0;
  let winsB = 0;
  let koElec = 0;
  let koDrive = 0;
  let koFlip = 0;
  let totalSec = 0;

  for (let i = 0; i < runs; i++) {
    const res = new BattleEngine(botA, botB).runMatch();
    if (res.winner === botA.name) winsA++;
    else winsB++;

    if (res.method.startsWith("KO")) {
      if (res.method.includes("electronics")) koElec++;
      else if (res.method.includes("drive")) koDrive++;
      else if (res.method.includes("Flipped")) koFlip++;
    }
    totalSec += res.durationSec;
  }

  const koTotal = koElec + koDrive + koFlip;
  const avgSec = Math.round(totalSec / runs);
  const avgTime = `${Math.floor(avgSec / 60)}:${String(avgSec % 60).padStart(2, "0")}`;

  return {
    botA: botA.name,
    botB: botB.name,
    winsA,
    winsB,
    koTotal,
    koElec,
    koDrive,
    koFlip,
    jdTotal: runs - koTotal,
    avgTime
  };
}

function runBatchTest(runs = 100) {
  stopPlayback();
  matrixPanel.classList.add("hidden");
  const botA = getBotById(botASelect.value);
  const botB = getBotById(botBSelect.value);
  const stats = simulatePair(botA, botB, runs);

  batchPanel.innerHTML = `
    <div class="batch-stat">
      <div class="label" style="color: var(--red)">${stats.botA} Win Rate</div>
      <div class="value">${stats.winsA}% (${stats.winsA}/${runs})</div>
    </div>
    <div class="batch-stat">
      <div class="label" style="color: var(--blue)">${stats.botB} Win Rate</div>
      <div class="value">${stats.winsB}% (${stats.winsB}/${runs})</div>
    </div>
    <div class="batch-stat">
      <div class="label">KO vs. Decision</div>
      <div class="value">${stats.koTotal}% KO / ${stats.jdTotal}% JD</div>
    </div>
    <div class="batch-stat">
      <div class="label">KO Causes (Elec / Drive / Flip)</div>
      <div class="value">${stats.koElec} / ${stats.koDrive} / ${stats.koFlip}</div>
    </div>
    <div class="batch-stat">
      <div class="label">Avg Match Length</div>
      <div class="value">${stats.avgTime}</div>
    </div>
  `;
  batchPanel.classList.remove("hidden");
}

function runFullMatrix(runs = 100) {
  stopPlayback();
  batchPanel.classList.add("hidden");

  const rows = [];
  for (let i = 0; i < BOT_ROSTER.length; i++) {
    for (let j = i + 1; j < BOT_ROSTER.length; j++) {
      rows.push(simulatePair(BOT_ROSTER[i], BOT_ROSTER[j], runs));
    }
  }

  // Render HTML Table
  const tableRowsHtml = rows
    .map(
      (r) => `
      <tr>
        <td><strong>${r.botA}</strong> vs. <strong>${r.botB}</strong></td>
        <td>${r.winsA}% / ${r.winsB}%</td>
        <td>${r.koTotal}% KO / ${r.jdTotal}% JD</td>
        <td>${r.koElec} / ${r.koDrive} / ${r.koFlip}</td>
        <td>${r.avgTime}</td>
      </tr>`
    )
    .join("");

  matrixTableWrap.innerHTML = `
    <table class="matrix-table">
      <thead>
        <tr>
          <th>Matchup</th>
          <th>Win Split (A / B)</th>
          <th>Outcome</th>
          <th>KO Breakdown (E / D / F)</th>
          <th>Avg Time</th>
        </tr>
      </thead>
      <tbody>${tableRowsHtml}</tbody>
    </table>
  `;

  // Build Markdown Clipboard Report
  const mdHeader = `| Matchup | Win Split | KO / JD | KO (Elec/Drive/Flip) | Avg Time |\n| :--- | :--- | :--- | :--- | :--- |`;
  const mdRows = rows.map(
    (r) => `| ${r.botA} vs. ${r.botB} | ${r.winsA}% / ${r.winsB}% | ${r.koTotal}% / ${r.jdTotal}% | ${r.koElec}/${r.koDrive}/${r.koFlip} | ${r.avgTime} |`
  );
  latestMatrixMarkdown = `${mdHeader}\n${mdRows.join("\n")}`;

  copyMatrixBtn.textContent = "COPY REPORT";
  matrixPanel.classList.remove("hidden");
}

async function copyMatrixReport() {
  if (!latestMatrixMarkdown) return;
  try {
    await navigator.clipboard.writeText(latestMatrixMarkdown);
    copyMatrixBtn.textContent = "COPIED!";
    setTimeout(() => (copyMatrixBtn.textContent = "COPY REPORT"), 1800);
  } catch (err) {
    // Fallback if clipboard API is blocked on local file://
    const ta = document.createElement("textarea");
    ta.value = latestMatrixMarkdown;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    copyMatrixBtn.textContent = "COPIED!";
    setTimeout(() => (copyMatrixBtn.textContent = "COPY REPORT"), 1800);
  }
}

// Event Listeners
botASelect.addEventListener("change", previewSelectedBots);
botBSelect.addEventListener("change", previewSelectedBots);
fightBtn.addEventListener("click", startLiveSimulation);
batchBtn.addEventListener("click", () => runBatchTest(100));
matrixBtn.addEventListener("click", () => runFullMatrix(100));
copyMatrixBtn.addEventListener("click", copyMatrixReport);
closeMatrixBtn.addEventListener("click", () => matrixPanel.classList.add("hidden"));
resetBtn.addEventListener("click", previewSelectedBots);
skipBtn.addEventListener("click", skipToEnd);

pauseBtn.addEventListener("click", () => {
  if (!currentResult) return;
  isPaused = !isPaused;
  pauseBtn.textContent = isPaused ? "RESUME" : "PAUSE";
  if (!isPaused) stepPlayback();
});

speedBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    speedBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    playbackSpeed = Number(btn.dataset.speed);
  });
});

// Init
populateSelectors();
previewSelectedBots();

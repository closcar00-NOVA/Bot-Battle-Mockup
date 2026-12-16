/**
 * BATTLEBOTS SIMULATOR UI CONTROLLER (v2)
 * Handles live tick-by-tick playback, speed controls, and 100-Fight Batch Testing.
 */

const botASelect = document.getElementById("botASelect");
const botBSelect = document.getElementById("botBSelect");
const fightBtn = document.getElementById("fightBtn");
const batchBtn = document.getElementById("batchBtn");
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

// Playback state
let playbackTimer = null;
let currentResult = null;
let currentFrameIdx = 0;
let isPaused = false;
let playbackSpeed = 1; // 1x, 2x, 4x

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
    `<p class="log-placeholder">Ready: <strong>${botA.name}</strong> vs. <strong>${botB.name}</strong>. Press <strong>FIGHT</strong> for live playback or <strong>RUN 100x</strong> to test balance.</p>`;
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

function runBatchTest(runs = 100) {
  stopPlayback();
  const botA = getBotById(botASelect.value);
  const botB = getBotById(botBSelect.value);

  let winsA = 0;
  let winsB = 0;
  let koCount = 0;
  let totalSec = 0;

  for (let i = 0; i < runs; i++) {
    const res = new BattleEngine(botA, botB).runMatch();
    if (res.winner === botA.name) winsA++;
    else winsB++;
    if (res.method.startsWith("KO")) koCount++;
    totalSec += res.durationSec;
  }

  const avgSec = Math.round(totalSec / runs);
  const avgTimeStr = `${Math.floor(avgSec / 60)}:${String(avgSec % 60).padStart(2, "0")}`;

  batchPanel.innerHTML = `
    <div class="batch-stat">
      <div class="label" style="color: var(--red)">${botA.name} Win Rate</div>
      <div class="value">${winsA}% (${winsA}/${runs})</div>
    </div>
    <div class="batch-stat">
      <div class="label" style="color: var(--blue)">${botB.name} Win Rate</div>
      <div class="value">${winsB}% (${winsB}/${runs})</div>
    </div>
    <div class="batch-stat">
      <div class="label">KO vs. Decision</div>
      <div class="value">${koCount}% KO / ${100 - koCount}% JD</div>
    </div>
    <div class="batch-stat">
      <div class="label">Avg Match Length</div>
      <div class="value">${avgTimeStr}</div>
    </div>
  `;
  batchPanel.classList.remove("hidden");
}

// Event Listeners
botASelect.addEventListener("change", previewSelectedBots);
botBSelect.addEventListener("change", previewSelectedBots);
fightBtn.addEventListener("click", startLiveSimulation);
batchBtn.addEventListener("click", () => runBatchTest(100));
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

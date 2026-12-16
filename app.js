/**
 * BATTLEBOTS SIMULATOR UI CONTROLLER
 * Connects bots.js and engine.js to the DOM.
 */

const botASelect = document.getElementById("botASelect");
const botBSelect = document.getElementById("botBSelect");
const fightBtn = document.getElementById("fightBtn");
const resetBtn = document.getElementById("resetBtn");
const combatLogEl = document.getElementById("combatLog");
const tickCountEl = document.getElementById("tickCount");
const resultBanner = document.getElementById("resultBanner");
const resultWinner = document.getElementById("resultWinner");
const resultMethod = document.getElementById("resultMethod");
const scorecardBox = document.getElementById("scorecardBox");

function getBotById(id) {
  return BOT_ROSTER.find((b) => b.id === id) || BOT_ROSTER[0];
}

function populateSelectors() {
  BOT_ROSTER.forEach((bot) => {
    const optA = new Option(`${bot.name} (${bot.archetype})`, bot.id);
    const optB = new Option(`${bot.name} (${bot.archetype})`, bot.id);
    botASelect.add(optA);
    botBSelect.add(optB);
  });

  // Default matchup: first two bots in roster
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

  const html = `
    <div class="group-label">Weapon & Internals</div>
    ${renderBar("Primary Weapon", state.weaponHp, spec.weapon.maxHp)}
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

  document.getElementById(`telemetry${side}`).innerHTML = html;
}

function previewSelectedBots() {
  const botA = getBotById(botASelect.value);
  const botB = getBotById(botBSelect.value);
  const previewEngine = new BattleEngine(botA, botB);

  renderBotCard("A", previewEngine.stateA, true);
  renderBotCard("B", previewEngine.stateB, true);

  resultBanner.classList.add("hidden");
  scorecardBox.classList.add("hidden");
  tickCountEl.textContent = "Standby";
  combatLogEl.innerHTML =
    `<p class="log-placeholder">Ready: <strong>${botA.name}</strong> vs. <strong>${botB.name}</strong>. Press <strong>FIGHT</strong> to simulate.</p>`;
}

function classifyLogLine(line) {
  if (line.includes("KNOCKOUT")) return "event-ko";
  if (line.includes("SHOCK") || line.includes("WEAPON-ON-WEAPON")) return "event-shock";
  if (line.startsWith("===")) return "event-sys";
  return "event-hit";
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

function runSimulation() {
  const botA = getBotById(botASelect.value);
  const botB = getBotById(botBSelect.value);

  const engine = new BattleEngine(botA, botB);
  const result = engine.runMatch();

  // Update telemetry cards with post-match subsystem health
  renderBotCard("A", result.stateA, false);
  renderBotCard("B", result.stateB, false);

  // Render play-by-play log
  combatLogEl.innerHTML = result.log
    .map((line) => `<div class="log-line ${classifyLogLine(line)}">${line}</div>`)
    .join("");
  combatLogEl.scrollTop = combatLogEl.scrollHeight;

  tickCountEl.textContent = `${result.log.length} events logged`;

  // Show winner banner & optional judges' scorecard
  resultWinner.textContent = `🏆 WINNER: ${result.winner.toUpperCase()}`;
  resultMethod.textContent = result.method;
  resultBanner.classList.remove("hidden");

  renderScorecard(result.scorecard);
}

// Event Listeners
botASelect.addEventListener("change", previewSelectedBots);
botBSelect.addEventListener("change", previewSelectedBots);
fightBtn.addEventListener("click", runSimulation);
resetBtn.addEventListener("click", previewSelectedBots);

// Init
populateSelectors();
previewSelectedBots();

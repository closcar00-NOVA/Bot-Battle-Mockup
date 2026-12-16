/**
 * BATTLEBOTS COMBAT SIMULATION ENGINE (v3 - Balanced + Canvas Event Hooks)
 */

class BattleEngine {
  constructor(botA, botB) {
    this.tickSeconds = 5;
    this.maxSeconds = 180;
    this.stateA = this.initBotState(botA, "A");
    this.stateB = this.initBotState(botB, "B");
    this.log = [];
    this.frames = [];
  }

  initBotState(spec, side) {
    return {
      side,
      spec,
      weaponHp: spec.weapon.maxHp,
      weaponRpmPct: 0.35,
      armor: { ...spec.armor },
      leftDriveHp: spec.drive.leftDriveHp,
      rightDriveHp: spec.drive.rightDriveHp,
      electronicsHp: 100,
      isKo: false,
      koReason: null,
      stats: { damageDealt: 0, aggression: 0, control: 0 }
    };
  }

  cloneState(state) {
    return {
      side: state.side,
      spec: state.spec,
      weaponHp: state.weaponHp,
      weaponRpmPct: state.weaponRpmPct,
      armor: { ...state.armor },
      leftDriveHp: state.leftDriveHp,
      rightDriveHp: state.rightDriveHp,
      electronicsHp: state.electronicsHp,
      isKo: state.isKo,
      koReason: state.koReason,
      stats: { ...state.stats }
    };
  }

  getMobility(bot) {
    const leftAlive = bot.leftDriveHp > 0;
    const rightAlive = bot.rightDriveHp > 0;
    if (leftAlive && rightAlive) return 1.0;
    if (leftAlive || rightAlive) return 0.45;
    return 0.0;
  }

  getEffectiveGroundGame(bot, opponent) {
    // If either bot ignores ground game (e.g., HUGE), forks are neutralized for both
    if (bot.spec.intangibles.ignoresGroundGame || opponent.spec.intangibles.ignoresGroundGame) {
      return 0;
    }
    const frontRatio = Math.max(0, bot.armor.front / bot.spec.armor.front);
    return bot.spec.intangibles.groundGame * (0.4 + 0.6 * frontRatio);
  }

  getImpactPower(bot) {
    if (bot.weaponHp <= 0) return 5;
    const { weightLbs, tipSpeedMph } = bot.spec.weapon;
    const speedFactor = Math.pow(tipSpeedMph / 200, 1.55);
    const healthFactor = 0.5 + 0.5 * (bot.weaponHp / bot.spec.weapon.maxHp);
    return (weightLbs * 0.25) * speedFactor * bot.weaponRpmPct * healthFactor;
  }

  spinUp(bot) {
    if (bot.weaponHp <= 0) {
      bot.weaponRpmPct = 0;
      return;
    }
    const gain = this.tickSeconds / Math.max(1, bot.spec.weapon.spinUpSec);
    bot.weaponRpmPct = Math.min(1.0, bot.weaponRpmPct + gain);
  }

  applyShockCheck(bot, impactForce, timeStr, tickEvents) {
    const shockChance = Math.max(0.02, (impactForce / 155) * (1 - bot.spec.intangibles.reliability * 0.075));
    if (Math.random() < shockChance) {
      const shockDmg = Math.round(9 + Math.random() * 13);
      bot.electronicsHp = Math.max(0, bot.electronicsHp - shockDmg);
      const msg = `[${timeStr}] ⚡ SHOCK! ${bot.spec.name} takes internal electronics damage (-${shockDmg} Elec HP).`;
      this.log.push(msg);
      tickEvents.push(msg);
    }
  }

  applyFlip(attacker, defender, timeStr, tickEvents) {
    const flipPower = attacker.weaponHp > 0 ? 15 + Math.random() * 12 : 4;
    const fallDmg = Math.round(flipPower * 0.6);

    defender.armor.top = Math.max(0, defender.armor.top - fallDmg);
    defender.electronicsHp = Math.max(0, defender.electronicsHp - Math.round(fallDmg * 0.4));
    attacker.stats.damageDealt += fallDmg;
    attacker.stats.control += 4;
    attacker.stats.aggression += 2;
    attacker.weaponRpmPct = 0.4;

    let note = "";
    if (!defender.spec.drive.invertible) {
      if (defender.spec.drive.hasSrimech) {
        // Srimech works reliably until electronics are heavily damaged
        const srimechChance = 0.80 + (defender.electronicsHp / 100) * 0.17;
        if (Math.random() > srimechChance) {
          defender.isKo = true;
          defender.koReason = "Flipped — Srimech failed";
          note = ` 🔄 ${defender.spec.name}'s self-righter fails!`;
        } else {
          note = ` 🔄 ${defender.spec.name} fires its srimech and recovers.`;
        }
      } else {
        defender.isKo = true;
        defender.koReason = "Flipped — Not invertible";
        note = ` 🐢 ${defender.spec.name} is stuck upside-down!`;
      }
    } else {
      note = ` 🔁 ${defender.spec.name} lands inverted and keeps driving.`;
    }

    const msg = `[${timeStr}] 🚀 FLIP! ${attacker.spec.name} launches ${defender.spec.name} sky-high (-${fallDmg} impact).${note}`;
    this.log.push(msg);
    tickEvents.push(msg);

    if (!defender.isKo) {
      this.applyShockCheck(defender, flipPower, timeStr, tickEvents);
    }

    return { type: "flip", attacker: attacker.side, zone: "top", damage: fallDmg };
  }

  applyHit(attacker, defender, zone, timeStr, tickEvents) {
    if (attacker.spec.archetype === "Flipper" && attacker.weaponHp > 0) {
      return this.applyFlip(attacker, defender, timeStr, tickEvents);
    }

    if (attacker.spec.archetype === "Overhead Spinner" && Math.random() < 0.72) {
      zone = "top";
    }

    const rawPower = this.getImpactPower(attacker);
    const variance = 0.8 + Math.random() * 0.4;
    const damage = Math.round(rawPower * variance);

    defender.armor[zone] = Math.max(0, defender.armor[zone] - damage);
    attacker.stats.damageDealt += damage;
    attacker.stats.aggression += 2;

    if (defender.armor[zone] === 0) {
      const bleed = Math.round(damage * 0.32);
      defender.electronicsHp = Math.max(0, defender.electronicsHp - bleed);
    }

    let extraNote = "";
    if ((zone === "side" || zone === "rear") && Math.random() < defender.spec.drive.tireExposure) {
      const targetSide = Math.random() < 0.5 ? "leftDriveHp" : "rightDriveHp";
      const driveDmg = Math.round(damage * 0.85);
      defender[targetSide] = Math.max(0, defender[targetSide] - driveDmg);
      extraNote = ` 💥 Clips ${targetSide === "leftDriveHp" ? "LEFT" : "RIGHT"} drive (-${driveDmg} HP)!`;
    }

    if (zone === "top" && defender.weaponHp > 0) {
      const wepDmg = Math.round(damage * 0.45);
      defender.weaponHp = Math.max(0, defender.weaponHp - wepDmg);
      extraNote += ` 🔨 Damages top weapon assembly (-${wepDmg} Wep HP)!`;
    }

    attacker.weaponRpmPct = Math.max(0.25, attacker.weaponRpmPct - 0.30);

    const msg = `[${timeStr}] ${attacker.spec.name} lands a ${damage}-pt hit to ${defender.spec.name}'s ${zone.toUpperCase()}!${extraNote}`;
    this.log.push(msg);
    tickEvents.push(msg);

    this.applyShockCheck(defender, damage, timeStr, tickEvents);
    if (rawPower > 26) {
      this.applyShockCheck(attacker, damage * 0.32, timeStr, tickEvents);
    }

    return { type: "hit", attacker: attacker.side, zone, damage };
  }

  checkKo(bot, timeStr, tickEvents) {
    if (bot.isKo) {
      const msg = `[${timeStr}] 🛑 ${bot.spec.name} is counted out (${bot.koReason})! KNOCKOUT!`;
      this.log.push(msg);
      tickEvents.push(msg);
      return true;
    }
    if (bot.electronicsHp <= 0) {
      bot.isKo = true;
      bot.koReason = "Internal electronics / smoke-out";
      const msg = `[${timeStr}] 🔥 ${bot.spec.name} is smoking and unresponsive! KNOCKOUT!`;
      this.log.push(msg);
      tickEvents.push(msg);
      return true;
    }
    if (this.getMobility(bot) === 0) {
      bot.isKo = true;
      bot.koReason = "Total loss of drive";
      const msg = `[${timeStr}] 🛑 ${bot.spec.name} has lost both sides of drive! KNOCKOUT!`;
      this.log.push(msg);
      tickEvents.push(msg);
      return true;
    }
    return false;
  }

  scoreJudgesDecision() {
    const splitPoints = (valA, valB, total) => {
      const sum = valA + valB || 1;
      const ptsA = Math.round((valA / sum) * total);
      return [ptsA, total - ptsA];
    };

    const [dmgA, dmgB] = splitPoints(this.stateA.stats.damageDealt, this.stateB.stats.damageDealt, 5);
    const [aggA, aggB] = splitPoints(this.stateA.stats.aggression, this.stateB.stats.aggression, 3);
    const [ctlA, ctlB] = splitPoints(this.stateA.stats.control, this.stateB.stats.control, 3);

    const totalA = dmgA + aggA + ctlA;
    const totalB = dmgB + aggB + ctlB;

    return {
      winner: totalA >= totalB ? this.stateA.spec.name : this.stateB.spec.name,
      method: "Judges' Decision",
      scorecard: {
        [this.stateA.spec.name]: { damage: dmgA, aggression: aggA, control: ctlA, total: totalA },
        [this.stateB.spec.name]: { damage: dmgB, aggression: aggB, control: ctlB, total: totalB }
      }
    };
  }

  runMatch() {
    const startMsg = `=== MATCH START: ${this.stateA.spec.name} vs. ${this.stateB.spec.name} ===`;
    this.log.push(startMsg);
    this.frames.push({
      sec: 0,
      timeStr: "0:00",
      action: { type: "start", attacker: null, zone: null, damage: 0 },
      events: [startMsg],
      stateA: this.cloneState(this.stateA),
      stateB: this.cloneState(this.stateB)
    });

    for (let sec = this.tickSeconds; sec <= this.maxSeconds; sec += this.tickSeconds) {
      const timeStr = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
      const tickEvents = [];

      this.spinUp(this.stateA);
      this.spinUp(this.stateB);

      // Rebalanced Engagement Roll: Ground Game + Reach + Driver Skill + Speed + Variance
      const rollA =
        this.getEffectiveGroundGame(this.stateA, this.stateB) * 0.65 +
        this.stateA.spec.weapon.reach * 0.65 +
        this.stateA.spec.intangibles.driverSkill * 0.60 +
        this.stateA.spec.drive.topSpeedMph * 0.22 * this.getMobility(this.stateA) +
        Math.random() * 12;

      const rollB =
        this.getEffectiveGroundGame(this.stateB, this.stateA) * 0.65 +
        this.stateB.spec.weapon.reach * 0.65 +
        this.stateB.spec.intangibles.driverSkill * 0.60 +
        this.stateB.spec.drive.topSpeedMph * 0.22 * this.getMobility(this.stateB) +
        Math.random() * 12;

      const diff = Math.abs(rollA - rollB);
      const winner = rollA >= rollB ? this.stateA : this.stateB;
      const loser = rollA >= rollB ? this.stateB : this.stateA;

      winner.stats.control += 2;
      let action = { type: "hit", attacker: winner.side, zone: "front", damage: 0 };

      if (diff < 2.0) {
        const recoilA = Math.round(this.getImpactPower(this.stateB) * 0.40);
        const recoilB = Math.round(this.getImpactPower(this.stateA) * 0.40);
        this.stateA.weaponHp = Math.max(0, this.stateA.weaponHp - recoilA);
        this.stateB.weaponHp = Math.max(0, this.stateB.weaponHp - recoilB);
        this.stateA.stats.aggression += 1;
        this.stateB.stats.aggression += 1;
        const msg = `[${timeStr}] 💥 WEAPON-ON-WEAPON! Massive sparks fly as both bots recoil!`;
        this.log.push(msg);
        tickEvents.push(msg);
        this.applyShockCheck(this.stateA, recoilA, timeStr, tickEvents);
        this.applyShockCheck(this.stateB, recoilB, timeStr, tickEvents);
        action = { type: "clash", attacker: null, zone: "front", damage: Math.max(recoilA, recoilB) };
      } else {
        let zone = "front";
        if (diff > 5.5) {
          zone = winner.spec.archetype === "Hammersaw" ? "top" : (Math.random() < 0.7 ? "side" : "rear");
        }
        action = this.applyHit(winner, loser, zone, timeStr, tickEvents);
      }

      const koA = this.checkKo(this.stateA, timeStr, tickEvents);
      const koB = !koA && this.checkKo(this.stateB, timeStr, tickEvents);

      this.frames.push({
        sec,
        timeStr,
        action,
        events: tickEvents,
        stateA: this.cloneState(this.stateA),
        stateB: this.cloneState(this.stateB)
      });

      if (koA) {
        return {
          winner: this.stateB.spec.name,
          method: `KO (${this.stateA.koReason})`,
          durationSec: sec,
          log: this.log,
          frames: this.frames,
          stateA: this.stateA,
          stateB: this.stateB
        };
      }
      if (koB) {
        return {
          winner: this.stateA.spec.name,
          method: `KO (${this.stateB.koReason})`,
          durationSec: sec,
          log: this.log,
          frames: this.frames,
          stateA: this.stateA,
          stateB: this.stateB
        };
      }
    }

    const decision = this.scoreJudgesDecision();
    const endMsg = `=== TIME EXPIRED: ${decision.winner} wins by ${decision.method}! ===`;
    this.log.push(endMsg);
    this.frames[this.frames.length - 1].events.push(endMsg);

    return {
      ...decision,
      durationSec: this.maxSeconds,
      log: this.log,
      frames: this.frames,
      stateA: this.stateA,
      stateB: this.stateB
    };
  }
}

/**
 * BATTLEBOTS COMBAT SIMULATION ENGINE
 * Runs a 180-second match in 5-second ticks with subsystem damage,
 * ground game checks, weapon-on-weapon recoil, and 11-point judging.
 */

class BattleEngine {
  constructor(botA, botB) {
    this.tickSeconds = 5;
    this.maxSeconds = 180;
    this.stateA = this.initBotState(botA);
    this.stateB = this.initBotState(botB);
    this.log = [];
  }

  initBotState(spec) {
    return {
      spec,
      weaponHp: spec.weapon.maxHp,
      weaponRpmPct: 0.25, // Starts partially spun up out of the square
      armor: { ...spec.armor },
      leftDriveHp: spec.drive.leftDriveHp,
      rightDriveHp: spec.drive.rightDriveHp,
      electronicsHp: 100,
      isKo: false,
      koReason: null,
      stats: { damageDealt: 0, aggression: 0, control: 0 }
    };
  }

  // Mobility factor: 1.0 = full drive, 0.45 = crab-walking, 0 = immobilized
  getMobility(bot) {
    const leftAlive = bot.leftDriveHp > 0;
    const rightAlive = bot.rightDriveHp > 0;
    if (leftAlive && rightAlive) return 1.0;
    if (leftAlive || rightAlive) return 0.45;
    return 0.0;
  }

  // Effective ground game degrades as front armor/forks get chewed up
  getEffectiveGroundGame(bot) {
    const frontRatio = Math.max(0, bot.armor.front / bot.spec.armor.front);
    return bot.spec.intangibles.groundGame * (0.4 + 0.6 * frontRatio);
  }

  // Kinetic impact score scaled by weapon mass, tip speed, and current RPM
  getImpactPower(bot) {
    if (bot.weaponHp <= 0) return 4; // Pushing/ramming damage only
    const { weightLbs, tipSpeedMph } = bot.spec.weapon;
    const speedFactor = Math.pow(tipSpeedMph / 200, 1.6);
    const healthFactor = 0.5 + 0.5 * (bot.weaponHp / bot.spec.weapon.maxHp);
    return (weightLbs * 0.28) * speedFactor * bot.weaponRpmPct * healthFactor;
  }

  spinUp(bot) {
    if (bot.weaponHp <= 0) {
      bot.weaponRpmPct = 0;
      return;
    }
    const gain = this.tickSeconds / Math.max(1, bot.spec.weapon.spinUpSec);
    bot.weaponRpmPct = Math.min(1.0, bot.weaponRpmPct + gain);
  }

  applyShockCheck(bot, impactForce, timeStr) {
    // Higher reliability reduces chance of internal ESC/battery shock
    const shockChance = Math.max(0.02, (impactForce / 120) * (1 - bot.spec.intangibles.reliability * 0.08));
    if (Math.random() < shockChance) {
      const shockDmg = Math.round(12 + Math.random() * 18);
      bot.electronicsHp = Math.max(0, bot.electronicsHp - shockDmg);
      this.log.push(`[${timeStr}] ⚡ SHOCK! ${bot.spec.name} takes internal electronics damage (-${shockDmg} Elec HP).`);
    }
  }

  applyHit(attacker, defender, zone, timeStr) {
    const rawPower = this.getImpactPower(attacker);
    const variance = 0.8 + Math.random() * 0.4;
    const damage = Math.round(rawPower * variance);

    // 1. Apply to targeted armor zone
    defender.armor[zone] = Math.max(0, defender.armor[zone] - damage);
    attacker.stats.damageDealt += damage;
    attacker.stats.aggression += 2;

    // 2. Bleed-through damage to internals if armor zone is breached
    if (defender.armor[zone] === 0) {
      const bleed = Math.round(damage * 0.4);
      defender.electronicsHp = Math.max(0, defender.electronicsHp - bleed);
    }

    // 3. Tire / Drive check on side or rear hits
    let extraNote = "";
    if ((zone === "side" || zone === "rear") && Math.random() < defender.spec.drive.tireExposure) {
      const targetSide = Math.random() < 0.5 ? "leftDriveHp" : "rightDriveHp";
      const driveDmg = Math.round(damage * 0.85);
      defender[targetSide] = Math.max(0, defender[targetSide] - driveDmg);
      extraNote = ` 💥 Clips ${targetSide === "leftDriveHp" ? "LEFT" : "RIGHT"} drive (-${driveDmg} HP)!`;
    }

    // 4. Top hits (e.g., Hammersaw) threaten weapon & electronics directly
    if (zone === "top" && defender.weaponHp > 0) {
      const wepDmg = Math.round(damage * 0.5);
      defender.weaponHp = Math.max(0, defender.weaponHp - wepDmg);
      extraNote += ` 🔨 Damages top weapon assembly (-${wepDmg} Wep HP)!`;
    }

    // 5. Attacker loses some RPM on a heavy hit
    attacker.weaponRpmPct = Math.max(0.2, attacker.weaponRpmPct - 0.35);

    this.log.push(
      `[${timeStr}] ${attacker.spec.name} lands a ${damage}-pt hit to ${defender.spec.name}'s ${zone.toUpperCase()}!${extraNote}`
    );

    // 6. Shock checks for defender (and recoil shock for heavy spinners)
    this.applyShockCheck(defender, damage, timeStr);
    if (rawPower > 28) {
      this.applyShockCheck(attacker, damage * 0.4, timeStr);
    }
  }

  checkKo(bot, timeStr) {
    if (bot.electronicsHp <= 0) {
      bot.isKo = true;
      bot.koReason = "Internal electronics / smoke-out";
      this.log.push(`[${timeStr}] 🔥 ${bot.spec.name} is smoking and unresponsive! KNOCKOUT!`);
    } else if (this.getMobility(bot) === 0) {
      bot.isKo = true;
      bot.koReason = "Total loss of drive";
      this.log.push(`[${timeStr}] 🛑 ${bot.spec.name} has lost both sides of drive! KNOCKOUT!`);
    }
    return bot.isKo;
  }

  scoreJudgesDecision() {
    // Official BattleBots 11-point scale: Damage (5), Aggression (3), Control (3)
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
    this.log.push(`=== MATCH START: ${this.stateA.spec.name} vs. ${this.stateB.spec.name} ===`);

    for (let sec = this.tickSeconds; sec <= this.maxSeconds; sec += this.tickSeconds) {
      const timeStr = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

      this.spinUp(this.stateA);
      this.spinUp(this.stateB);

      // Engagement Roll: Ground Game + Driver Skill + Speed/Mobility
      const rollA =
        this.getEffectiveGroundGame(this.stateA) * 1.4 +
        this.stateA.spec.intangibles.driverSkill +
        this.stateA.spec.drive.topSpeedMph * 0.25 * this.getMobility(this.stateA) +
        Math.random() * 8;

      const rollB =
        this.getEffectiveGroundGame(this.stateB) * 1.4 +
        this.stateB.spec.intangibles.driverSkill +
        this.stateB.spec.drive.topSpeedMph * 0.25 * this.getMobility(this.stateB) +
        Math.random() * 8;

      const diff = Math.abs(rollA - rollB);
      const winner = rollA >= rollB ? this.stateA : this.stateB;
      const loser = rollA >= rollB ? this.stateB : this.stateA;

      winner.stats.control += 2;

      if (diff < 2.2) {
        // Head-on Weapon-to-Weapon Collision
        const recoilA = Math.round(this.getImpactPower(this.stateB) * 0.45);
        const recoilB = Math.round(this.getImpactPower(this.stateA) * 0.45);
        this.stateA.weaponHp = Math.max(0, this.stateA.weaponHp - recoilA);
        this.stateB.weaponHp = Math.max(0, this.stateB.weaponHp - recoilB);
        this.stateA.stats.aggression += 1;
        this.stateB.stats.aggression += 1;
        this.log.push(`[${timeStr}] 💥 WEAPON-ON-WEAPON! Massive sparks fly as both bots recoil!`);
        this.applyShockCheck(this.stateA, recoilA, timeStr);
        this.applyShockCheck(this.stateB, recoilB, timeStr);
      } else {
        // Dominant angle: big win = flank/top hit, moderate win = front hit
        let zone = "front";
        if (diff > 6) {
          zone = winner.spec.archetype === "Hammersaw" ? "top" : (Math.random() < 0.7 ? "side" : "rear");
        }
        this.applyHit(winner, loser, zone, timeStr);
      }

      if (this.checkKo(this.stateA, timeStr)) {
        return { winner: this.stateB.spec.name, method: `KO (${this.stateA.koReason})`, log: this.log, stateA: this.stateA, stateB: this.stateB };
      }
      if (this.checkKo(this.stateB, timeStr)) {
        return { winner: this.stateA.spec.name, method: `KO (${this.stateB.koReason})`, log: this.log, stateA: this.stateA, stateB: this.stateB };
      }
    }

    const decision = this.scoreJudgesDecision();
    this.log.push(`=== TIME EXPIRED: ${decision.winner} wins by ${decision.method}! ===`);
    return { ...decision, log: this.log, stateA: this.stateA, stateB: this.stateB };
  }
}

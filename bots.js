/**
 * BATTLEBOTS SPECIFICATION MATRIX & ROSTER
 * Includes standard spinners, Hammersaw, Flipper (Hydra), and Overhead/High-Clearance (HUGE).
 */

const BOT_ROSTER = [
  {
    id: "tombstone",
    name: "Tombstone",
    archetype: "Horizontal Bar",
    weapon: {
      weightLbs: 70,
      tipSpeedMph: 250,
      spinUpSec: 4.5,
      reach: 10,
      maxHp: 110
    },
    armor: { front: 80, side: 65, rear: 60, top: 55 },
    drive: {
      type: "2WD",
      topSpeedMph: 16,
      tireExposure: 0.75,
      leftDriveHp: 75,
      rightDriveHp: 75,
      invertible: true,
      hasSrimech: false
    },
    intangibles: {
      groundGame: 2,
      ignoresGroundGame: false,
      driverSkill: 8,
      reliability: 6
    }
  },
  {
    id: "minotaur",
    name: "Minotaur",
    archetype: "Drum Spinner",
    weapon: {
      weightLbs: 68,
      tipSpeedMph: 210,
      spinUpSec: 3.0,
      reach: 6,
      maxHp: 135
    },
    armor: { front: 125, side: 110, rear: 100, top: 95 },
    drive: {
      type: "2WD",
      topSpeedMph: 18,
      tireExposure: 0.25,
      leftDriveHp: 95,
      rightDriveHp: 95,
      invertible: true,
      hasSrimech: false
    },
    intangibles: {
      groundGame: 7,
      ignoresGroundGame: false,
      driverSkill: 10,
      reliability: 9
    }
  },
  {
    id: "witch_doctor",
    name: "Witch Doctor",
    archetype: "Vertical Disk",
    weapon: {
      weightLbs: 65,
      tipSpeedMph: 235,
      spinUpSec: 2.5,
      reach: 7,
      maxHp: 115
    },
    armor: { front: 115, side: 95, rear: 85, top: 80 },
    drive: {
      type: "4WD",
      topSpeedMph: 21,
      tireExposure: 0.30,
      leftDriveHp: 90,
      rightDriveHp: 90,
      invertible: false,
      hasSrimech: true
    },
    intangibles: {
      groundGame: 7,
      ignoresGroundGame: false,
      driverSkill: 9,
      reliability: 8
    }
  },
  {
    id: "sawblaze",
    name: "SawBlaze",
    archetype: "Hammersaw",
    weapon: {
      weightLbs: 45,
      tipSpeedMph: 220,
      spinUpSec: 2.0,
      reach: 8,
      maxHp: 105
    },
    armor: { front: 135, side: 90, rear: 80, top: 75 },
    drive: {
      type: "4WD",
      topSpeedMph: 20,
      tireExposure: 0.35,
      leftDriveHp: 90,
      rightDriveHp: 90,
      invertible: false,
      hasSrimech: true
    },
    intangibles: {
      groundGame: 10,
      ignoresGroundGame: false,
      driverSkill: 10,
      reliability: 8
    }
  },
  {
    id: "hydra",
    name: "Hydra",
    archetype: "Flipper",
    weapon: {
      weightLbs: 35,     // Hydraulic flipper arm assembly
      tipSpeedMph: 140,  // Launch power proxy
      spinUpSec: 1.5,    // Hydraulic recharge time
      reach: 6,
      maxHp: 110
    },
    armor: { front: 120, side: 80, rear: 75, top: 70 },
    drive: {
      type: "4WD",
      topSpeedMph: 17,
      tireExposure: 0.20,
      leftDriveHp: 85,
      rightDriveHp: 85,
      invertible: false,
      hasSrimech: true
    },
    intangibles: {
      groundGame: 10,    // Ultra-low wedgelets
      ignoresGroundGame: false,
      driverSkill: 9,
      reliability: 7
    }
  },
  {
    id: "huge",
    name: "HUGE",
    archetype: "Overhead Spinner",
    weapon: {
      weightLbs: 55,
      tipSpeedMph: 215,
      spinUpSec: 3.5,
      reach: 10,
      maxHp: 120
    },
    armor: { front: 95, side: 115, rear: 85, top: 100 },
    drive: {
      type: "2WD",
      topSpeedMph: 14,
      tireExposure: 0.65, // Giant Tegris wheels take hits, but are tough
      leftDriveHp: 125,
      rightDriveHp: 125,
      invertible: true,
      hasSrimech: false
    },
    intangibles: {
      groundGame: 1,
      ignoresGroundGame: true, // Forks pass straight underneath
      driverSkill: 8,
      reliability: 9
    }
  }
];

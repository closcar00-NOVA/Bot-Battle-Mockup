/**
 * BATTLEBOTS SPECIFICATION MATRIX & 16-BOT ROSTER
 * Modeled from typical modern 250 lb heavyweight configurations.
 */

const BOT_ROSTER = [
  {
    id: "tombstone",
    name: "Tombstone",
    archetype: "Horizontal Bar",
    weapon: { weightLbs: 70, tipSpeedMph: 250, spinUpSec: 4.5, reach: 10, maxHp: 110 },
    armor: { front: 80, side: 65, rear: 60, top: 55 },
    drive: { type: "2WD", topSpeedMph: 16, tireExposure: 0.75, leftDriveHp: 75, rightDriveHp: 75, invertible: true, hasSrimech: false },
    intangibles: { groundGame: 2, ignoresGroundGame: false, driverSkill: 8, reliability: 6 }
  },
  {
    id: "minotaur",
    name: "Minotaur",
    archetype: "Drum Spinner",
    weapon: { weightLbs: 68, tipSpeedMph: 210, spinUpSec: 3.0, reach: 6, maxHp: 135 },
    armor: { front: 125, side: 110, rear: 100, top: 95 },
    drive: { type: "2WD", topSpeedMph: 18, tireExposure: 0.25, leftDriveHp: 95, rightDriveHp: 95, invertible: true, hasSrimech: false },
    intangibles: { groundGame: 7, ignoresGroundGame: false, driverSkill: 10, reliability: 9 }
  },
  {
    id: "witch_doctor",
    name: "Witch Doctor",
    archetype: "Vertical Disk",
    weapon: { weightLbs: 65, tipSpeedMph: 235, spinUpSec: 2.5, reach: 7, maxHp: 115 },
    armor: { front: 115, side: 95, rear: 85, top: 80 },
    drive: { type: "4WD", topSpeedMph: 21, tireExposure: 0.30, leftDriveHp: 90, rightDriveHp: 90, invertible: false, hasSrimech: true },
    intangibles: { groundGame: 7, ignoresGroundGame: false, driverSkill: 9, reliability: 8 }
  },
  {
    id: "sawblaze",
    name: "SawBlaze",
    archetype: "Hammersaw",
    weapon: { weightLbs: 45, tipSpeedMph: 220, spinUpSec: 2.0, reach: 8, maxHp: 105 },
    armor: { front: 135, side: 90, rear: 80, top: 75 },
    drive: { type: "4WD", topSpeedMph: 20, tireExposure: 0.35, leftDriveHp: 90, rightDriveHp: 90, invertible: false, hasSrimech: true },
    intangibles: { groundGame: 10, ignoresGroundGame: false, driverSkill: 10, reliability: 8 }
  },
  {
    id: "hydra",
    name: "Hydra",
    archetype: "Flipper",
    weapon: { weightLbs: 35, tipSpeedMph: 140, spinUpSec: 1.5, reach: 6, maxHp: 110 },
    armor: { front: 120, side: 80, rear: 75, top: 70 },
    drive: { type: "4WD", topSpeedMph: 17, tireExposure: 0.20, leftDriveHp: 85, rightDriveHp: 85, invertible: false, hasSrimech: true },
    intangibles: { groundGame: 10, ignoresGroundGame: false, driverSkill: 9, reliability: 7 }
  },
  {
    id: "huge",
    name: "HUGE",
    archetype: "Overhead Spinner",
    weapon: { weightLbs: 55, tipSpeedMph: 215, spinUpSec: 3.5, reach: 10, maxHp: 120 },
    armor: { front: 95, side: 115, rear: 85, top: 100 },
    drive: { type: "2WD", topSpeedMph: 14, tireExposure: 0.65, leftDriveHp: 125, rightDriveHp: 125, invertible: true, hasSrimech: false },
    intangibles: { groundGame: 1, ignoresGroundGame: true, driverSkill: 8, reliability: 9 }
  },
  {
    id: "end_game",
    name: "End Game",
    archetype: "Vertical Disk",
    weapon: { weightLbs: 65, tipSpeedMph: 245, spinUpSec: 2.5, reach: 7, maxHp: 120 },
    armor: { front: 125, side: 95, rear: 85, top: 80 },
    drive: { type: "4WD", topSpeedMph: 19, tireExposure: 0.25, leftDriveHp: 95, rightDriveHp: 95, invertible: false, hasSrimech: true },
    intangibles: { groundGame: 10, ignoresGroundGame: false, driverSkill: 9, reliability: 9 }
  },
  {
    id: "bite_force",
    name: "Bite Force",
    archetype: "Vertical Disk",
    weapon: { weightLbs: 55, tipSpeedMph: 225, spinUpSec: 2.0, reach: 7, maxHp: 130 },
    armor: { front: 130, side: 105, rear: 95, top: 90 },
    drive: { type: "4WD", topSpeedMph: 19, tireExposure: 0.25, leftDriveHp: 100, rightDriveHp: 100, invertible: true, hasSrimech: false },
    intangibles: { groundGame: 9, ignoresGroundGame: false, driverSkill: 10, reliability: 10 }
  },
  {
    id: "copperhead",
    name: "Copperhead",
    archetype: "Drum Spinner",
    weapon: { weightLbs: 75, tipSpeedMph: 205, spinUpSec: 3.5, reach: 6, maxHp: 145 },
    armor: { front: 135, side: 120, rear: 110, top: 100 },
    drive: { type: "2WD", topSpeedMph: 15, tireExposure: 0.20, leftDriveHp: 105, rightDriveHp: 105, invertible: true, hasSrimech: false },
    intangibles: { groundGame: 6, ignoresGroundGame: false, driverSkill: 8, reliability: 9 }
  },
  {
    id: "riptide",
    name: "Riptide",
    archetype: "Eggbeater",
    weapon: { weightLbs: 62, tipSpeedMph: 240, spinUpSec: 2.2, reach: 7, maxHp: 125 },
    armor: { front: 115, side: 95, rear: 85, top: 85 },
    drive: { type: "4WD", topSpeedMph: 20, tireExposure: 0.30, leftDriveHp: 95, rightDriveHp: 95, invertible: false, hasSrimech: true },
    intangibles: { groundGame: 8, ignoresGroundGame: false, driverSkill: 8, reliability: 8 }
  },
  {
    id: "gigabyte",
    name: "Gigabyte",
    archetype: "Full-Body Spinner",
    weapon: { weightLbs: 110, tipSpeedMph: 235, spinUpSec: 5.0, reach: 9, maxHp: 130 },
    armor: { front: 110, side: 110, rear: 110, top: 90 },
    drive: { type: "2WD", topSpeedMph: 15, tireExposure: 0.10, leftDriveHp: 90, rightDriveHp: 90, invertible: false, hasSrimech: true },
    intangibles: { groundGame: 2, ignoresGroundGame: false, driverSkill: 8, reliability: 6 }
  },
  {
    id: "quantum",
    name: "Quantum",
    archetype: "Crusher",
    weapon: { weightLbs: 50, tipSpeedMph: 120, spinUpSec: 1.5, reach: 7, maxHp: 120 },
    armor: { front: 125, side: 90, rear: 85, top: 80 },
    drive: { type: "4WD", topSpeedMph: 20, tireExposure: 0.30, leftDriveHp: 90, rightDriveHp: 90, invertible: false, hasSrimech: true },
    intangibles: { groundGame: 9, ignoresGroundGame: false, driverSkill: 9, reliability: 8 }
  },
  {
    id: "whiplash",
    name: "Whiplash",
    archetype: "Lifter / Control",
    weapon: { weightLbs: 40, tipSpeedMph: 150, spinUpSec: 1.5, reach: 7, maxHp: 125 },
    armor: { front: 135, side: 105, rear: 95, top: 90 },
    drive: { type: "4WD", topSpeedMph: 22, tireExposure: 0.25, leftDriveHp: 100, rightDriveHp: 100, invertible: true, hasSrimech: true },
    intangibles: { groundGame: 9, ignoresGroundGame: false, driverSkill: 10, reliability: 9 }
  },
  {
    id: "rotator",
    name: "Rotator",
    archetype: "Undercutter",
    weapon: { weightLbs: 50, tipSpeedMph: 230, spinUpSec: 3.0, reach: 8, maxHp: 120 },
    armor: { front: 115, side: 100, rear: 120, top: 85 },
    drive: { type: "4WD", topSpeedMph: 18, tireExposure: 0.25, leftDriveHp: 95, rightDriveHp: 95, invertible: true, hasSrimech: false },
    intangibles: { groundGame: 5, ignoresGroundGame: false, driverSkill: 9, reliability: 9 }
  },
  {
    id: "tantrum",
    name: "Tantrum",
    archetype: "Vertical Disk",
    weapon: { weightLbs: 35, tipSpeedMph: 220, spinUpSec: 2.0, reach: 6, maxHp: 135 },
    armor: { front: 145, side: 120, rear: 110, top: 100 },
    drive: { type: "4WD", topSpeedMph: 20, tireExposure: 0.15, leftDriveHp: 105, rightDriveHp: 105, invertible: false, hasSrimech: true },
    intangibles: { groundGame: 9, ignoresGroundGame: false, driverSkill: 9, reliability: 10 }
  },
  {
    id: "hypershock",
    name: "HyperShock",
    archetype: "Vertical Disk",
    weapon: { weightLbs: 58, tipSpeedMph: 245, spinUpSec: 2.0, reach: 7, maxHp: 110 },
    armor: { front: 105, side: 90, rear: 80, top: 75 },
    drive: { type: "4WD", topSpeedMph: 25, tireExposure: 0.45, leftDriveHp: 90, rightDriveHp: 90, invertible: true, hasSrimech: false },
    intangibles: { groundGame: 7, ignoresGroundGame: false, driverSkill: 9, reliability: 7 }
  }
];

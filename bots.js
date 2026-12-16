/**
 * BATTLEBOTS SPECIFICATION MATRIX SCHEMA
 * --------------------------------------
 * id:           Unique string identifier
 * name:         Display name
 * archetype:    Weapon class (e.g., "Horizontal Bar", "Drum Spinner", "Vertical Disk", "Hammersaw")
 * weapon: {
 *   weightLbs:   Mass of spinning/striking weapon (max 80 lbs for spinners)
 *   tipSpeedMph: Top tip speed (capped at 250 mph by rules)
 *   spinUpSec:   Seconds to reach 100% RPM (lower = better against box-rushes)
 *   reach:       1-10 (higher = hits first in head-on exchanges)
 *   maxHp:       Structural durability of weapon assembly
 * }
 * armor: {       Directional HP pools (front is typically heaviest)
 *   front, side, rear, top
 * }
 * drive: {
 *   type:         "2WD" | "4WD"
 *   topSpeedMph:  Max arena speed
 *   tireExposure: 0.0 to 1.0 (chance a flank hit damages a drive wheel/pod directly)
 *   leftDriveHp:  Left-side drivetrain durability
 *   rightDriveHp: Right-side drivetrain durability
 *   invertible:   Can drive upside-down if flipped
 *   hasSrimech:   Has an active self-righting mechanism
 * }
 * intangibles: { Derived from historical fight performance (1-10 scale)
 *   groundGame:   Fork/wedge effectiveness (drops if front armor is damaged)
 *   driverSkill:  Ability to win angles and avoid hazards
 *   reliability:  Resistance to internal shock/ESC/battery failure on big hits
 * }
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
      tireExposure: 0.75, // Large exposed wheels
      leftDriveHp: 75,
      rightDriveHp: 75,
      invertible: true,
      hasSrimech: false
    },
    intangibles: {
      groundGame: 2,      // No wedges or forks; relies on pure reach
      driverSkill: 8,
      reliability: 6      // Massive recoil stress on internals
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
      tireExposure: 0.25, // Compact, heavily guarded wheels
      leftDriveHp: 95,
      rightDriveHp: 95,
      invertible: true,
      hasSrimech: false
    },
    intangibles: {
      groundGame: 7,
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
      groundGame: 10,     // Dominant dustpan & forks
      driverSkill: 10,
      reliability: 8
    }
  }
];

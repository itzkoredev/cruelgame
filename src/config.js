// CRUEL - Game Configuration
// All game constants and settings in one place

export const TEST_CONFIG = {
  ARENA: {
    WIDTH: 1920,
    HEIGHT: 1080,
    GRID_SIZE: 80,
    BG_COLOR: 0x0a0a0f,
    GRID_COLOR: 0x1a1a2e,
    GRID_ALPHA: 0.12
  },
  
  DUMMY: {
    X: 960,
    Y: 400,
    RADIUS: 40,
    COLOR: 0x3d2828,
    OUTLINE_COLOR: 0x5a3a3a,
    MAX_HEALTH: 1000,
    REGEN_DELAY: 2000,
    HIT_FLASH_COLOR: 0xff6644,
    HIT_FLASH_DURATION: 100
  },
  
  PLAYER: {
    START_X: 960,
    START_Y: 740,
    RADIUS: 18,
    BODY_COLOR: 0x2a4a6a,
    OUTLINE_COLOR: 0x4a7aaa,
    HEAD_COLOR: 0xffe0bd,
    MOVE_SPEED: 280,
    SPRINT_SPEED: 450,      // Sprint multiplier
    SPRINT_STAMINA_COST: 3  // Stamina drain per second while sprinting
  },
  
  SWORD: {
    // Visual
    LENGTH: 110,  // Longer sword for better reach!
    BLADE_WIDTH: 8,
    BLADE_COLOR: 0xd4d4d8,
    BLADE_EDGE_COLOR: 0xffffff,
    HILT_WIDTH: 10,  // Thinner hilt (less visual noise)
    HILT_LENGTH: 15,  // Shorter hilt
    HILT_COLOR: 0x2a2520,  // Darker hilt (less visible)
    GUARD_COLOR: 0x4a4035,  // Darker guard
    
    // Trail
    TRAIL_LENGTH: 12,
    TRAIL_COLOR: 0x88ccff,
    TRAIL_ALPHA: 0.5,
    
    // Physics - ULTRA RESPONSIVE!
    GRAVITY: 18,              // HEAVY tip gravity - sword tip falls like hammer!
    FOLLOW_STRENGTH: 45,      // Much stronger follow
    DAMPING: 0.75,            // Higher base damping = heavier feel
    MAX_ANGULAR_VEL: 40,      // Much higher max speed for fast swings
    
    // Mouse control - DIRECT & FAST
    MOUSE_FOLLOW_SPEED: 55,   // Very fast response
    LMB_BOOST: 3.5,           // SEKNE JAK SVINĚ! Extreme speed when holding LMB
    
    // Sword weight momentum - HEAVY FEEL
    WEIGHT_PULL_FORCE: 0.65,  // STRONG pull = very heavy sword feel
    PLAYER_DRAG_FORCE: 0.8,   // Big swings PULL the player!
    
    // Swing
    MIN_HIT_VELOCITY: 80,     // Reference value for damage calculation
    HIT_COOLDOWN: 100,        // Not used anymore
    
    // Damage
    BASE_DAMAGE: 6.5,         // Base damage per hit
    MIN_DAMAGE: 0.5,          // Minimum damage - even slow hits do TINY damage
    
    // Recoil - push sword away from enemy after hit
    RECOIL_WEAK_HIT: 3,       // Multiplier for weak hits (bounces back)
    RECOIL_STRONG_HIT: 1.5,   // Multiplier for strong hits (cuts through)
    RECOIL_THRESHOLD: 180     // Velocity threshold for strong hit
  },
  
  MOMENTUM: {
    GAIN_PER_HIT: 15,        // Momentum gained per successful hit
    DECAY_RATE: 0.5,         // Momentum lost per second when not hitting
    MAX: 100,                // Maximum momentum
    COMBO_WINDOW: 1500,      // Time window to maintain combo (ms)
    DAMAGE_MULT_MIN: 1.0,    // Damage multiplier at 0 momentum
    DAMAGE_MULT_MAX: 3.0,    // Damage multiplier at max momentum
    VELOCITY_BONUS: 0.01     // Bonus momentum per tip velocity point
  },
  
  STAMINA: {
    MAX: 3000,              // 3 seconds max hold
    DRAIN_RATE: 1,          // 1ms stamina per 1ms holding
    REGEN_RATE: 2,          // 2ms stamina per 1ms idle (regens in 1.5sec)
    REGEN_DELAY: 300        // Start regen 300ms after release
  },
  
  CHARGE: {
    ACCELERATION: 45,       // Angular acceleration during charge
    REACH_THRESHOLD: 0.15,  // Radians - when to auto-release (ragdoll)
    RAGDOLL_DAMPING: 0.92,  // High damping during ragdoll phase
    COOLDOWN_DURATION: 500  // 0.5 sec cooldown after ragdoll
  },
  
  DEBUG: {
    SHOW_ARM_LINE: false,
    SHOW_SWORD_LINE: false,
    SHOW_VELOCITY: false,
    SHOW_HIT_RADIUS: false,
    ARM_LINE_COLOR: 0x88ff88,
    SWORD_LINE_COLOR: 0xffff88,
    VELOCITY_LINE_COLOR: 0xff8888,
    TEXT_COLOR: '#00ff00',
    TEXT_SIZE: 13
  },
  
  // Lost Ark inspired UI - MODERN ARPG STYLE
  UI: {
    // === BOSS BAR (Top Center) ===
    BOSS_BAR: {
      Y: 40,
      WIDTH: 600,
      HEIGHT: 50,
      BG_COLOR: 0x0a0a0f,
      BG_ALPHA: 0.85,
      HEALTH_COLOR: 0xff3344,
      HEALTH_BG_COLOR: 0x1a0505,
      BORDER_COLOR: 0x5a0000,
      BORDER_WIDTH: 2,
      NAME_SIZE: 20,
      NAME_COLOR: '#ffffff',
      LEVEL_COLOR: '#ffaa44',
      PORTRAIT_SIZE: 45
    },
    
    // === HERO PANEL (Bottom Center) ===
    HERO_PANEL: {
      Y_OFFSET: 120, // From bottom
      WIDTH: 500,
      HEIGHT: 90,
      BG_COLOR: 0x0a0a0f,
      BG_ALPHA: 0.85,
      BORDER_COLOR: 0x2a2a3a,
      BORDER_WIDTH: 2,
      
      // Portrait
      PORTRAIT_SIZE: 70,
      PORTRAIT_X_OFFSET: 20,
      PORTRAIT_BORDER: 0x4a7aaa,
      
      // Health bar
      HEALTH_BAR: {
        X_OFFSET: 105,
        Y_OFFSET: 20,
        WIDTH: 360,
        HEIGHT: 22,
        BG_COLOR: 0x1a0505,
        FILL_COLOR: 0xee3344,
        BORDER_COLOR: 0x5a0000,
        TEXT_SIZE: 14,
        TEXT_COLOR: '#ffffff'
      },
      
      // Stamina bar
      STAMINA_BAR: {
        X_OFFSET: 105,
        Y_OFFSET: 50,
        WIDTH: 360,
        HEIGHT: 16,
        BG_COLOR: 0x051a05,
        FILL_COLOR: 0x44ee88,
        BORDER_COLOR: 0x0a3a0a,
        TEXT_SIZE: 12,
        TEXT_COLOR: '#ffffff'
      }
    },
    
    // === MINIMAP (Top Right) ===
    MINIMAP: {
      X_OFFSET: 20, // From right edge
      Y: 20,
      SIZE: 180,
      BG_COLOR: 0x0a0a0f,
      BG_ALPHA: 0.75,
      BORDER_COLOR: 0x2a2a3a,
      BORDER_WIDTH: 2,
      GRID_COLOR: 0x1a1a2e,
      PLAYER_COLOR: 0x4488ff,
      ENEMY_COLOR: 0xff4444,
      ZOOM_SCALE: 0.15 // How much of arena to show
    },
    
    // === ABILITY BAR (Bottom Center, below hero) ===
    ABILITY_BAR: {
      Y_OFFSET: 25, // From bottom
      SLOT_SIZE: 50,
      SLOT_SPACING: 8,
      SLOT_COUNT: 6,
      BG_COLOR: 0x0a0a0f,
      BG_ALPHA: 0.75,
      BORDER_COLOR: 0x2a2a3a,
      BORDER_WIDTH: 2,
      HOTKEY_SIZE: 14,
      HOTKEY_COLOR: '#ffffff',
      COOLDOWN_COLOR: 0x000000,
      COOLDOWN_ALPHA: 0.6
    },
    
    // Target health bar (above target, minimalist)
    TARGET_BAR: {
      WIDTH: 120,
      HEIGHT: 8,
      Y_OFFSET: -60,
      BG_COLOR: 0x1a1a1a,
      FILL_COLOR: 0xff6644,
      BORDER_COLOR: 0x444444,
      BORDER_WIDTH: 1
    },
    
    // Debug info (top right)
    DEBUG_PANEL: {
      X: 1070,
      Y: 20,
      PADDING: 10,
      BG_COLOR: 0x000000,
      BG_ALPHA: 0.5,
      TEXT_COLOR: '#00ff00',
      TEXT_SIZE: 12,
      LINE_HEIGHT: 16
    },
    
    // FPS counter (top left)
    FPS: {
      X: 10,
      Y: 10,
      TEXT_COLOR: '#ffffff',
      TEXT_SIZE: 14
    }
  }
};

export const CONFIG = {
  // Game Settings
  GAME: {
    TITLE: 'CRUEL',
    VERSION: '0.1.0',
    WIDTH: 1280,
    HEIGHT: 720,
    BASE_WIDTH: 1280,
    BASE_HEIGHT: 720,
    MIN_WIDTH: 960,
    MIN_HEIGHT: 600,
    BACKGROUND_COLOR: '#050912',
    PHYSICS: 'arcade'
  },

  // Player Settings
  PLAYER: {
    RADIUS: 18,
    COLOR: 0xCCCCCC,
    MAX_HEALTH: 1000,
    MAX_STAMINA: 100,
    MOVE_SPEED: 250,

    // Stamina
    STAMINA_REGEN_RATE: 20,
    STAMINA_REGEN_DELAY: 1000,
    ATTACK_STAMINA_COST: 15,
    DODGE_STAMINA_COST: 30,
    BLOCK_STAMINA_COST_PER_SEC: 15,

    // Arm & Hand
    ARM: {
      SHOULDER_HEIGHT: -20,
      MAX_REACH: 280,
      HAND_SIZE: 8,
      HAND_COLOR: 0xFFE0BD,
      HAND_OUTLINE_COLOR: 0x20222b,
      HAND_OUTLINE_ALPHA: 0.6,
      HAND_OUTLINE_WIDTH: 2,
      REST_DISTANCE_RATIO: 0.42,
      ATTACK_DISTANCE_RATIO: 0.94,
      HAND_ATTACK_SPEED: 32,
      HAND_SWING_DAMP: 14,
      HAND_RETURN_SPEED: 9,
      HAND_RAGDOLL_DAMP: 9,
      HAND_GRAVITY: 1.6
    },

    // Sword Physics
    SWORD_PHYSICS: {
      LENGTH: 120,
      THICKNESS: 8,
      CORE_THICKNESS: 3,
      GUARD_SIZE: 14,
      BLADE_COLOR: 0x00D4FF,
      CORE_COLOR: 0xffffff,
      GUARD_COLOR: 0x2a2a2a,
      
      IDLE_REST_ANGLE: Math.PI * 0.62,
      IDLE_ALIGNMENT: 6,
      IDLE_DAMPING: 11,
      GRAVITY_INFLUENCE: 1.4,
      MAX_ANGULAR_VEL: 18,
      
      SWING_DURATION_MS: 420,
      SWING_IMPACT_PHASE: 0.55,
      FOLLOW_THROUGH_OFFSET: Math.PI * 0.18,
      HAND_EXTENSION_PHASE: 0.45,
      SWING_ALIGNMENT: 36,
      SWING_DAMPING: 10,
      SWING_START_IMPULSE: 22,
      SWING_RELEASE_DAMPING: 0.58,

      MIN_HIT_VELOCITY: 120,
      HIT_COOLDOWN_MS: 180
    },

    // Aim Arrow
    AIM_ARROW: {
      COLOR: 0xffffff,
      LINE_WIDTH: 3,
      ALPHA_IDLE: 0.35,
      ALPHA_ACTIVE: 0.85,
      SIZE: 16,
      ORBIT_RATIO: 0.52
    },

    // Sword Control
    SWORD_CONTROL: {
      PASSIVE_DAMAGE_MULTIPLIER: 0.5,
      BASE_DAMAGE: 20,
      VELOCITY_DAMAGE_MULT: 0.09,
      MAX_VELOCITY_BONUS: 3.0,
      KNOCKBACK_BASE: 50,
      STAGGER_BASE: 24
    },

    // Momentum System
    MOMENTUM: {
      max: 100,
      decayPerSecond: 8,
      gainPerHit: 22,
      gainPerVelocity: 0.12,
      dashBonus: 18,
      sweetSpot: [55, 78]
    },

    // Dodge
    DODGE_DURATION: 500,
    DODGE_DISTANCE: 100,
    IFRAME_DURATION: 300,

    // Parry
    PARRY_WINDOW: 200,
    PARRY_STAMINA_RESTORE: 25
  },

  // Boss Settings
  BOSS: {
    RADIUS: 32,
    COLOR: 0xFF0000,
    MAX_HEALTH: 3000,
    MAX_STAGGER: 500,
    STAGGER_DECAY_RATE: 5,
    STAGGER_DECAY_DELAY: 2000,
    STAGGER_BREAK_DURATION: 6000,
    DAMAGE_MULTIPLIER_STUNNED: 1.5,
    WEAPON_LENGTH: 70,
    WEAPON_THICKNESS: 5,
    WEAPON_COLOR: 0xFF0000
  },

  // Combat Settings
  COMBAT: {
    HIT_STOP_DURATION: 50,
    PARRY_SLOW_MO_SCALE: 0.3,
    PARRY_SLOW_MO_DURATION: 200,
    DAMAGE_FLASH_DURATION: 100
  },

  // Arena Settings
  ARENA: {
    WIDTH: 1000,
    HEIGHT: 650,
    BORDER_COLOR: 0x00FFFF,
    BORDER_THICKNESS: 3
  },

  // UI Settings
  UI: {
    HEALTH_BAR_WIDTH: 280,
    HEALTH_BAR_HEIGHT: 14,
    STAMINA_BAR_HEIGHT: 8,
    BOSS_BAR_WIDTH: 600,
    BAR_MARGIN: 35,

    COLORS: {
      HEALTH: 0xFF0000,
      HEALTH_LOW: 0xFF0000,
      STAMINA: 0x00FFFF,
      STAMINA_LOW: 0xFFAA00,
      STAGGER: 0x8000FF,
      STAGGER_HIGH: 0xFF00FF
    }
  },

  // Debug Settings
  DEBUG: {
    SHOW_HITBOXES: false,
    SHOW_FPS: true,
    GOD_MODE: false
  }
};

// Theme Colors
export const THEME = {
  background: {
    gradientTop: 0x050912,
    gradientBottom: 0x0b1626,
    gridFill: 0x071426,
    gridLine: 0x17304a,
    overlay: 0x050c16
  },
  arena: {
    glow: 0x20d7ff,
    fill: 0x05101c,
    innerFill: 0x0c1f31,
    borderOuter: 0x27e6ff,
    borderInner: 0x124267
  },
  hud: {
    panelBg: 0x08162a,
    panelBorder: 0x27d9ff,
    panelAccent: 0x134164,
    textPrimary: '#F4F7FF',
    textSecondary: '#7FCBFF',
    textMuted: '#8FA6C8',
    accent: '#22E0FF',
    warning: '#FF946B'
  },
  bars: {
    bossHp: { bg: 0x091d2d, border: 0x3fd0ff, start: 0xff4d6d, end: 0xffc56f },
    bossStagger: { bg: 0x110d23, border: 0xb590ff, start: 0xb86cff, end: 0xeeacff },
    playerHp: { bg: 0x1b0b13, border: 0xff6b85, start: 0xff3f68, end: 0xff9f6d },
    stamina: { bg: 0x051c2b, border: 0x32deff, start: 0x16ffe0, end: 0x6db2ff }
  },
  chips: {
    fill: 0x0f2136,
    border: 0x1f4a72
  }
};

// Telegraph Colors (Boss Attack Warnings)
export const TELEGRAPH_COLORS = {
  RED: 0xFF0000,
  BLUE: 0x0080FF,
  YELLOW: 0xFFFF00,
  PURPLE: 0x8000FF
};

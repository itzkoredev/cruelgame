# CRUEL - Cyberpunk Boss Rush Combat Game

## Project Overview

Top-down Phaser 3 combat game with realistic sword physics inspired by Half-Sword mechanics. Features click-to-swing state machine, delta-time physics, momentum/combo system, stance mechanics, and telegraph-based boss fights.

## Setup Checklist

- [x] Create .github/copilot-instructions.md
- [ ] Scaffold Phaser 3 + Vite project structure
- [ ] Create core configuration (config.js)
- [ ] Implement Player entity with sword physics
- [ ] Implement Boss entity and ChromeExecutioner
- [ ] Create StanceManager system
- [ ] Build CombatHUD UI
- [ ] Create CombatScene with arena and HUD
- [ ] Add Victory and Defeat scenes
- [ ] Install dependencies and verify build
- [ ] Create README.md with project documentation

## Development Guidelines

### Architecture

- CONFIG-driven: All gameplay constants in src/config.js
- Delta-time physics: All movement/rotation uses dt for frame independence
- State machine swings: Click triggers swing sequence (windup → impact → follow-through)
- Momentum system: Builds with hits/velocity, decays over time, affects damage

### Code Style

- Use Phaser 3.80+ APIs
- Prefer const/let over var
- Use ES6 modules (import/export)
- Keep physics calculations in update() methods with delta parameter
- Store visual objects as class properties (this.weapon, this.sprite, etc.)

### Sword Physics Implementation

```javascript
// Hand follows swing target with alignment force
const handAngleDelta = Phaser.Math.Angle.Wrap(desiredAngle - this.handAngle);
this.handAngularVel += handAngleDelta * ARM_CFG.HAND_ATTACK_SPEED * dt;

// Sword follows hand with gravity influence
const swordAlignDelta = Phaser.Math.Angle.Wrap(
  this.handAngle - this.swordAngle
);
this.swordAngularVel += swordAlignDelta * PHYS.SWING_ALIGNMENT * dt;
const gravity =
  Math.sin(this.swordAngle - Math.PI * 0.5) * PHYS.GRAVITY_INFLUENCE;
this.swordAngularVel += gravity * dt;
```

### Swing State Machine

1. **Idle**: Sword rests at IDLE_REST_ANGLE with gravity/damping
2. **Windup**: Hand accelerates toward target, sword lags behind
3. **Impact**: Reaches SWING_IMPACT_PHASE, can register hits if velocity > MIN_HIT_VELOCITY
4. **Follow-through**: Continues to FOLLOW_THROUGH_OFFSET angle
5. **Release**: Swing ends, velocities damped by SWING_RELEASE_DAMPING

### Hit Detection

- Only register hits during active swing and after impact phase
- Require minimum tip velocity (MIN_HIT_VELOCITY: 120)
- Apply damage multipliers: stance _ momentum _ velocity \* active/passive
- Boss takes stagger damage separately
- Hit cooldown prevents duplicate hits (HIT_COOLDOWN_MS: 180)

## Progress Summary

**Step 1 completed**: Created .github/copilot-instructions.md with project setup checklist and development guidelines.

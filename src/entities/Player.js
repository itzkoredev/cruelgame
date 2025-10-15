import Phaser from 'phaser';
import { CONFIG } from '../config.js';
import { StanceManager } from '../systems/combat/StanceManager.js';
import { CombatHUD } from '../ui/CombatHUD.js';

const MOMENTUM_CFG = CONFIG.PLAYER.MOMENTUM;
const SWORD_CFG = CONFIG.PLAYER.SWORD_CONTROL;

export class Player {
  constructor(scene, x, y) {
    this.scene = scene;

    // Health & Stamina
    this.maxHealth = CONFIG.PLAYER.MAX_HEALTH;
    this.health = this.maxHealth;
    this.maxStamina = CONFIG.PLAYER.MAX_STAMINA;
    this.stamina = this.maxStamina;

    // State flags
    this.isAlive = true;
    this.isDodging = false;
    this.hasIFrames = false;
    this.dodgeStartTime = 0;
    this.lastStaminaUse = 0;

    // Systems
    this.stanceManager = new StanceManager(scene, stance => this.onStanceChanged(stance));
    this.combatHud = new CombatHUD(scene, this);

    // Combat state
    this.momentum = 0;
    this.comboCount = 0;
    this.lastComboTime = Date.now();
    
    // Sword physics state
    const idleAngle = CONFIG.PLAYER.SWORD_PHYSICS.IDLE_REST_ANGLE;
    this.swordAngle = idleAngle;
    this.swordAngularVel = 0;
    this.handAngle = idleAngle;
    this.handAngularVel = 0;

    // Swing state machine
    this.swingStartAngle = idleAngle;
    this.swingTargetAngle = idleAngle;
    this.swingFollowThroughAngle = idleAngle;
    this.swingElapsed = 0;
    this.swingDuration = CONFIG.PLAYER.SWORD_PHYSICS.SWING_DURATION_MS;
    this.swingAppliedImpulse = false;
    this.isSwinging = false;
    this.swingProgress = 0;

    // Visuals tracking
    this.gripHand = null;
    this.aimArrow = null;
    this.lastTipX = 0;
    this.lastTipY = 0;
    this.tipX = 0;
    this.tipY = 0;
    this.tipVelocity = 0;
    this.lastHitTime = 0;

    // Create player sprite
    this.sprite = scene.add.circle(x, y, CONFIG.PLAYER.RADIUS, CONFIG.PLAYER.COLOR, 1);
    this.sprite.setStrokeStyle(2, 0xffffff, 0.85);

    // Add physics
    scene.physics.add.existing(this.sprite);
    this.body = this.sprite.body;
    this.body.setCollideWorldBounds(true);
    this.body.setMaxVelocity(CONFIG.PLAYER.MOVE_SPEED, CONFIG.PLAYER.MOVE_SPEED);
    this.body.setDrag(820, 820);

    // Create sword blade
    this.weapon = scene.add.line(
      x, y,
      0, 0,
      CONFIG.PLAYER.SWORD_PHYSICS.LENGTH, 0,
      CONFIG.PLAYER.SWORD_PHYSICS.BLADE_COLOR,
      1
    );
    this.weapon.setLineWidth(CONFIG.PLAYER.SWORD_PHYSICS.THICKNESS);
    this.weapon.setOrigin(0, 0.5);
    this.weapon.setDepth(15);
    this.weapon.setScrollFactor(1);

    // Create sword core (glow)
    this.weaponCore = scene.add.line(
      x, y,
      0, 0,
      CONFIG.PLAYER.SWORD_PHYSICS.LENGTH, 0,
      CONFIG.PLAYER.SWORD_PHYSICS.CORE_COLOR,
      1
    );
    this.weaponCore.setLineWidth(CONFIG.PLAYER.SWORD_PHYSICS.CORE_THICKNESS);
    this.weaponCore.setOrigin(0, 0.5);
    this.weaponCore.setDepth(16);
    this.weaponCore.setScrollFactor(1);

    // Create sword guard
    this.weaponGuard = scene.add.rectangle(
      x, y,
      CONFIG.PLAYER.SWORD_PHYSICS.GUARD_SIZE,
      CONFIG.PLAYER.SWORD_PHYSICS.GUARD_SIZE * 2,
      CONFIG.PLAYER.SWORD_PHYSICS.GUARD_COLOR,
      1
    );
    this.weaponGuard.setOrigin(0.5, 0.5);
    this.weaponGuard.setStrokeStyle(2, 0x555555, 0.9);
    this.weaponGuard.setDepth(17);
    this.weaponGuard.setScrollFactor(1);

    this.weaponAngle = idleAngle;

    this.createHandVisuals();
    this.initializePose();
    this.resetWeaponAppearance();

    // Input
    this.keys = scene.input.keyboard.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
      SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE,
      Q: Phaser.Input.Keyboard.KeyCodes.Q,
      E: Phaser.Input.Keyboard.KeyCodes.E
    });

    // Mouse handlers
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);

    scene.input.on('pointerdown', this.handlePointerDown);
    scene.input.on('pointermove', this.handlePointerMove);
    scene.input.on('pointerup', this.handlePointerUp);

    scene.input.keyboard.on('keydown-Q', () => this.cycleStance(-1));
    scene.input.keyboard.on('keydown-E', () => this.cycleStance(1));
  }

  onStanceChanged(stance) {
    if (!stance) return;
    this.sprite.setStrokeStyle(2 + (stance.key !== 'neutral' ? 1 : 0), stance.color, 0.9);
    this.weaponGuard.setStrokeStyle(2, stance.color, 0.85);
  }

  cycleStance(direction = 1) {
    this.stanceManager.cycle(direction);
  }

  handlePointerDown(pointer) {
    if (!this.isAlive) return;

    if (pointer.leftButtonDown() && !this.isSwinging) {
      const armCfg = CONFIG.PLAYER.ARM;
      const phys = CONFIG.PLAYER.SWORD_PHYSICS;
      const world = this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y);

      const shoulderX = this.sprite.x;
      const shoulderY = this.sprite.y + armCfg.SHOULDER_HEIGHT;
      const dx = world.x - shoulderX;
      const dy = world.y - shoulderY;
      const targetAngle = Math.atan2(dy, dx);

      this.swingStartAngle = this.swordAngle;
      this.swingTargetAngle = targetAngle;
      this.swingFollowThroughAngle = Phaser.Math.Angle.Normalize(
        targetAngle + phys.FOLLOW_THROUGH_OFFSET
      );
      this.swingElapsed = 0;
      this.swingAppliedImpulse = false;
      this.isSwinging = true;
    }

    if (pointer.rightButtonDown()) {
      this.cycleStance(1);
    }
  }

  handlePointerMove(pointer) {
    // Cursor tracking handled in updateSwordPhysics
  }

  handlePointerUp(pointer) {
    // Swing releases automatically
  }

  update(delta) {
    if (!this.isAlive) return;

    // Update swing timer
    if (this.isSwinging) {
      this.swingElapsed += delta;
      if (this.swingElapsed >= this.swingDuration) {
        this.isSwinging = false;
        this.swingElapsed = this.swingDuration;
        const releaseFactor = CONFIG.PLAYER.SWORD_PHYSICS.SWING_RELEASE_DAMPING;
        this.swordAngularVel *= releaseFactor;
        this.handAngularVel *= releaseFactor;
      }
    } else if (this.swingElapsed > 0) {
      this.swingElapsed = Math.max(0, this.swingElapsed - delta);
    }

    this.updateMovement();
    this.updateSwordPhysics(delta);
    this.updateMomentum(delta);
    this.updateStamina(delta);
    this.updateDodge();
    this.updateComboDecay();
    this.checkSwordHit();
    
    // Update HUD
    this.combatHud.update(delta, {
      momentum: this.momentum,
      momentumMax: CONFIG.PLAYER.MOMENTUM.max,
      comboCount: this.comboCount,
      stance: this.stanceManager.stance,
      stanceLabel: this.stanceManager.stance.label,
      stanceColor: this.stanceManager.stance.color
    });
  }
  
  updateMovement() {
    const baseSpeed = CONFIG.PLAYER.MOVE_SPEED;
    const stance = this.stanceManager.stance;
    const activePenalty = this.isSwinging ? 0.72 : 1;
    const speed = baseSpeed * (stance.speedMultiplier ?? 1) * activePenalty;

    let vx = 0;
    let vy = 0;
    if (this.keys.W.isDown) vy -= 1;
    if (this.keys.S.isDown) vy += 1;
    if (this.keys.A.isDown) vx -= 1;
    if (this.keys.D.isDown) vx += 1;

    const len = Math.sqrt(vx * vx + vy * vy);
    if (len > 0) {
      vx = (vx / len) * speed;
      vy = (vy / len) * speed;
    }

    this.body.setAcceleration(vx * 5, vy * 5);

    if (Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) {
      this.startDodge(vx, vy);
    }
  }

  updateMomentum(delta) {
    const decay = MOMENTUM_CFG.decayPerSecond * (delta / 1000);
    this.momentum = Math.max(0, this.momentum - decay);

    const tipSpeed = this.tipVelocity;
    const velocityGain = (tipSpeed / 100) * MOMENTUM_CFG.gainPerVelocity * (delta / 1000);
    this.momentum = Math.min(MOMENTUM_CFG.max, this.momentum + velocityGain);
  }

  updateSwordPhysics(delta) {
    const pointer = this.scene.input.activePointer;
    const world = this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y);

    const armCfg = CONFIG.PLAYER.ARM;
    const phys = CONFIG.PLAYER.SWORD_PHYSICS;
    const dt = delta / 1000;

    const shoulderX = this.sprite.x;
    const shoulderY = this.sprite.y + armCfg.SHOULDER_HEIGHT;

    const cursorDx = world.x - shoulderX;
    const cursorDy = world.y - shoulderY;
    const cursorAngle = Math.atan2(cursorDy, cursorDx);

    this.updateAimArrow(shoulderX, shoulderY, cursorAngle);

    const swingDuration = this.swingDuration || phys.SWING_DURATION_MS;
    const swingProgress = swingDuration > 0
      ? Phaser.Math.Clamp(this.swingElapsed / swingDuration, 0, 1)
      : 0;
    this.swingProgress = swingProgress;

    // Apply initial swing impulse
    if (this.isSwinging && !this.swingAppliedImpulse) {
      const angleToTarget = Phaser.Math.Angle.Wrap(this.swingTargetAngle - this.swordAngle);
      this.swordAngularVel += angleToTarget * phys.SWING_START_IMPULSE;
      this.handAngularVel += angleToTarget * armCfg.HAND_ATTACK_SPEED * 0.15;
      this.swingAppliedImpulse = true;
    }

    let extendRatio = armCfg.REST_DISTANCE_RATIO;

    if (this.isSwinging) {
      // Swing phase interpolation
      const impactPhase = phys.SWING_IMPACT_PHASE;
      const impactT = impactPhase > 0
        ? Phaser.Math.Clamp(swingProgress / impactPhase, 0, 1)
        : 1;
      const followT = impactPhase < 1
        ? Phaser.Math.Clamp((swingProgress - impactPhase) / Math.max(1 - impactPhase, 0.0001), 0, 1)
        : 0;

      const desiredAngle = swingProgress < impactPhase
        ? this.interpolateAngles(
          this.swingStartAngle,
          this.swingTargetAngle,
          this.easeOutQuad(impactT)
        )
        : this.interpolateAngles(
          this.swingTargetAngle,
          this.swingFollowThroughAngle,
          this.easeInOutCubic(followT)
        );

      // Hand follows desired angle
      const handAngleDelta = Phaser.Math.Angle.Wrap(desiredAngle - this.handAngle);
      this.handAngularVel += handAngleDelta * armCfg.HAND_ATTACK_SPEED * dt;
      this.handAngularVel -= this.handAngularVel * armCfg.HAND_SWING_DAMP * dt;
      this.handAngle += this.handAngularVel * dt;
      this.handAngle = Phaser.Math.Angle.Normalize(this.handAngle);

      // Sword follows hand with alignment + gravity
      const swordAlignDelta = Phaser.Math.Angle.Wrap(this.handAngle - this.swordAngle);
      this.swordAngularVel += swordAlignDelta * phys.SWING_ALIGNMENT * dt;
      this.swordAngularVel -= this.swordAngularVel * phys.SWING_DAMPING * dt;

      const swordGravity = Math.sin(this.swordAngle - Math.PI * 0.5) * phys.GRAVITY_INFLUENCE;
      this.swordAngularVel += swordGravity * dt;

      // Hand extension during swing
      const extendEase = this.easeOutQuad(Math.min(1, swingProgress / phys.HAND_EXTENSION_PHASE));
      extendRatio = Phaser.Math.Linear(
        armCfg.REST_DISTANCE_RATIO,
        armCfg.ATTACK_DISTANCE_RATIO,
        extendEase
      );
    } else {
      // Idle: return to rest pose with gravity
      const restAngle = phys.IDLE_REST_ANGLE;
      const handAlignDelta = Phaser.Math.Angle.Wrap(restAngle - this.handAngle);
      const handGravity = Math.sin(this.handAngle - Math.PI * 0.5) * armCfg.HAND_GRAVITY;
      this.handAngularVel += (handAlignDelta * armCfg.HAND_RETURN_SPEED + handGravity) * dt;
      this.handAngularVel -= this.handAngularVel * armCfg.HAND_RAGDOLL_DAMP * dt;
      this.handAngle += this.handAngularVel * dt;
      this.handAngle = Phaser.Math.Angle.Normalize(this.handAngle);

      const swordAlignDelta = Phaser.Math.Angle.Wrap(restAngle - this.swordAngle);
      const swordGravity = Math.sin(this.swordAngle - Math.PI * 0.5) * phys.GRAVITY_INFLUENCE;
      this.swordAngularVel += (swordAlignDelta * phys.IDLE_ALIGNMENT + swordGravity) * dt;
      this.swordAngularVel -= this.swordAngularVel * phys.IDLE_DAMPING * dt;
    }

    // Clamp angular velocity
    this.swordAngularVel = Phaser.Math.Clamp(
      this.swordAngularVel,
      -phys.MAX_ANGULAR_VEL,
      phys.MAX_ANGULAR_VEL
    );
    this.swordAngle += this.swordAngularVel * dt;
    this.swordAngle = Phaser.Math.Angle.Normalize(this.swordAngle);
    this.weaponAngle = this.swordAngle;

    // Position sword at hand
    const handDistance = armCfg.MAX_REACH * extendRatio;
    const handleX = shoulderX + Math.cos(this.handAngle) * handDistance;
    const handleY = shoulderY + Math.sin(this.handAngle) * handDistance;

    this.weapon.setPosition(handleX, handleY);
    this.weapon.setRotation(this.swordAngle);
    this.weapon.setOrigin(0, 0.5);

    this.weaponCore.setPosition(handleX, handleY);
    this.weaponCore.setRotation(this.swordAngle);
    this.weaponCore.setOrigin(0, 0.5);

    this.weaponGuard.setPosition(handleX, handleY);
    this.weaponGuard.setRotation(this.swordAngle);

    if (this.gripHand) {
      this.gripHand.setPosition(handleX, handleY);
    }

    // Calculate tip velocity
    const tipX = handleX + Math.cos(this.swordAngle) * phys.LENGTH;
    const tipY = handleY + Math.sin(this.swordAngle) * phys.LENGTH;
    this.tipX = tipX;
    this.tipY = tipY;

    const invDt = dt > 0 ? 1 / dt : 0;
    const tipVelX = (tipX - this.lastTipX) * invDt;
    const tipVelY = (tipY - this.lastTipY) * invDt;
    const rawTipVelocity = Math.sqrt(tipVelX * tipVelX + tipVelY * tipVelY);
    this.tipVelocity = Number.isFinite(rawTipVelocity) ? rawTipVelocity : 0;

    this.lastTipX = tipX;
    this.lastTipY = tipY;
  }
  
  updateAimArrow(shoulderX, shoulderY, cursorAngle) {
    const arrowCfg = CONFIG.PLAYER.AIM_ARROW;
    const armCfg = CONFIG.PLAYER.ARM;

    const orbitRadius = armCfg.MAX_REACH * arrowCfg.ORBIT_RATIO;
    const baseX = shoulderX + Math.cos(cursorAngle) * orbitRadius;
    const baseY = shoulderY + Math.sin(cursorAngle) * orbitRadius;

    const alpha = this.isSwinging ? arrowCfg.ALPHA_ACTIVE : arrowCfg.ALPHA_IDLE;

    this.aimArrow.clear();
    this.aimArrow.lineStyle(arrowCfg.LINE_WIDTH, arrowCfg.COLOR, alpha);
    this.aimArrow.fillStyle(arrowCfg.COLOR, alpha);

    const size = arrowCfg.SIZE;
    const tipX = baseX + Math.cos(cursorAngle) * size;
    const tipY = baseY + Math.sin(cursorAngle) * size;
    const wingAngle = Math.PI * 0.78;
    const wingLength = size * 0.55;

    const wing1X = baseX + Math.cos(cursorAngle + wingAngle) * wingLength;
    const wing1Y = baseY + Math.sin(cursorAngle + wingAngle) * wingLength;
    const wing2X = baseX + Math.cos(cursorAngle - wingAngle) * wingLength;
    const wing2Y = baseY + Math.sin(cursorAngle - wingAngle) * wingLength;

    this.aimArrow.beginPath();
    this.aimArrow.moveTo(tipX, tipY);
    this.aimArrow.lineTo(wing1X, wing1Y);
    this.aimArrow.lineTo(baseX, baseY);
    this.aimArrow.lineTo(wing2X, wing2Y);
    this.aimArrow.lineTo(tipX, tipY);
    this.aimArrow.closePath();
    this.aimArrow.fillPath();
    this.aimArrow.strokePath();
  }

  checkSwordHit() {
    if (!this.isSwinging) return;

    const now = Date.now();
    if (now - this.lastHitTime < CONFIG.PLAYER.SWORD_PHYSICS.HIT_COOLDOWN_MS) return;

    const boss = this.scene.boss;
    if (!boss || !boss.isAlive) return;

    const phys = CONFIG.PLAYER.SWORD_PHYSICS;
    if (this.swingProgress < phys.SWING_IMPACT_PHASE) return;

    const tipX = this.tipX;
    const tipY = this.tipY;

    if (!Number.isFinite(tipX) || !Number.isFinite(tipY)) return;

    const distance = Phaser.Math.Distance.Between(tipX, tipY, boss.x, boss.y);
    if (distance > CONFIG.BOSS.RADIUS + 35) return;

    const tipSpeed = this.tipVelocity;
    if (tipSpeed < phys.MIN_HIT_VELOCITY) return;

    this.lastHitTime = now;

    const stance = this.stanceManager.stance;
    const momentumBonus = 1 + this.momentum / MOMENTUM_CFG.max * 0.4;
    const velocityBonus = Math.min(
      SWORD_CFG.MAX_VELOCITY_BONUS,
      1 + (tipSpeed / 200) * SWORD_CFG.VELOCITY_DAMAGE_MULT
    );
    
    const activeMult = this.isSwinging ? 1.0 : SWORD_CFG.PASSIVE_DAMAGE_MULTIPLIER;
    
    const damage = Math.round(
      SWORD_CFG.BASE_DAMAGE * 
      (stance.damageMultiplier ?? 1) * 
      momentumBonus * 
      velocityBonus *
      activeMult
    );

    if (!Number.isFinite(damage) || damage <= 0) return;

    boss.takeDamage(damage, this);
    
    if (boss.addStagger) {
      const stagger = SWORD_CFG.STAGGER_BASE * velocityBonus * activeMult;
      if (Number.isFinite(stagger) && stagger > 0) {
        boss.addStagger(stagger);
      }
    }

    const knockback = SWORD_CFG.KNOCKBACK_BASE * velocityBonus * 0.65 * activeMult;
    if (boss.body && !boss.body.immovable) {
      const knockAngle = Math.atan2(boss.y - tipY, boss.x - tipX);
      boss.body.velocity.x += Math.cos(knockAngle) * knockback;
      boss.body.velocity.y += Math.sin(knockAngle) * knockback;
    }

    this.createHitFeedback(boss.x, boss.y, damage, 0xff8f72);
    this.createHitParticles(boss.x, boss.y, 35 + tipSpeed * 0.18);
    this.scene.cameras.main.shake(90, 0.005 * velocityBonus * activeMult);

    const momentumGain = MOMENTUM_CFG.gainPerHit * activeMult;
    this.momentum = Math.min(MOMENTUM_CFG.max, this.momentum + momentumGain);
    this.comboCount = Math.min(3, this.comboCount + 1);
    this.lastComboTime = Date.now();
  }

  updateComboDecay() {
    if (this.comboCount <= 0) return;
    if (Date.now() - this.lastComboTime > 1400) {
      this.comboCount = Math.max(0, this.comboCount - 1);
      this.lastComboTime = Date.now();
    }
  }

  updateDodge() {
    if (!this.isDodging) return;
    const elapsed = Date.now() - this.dodgeStartTime;
    if (elapsed >= CONFIG.PLAYER.IFRAME_DURATION) {
      this.hasIFrames = false;
    }
    if (elapsed >= CONFIG.PLAYER.DODGE_DURATION) {
      this.isDodging = false;
      this.sprite.setAlpha(1);
    }
  }

  startDodge(dirX, dirY) {
    if (this.isDodging) return;
    if (this.stamina < CONFIG.PLAYER.DODGE_STAMINA_COST) return;

    this.consumeStamina(CONFIG.PLAYER.DODGE_STAMINA_COST);
    this.isDodging = true;
    this.hasIFrames = true;
    this.dodgeStartTime = Date.now();

    if (dirX === 0 && dirY === 0) {
      dirX = Math.cos(this.swordAngle);
      dirY = Math.sin(this.swordAngle);
    }

    const len = Math.sqrt(dirX * dirX + dirY * dirY) || 1;
    dirX /= len;
    dirY /= len;

    const distance = CONFIG.PLAYER.DODGE_DISTANCE;
    const targetX = this.sprite.x + dirX * distance;
    const targetY = this.sprite.y + dirY * distance;

    this.scene.tweens.add({
      targets: this.sprite,
      x: targetX,
      y: targetY,
      duration: CONFIG.PLAYER.DODGE_DURATION,
      ease: 'Cubic.easeOut'
    });

    this.sprite.setAlpha(0.45);
    this.momentum = Math.min(MOMENTUM_CFG.max, this.momentum + MOMENTUM_CFG.dashBonus);
  }

  updateStamina(delta) {
    const now = Date.now();
    if (now - this.lastStaminaUse >= CONFIG.PLAYER.STAMINA_REGEN_DELAY && this.stamina < this.maxStamina) {
      const regen = (CONFIG.PLAYER.STAMINA_REGEN_RATE * delta) / 1000;
      this.stamina = Math.min(this.maxStamina, this.stamina + regen);
    }
  }

  consumeStamina(amount) {
    this.stamina = Math.max(0, this.stamina - amount);
    this.lastStaminaUse = Date.now();
  }

  takeDamage(amount) {
    if (this.hasIFrames || !this.isAlive) return;

    this.health = Math.max(0, this.health - amount);
    this.scene.cameras.main.shake(110, 0.005);
    this.sprite.setFillStyle(0xff4d4d, 1);

    this.scene.time.delayedCall(120, () => {
      this.sprite.setFillStyle(CONFIG.PLAYER.COLOR, 1);
    });

    const text = this.scene.add.text(this.sprite.x, this.sprite.y - 26, `-${Math.floor(amount)}`, {
      fontSize: '16px',
      fontFamily: 'Rajdhani, Arial',
      color: '#FF776B',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);

    this.scene.tweens.add({
      targets: text,
      y: text.y - 18,
      alpha: 0,
      duration: 520,
      ease: 'Cubic.easeOut',
      onComplete: () => text.destroy()
    });

    if (this.health <= 0) {
      this.die();
    }
  }

  die() {
    this.isAlive = false;
    this.sprite.setAlpha(0.2);
    this.weapon.setAlpha(0.2);
    this.weaponCore.setAlpha(0.2);
    this.weaponGuard.setAlpha(0.2);
  }

  resetWeaponAppearance() {
    const phys = CONFIG.PLAYER.SWORD_PHYSICS;
    this.weapon.setLineWidth(phys.THICKNESS);
    this.weapon.setAlpha(1);
    this.weapon.setVisible(true);
    this.weapon.setDepth(15);
    this.weapon.setStrokeStyle(phys.THICKNESS, phys.BLADE_COLOR, 1);
    
    this.weaponCore.setLineWidth(phys.CORE_THICKNESS);
    this.weaponCore.setAlpha(1);
    this.weaponCore.setVisible(true);
    this.weaponCore.setDepth(16);
    this.weaponCore.setStrokeStyle(phys.CORE_THICKNESS, phys.CORE_COLOR, 1);
    
    this.weaponGuard.setFillStyle(phys.GUARD_COLOR, 1);
    this.weaponGuard.setStrokeStyle(2, 0x555555, 0.9);
    this.weaponGuard.setAlpha(1);
    this.weaponGuard.setVisible(true);
    this.weaponGuard.setDepth(17);
  }

  createHandVisuals() {
    const armCfg = CONFIG.PLAYER.ARM;

    this.gripHand = this.scene.add.circle(
      0, 0,
      armCfg.HAND_SIZE,
      armCfg.HAND_COLOR,
      1
    );
    this.gripHand.setDepth(14);
    this.gripHand.setStrokeStyle(
      armCfg.HAND_OUTLINE_WIDTH,
      armCfg.HAND_OUTLINE_COLOR,
      armCfg.HAND_OUTLINE_ALPHA
    );
    this.gripHand.setScrollFactor(1);

    this.aimArrow = this.scene.add.graphics();
    this.aimArrow.setDepth(18);
    this.aimArrow.setScrollFactor(1);
  }

  initializePose() {
    const armCfg = CONFIG.PLAYER.ARM;
    const phys = CONFIG.PLAYER.SWORD_PHYSICS;

    const shoulderX = this.sprite.x;
    const shoulderY = this.sprite.y + armCfg.SHOULDER_HEIGHT;
    const restAngle = phys.IDLE_REST_ANGLE;
    const restDistance = armCfg.MAX_REACH * armCfg.REST_DISTANCE_RATIO;

    this.handAngle = restAngle;
    this.swordAngle = restAngle;
    this.handAngularVel = 0;
    this.swordAngularVel = 0;

    this.swingStartAngle = restAngle;
    this.swingTargetAngle = restAngle;
    this.swingFollowThroughAngle = restAngle;
    this.swingElapsed = 0;
    this.swingAppliedImpulse = false;

    const handleX = shoulderX + Math.cos(restAngle) * restDistance;
    const handleY = shoulderY + Math.sin(restAngle) * restDistance;

    this.weapon.setPosition(handleX, handleY);
    this.weapon.setRotation(restAngle);
    this.weapon.setOrigin(0, 0.5);

    this.weaponCore.setPosition(handleX, handleY);
    this.weaponCore.setRotation(restAngle);
    this.weaponCore.setOrigin(0, 0.5);

    this.weaponGuard.setPosition(handleX, handleY);
    this.weaponGuard.setRotation(restAngle);

    if (this.gripHand) {
      this.gripHand.setPosition(handleX, handleY);
    }

    this.lastTipX = handleX + Math.cos(restAngle) * phys.LENGTH;
    this.lastTipY = handleY + Math.sin(restAngle) * phys.LENGTH;
    this.tipX = this.lastTipX;
    this.tipY = this.lastTipY;
  }

  easeOutQuad(t) {
    return t * (2 - t);
  }

  easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  interpolateAngles(start, end, t) {
    const startNorm = Phaser.Math.Angle.Normalize(start);
    const endNorm = Phaser.Math.Angle.Normalize(end);
    const delta = Phaser.Math.Angle.Wrap(endNorm - startNorm);
    return Phaser.Math.Angle.Normalize(startNorm + delta * Phaser.Math.Clamp(t, 0, 1));
  }

  createHitFeedback(x, y, damage, color) {
    const hex = color.toString(16).padStart(6, '0');
    const dmg = this.scene.add.text(x, y - 34, `${damage}`, {
      fontSize: '18px',
      fontFamily: 'Rajdhani, Arial',
      color: `#${hex}`,
      stroke: '#000000',
      strokeThickness: 4,
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.scene.tweens.add({
      targets: dmg,
      y: dmg.y - 20,
      alpha: 0,
      scale: 1.15,
      duration: 520,
      ease: 'Back.easeOut',
      onComplete: () => dmg.destroy()
    });
  }

  createHitParticles(x, y, intensity = 40) {
    const particles = Phaser.Math.Clamp(intensity, 10, 120);
    const count = 6 + Math.round(particles / 8);

    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.25;
      const speed = 90 + Math.random() * 110;
      const size = 2 + Math.random() * 3;
      const life = 260 + Math.random() * 220;
      const color = particles > 80 ? 0xffffff : 0x22e0ff;

      const particle = this.scene.add.circle(x, y, size, color, 0.85);
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;

      this.scene.tweens.add({
        targets: particle,
        x: x + vx,
        y: y + vy,
        alpha: 0,
        scale: 0.1,
        duration: life,
        ease: 'Cubic.easeOut',
        onComplete: () => particle.destroy()
      });
    }

    const ring = this.scene.add.circle(x, y, 12, 0xffffff, 0);
    ring.setStrokeStyle(3, 0x22e0ff, 0.85);
    this.scene.tweens.add({
      targets: ring,
      scaleX: 3,
      scaleY: 3,
      alpha: 0,
      duration: 320,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy()
    });
  }

  destroy() {
    this.scene.input.off('pointerdown', this.handlePointerDown);
    this.scene.input.off('pointermove', this.handlePointerMove);
    this.scene.input.off('pointerup', this.handlePointerUp);

    this.sprite.destroy();
    this.weapon.destroy();
    this.weaponCore.destroy();
    this.weaponGuard.destroy();
    if (this.gripHand) {
      this.gripHand.destroy();
      this.gripHand = null;
    }
    if (this.aimArrow) {
      this.aimArrow.destroy();
      this.aimArrow = null;
    }
    this.combatHud.destroy();
  }
}

import { TEST_CONFIG } from '../config.js';

/**
 * EnhancedPlayer - Professional player with Phaser built-in features
 * Uses: Lights, Particles, Tweens, Camera effects, Arc hitboxes
 */
export class EnhancedPlayer {
  constructor(scene, x, y) {
    this.scene = scene;
    const { PLAYER, SWORD } = TEST_CONFIG;
    
    // Position & Movement
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.moveSpeed = PLAYER.MOVE_SPEED;
    
    // Sword physics - SIMPLE & DIRECT
    const idleAngle = Math.PI * 0.5;
    this.swordAngle = idleAngle;
    this.swordAngularVel = 0;
    this.handAngle = idleAngle;
    this.handAngularVel = 0;
    
    // Simple swing tracking
    this.lastHitTime = 0;
    this.hitCount = 0;
    this.tipVelocity = 0;
    
    // Swing state system
    this.swingState = 'IDLE'; // IDLE, WINDUP, ACTIVE, RECOVERY
    this.currentSwingId = 0;
    this.lastSwingIdThatHit = -1;
    this.isSwinging = false;
    this.swingTimer = 0;
    this.canStartNewSwing = true;
    
    // Momentum system for damage multiplier
    this.momentum = 0;  // 0-100 scale
    this.lastHitTimestamp = 0;
    this.consecutiveHits = 0;
    
    // Stamina system
    const { STAMINA } = TEST_CONFIG;
    this.stamina = STAMINA.MAX;
    this.lastStaminaDrain = 0;
    
    // Enable lights system
    scene.lights.enable().setAmbientColor(0x404040);
    
    // Create visuals with Phaser features
    this.createVisuals();
    
    // Setup input
    this.setupInput();
  }

  createVisuals() {
    const { PLAYER, SWORD } = TEST_CONFIG;
    
    // === PLAYER BODY (with lights) ===
    this.body = this.scene.add.ellipse(
      this.x, this.y, 
      PLAYER.RADIUS * 2, PLAYER.RADIUS * 2.2, 
      PLAYER.BODY_COLOR
    );
    this.body.setStrokeStyle(2, PLAYER.OUTLINE_COLOR, 0.8);
    this.body.setDepth(10);
    this.body.setPipeline('Light2D');
    
    // Player head
    this.head = this.scene.add.circle(
      this.x, this.y - PLAYER.RADIUS * 0.8, 
      PLAYER.RADIUS * 0.5, 
      PLAYER.HEAD_COLOR
    );
    this.head.setStrokeStyle(1, 0x000000, 0.3);
    this.head.setDepth(11);
    this.head.setPipeline('Light2D');
    
    // === DYNAMIC LIGHT on player (pulses when swinging) ===
    this.playerLight = this.scene.lights.addLight(this.x, this.y, 100, 0x4488ff, 0.5);
    
    // Hand/Grip
    this.hand = this.scene.add.circle(this.x, this.y, 5, 0xffe0bd);
    this.hand.setStrokeStyle(1, 0x000000, 0.4);
    this.hand.setDepth(12);
    
    // === SWORD GRAPHICS (detailed) ===
    this.swordGraphics = this.scene.add.graphics();
    this.swordGraphics.setDepth(11);
    this.drawSword();
    
    // === SWORD LIGHT (glows during swing) ===
    this.swordLight = this.scene.lights.addLight(this.x, this.y, 120, 0x88ccff, 0);
    
    // === PARTICLE TRAIL (Phaser ParticleEmitter!) ===
    // Create a simple particle texture
    const particleGraphics = this.scene.add.graphics();
    particleGraphics.fillStyle(0xffffff, 1);
    particleGraphics.fillCircle(4, 4, 4);
    particleGraphics.generateTexture('swordParticle', 8, 8);
    particleGraphics.destroy();
    
    this.trailEmitter = this.scene.add.particles(this.x, this.y, 'swordParticle', {
      speed: { min: 20, max: 60 },
      scale: { start: 0.6, end: 0 },
      alpha: { start: 0.8, end: 0 },
      blendMode: 'ADD',
      tint: 0x88ccff,
      lifespan: 300,
      frequency: 20,
      emitting: false,
      angle: { min: -180, max: 180 },
      gravityY: 0
    });
    this.trailEmitter.setDepth(9);
    
    // === ARC HITBOX (proper sword swing area) ===
    this.hitboxGraphics = this.scene.add.graphics();
    this.hitboxGraphics.setDepth(6);
    this.hitboxGraphics.setAlpha(0.3);
  }

  drawSword() {
    const { SWORD } = TEST_CONFIG;
    const g = this.swordGraphics;
    g.clear();
    
    // Hilt
    g.fillStyle(SWORD.HILT_COLOR, 1);
    g.fillRect(-SWORD.HILT_LENGTH, -SWORD.HILT_WIDTH / 2, SWORD.HILT_LENGTH, SWORD.HILT_WIDTH);
    
    // Guard
    g.fillStyle(SWORD.GUARD_COLOR, 1);
    g.fillRect(-5, -SWORD.HILT_WIDTH - 3, 8, SWORD.HILT_WIDTH * 2 + 6);
    
    // Blade (tapered)
    const bladeLength = SWORD.LENGTH;
    const bladeWidth = SWORD.BLADE_WIDTH;
    
    g.fillStyle(SWORD.BLADE_COLOR, 1);
    g.beginPath();
    g.moveTo(0, -bladeWidth / 2);
    g.lineTo(bladeLength - 10, -bladeWidth / 3);
    g.lineTo(bladeLength, 0);
    g.lineTo(bladeLength - 10, bladeWidth / 3);
    g.lineTo(0, bladeWidth / 2);
    g.closePath();
    g.fillPath();
    
    // Blade edge highlight
    g.fillStyle(SWORD.BLADE_EDGE_COLOR, 0.6);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(bladeLength - 10, -bladeWidth / 6);
    g.lineTo(bladeLength, 0);
    g.lineTo(bladeLength - 10, bladeWidth / 6);
    g.closePath();
    g.fillPath();
  }

  setupInput() {
    this.keys = this.scene.input.keyboard.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
      SHIFT: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE
    });
    
    this.mouseX = this.x;
    this.mouseY = this.y;
    this.isMouseDown = false;
    this.lmbJustPressed = false;
    
    // LMB press - start new swing if allowed
    this.scene.input.on('pointerdown', (pointer) => {
      if (pointer.leftButtonDown() && this.canStartNewSwing) {
        this.isMouseDown = true;
        this.lmbJustPressed = true;
        this.startNewSwing();
      }
    });
    
    // LMB release
    this.scene.input.on('pointerup', (pointer) => {
      if (!pointer.leftButtonDown()) {
        this.isMouseDown = false;
      }
    });
    
    // Track mouse position
    this.scene.input.on('pointermove', (pointer) => {
      this.mouseX = pointer.worldX;
      this.mouseY = pointer.worldY;
    });
  }
  
  startNewSwing() {
    // Start new swing - increment ID and set state
    this.currentSwingId++;
    this.swingState = 'WINDUP';
    this.swingTimer = 0;
    this.canStartNewSwing = false;
    console.log('🔥 NEW SWING STARTED! ID:', this.currentSwingId);
  }
  
  updateSwingState(dt) {
    this.swingTimer += dt;
    
    const angularSpeed = Math.abs(this.swordAngularVel);
    
    switch(this.swingState) {
      case 'IDLE':
        // Can start new swing anytime in idle
        this.canStartNewSwing = true;
        break;
        
      case 'WINDUP':
        // Wind-up phase - building speed
        if (angularSpeed > 15 || this.swingTimer > 0.3) {
          console.log('⚔️ WINDUP→ACTIVE, speed:', angularSpeed.toFixed(1));
          this.swingState = 'ACTIVE';
        }
        break;
        
      case 'ACTIVE':
        // Active swing - can deal damage
        // Stay active until hit or timeout - DON'T transition on low speed!
        if (this.swingTimer > 1.5) {  // Increased timeout
          console.log('⏰ ACTIVE timeout, going to RECOVERY');
          this.swingState = 'RECOVERY';
          this.swingTimer = 0;
        }
        break;
        
      case 'RECOVERY':
        // Recovery phase - can't start new swing yet
        if (this.swingTimer > 0.2) {
          this.swingState = 'IDLE';
          this.canStartNewSwing = true;
        }
        break;
    }
  }

  update(delta) {
    const dt = delta / 1000;
    
    this.updateSwingState(dt);
    this.updateMomentum(dt);
    this.updateStamina(dt);
    this.updateMovement(dt);
    this.updateSwordPhysics(dt);
    this.updateVisuals();
    this.updateEffects();
    this.updateDebugInfo();
  }
  
  updateMomentum(dt) {
    const { MOMENTUM } = TEST_CONFIG;
    
    // Decay momentum over time when not hitting
    this.momentum = Math.max(0, this.momentum - MOMENTUM.DECAY_RATE * dt);
    
    // Reset combo if window expired
    const timeSinceLastHit = Date.now() - this.lastHitTimestamp;
    if (timeSinceLastHit > MOMENTUM.COMBO_WINDOW) {
      this.consecutiveHits = 0;
    }
  }
  
  updateStamina(dt) {
    const { STAMINA } = TEST_CONFIG;
    const now = Date.now();
    const elapsed = now - this.lastStaminaDrain;
    
    // Drain stamina when swinging fast
    if (Math.abs(this.swordAngularVel) > 15) {
      this.stamina -= elapsed * STAMINA.DRAIN_RATE;
      this.stamina = Math.max(0, this.stamina);
    } else {
      // Regenerate stamina when not swinging
      this.stamina += elapsed * STAMINA.REGEN_RATE;
      this.stamina = Math.min(this.stamina, STAMINA.MAX);
    }
    
    this.lastStaminaDrain = now;
  }

  updateMovement(dt) {
    const { keys } = this;
    const { PLAYER, STAMINA } = TEST_CONFIG;
    
    // Check sprint
    const isSprinting = keys.SHIFT.isDown && this.stamina > 100;
    const currentSpeed = isSprinting ? PLAYER.SPRINT_SPEED : PLAYER.MOVE_SPEED;
    
    // Drain stamina while sprinting
    if (isSprinting && (keys.W.isDown || keys.A.isDown || keys.S.isDown || keys.D.isDown)) {
      this.stamina -= PLAYER.SPRINT_STAMINA_COST * dt * 1000;
      this.stamina = Math.max(0, this.stamina);
    }
    
    this.vx = 0;
    this.vy = 0;
    
    if (keys.W.isDown) this.vy -= currentSpeed;
    if (keys.S.isDown) this.vy += currentSpeed;
    if (keys.A.isDown) this.vx -= currentSpeed;
    if (keys.D.isDown) this.vx += currentSpeed;
    
    // Normalize diagonal
    if (this.vx !== 0 && this.vy !== 0) {
      const mag = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      this.vx = (this.vx / mag) * currentSpeed;
      this.vy = (this.vy / mag) * currentSpeed;
    }
    
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    
    // Bounds
    const { ARENA } = TEST_CONFIG;
    this.x = Phaser.Math.Clamp(this.x, 20, ARENA.WIDTH - 20);
    this.y = Phaser.Math.Clamp(this.y, 20, ARENA.HEIGHT - 20);
  }

  updateSwordPhysics(dt) {
    const { SWORD } = TEST_CONFIG;
    
    // Calculate target angle toward mouse
    const shoulderX = this.x + 5;  // Increased offset for more reach
    const shoulderY = this.y - 8;  // Higher shoulder for better arc
    const armLength = 70;  // Much longer arm for better reach!
    const dx = this.mouseX - shoulderX;
    const dy = this.mouseY - shoulderY;
    const targetAngle = Math.atan2(dy, dx);
    
    // === PLAYER MOMENTUM AFFECTS SWORD ===
    // Calculate player velocity contribution to sword
    const playerSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    const playerMomentum = playerSpeed / 200; // 0 to ~2.5 multiplier
    const momentumDamping = 0.75 - (playerMomentum * 0.15); // More speed = less damping
    
    // LMB boost parameters
    const isBoost = this.isMouseDown;
    const followSpeed = isBoost 
      ? SWORD.MOUSE_FOLLOW_SPEED * SWORD.LMB_BOOST 
      : SWORD.MOUSE_FOLLOW_SPEED;
    const damping = isBoost ? 0.85 : Math.max(0.60, momentumDamping); // Player movement reduces damping
    const maxVel = isBoost ? SWORD.MAX_ANGULAR_VEL * 2.0 : SWORD.MAX_ANGULAR_VEL; // Double speed limit
    
    // Hand follows mouse
    const handDelta = Phaser.Math.Angle.Wrap(targetAngle - this.handAngle);
    this.handAngularVel += handDelta * followSpeed * dt;
    
    // Add player momentum to hand velocity (movement direction affects swing)
    if (playerSpeed > 50) {
      const playerAngle = Math.atan2(this.vy, this.vx);
      const momentumBonus = Math.cos(playerAngle - this.handAngle) * playerMomentum * 5;
      this.handAngularVel += momentumBonus * dt;
    }
    
    // Sword follows hand with lag
    const swordAlignDelta = Phaser.Math.Angle.Wrap(this.handAngle - this.swordAngle);
    const swordFollowStrength = isBoost ? SWORD.FOLLOW_STRENGTH * 1.5 : SWORD.FOLLOW_STRENGTH;
    this.swordAngularVel += swordAlignDelta * swordFollowStrength * dt;
    
    // Gravity on sword
    const gravity = Math.sin(this.swordAngle - Math.PI * 0.5) * SWORD.GRAVITY;
    this.swordAngularVel += gravity * dt;
    
    // Damping
    this.handAngularVel *= damping;
    this.swordAngularVel *= damping;
    
    // Clamp velocities
    this.handAngularVel = Phaser.Math.Clamp(this.handAngularVel, -maxVel, maxVel);
    this.swordAngularVel = Phaser.Math.Clamp(this.swordAngularVel, -maxVel, maxVel);
    
    // Update angles
    this.handAngle += this.handAngularVel * dt;
    this.swordAngle += this.swordAngularVel * dt;
    
    this.handAngle = Phaser.Math.Angle.Wrap(this.handAngle);
    this.swordAngle = Phaser.Math.Angle.Wrap(this.swordAngle);
    
    this.handAngle = Phaser.Math.Angle.Wrap(this.handAngle);
    this.swordAngle = Phaser.Math.Angle.Wrap(this.swordAngle);
    
    // === CENTRIFUGAL FORCE - BIG SWINGS PULL PLAYER ===
    // Fast rotation creates centrifugal force - pulls player in direction of sword tip!
    if (Math.abs(this.swordAngularVel) > 10.0) {
      // Calculate tip position
      const shoulderX = this.x + 5;
      const shoulderY = this.y - 8;
      const armLength = 70;
      const handX = shoulderX + Math.cos(this.handAngle) * armLength;
      const handY = shoulderY + Math.sin(this.handAngle) * armLength;
      const tipX = handX + Math.cos(this.swordAngle) * SWORD.LENGTH;
      const tipY = handY + Math.sin(this.swordAngle) * SWORD.LENGTH;
      
      // Centrifugal force = mass × velocity² / radius
      // Direction: FROM player center TO sword tip (outward)
      const dx = tipX - this.x;
      const dy = tipY - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance > 1) {
        const dirX = dx / distance;
        const dirY = dy / distance;
        
        // Force scales with velocity squared (like real centrifugal force!)
        const velocityFactor = Math.abs(this.swordAngularVel) / 40; // Normalize
        const centrifugalStrength = velocityFactor * velocityFactor * SWORD.PLAYER_DRAG_FORCE;
        
        this.x += dirX * centrifugalStrength;
        this.y += dirY * centrifugalStrength;
      }
    }
  }

  updateVisuals() {
    const { SWORD, PLAYER } = TEST_CONFIG;
    
    // Update body with LMB-based color
    let bodyColor = PLAYER.BODY_COLOR;
    let outlineColor = this.isMouseDown ? 0xffaa44 : PLAYER.OUTLINE_COLOR;
    
    this.body.setPosition(this.x, this.y);
    this.body.setStrokeStyle(2, outlineColor, 0.8);
    this.head.setPosition(this.x, this.y - 16);
    
    // Update lights position
    this.playerLight.setPosition(this.x, this.y);
    
    // Shoulder & hand - increased arm length for better reach
    const shoulderX = this.x + 5;  // Match physics calculation
    const shoulderY = this.y - 8;  // Match physics calculation
    const armLength = 70;  // Much longer reach!
    const handX = shoulderX + Math.cos(this.handAngle) * armLength;
    const handY = shoulderY + Math.sin(this.handAngle) * armLength;
    this.hand.setPosition(handX, handY);
    
    // Sword
    this.swordGraphics.setPosition(handX, handY);
    this.swordGraphics.setRotation(this.swordAngle);
    
    // Sword tip
    const tipX = handX + Math.cos(this.swordAngle) * SWORD.LENGTH;
    const tipY = handY + Math.sin(this.swordAngle) * SWORD.LENGTH;
    
    // Update sword light
    this.swordLight.setPosition(tipX, tipY);
    
    // Calculate velocity
    const dt = this.scene.game.loop.delta / 1000;
    if (dt > 0) {
      const dx = tipX - (this.lastTipX || tipX);
      const dy = tipY - (this.lastTipY || tipY);
      this.tipVelocity = Math.sqrt(dx * dx + dy * dy) / dt;
    }
    
    this.lastTipX = tipX;
    this.lastTipY = tipY;
    this.tipX = tipX;
    this.tipY = tipY;
    
    // Update particle emitter position
    this.trailEmitter.setPosition(tipX, tipY);
  }

  updateEffects() {
    const { SWORD } = TEST_CONFIG;
    
    // Sword light intensity based on velocity
    const lightIntensity = Math.min(1.5, this.tipVelocity / 200);
    this.swordLight.setIntensity(lightIntensity);
    
    // Particle trail when swinging fast
    if (this.tipVelocity > 100) {
      this.trailEmitter.start();
    } else {
      this.trailEmitter.stop();
    }
    
    // Draw arc hitbox
    this.updateHitboxVisualization();
  }

  updateHitboxVisualization() {
    const { SWORD, DEBUG } = TEST_CONFIG;
    const g = this.hitboxGraphics;
    g.clear();
    
    // Only show when actively swinging fast OR debug enabled
    if (!DEBUG.SHOW_HIT_RADIUS && this.tipVelocity < SWORD.MIN_HIT_VELOCITY) return;
    
    // Draw arc hitbox (proper sword swing area)
    const shoulderX = this.x + 5;  // Match physics
    const shoulderY = this.y - 8;  // Match physics
    const armLength = 70;  // Match visuals
    const handX = shoulderX + Math.cos(this.handAngle) * armLength;
    const handY = shoulderY + Math.sin(this.handAngle) * armLength;
    
    const arcRadius = SWORD.LENGTH;
    const arcWidth = Math.PI * 0.4; // 72 degrees arc
    const startAngle = this.swordAngle - arcWidth / 2;
    const endAngle = this.swordAngle + arcWidth / 2;
    
    // Color based on hit readiness - much more subtle
    const isReady = this.isSwinging && this.tipVelocity >= SWORD.MIN_HIT_VELOCITY;
    const color = isReady ? 0x44ff88 : 0x666666;
    const alpha = isReady ? 0.4 : 0.15;  // Barely visible when not ready
    
    g.lineStyle(2, color, alpha * 0.6);
    g.fillStyle(color, alpha * 0.3);
    g.slice(handX, handY, arcRadius, startAngle, endAngle, false);
    g.fillPath();
    g.strokePath();
  }

  updateDebugInfo() {
    if (this.scene.updateDebugInfo) {
      this.scene.updateDebugInfo({
        swordAngle: this.swordAngle,
        swordVel: this.swordAngularVel,
        tipVelocity: this.tipVelocity,
        state: this.isMouseDown ? 'POWER SWING' : (this.isSwinging ? 'SWING' : 'IDLE'),
        hits: this.hitCount
      });
    }
  }

  checkPhysicalCollision(target) {
    // Physical collision - sword CANNOT pass through enemy, even if too slow to damage
    const { SWORD } = TEST_CONFIG;
    
    const shoulderX = this.x + 5;
    const shoulderY = this.y - 8;
    const armLength = 70;
    const handX = shoulderX + Math.cos(this.handAngle) * armLength;
    const handY = shoulderY + Math.sin(this.handAngle) * armLength;
    
    const tipX = handX + Math.cos(this.swordAngle) * SWORD.LENGTH;
    const tipY = handY + Math.sin(this.swordAngle) * SWORD.LENGTH;
    
    // Check if sword is colliding with target
    const collisionRadius = target.radius + 5; // Small buffer
    
    // Check tip collision
    const tipDx = target.x - tipX;
    const tipDy = target.y - tipY;
    const tipDist = Math.sqrt(tipDx * tipDx + tipDy * tipDy);
    
    // Check blade collision (line-circle)
    const swordDx = tipX - handX;
    const swordDy = tipY - handY;
    const swordLength = Math.sqrt(swordDx * swordDx + swordDy * swordDy);
    
    const targetDx = target.x - handX;
    const targetDy = target.y - handY;
    
    const dot = (targetDx * swordDx + targetDy * swordDy) / (swordLength * swordLength);
    const closestT = Math.max(0, Math.min(1, dot));
    
    const closestX = handX + closestT * swordDx;
    const closestY = handY + closestT * swordDy;
    
    const dx = target.x - closestX;
    const dy = target.y - closestY;
    const bladeDist = Math.sqrt(dx * dx + dy * dy);
    
    // If sword is inside collision zone, bounce it away!
    const isColliding = tipDist < collisionRadius || bladeDist < collisionRadius;
    
    if (isColliding) {
      // === PUSH OUT FORCE - prevent sword getting stuck inside ===
      // Calculate angle FROM enemy TO sword tip (push away direction)
      const pushAngle = Math.atan2(tipY - target.y, tipX - target.x);
      
      // If tip is INSIDE enemy, add strong outward force
      if (tipDist < collisionRadius) {
        const penetrationDepth = collisionRadius - tipDist;
        const pushForce = 20 + penetrationDepth * 2; // Stronger push when deeper
        
        // Set angular velocity to push sword OUT
        const desiredAngle = pushAngle;
        const angleDiff = Phaser.Math.Angle.Wrap(desiredAngle - this.swordAngle);
        this.swordAngularVel += angleDiff * pushForce;
        this.handAngularVel += angleDiff * pushForce * 0.5;
        
        console.log('🛡️ ARMOR DEFLECTION - pushing out, depth:', penetrationDepth.toFixed(1));
      } else {
        // Blade collision - normal bounce
        const normalAngle = Math.atan2(target.y - closestY, target.x - closestX);
        const incomingAngle = this.swordAngle;
        const reflectAngle = 2 * normalAngle - incomingAngle;
        
        const bounceForce = 8; // Light deflection
        this.swordAngularVel = Phaser.Math.Angle.Wrap(reflectAngle - this.swordAngle) * bounceForce;
        this.handAngularVel = this.swordAngularVel * 0.5;
        
        console.log('🛡️ ARMOR DEFLECTION - blade bounce');
      }
    }
  }

  checkHitOn(target) {
    const { SWORD } = TEST_CONFIG;
    const now = Date.now();
    
    // Can only hit during ACTIVE swing state
    if (this.swingState !== 'ACTIVE') {
      console.log('❌ Not ACTIVE, state:', this.swingState);
      return false;
    }
    
    // NO velocity requirement - even slow hits do SOME damage (but very little!)
    
    // === PREVENT MULTI-HIT IN SAME SWING ===
    if (this.currentSwingId === this.lastSwingIdThatHit) {
      console.log('❌ Already hit with swing', this.currentSwingId);
      return false;
    }
    
    console.log('✅ Checking collision... tipVel:', this.tipVelocity, 'swing:', this.currentSwingId);
    
    // Check arc hitbox intersection
    const shoulderX = this.x + 5;  // Match physics
    const shoulderY = this.y - 8;  // Match physics
    const armLength = 70;  // Much longer reach!
    const handX = shoulderX + Math.cos(this.handAngle) * armLength;
    const handY = shoulderY + Math.sin(this.handAngle) * armLength;
    
    // Calculate sword tip position
    const tipX = handX + Math.cos(this.swordAngle) * SWORD.LENGTH;
    const tipY = handY + Math.sin(this.swordAngle) * SWORD.LENGTH;
    
    // === MULTIPLE HIT DETECTION METHODS - WORK AT ALL RANGES ===
    
    // Method 0: Check player body distance (VERY close range / overlapping)
    const playerDx = target.x - this.x;
    const playerDy = target.y - this.y;
    const playerDist = Math.sqrt(playerDx * playerDx + playerDy * playerDy);
    
    // Method 1: Check tip distance (far range)
    const tipDx = target.x - tipX;
    const tipDy = target.y - tipY;
    const tipDist = Math.sqrt(tipDx * tipDx + tipDy * tipDy);
    
    // Method 2: Check hand/hilt distance (close range)
    const handDx = target.x - handX;
    const handDy = target.y - handY;
    const handDist = Math.sqrt(handDx * handDx + handDy * handDy);
    
    // Method 3: Line-circle collision for blade (mid range)
    const swordDx = tipX - handX;
    const swordDy = tipY - handY;
    const swordLength = Math.sqrt(swordDx * swordDx + swordDy * swordDy);
    
    const targetDx = target.x - handX;
    const targetDy = target.y - handY;
    
    const dot = (targetDx * swordDx + targetDy * swordDy) / (swordLength * swordLength);
    const closestT = Math.max(0, Math.min(1, dot));
    
    const closestX = handX + closestT * swordDx;
    const closestY = handY + closestT * swordDy;
    
    const dx = target.x - closestX;
    const dy = target.y - closestY;
    const bladeDist = Math.sqrt(dx * dx + dy * dy);
    
    // Hit if ANY method detects contact - SUPER GENEROUS HITBOX!
    const hitRadius = target.radius + 30; // Very generous (70 total for dummy)
    const isHit = playerDist <= hitRadius || tipDist <= hitRadius || handDist <= hitRadius || bladeDist <= hitRadius;
    
    console.log('🎯 HIT CHECK:', {
      playerDist: playerDist.toFixed(1),
      tipDist: tipDist.toFixed(1),
      handDist: handDist.toFixed(1), 
      bladeDist: bladeDist.toFixed(1),
      hitRadius: hitRadius.toFixed(1),
      isHit
    });
    
    if (isHit) {
      console.log('💥 HIT DETECTED! Swing:', this.currentSwingId);
      this.lastHitTime = now;
      this.hitCount++;
      
      // === DETERMINE BEST CONTACT POINT FOR RECOIL ===
      // Use the closest point from the method that detected hit
      let contactPointX, contactPointY;
      
      if (playerDist <= hitRadius && playerDist <= tipDist && playerDist <= handDist && playerDist <= bladeDist) {
        // EXTREME close range - player overlapping dummy
        // Use point between player and target
        const angle = Math.atan2(target.y - this.y, target.x - this.x);
        contactPointX = this.x + Math.cos(angle) * 30; // 30px from player center
        contactPointY = this.y + Math.sin(angle) * 30;
      } else if (tipDist <= hitRadius && tipDist <= handDist && tipDist <= bladeDist) {
        // Tip hit - use tip position
        contactPointX = tipX;
        contactPointY = tipY;
      } else if (handDist <= hitRadius && handDist <= bladeDist) {
        // Close range hit - use hand position
        contactPointX = handX;
        contactPointY = handY;
      } else {
        // Mid range - use blade closest point
        contactPointX = closestX;
        contactPointY = closestY;
      }
      
      // === MARK THIS SWING AS USED ===
      this.lastSwingIdThatHit = this.currentSwingId;
      
      // === MOMENTUM SYSTEM ===
      const { MOMENTUM } = TEST_CONFIG;
        
        // Check combo window
        const timeSinceLastHit = now - this.lastHitTimestamp;
        if (timeSinceLastHit < MOMENTUM.COMBO_WINDOW) {
          this.consecutiveHits++;
        } else {
          this.consecutiveHits = 1;
        }
        this.lastHitTimestamp = now;
        
        // Gain momentum from hit + velocity bonus
        const velocityBonus = this.tipVelocity * MOMENTUM.VELOCITY_BONUS;
        this.momentum = Math.min(MOMENTUM.MAX, this.momentum + MOMENTUM.GAIN_PER_HIT + velocityBonus);
        
        // Calculate momentum damage multiplier (1.0 to 3.0x)
        const momentumRatio = this.momentum / MOMENTUM.MAX;
        const momentumMult = MOMENTUM.DAMAGE_MULT_MIN + (momentumRatio * (MOMENTUM.DAMAGE_MULT_MAX - MOMENTUM.DAMAGE_MULT_MIN));
        
        // Calculate damage with momentum system - ALWAYS AT LEAST MIN_DAMAGE!
        const velocityMult = Math.max(0.3, Math.min(2.5, this.tipVelocity / Math.max(1, SWORD.MIN_HIT_VELOCITY)));
        const activeBonus = this.isMouseDown ? 1.4 : 1.0;
        const comboMult = 1.0 + (this.consecutiveHits - 1) * 0.1; // +10% per consecutive hit
        
        let damage = SWORD.BASE_DAMAGE * velocityMult * activeBonus * momentumMult * comboMult;
        damage = Math.max(SWORD.MIN_DAMAGE, damage); // Always at least minimum damage!
        
        // === FORCE LMB RELEASE AFTER HIT ===
        this.isMouseDown = false; // Force release grip
        
        // === FORCE RECOVERY STATE AFTER HIT ===
        this.swingState = 'RECOVERY';
        this.swingTimer = 0;
        this.canStartNewSwing = false;
        
        // === RECOIL - BOUNCE SWORD AWAY FROM CONTACT POINT ===
        // Calculate angle FROM contact point TO hand (push sword away from hit)
        const recoilAngle = Math.atan2(handY - contactPointY, handX - contactPointX);
        
        // STOP THE SWING COMPLETELY - set velocities directly!
        const isStrongHit = this.tipVelocity >= SWORD.RECOIL_THRESHOLD;
        
        // Calculate perpendicular bounce direction (like ball bouncing off wall)
        const normalAngle = Math.atan2(target.y - contactPointY, target.x - contactPointX);
        const incomingAngle = this.swordAngle;
        const reflectAngle = 2 * normalAngle - incomingAngle;
        
        // Set angular velocity to bounce direction (not add to it!)
        const bounceForce = isStrongHit ? 15 : 30; // Strong hits bounce less
        this.swordAngularVel = Phaser.Math.Angle.Wrap(reflectAngle - this.swordAngle) * bounceForce;
        this.handAngularVel = this.swordAngularVel * 0.7;
        
        // Also push player back from contact
        const pushBackAngle = Math.atan2(this.y - contactPointY, this.x - contactPointX);
        const pushBackForce = 50;
        this.x += Math.cos(pushBackAngle) * pushBackForce;
        this.y += Math.sin(pushBackAngle) * pushBackForce;
        
        // HIT EFFECTS (Phaser built-in!)
        this.onHitLanded(target, damage);
        
        return damage;
    }
    
    return false;
  }

  onHitLanded(target, damage) {
    // Camera shake
    this.scene.cameras.main.shake(100, 0.005);
    
    // Camera flash (white flash on hit)
    this.scene.cameras.main.flash(50, 255, 255, 255);
    
    // Freeze frame (time slow)
    this.scene.time.delayedCall(0, () => {
      this.scene.time.timeScale = 0.3;
      this.scene.time.delayedCall(50, () => {
        this.scene.time.timeScale = 1.0;
      });
    });
    
    // Light burst
    this.scene.tweens.add({
      targets: this.swordLight,
      intensity: 3.0,
      duration: 100,
      yoyo: true,
      ease: 'Cubic.easeOut'
    });
  }
}

import { TEST_CONFIG } from '../config.js';

/**
 * SimplePlayer - Stripped down player for testing sword physics
 * Only WASD movement + sword physics, no momentum/stance/stamina
 */
export class SimplePlayer {
  constructor(scene, x, y) {
    this.scene = scene;
    const { PLAYER, SWORD } = TEST_CONFIG;
    
    // Position
    this.x = x;
    this.y = y;
    
    // Movement
    this.vx = 0;
    this.vy = 0;
    this.moveSpeed = PLAYER.MOVE_SPEED;
    
    // Sword physics
    const idleAngle = Math.PI * 0.5; // Pointing down
    this.swordAngle = idleAngle;
    this.swordAngularVel = 0;
    this.handAngle = idleAngle;
    this.handAngularVel = 0;
    
    // Swing state
    this.isSwinging = false;
    this.swingTargetAngle = idleAngle;
    this.swingProgress = 0;
    
    // Hit detection
    this.lastHitTime = 0;
    this.hitCount = 0;
    
    // Visuals
    this.createVisuals();
    
    // Input
    this.setupInput();
  }

  createVisuals() {
    const { PLAYER, SWORD, DEBUG } = TEST_CONFIG;
    
    // Player body (torso)
    this.body = this.scene.add.ellipse(
      this.x, this.y, 
      PLAYER.RADIUS * 2, PLAYER.RADIUS * 2.2, 
      PLAYER.BODY_COLOR
    );
    this.body.setStrokeStyle(2, PLAYER.OUTLINE_COLOR, 0.8);
    this.body.setDepth(10);
    
    // Player head
    this.head = this.scene.add.circle(
      this.x, this.y - PLAYER.RADIUS * 0.8, 
      PLAYER.RADIUS * 0.5, 
      PLAYER.HEAD_COLOR
    );
    this.head.setStrokeStyle(1, 0x000000, 0.3);
    this.head.setDepth(11);
    
    // Shoulder point (hidden by default)
    this.shoulder = this.scene.add.circle(this.x, this.y - 5, 2, 0x88ff88);
    this.shoulder.setDepth(9).setVisible(DEBUG.SHOW_ARM_LINE);
    
    // Hand/Grip point
    this.hand = this.scene.add.circle(this.x, this.y, 5, 0xffe0bd);
    this.hand.setStrokeStyle(1, 0x000000, 0.4);
    this.hand.setDepth(12);
    
    // Create sword graphics (more detailed)
    this.swordGraphics = this.scene.add.graphics();
    this.swordGraphics.setDepth(11);
    this.drawSword();
    
    // Sword trail effect
    this.trailPoints = [];
    this.trailGraphics = this.scene.add.graphics();
    this.trailGraphics.setDepth(8);
    
    // Debug visualization (hidden by default)
    if (DEBUG.SHOW_ARM_LINE) {
      this.debugArmLine = this.scene.add.line(0, 0, 0, 0, 0, 0, DEBUG.ARM_LINE_COLOR, 0.5);
      this.debugArmLine.setLineWidth(2);
      this.debugArmLine.setDepth(7);
    }
    
    if (DEBUG.SHOW_VELOCITY) {
      this.debugVelocityLine = this.scene.add.line(0, 0, 0, 0, 0, 0, DEBUG.VELOCITY_LINE_COLOR, 0.7);
      this.debugVelocityLine.setLineWidth(3);
      this.debugVelocityLine.setDepth(14);
    }
    
    if (DEBUG.SHOW_HIT_RADIUS) {
      this.debugHitCircle = this.scene.add.circle(this.x, this.y, 10, DEBUG.VELOCITY_LINE_COLOR, 0.2);
      this.debugHitCircle.setStrokeStyle(2, DEBUG.VELOCITY_LINE_COLOR, 0.5);
      this.debugHitCircle.setDepth(7);
    }
  }
  
  drawSword() {
    const { SWORD } = TEST_CONFIG;
    const g = this.swordGraphics;
    g.clear();
    
    // Draw from handle (0,0) to tip
    // Hilt (handle)
    g.fillStyle(SWORD.HILT_COLOR, 1);
    g.fillRect(-SWORD.HILT_LENGTH, -SWORD.HILT_WIDTH / 2, SWORD.HILT_LENGTH, SWORD.HILT_WIDTH);
    
    // Guard (crossguard)
    g.fillStyle(SWORD.GUARD_COLOR, 1);
    g.fillRect(-5, -SWORD.HILT_WIDTH - 3, 8, SWORD.HILT_WIDTH * 2 + 6);
    
    // Blade (tapered)
    const bladeLength = SWORD.LENGTH;
    const bladeWidth = SWORD.BLADE_WIDTH;
    
    // Blade main body
    g.fillStyle(SWORD.BLADE_COLOR, 1);
    g.beginPath();
    g.moveTo(0, -bladeWidth / 2);
    g.lineTo(bladeLength - 10, -bladeWidth / 3);
    g.lineTo(bladeLength, 0); // Tip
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
      D: Phaser.Input.Keyboard.KeyCodes.D
    });
    
    // Track mouse state (no click needed, just follow mouse)
    this.mouseX = this.x;
    this.mouseY = this.y;
    
    // Track if LMB is held for active swing
    this.isMouseDown = false;
    
    this.scene.input.on('pointerdown', (pointer) => {
      if (pointer.leftButtonDown()) {
        this.isMouseDown = true;
      }
    });
    
    this.scene.input.on('pointerup', (pointer) => {
      if (pointer.button === 0) {
        this.isMouseDown = false;
      }
    });
    
    // Track mouse position continuously
    this.scene.input.on('pointermove', (pointer) => {
      this.mouseX = pointer.worldX;
      this.mouseY = pointer.worldY;
    });
  }

  update(delta) {
    const dt = delta / 1000; // Convert to seconds
    
    // Update movement
    this.updateMovement(dt);
    
    // Update sword physics
    this.updateSwordPhysics(dt);
    
    // Update visuals
    this.updateVisuals();
    
    // Update debug info
    this.updateDebugInfo();
  }

  updateMovement(dt) {
    const { keys, moveSpeed } = this;
    
    // Reset velocity
    this.vx = 0;
    this.vy = 0;
    
    // WASD input
    if (keys.W.isDown) this.vy -= moveSpeed;
    if (keys.S.isDown) this.vy += moveSpeed;
    if (keys.A.isDown) this.vx -= moveSpeed;
    if (keys.D.isDown) this.vx += moveSpeed;
    
    // Normalize diagonal movement
    if (this.vx !== 0 && this.vy !== 0) {
      const mag = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      this.vx = (this.vx / mag) * moveSpeed;
      this.vy = (this.vy / mag) * moveSpeed;
    }
    
    // Apply movement
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    
    // Keep in bounds
    const { ARENA } = TEST_CONFIG;
    this.x = Phaser.Math.Clamp(this.x, 20, ARENA.WIDTH - 20);
    this.y = Phaser.Math.Clamp(this.y, 20, ARENA.HEIGHT - 20);
  }

  updateSwordPhysics(dt) {
    const { SWORD } = TEST_CONFIG;
    
    // Calculate target angle toward mouse
    const shoulderX = this.x + 3;
    const shoulderY = this.y - 5;
    const dx = this.mouseX - shoulderX;
    const dy = this.mouseY - shoulderY;
    const targetAngle = Math.atan2(dy, dx);
    
    // Determine if actively swinging (LMB held)
    const isActiveSwing = this.isMouseDown;
    const speedMultiplier = isActiveSwing ? SWORD.ACTIVE_SWING_BOOST : 1.0;
    
    // Hand follows mouse direction with adjustable speed
    const handDelta = Phaser.Math.Angle.Wrap(targetAngle - this.handAngle);
    this.handAngularVel += handDelta * SWORD.MOUSE_FOLLOW_SPEED * speedMultiplier * dt;
    
    // Sword follows hand with lag (Half-Sword style physics)
    const swordAlignDelta = Phaser.Math.Angle.Wrap(this.handAngle - this.swordAngle);
    this.swordAngularVel += swordAlignDelta * SWORD.FOLLOW_STRENGTH * dt;
    
    // Add gravity influence (pulls sword down)
    const gravity = Math.sin(this.swordAngle - Math.PI * 0.5) * SWORD.GRAVITY;
    this.swordAngularVel += gravity * dt;
    
    // Apply damping
    this.handAngularVel *= SWORD.DAMPING;
    this.swordAngularVel *= SWORD.DAMPING;
    
    // Clamp angular velocities
    this.handAngularVel = Phaser.Math.Clamp(this.handAngularVel, -SWORD.MAX_ANGULAR_VEL, SWORD.MAX_ANGULAR_VEL);
    this.swordAngularVel = Phaser.Math.Clamp(this.swordAngularVel, -SWORD.MAX_ANGULAR_VEL, SWORD.MAX_ANGULAR_VEL);
    
    // Update angles
    this.handAngle += this.handAngularVel * dt;
    this.swordAngle += this.swordAngularVel * dt;
    
    // Wrap angles
    this.handAngle = Phaser.Math.Angle.Wrap(this.handAngle);
    this.swordAngle = Phaser.Math.Angle.Wrap(this.swordAngle);
    
    // Update swing state based on velocity
    this.isSwinging = Math.abs(this.swordAngularVel) > 3.0 || isActiveSwing;
  }

  updateVisuals() {
    const { SWORD, DEBUG, PLAYER } = TEST_CONFIG;
    
    // Update body position
    this.body.setPosition(this.x, this.y);
    
    // Update head position
    this.head.setPosition(this.x, this.y - PLAYER.RADIUS * 0.8);
    
    // Shoulder position (slightly above center and to the side)
    const shoulderX = this.x + 3;
    const shoulderY = this.y - 5;
    this.shoulder.setPosition(shoulderX, shoulderY);
    
    // Hand position (extended from shoulder)
    const armLength = 35;
    const handX = shoulderX + Math.cos(this.handAngle) * armLength;
    const handY = shoulderY + Math.sin(this.handAngle) * armLength;
    this.hand.setPosition(handX, handY);
    
    // Debug: Arm line from shoulder to hand
    if (DEBUG.SHOW_ARM_LINE && this.debugArmLine) {
      this.debugArmLine.setTo(shoulderX, shoulderY, handX, handY);
    }
    
    // Sword position and rotation
    this.swordGraphics.setPosition(handX, handY);
    this.swordGraphics.setRotation(this.swordAngle);
    
    // Sword tip position (for hit detection and trail)
    const tipX = handX + Math.cos(this.swordAngle) * SWORD.LENGTH;
    const tipY = handY + Math.sin(this.swordAngle) * SWORD.LENGTH;
    
    // Calculate tip velocity
    const dt = this.scene.game.loop.delta / 1000;
    if (dt > 0) {
      const dx = tipX - (this.lastTipX || tipX);
      const dy = tipY - (this.lastTipY || tipY);
      this.tipVelocity = Math.sqrt(dx * dx + dy * dy) / dt;
    }
    
    // Update trail effect
    this.updateTrail(tipX, tipY);
    
    // Debug: Velocity vector from tip
    if (DEBUG.SHOW_VELOCITY && this.debugVelocityLine) {
      const velScale = 0.2;
      const velEndX = tipX + (tipX - (this.lastTipX || tipX)) * velScale;
      const velEndY = tipY + (tipY - (this.lastTipY || tipY)) * velScale;
      this.debugVelocityLine.setTo(tipX, tipY, velEndX, velEndY);
      const alpha = Math.min(1.0, this.tipVelocity / 200);
      this.debugVelocityLine.setAlpha(alpha);
    }
    
    // Debug: Hit detection radius
    if (DEBUG.SHOW_HIT_RADIUS && this.debugHitCircle) {
      this.debugHitCircle.setPosition(tipX, tipY);
      this.debugHitCircle.setRadius(8 + this.tipVelocity * 0.05);
      
      if (this.isSwinging && this.tipVelocity >= SWORD.MIN_HIT_VELOCITY) {
        this.debugHitCircle.setStrokeStyle(2, 0x00ff00, 0.8);
        this.debugHitCircle.setFillStyle(0x00ff00, 0.3);
      } else {
        this.debugHitCircle.setStrokeStyle(2, DEBUG.VELOCITY_LINE_COLOR, 0.5);
        this.debugHitCircle.setFillStyle(DEBUG.VELOCITY_LINE_COLOR, 0.2);
      }
    }
    
    this.lastTipX = tipX;
    this.lastTipY = tipY;
    
    // Store for hit detection
    this.tipX = tipX;
    this.tipY = tipY;
  }
  
  updateTrail(tipX, tipY) {
    const { SWORD } = TEST_CONFIG;
    
    // Add new trail point when moving fast
    if (this.tipVelocity > 80) {
      this.trailPoints.push({ x: tipX, y: tipY, alpha: 1.0 });
      
      // Limit trail length
      if (this.trailPoints.length > SWORD.TRAIL_LENGTH) {
        this.trailPoints.shift();
      }
    }
    
    // Fade out trail points
    this.trailPoints = this.trailPoints.filter(point => {
      point.alpha -= 0.08;
      return point.alpha > 0;
    });
    
    // Draw trail
    this.trailGraphics.clear();
    if (this.trailPoints.length > 1) {
      for (let i = 0; i < this.trailPoints.length - 1; i++) {
        const p1 = this.trailPoints[i];
        const p2 = this.trailPoints[i + 1];
        const alpha = (p1.alpha + p2.alpha) / 2 * SWORD.TRAIL_ALPHA;
        const width = 3 + (i / this.trailPoints.length) * 2;
        
        this.trailGraphics.lineStyle(width, SWORD.TRAIL_COLOR, alpha);
        this.trailGraphics.lineBetween(p1.x, p1.y, p2.x, p2.y);
      }
    }
  }

  updateDebugInfo() {
    // Send debug info to scene
    if (this.scene.updateDebugInfo) {
      this.scene.updateDebugInfo({
        swordAngle: this.swordAngle,
        swordVel: this.swordAngularVel,
        tipVelocity: this.tipVelocity,
        state: this.isMouseDown ? 'ACTIVE SWING' : (this.isSwinging ? 'SWING' : 'IDLE'),
        hits: this.hitCount
      });
    }
  }

  checkHitOn(target) {
    const { SWORD } = TEST_CONFIG;
    const now = Date.now();
    
    // Check cooldown
    if (now - this.lastHitTime < SWORD.HIT_COOLDOWN) {
      return false;
    }
    
    // Must have high velocity (active or passive swing)
    if (this.tipVelocity < SWORD.MIN_HIT_VELOCITY) {
      return false;
    }
    
    // Check if tip is inside target
    if (target.containsPoint(this.tipX, this.tipY)) {
      this.lastHitTime = now;
      this.hitCount++;
      
      // Calculate damage based on velocity
      const velocityMult = Math.min(2.5, this.tipVelocity / SWORD.MIN_HIT_VELOCITY);
      
      // Active swing bonus (LMB held)
      const activeBonus = this.isMouseDown ? 1.3 : 1.0;
      
      const damage = SWORD.BASE_DAMAGE * velocityMult * activeBonus;
      
      return damage;
    }
    
    return false;
  }
}

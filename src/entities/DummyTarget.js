import { TEST_CONFIG } from '../config.js';

/**
 * DummyTarget - Static training dummy for testing sword combat
 */
export class DummyTarget {
  constructor(scene, x, y) {
    this.scene = scene;
    const { DUMMY, UI } = TEST_CONFIG;
    
    // Properties
    this.x = x;
    this.y = y;
    this.maxHealth = DUMMY.MAX_HEALTH;
    this.health = this.maxHealth;
    this.radius = DUMMY.RADIUS;
    this.regenTimer = 0;
    this.isFlashing = false;
    this.flashTimer = 0;
    
    // Create visual elements
    this.createVisuals();
  }

  createVisuals() {
    const { DUMMY, UI } = TEST_CONFIG;
    
    // Shadow (underneath)
    this.shadow = this.scene.add.ellipse(
      this.x, this.y + 5, 
      DUMMY.RADIUS * 2.2, DUMMY.RADIUS * 0.6, 
      0x000000, 0.3
    );
    this.shadow.setDepth(1);
    
    // Main body (circle with gradient effect)
    this.body = this.scene.add.circle(this.x, this.y, DUMMY.RADIUS, DUMMY.COLOR);
    this.body.setStrokeStyle(3, DUMMY.OUTLINE_COLOR);
    this.body.setDepth(5);
    this.body.setPipeline('Light2D'); // Light-aware
    
    // Inner circle (depth effect)
    this.innerBody = this.scene.add.circle(
      this.x, this.y, 
      DUMMY.RADIUS * 0.7, 
      Phaser.Display.Color.IntegerToColor(DUMMY.COLOR).darken(20).color
    );
    this.innerBody.setDepth(6);
    this.innerBody.setPipeline('Light2D');
    
    // Center dot (target point) - bullseye style
    this.centerRing = this.scene.add.circle(this.x, this.y, 8, 0x000000, 0);
    this.centerRing.setStrokeStyle(2, 0xff6644, 0.6);
    this.centerRing.setDepth(7);
    
    this.centerDot = this.scene.add.circle(this.x, this.y, 4, 0xff6644);
    this.centerDot.setDepth(8);
    
    // Health bar background
    this.healthBarBg = this.scene.add.rectangle(
      this.x,
      this.y + UI.TARGET_BAR.Y_OFFSET,
      UI.TARGET_BAR.WIDTH,
      UI.TARGET_BAR.HEIGHT,
      UI.TARGET_BAR.BG_COLOR
    );
    this.healthBarBg.setStrokeStyle(UI.TARGET_BAR.BORDER_WIDTH, UI.TARGET_BAR.BORDER_COLOR);
    this.healthBarBg.setDepth(100);
    
    // Health bar fill
    this.healthBarFill = this.scene.add.rectangle(
      this.x - UI.TARGET_BAR.WIDTH / 2,
      this.y + UI.TARGET_BAR.Y_OFFSET,
      UI.TARGET_BAR.WIDTH,
      UI.TARGET_BAR.HEIGHT - 2,
      UI.TARGET_BAR.FILL_COLOR
    );
    this.healthBarFill.setOrigin(0, 0.5);
    this.healthBarFill.setDepth(101);
    
    // Health text (above bar)
    this.healthText = this.scene.add.text(
      this.x,
      this.y + UI.TARGET_BAR.Y_OFFSET - 15,
      `${this.health} / ${this.maxHealth}`,
      {
        fontSize: '11px',
        fill: '#ffffff',
        fontFamily: 'Arial',
        fontStyle: 'bold',
        stroke: '#000000',
        strokeThickness: 3
      }
    ).setOrigin(0.5).setDepth(102);
    
    // Damage number container
    this.damageNumbers = [];
  }

  takeDamage(amount) {
    const { DUMMY } = TEST_CONFIG;
    
    this.health = Math.max(0, this.health - amount);
    this.regenTimer = 0; // Reset regen timer
    
    // Flash effect
    this.isFlashing = true;
    this.flashTimer = DUMMY.HIT_FLASH_DURATION;
    this.body.setFillStyle(DUMMY.HIT_FLASH_COLOR);
    
    // Impact animation - squeeze effect
    this.scene.tweens.add({
      targets: [this.body, this.innerBody],
      scaleX: 0.9,
      scaleY: 1.1,
      duration: 80,
      yoyo: true,
      ease: 'Sine.easeInOut'
    });
    
    // Update health bar
    this.updateHealthBar();
    
    // Spawn floating damage number
    this.spawnDamageNumber(amount);
    
    // Hit particles
    this.spawnHitParticles();
    
    // Screen shake (small)
    this.scene.cameras.main.shake(60, 0.003);
  }
  
  spawnHitParticles() {
    // Simple particle effect
    for (let i = 0; i < 5; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 50 + Math.random() * 100;
      const particle = this.scene.add.circle(
        this.x, this.y, 
        2 + Math.random() * 3, 
        0xff6644
      );
      particle.setDepth(150);
      
      this.scene.tweens.add({
        targets: particle,
        x: particle.x + Math.cos(angle) * speed,
        y: particle.y + Math.sin(angle) * speed,
        alpha: 0,
        scale: 0,
        duration: 300 + Math.random() * 200,
        ease: 'Cubic.easeOut',
        onComplete: () => particle.destroy()
      });
    }
  }

  spawnDamageNumber(damage) {
    const damageText = this.scene.add.text(
      this.x + Phaser.Math.Between(-15, 15),
      this.y - 20,
      Math.round(damage).toString(),
      {
        fontSize: '22px',
        fill: '#ffaa44',
        fontFamily: 'Arial',
        fontStyle: 'bold',
        stroke: '#000000',
        strokeThickness: 4
      }
    ).setOrigin(0.5).setDepth(200);
    
    // Scale animation + float up
    this.scene.tweens.add({
      targets: damageText,
      y: damageText.y - 50,
      alpha: 0,
      scale: { from: 0.8, to: 1.3 },
      duration: 900,
      ease: 'Cubic.easeOut',
      onComplete: () => damageText.destroy()
    });
    
    this.damageNumbers.push(damageText);
  }

  updateHealthBar() {
    const { UI } = TEST_CONFIG;
    const healthPercent = this.health / this.maxHealth;
    
    // Update fill width
    this.healthBarFill.width = UI.TARGET_BAR.WIDTH * healthPercent;
    
    // Update text
    this.healthText.setText(`${Math.ceil(this.health)} / ${this.maxHealth}`);
    
    // Change color based on health
    if (healthPercent > 0.5) {
      this.healthBarFill.setFillStyle(0x44ff44);
    } else if (healthPercent > 0.25) {
      this.healthBarFill.setFillStyle(0xffaa44);
    } else {
      this.healthBarFill.setFillStyle(0xff4444);
    }
  }

  update(delta) {
    const { DUMMY } = TEST_CONFIG;
    const dt = delta / 1000; // Convert to seconds
    
    // Flash effect
    if (this.isFlashing) {
      this.flashTimer -= delta;
      if (this.flashTimer <= 0) {
        this.isFlashing = false;
        this.body.setFillStyle(DUMMY.COLOR);
      }
    }
    
    // Auto regeneration
    if (this.health < this.maxHealth) {
      this.regenTimer += delta;
      
      if (this.regenTimer >= DUMMY.REGEN_DELAY) {
        // Regen at 100 HP per second after delay
        this.health = Math.min(this.maxHealth, this.health + 100 * dt);
        this.updateHealthBar();
      }
    }
  }

  // Check if point is inside dummy
  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    return (dx * dx + dy * dy) <= (this.radius * this.radius);
  }

  destroy() {
    this.body.destroy();
    this.centerDot.destroy();
    this.healthBarBg.destroy();
    this.healthBarFill.destroy();
    this.healthText.destroy();
    this.damageNumbers.forEach(text => text.destroy());
  }
}

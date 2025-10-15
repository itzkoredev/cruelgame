// BACKUP - Simple Working Version
import { TEST_CONFIG } from '../config.js';
import { EnhancedPlayer } from '../entities/EnhancedPlayer.js';
import { DummyTarget } from '../entities/DummyTarget.js';

export class TestArena extends Phaser.Scene {
  constructor() {
    super({ key: 'TestArena' });
  }

  create() {
    const { ARENA, PLAYER, DUMMY } = TEST_CONFIG;
    
    // Background with grid pattern
    this.cameras.main.setBackgroundColor(ARENA.BG_COLOR);
    this.createGridBackground();
    
    // Create player
    this.player = new EnhancedPlayer(this, PLAYER.START_X, PLAYER.START_Y);
    
    // Create dummy
    this.dummy = new DummyTarget(this, DUMMY.X, DUMMY.Y);
    
    // Camera
    this.cameras.main.startFollow(this.player.body, true, 0.1, 0.1);
    this.cameras.main.setZoom(1.0);
    
    // Create responsive UI
    this.createUI();
    
    // Handle resize
    this.scale.on('resize', this.handleResize, this);
  }
  
  createGridBackground() {
    // Grid pattern for spatial awareness
    const graphics = this.add.graphics();
    graphics.lineStyle(1, 0x2a2a3e, 0.3);
    
    const gridSize = 50;
    const { ARENA } = TEST_CONFIG;
    
    // Vertical lines
    for (let x = 0; x <= ARENA.WIDTH; x += gridSize) {
      graphics.lineBetween(x, 0, x, ARENA.HEIGHT);
    }
    
    // Horizontal lines
    for (let y = 0; y <= ARENA.HEIGHT; y += gridSize) {
      graphics.lineBetween(0, y, ARENA.WIDTH, y);
    }
    
    graphics.setDepth(0);
    graphics.setScrollFactor(1); // Moves with camera
  }
  
  createUI() {
    const centerX = this.scale.width / 2;
    const bottomY = this.scale.height - 60;
    
    // Boss bar at top
    this.bossBg = this.add.rectangle(centerX, 50, 600, 60, 0x1a1a2e).setScrollFactor(0).setDepth(100);
    this.bossHpFill = this.add.rectangle(centerX, 55, 500, 25, 0xff3344).setScrollFactor(0).setDepth(101);
    this.bossHpText = this.add.text(centerX, 55, '1000/1000', { fontSize: '16px', fill: '#fff' }).setOrigin(0.5).setScrollFactor(0).setDepth(102);
    
    // Player bars at bottom
    this.playerBg = this.add.rectangle(centerX, bottomY, 400, 80, 0x1a1a2e).setScrollFactor(0).setDepth(100);
    this.playerHpFill = this.add.rectangle(centerX, bottomY - 20, 350, 20, 0xee3344).setScrollFactor(0).setDepth(101);
    this.playerHpText = this.add.text(centerX, bottomY - 20, '1000/1000', { fontSize: '14px', fill: '#fff' }).setOrigin(0.5).setScrollFactor(0).setDepth(102);
    this.playerStFill = this.add.rectangle(centerX, bottomY + 10, 350, 15, 0x44ee88).setScrollFactor(0).setDepth(101);
    this.playerStText = this.add.text(centerX, bottomY + 10, '3000/3000', { fontSize: '12px', fill: '#fff' }).setOrigin(0.5).setScrollFactor(0).setDepth(102);
    
    // FPS
    this.fpsText = this.add.text(10, 10, 'FPS: 60', { fontSize: '14px', fill: '#0f0' }).setScrollFactor(0).setDepth(200);
  }
  
  handleResize(gameSize) {
    const width = gameSize.width;
    const height = gameSize.height;
    const centerX = width / 2;
    const bottomY = height - 60;
    
    // Update UI positions
    if (this.bossBg) {
      this.bossBg.setPosition(centerX, 50);
      this.bossHpFill.setPosition(centerX, 55);
      this.bossHpText.setPosition(centerX, 55);
    }
    
    if (this.playerBg) {
      this.playerBg.setPosition(centerX, bottomY);
      this.playerHpFill.setPosition(centerX, bottomY - 20);
      this.playerHpText.setPosition(centerX, bottomY - 20);
      this.playerStFill.setPosition(centerX, bottomY + 10);
      this.playerStText.setPosition(centerX, bottomY + 10);
    }
  }

  update(time, delta) {
    // FPS
    this.fpsText.setText(`FPS: ${Math.round(this.game.loop.actualFps)}`);
    
    // Update entities
    this.player.update(delta);
    this.dummy.update(delta);
    
    // Physical collision - sword can't pass through enemy
    this.player.checkPhysicalCollision(this.dummy);
    
    // Check hits (damage only if fast enough)
    const dmg = this.player.checkHitOn(this.dummy);
    if (dmg) this.dummy.takeDamage(dmg);
    
    // Update UI
    if (this.bossHpFill) {
      const bossPercent = this.dummy.health / TEST_CONFIG.DUMMY.MAX_HEALTH;
      this.bossHpFill.width = 500 * bossPercent;
      this.bossHpText.setText(`${Math.ceil(this.dummy.health)}/${TEST_CONFIG.DUMMY.MAX_HEALTH}`);
    }
    
    if (this.playerHpFill) {
      this.playerHpText.setText('1000/1000');
      const stPercent = this.player.stamina / TEST_CONFIG.STAMINA.MAX;
      this.playerStFill.width = 350 * stPercent;
      this.playerStText.setText(`${Math.ceil(this.player.stamina)}/${TEST_CONFIG.STAMINA.MAX}`);
    }
  }
}

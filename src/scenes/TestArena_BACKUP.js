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
    
    // Background
    this.cameras.main.setBackgroundColor(ARENA.BG_COLOR);
    
    // Create player
    this.player = new EnhancedPlayer(this, PLAYER.START_X, PLAYER.START_Y);
    
    // Create dummy
    this.dummy = new DummyTarget(this, DUMMY.X, DUMMY.Y);
    
    // Camera
    this.cameras.main.startFollow(this.player.body, true, 0.1, 0.1);
    this.cameras.main.setZoom(1.0);
    
    // SIMPLE UI - RIGHT HERE IN CREATE
    // Boss bar at top
    this.bossBg = this.add.rectangle(960, 50, 600, 60, 0x1a1a2e).setScrollFactor(0).setDepth(100);
    this.bossHpFill = this.add.rectangle(960, 55, 500, 25, 0xff3344).setScrollFactor(0).setDepth(101);
    this.bossHpText = this.add.text(960, 55, '1000/1000', { fontSize: '16px', fill: '#fff' }).setOrigin(0.5).setScrollFactor(0).setDepth(102);
    
    // Player bars at bottom
    this.playerBg = this.add.rectangle(960, 1020, 400, 80, 0x1a1a2e).setScrollFactor(0).setDepth(100);
    this.playerHpFill = this.add.rectangle(960, 1000, 350, 20, 0xee3344).setScrollFactor(0).setDepth(101);
    this.playerHpText = this.add.text(960, 1000, '1000/1000', { fontSize: '14px', fill: '#fff' }).setOrigin(0.5).setScrollFactor(0).setDepth(102);
    this.playerStFill = this.add.rectangle(960, 1030, 350, 15, 0x44ee88).setScrollFactor(0).setDepth(101);
    this.playerStText = this.add.text(960, 1030, '3000/3000', { fontSize: '12px', fill: '#fff' }).setOrigin(0.5).setScrollFactor(0).setDepth(102);
    
    // FPS
    this.fpsText = this.add.text(10, 10, 'FPS: 60', { fontSize: '14px', fill: '#0f0' }).setScrollFactor(0).setDepth(200);
  }

  update(time, delta) {
    // FPS
    this.fpsText.setText(`FPS: ${Math.round(this.game.loop.actualFps)}`);
    
    // Update entities
    this.player.update(delta);
    this.dummy.update(delta);
    
    // Check hits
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

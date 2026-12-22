import Phaser from 'phaser';

// ---------------------------------------------------------------------------
// Authentic Super Mario Bros 1-1 style platformer for the single_choice module.
//
// Real Arcade-physics movement:
//   ← / →  (or A/D, or on-screen pad)  walk/run
//   SPACE / ↑ / W                       jump
//   Jump UP INTO an answer "?" block    -> choose that answer (bump from below)
//   Or click/tap an answer block        -> character auto-runs & jumps into it
//
// The engine + player persist across questions; only the level content (answer
// blocks + decorations) is rebuilt per question. No correct/incorrect logic.
// ---------------------------------------------------------------------------

const TILE = 48;
const GAME_W = 960;
const GAME_H = 540;
const GROUND_H = TILE * 2;
const GROUND_TOP = GAME_H - GROUND_H; // y of ground surface
const BLOCK_Y = GROUND_TOP - 196; // answer-block center height (a real jump up)
const START_X = TILE * 3;
const BLOCK_GAP = TILE * 1.6;
const END_PAD = TILE * 6;

const MOVE_SPEED = 230;
const JUMP_VEL = -760;

// Classic SMB palette
const C = {
  sky: 0x5c94fc,
  brick: 0xc84c0c,
  brickDark: 0x7c2800,
  brickLite: 0xf8b878,
  mortar: 0x000000,
  qBase: 0xf3a712,
  qLite: 0xffd37a,
  qShade: 0xa85a00,
  used: 0x9c6b3b,
  green: 0x00a800,
  greenLite: 0x58d858,
  greenDark: 0x007800,
  white: 0xfcfcfc,
  cloudEdge: 0x3cbcfc,
  coin: 0xfbd000,
  coinDark: 0xa86a00,
  text: 0x3a1a06,
};

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.cb = data.callbacks || {};
    this.avatarData = data.avatar || null;
    this.touch = { left: false, right: false, jump: false };
  }

  create() {
    this.cameras.main.setBackgroundColor(C.sky);
    this.makeTextures();

    // persistent parallax layers (cleared per question)
    this.farLayer = this.add.container(0, 0).setScrollFactor(0.25).setDepth(1);
    this.midLayer = this.add.container(0, 0).setScrollFactor(0.5).setDepth(2);
    this.nearLayer = this.add.container(0, 0).setScrollFactor(1).setDepth(3);

    // ground visual (very wide, persistent) + collider body
    this.groundVisual = this.add
      .tileSprite(-2000, GROUND_TOP, 60000, GROUND_H, 'ground')
      .setOrigin(0, 0)
      .setDepth(4);
    this.groundBody = this.add.rectangle(28000, GROUND_TOP + GROUND_H / 2, 60000, GROUND_H, 0, 0);
    this.physics.add.existing(this.groundBody, true);

    // groups
    this.blockGroup = this.physics.add.staticGroup();
    this.labels = [];
    this.blocks = [];

    // player
    if (this.avatarData) this.applyAvatar(this.avatarData);

    // colliders (groups persist; contents swap per question)
    if (this.player) {
      this.physics.add.collider(this.player, this.groundBody);
      this.physics.add.collider(this.player, this.blockGroup, this.onBlockHit, null, this);
    }

    // input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,SPACE');
    this.jumpPrev = false;
    this.locked = false;
    this.autoMode = false;
    this.autoTarget = null;
    this.worldWidth = GAME_W;

    this.buildAmbient();

    this.cb.onReady?.();
  }

  // ---- textures -------------------------------------------------------------
  makeTextures() {
    this.texBlock('qblock', false);
    this.texBlock('qused', true);
    this.texBrick();
    this.texGround();
    this.texCoin();
    this.texFrag();
    this.texSparkle();

    const d = this.add.graphics();
    d.fillStyle(0xffffff, 1);
    d.fillRect(0, 0, 6, 6);
    d.generateTexture('mote', 6, 6);
    d.destroy();
  }

  pixel(g, x, y, w, h, color, a = 1) {
    g.fillStyle(color, a);
    g.fillRect(x, y, w, h);
  }

  texBlock(key, used) {
    const g = this.add.graphics();
    const base = used ? C.used : C.qBase;
    const lite = used ? 0xbf8a5a : C.qLite;
    const shade = used ? 0x6e4420 : C.qShade;
    // body
    this.pixel(g, 0, 0, TILE, TILE, base);
    // outline
    this.pixel(g, 0, 0, TILE, 3, 0x000000);
    this.pixel(g, 0, TILE - 3, TILE, 3, 0x000000);
    this.pixel(g, 0, 0, 3, TILE, 0x000000);
    this.pixel(g, TILE - 3, 0, 3, TILE, 0x000000);
    // inner bevel
    this.pixel(g, 4, 4, TILE - 8, 4, lite);
    this.pixel(g, 4, TILE - 8, TILE - 8, 4, shade);
    // corner rivets
    for (const [rx, ry] of [[6, 6], [TILE - 12, 6], [6, TILE - 12], [TILE - 12, TILE - 12]])
      this.pixel(g, rx, ry, 6, 6, 0x000000);
    if (!used) this.drawQuestion(g, TILE / 2, TILE / 2 + 2, shade);
    g.generateTexture(key, TILE, TILE);
    g.destroy();
  }

  drawQuestion(g, cx, cy, color) {
    const u = 4;
    g.fillStyle(color, 1);
    // top curve
    g.fillRect(cx - 2 * u, cy - 4 * u, 4 * u, u);
    g.fillRect(cx + u, cy - 4 * u, u, 2 * u);
    g.fillRect(cx - 2 * u, cy - 3 * u, u, u);
    // down to center
    g.fillRect(cx, cy - u, u, 2 * u);
    g.fillRect(cx - u, cy - u, u, u);
    // dot
    g.fillRect(cx - u, cy + 2 * u, 2 * u, u + 2);
  }

  texBrick() {
    const g = this.add.graphics();
    this.pixel(g, 0, 0, TILE, TILE, C.brick);
    this.pixel(g, 0, 0, TILE, 3, C.brickLite);
    // mortar lines (brick pattern)
    g.fillStyle(C.mortar, 1);
    g.fillRect(0, TILE / 2 - 1, TILE, 2);
    g.fillRect(TILE / 2 - 1, 0, 2, TILE / 2);
    g.fillRect(TILE / 4 - 1, TILE / 2, 2, TILE / 2);
    g.fillRect((TILE * 3) / 4 - 1, TILE / 2, 2, TILE / 2);
    g.lineStyle(2, C.mortar, 1);
    g.strokeRect(1, 1, TILE - 2, TILE - 2);
    g.generateTexture('brick', TILE, TILE);
    g.destroy();
  }

  texGround() {
    const g = this.add.graphics();
    this.pixel(g, 0, 0, TILE, TILE, C.brick);
    this.pixel(g, 0, 0, TILE, 4, C.brickLite);
    g.fillStyle(C.mortar, 1);
    g.fillRect(0, TILE / 2 - 1, TILE, 2);
    g.fillRect(TILE / 2 - 1, 0, 2, TILE / 2);
    g.fillRect(0, TILE / 2, 2, TILE / 2);
    g.fillRect(TILE - 2, TILE / 2, 2, TILE / 2);
    g.fillRect(TILE / 4 - 1, TILE / 2, 2, TILE / 2);
    g.fillRect((TILE * 3) / 4 - 1, TILE / 2, 2, TILE / 2);
    g.generateTexture('ground', TILE, TILE);
    g.destroy();
  }

  texCoin() {
    const g = this.add.graphics();
    this.pixel(g, 10, 2, 12, 28, C.coinDark);
    this.pixel(g, 8, 6, 16, 20, C.coin);
    this.pixel(g, 12, 4, 8, 24, C.coin);
    this.pixel(g, 13, 9, 3, 14, C.coinDark);
    this.pixel(g, 10, 8, 3, 3, 0xffffff);
    g.generateTexture('coin', 32, 32);
    g.destroy();
  }

  texFrag() {
    const g = this.add.graphics();
    this.pixel(g, 0, 0, 14, 14, C.brick);
    this.pixel(g, 0, 0, 14, 4, C.brickLite);
    this.pixel(g, 0, 10, 14, 4, C.brickDark);
    g.generateTexture('frag', 14, 14);
    g.destroy();
  }

  texSparkle() {
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1);
    g.fillRect(3, 0, 2, 8);
    g.fillRect(0, 3, 8, 2);
    g.generateTexture('sparkle', 8, 8);
    g.destroy();
  }

  buildAmbient() {
    this.add
      .particles(0, 0, 'mote', {
        x: { min: 0, max: GAME_W },
        y: { min: 0, max: GAME_H - GROUND_H },
        lifespan: 6000,
        speedX: { min: -8, max: 8 },
        speedY: { min: -6, max: 6 },
        scale: { start: 0.5, end: 0 },
        alpha: { start: 0.25, end: 0 },
        frequency: 700,
        tint: 0xffffff,
      })
      .setScrollFactor(0)
      .setDepth(0);
  }

  // ---- decorations ----------------------------------------------------------
  makeCloud(x, y) {
    const g = this.add.graphics();
    g.fillStyle(C.white, 1);
    g.fillCircle(x, y, 22);
    g.fillCircle(x + 26, y + 4, 28);
    g.fillCircle(x + 56, y, 22);
    g.fillRect(x - 22, y, 100, 22);
    g.lineStyle(3, C.cloudEdge, 1);
    g.strokeCircle(x, y, 22);
    g.strokeCircle(x + 26, y + 4, 28);
    g.strokeCircle(x + 56, y, 22);
    return g;
  }

  makeHill(x) {
    const g = this.add.graphics();
    const baseY = GROUND_TOP + 2;
    g.fillStyle(C.green, 1);
    g.fillEllipse(x, baseY, 180, 150);
    g.fillRect(x - 90, baseY, 180, 60);
    g.fillStyle(C.greenDark, 1);
    g.fillEllipse(x - 30, baseY - 30, 18, 24);
    g.fillEllipse(x + 30, baseY - 30, 18, 24);
    return g;
  }

  makeBush(x) {
    const g = this.add.graphics();
    const y = GROUND_TOP;
    g.fillStyle(C.greenLite, 1);
    g.fillCircle(x, y - 8, 20);
    g.fillCircle(x + 24, y - 14, 26);
    g.fillCircle(x + 50, y - 8, 20);
    g.fillRect(x - 20, y - 10, 92, 12);
    g.fillStyle(C.green, 1);
    g.fillRect(x - 20, y - 2, 92, 4);
    return g;
  }

  makePipe(x, tilesTall) {
    const g = this.add.graphics();
    const h = tilesTall * TILE;
    const topY = GROUND_TOP - h;
    const bodyW = TILE * 1.3;
    const rimW = TILE * 1.7;
    // body
    g.fillStyle(C.green, 1);
    g.fillRect(x - bodyW / 2, topY + 26, bodyW, h);
    g.fillStyle(C.greenLite, 1);
    g.fillRect(x - bodyW / 2 + 6, topY + 26, 10, h);
    g.fillStyle(C.greenDark, 1);
    g.fillRect(x + bodyW / 2 - 12, topY + 26, 12, h);
    // rim
    g.fillStyle(C.green, 1);
    g.fillRect(x - rimW / 2, topY, rimW, 28);
    g.fillStyle(C.greenLite, 1);
    g.fillRect(x - rimW / 2 + 6, topY + 4, 12, 18);
    g.fillStyle(C.greenDark, 1);
    g.fillRect(x + rimW / 2 - 14, topY + 4, 12, 18);
    g.lineStyle(3, 0x003800, 1);
    g.strokeRect(x - rimW / 2, topY, rimW, 28);
    return g;
  }

  // ---- avatar ---------------------------------------------------------------
  applyAvatar(data) {
    const { sheetCanvas, frameW, frameH, frameCount } = data;
    if (this.textures.exists('avatar')) this.textures.remove('avatar');
    const tex = this.textures.addCanvas('avatar', sheetCanvas);
    for (let i = 0; i < frameCount; i++) tex.add(i, 0, i * frameW, 0, frameW, frameH);

    const defs = [
      { key: 'idle', frames: [0, 1], rate: 2, repeat: -1 },
      { key: 'run', frames: [2, 3, 4, 5], rate: 14, repeat: -1 },
      { key: 'jump', frames: [6], rate: 1, repeat: 0 },
      { key: 'land', frames: [7], rate: 1, repeat: 0 },
    ];
    for (const d of defs) {
      if (this.anims.exists(d.key)) this.anims.remove(d.key);
      this.anims.create({
        key: d.key,
        frames: d.frames.map((f) => ({ key: 'avatar', frame: f })),
        frameRate: d.rate,
        repeat: d.repeat,
      });
    }

    const scale = 132 / frameH;
    if (!this.player) {
      this.player = this.physics.add.sprite(START_X, GROUND_TOP - 160, 'avatar', 0);
      this.player.setScale(scale).setDepth(6);
      this.player.setCollideWorldBounds(true);
      // body hugs the drawn character (frame is 200x260 with padding)
      this.player.body.setSize(86, 232);
      this.player.body.setOffset(57, 22);
      this.player.setMaxVelocity(400, 1400);
    } else {
      this.player.setTexture('avatar', 0);
    }
    this.player.play('idle');
  }

  updateAvatar(data) {
    this.applyAvatar(data);
  }

  // ---- level / question -----------------------------------------------------
  loadQuestion(options, _opts = {}) {
    this.locked = false;
    this.autoMode = false;
    this.autoTarget = null;

    // clear previous level content (kill tweens first to avoid stale targets)
    this.blocks.forEach((b) => this.tweens.killTweensOf(b));
    this.blockGroup.clear(true, true);
    this.labels.forEach((l) => l.destroy());
    this.labels = [];
    this.blocks = [];
    this.farLayer.removeAll(true);
    this.midLayer.removeAll(true);
    this.nearLayer.removeAll(true);

    // lay out answer blocks left -> right, block centered over its text plate
    let cursor = START_X;
    const layout = options.map((opt) => {
      const w = this.measurePlate(opt);
      const x = cursor + w / 2;
      cursor += w + BLOCK_GAP;
      return { x, w, opt };
    });
    this.worldWidth = Math.max(GAME_W, cursor + END_PAD);

    // world + camera bounds
    this.physics.world.setBounds(0, 0, this.worldWidth, GAME_H + 200);
    this.cameras.main.setBounds(0, 0, this.worldWidth, GAME_H);

    // decorations
    this.decorate();

    // answer blocks + readable plates
    layout.forEach((p, i) => {
      const block = this.blockGroup.create(p.x, BLOCK_Y, 'qblock');
      block.setDepth(5);
      block.refreshBody();
      block.setData('index', i);
      block.setData('text', p.opt);
      block.__broken = false;
      block.__baseY = BLOCK_Y;
      block.setInteractive({ useHandCursor: true });
      block.on('pointerup', () => this.onBlockClicked(block));

      // floating bob
      this.tweens.add({
        targets: block,
        y: BLOCK_Y - 6,
        duration: 1400 + i * 90,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
        onUpdate: () => {
          if (block.active && block.body && block.body.enable) {
            block.body.updateFromGameObject();
          }
        },
      });

      const plate = this.makePlate(p.x, BLOCK_Y + TILE * 1.15, p.w, p.opt, i);
      this.labels.push(plate);
      this.blocks.push(block);
    });

    // reset player
    this.cameras.main.stopFollow();
    this.cameras.main.scrollX = 0;
    if (this.player) {
      this.player.setPosition(START_X, GROUND_TOP - 160);
      this.player.setVelocity(0, 0);
      this.player.play('idle');
      this.player.setFlipX(false);
      this.cameras.main.startFollow(this.player, true, 0.1, 0.1, -GAME_W * 0.18, 60);
    }

    this.cb.onScrollable?.(this.worldWidth > GAME_W);
  }

  measurePlate(text) {
    return Phaser.Math.Clamp(40 + text.length * 9.5, 120, 260);
  }

  makePlate(x, y, w, text, index) {
    const c = this.add.container(x, y).setDepth(5).setScrollFactor(1);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.25);
    g.fillRoundedRect(-w / 2 + 3, -16 + 4, w, 36, 8);
    g.fillStyle(0xfff6e2, 1);
    g.fillRoundedRect(-w / 2, -16, w, 36, 8);
    g.lineStyle(3, C.qShade, 1);
    g.strokeRoundedRect(-w / 2, -16, w, 36, 8);
    c.add(g);
    const label = this.add
      .text(0, 2, text, {
        fontFamily: "'Nunito', sans-serif",
        fontStyle: '800',
        fontSize: '15px',
        color: '#3a1a06',
        align: 'center',
        wordWrap: { width: w - 16 },
      })
      .setOrigin(0.5);
    c.add(label);
    c.__g = g;
    c.__w = w;
    c.__index = index;
    // clicking the plate also selects
    c.setSize(w, 40);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerup', () => {
      const block = this.blocks.find((b) => b.getData('index') === index);
      if (block) this.onBlockClicked(block);
    });
    return c;
  }

  decorate() {
    const w = this.worldWidth;
    for (let x = 120; x < w; x += 360) this.farLayer.add(this.makeCloud(x, 70 + (x % 120)));
    for (let x = 220; x < w; x += 520) this.midLayer.add(this.makeHill(x));
    for (let x = 160; x < w; x += 300) this.nearLayer.add(this.makeBush(x));
    // a couple of pipes for flavour (decorative)
    this.nearLayer.add(this.makePipe(START_X - TILE, 2));
    this.nearLayer.add(this.makePipe(w - TILE * 3, 3));
  }

  // ---- selection ------------------------------------------------------------
  onBlockClicked(block) {
    if (this.locked || this.autoMode || block.__broken) return;
    // auto-run to the block and jump into it
    this.autoMode = true;
    this.autoTarget = block;
    this.player.play('run', true);
  }

  onBlockHit(player, block) {
    // only a hit from BELOW (bumping the block) counts
    if (this.locked || block.__broken) return;
    if (player.body.blocked.up || player.body.touching.up) {
      this.selectOption(block);
    }
  }

  selectOption(block) {
    this.locked = true;
    this.autoMode = false;
    this.autoTarget = null;
    this.player.setVelocity(0, this.player.body.velocity.y);

    const index = block.getData('index');
    const text = block.getData('text');

    // dim the others
    this.blocks.forEach((b) => {
      if (b !== block && !b.__broken) this.tweens.add({ targets: b, alpha: 0.4, duration: 180 });
    });
    this.labels.forEach((l) => {
      if (l.__index !== index) this.tweens.add({ targets: l, alpha: 0.4, duration: 180 });
    });

    // bump + break + coins
    block.__broken = true;
    this.tweens.killTweensOf(block); // stop the idle bob
    block.setTexture('qused');
    this.tweens.add({ targets: block, y: block.__baseY - 12, duration: 90, yoyo: true, ease: 'Quad.out' });
    this.cameras.main.shake(120, 0.005);
    this.burstCoins(block.x, block.y - TILE / 2);

    this.time.delayedCall(140, () => this.breakBlock(block));

    this.time.delayedCall(520, () => {
      this.cb.onAnswer?.([index], [text]);
    });
  }

  breakBlock(block) {
    const { x, y } = block;
    for (let i = 0; i < 10; i++) {
      const frag = this.add
        .image(x + Phaser.Math.Between(-14, 14), y + Phaser.Math.Between(-14, 14), 'frag')
        .setDepth(7)
        .setTint(i % 2 ? C.brick : C.qBase);
      this.tweens.add({
        targets: frag,
        x: frag.x + Phaser.Math.Between(-160, 160),
        y: frag.y + Phaser.Math.Between(-60, 240),
        angle: Phaser.Math.Between(-200, 200),
        alpha: 0,
        duration: 700,
        ease: 'Quad.in',
        onComplete: () => frag.destroy(),
      });
    }
    block.disableBody?.(true, false);
    block.setVisible(false);
  }

  burstCoins(x, y) {
    const n = Phaser.Math.Between(5, 7);
    for (let i = 0; i < n; i++) {
      const coin = this.add.image(x, y, 'coin').setDepth(9);
      const popX = x + Phaser.Math.Between(-50, 50);
      const popY = y - Phaser.Math.Between(60, 120);
      this.tweens.add({ targets: coin, scaleX: { from: 1, to: -1 }, yoyo: true, repeat: -1, duration: 240 });
      this.tweens.add({
        targets: coin,
        x: popX,
        y: popY,
        duration: 340,
        ease: 'Quad.out',
        onComplete: () => this.flyCoinToHud(coin, i),
      });
      const sp = this.add.image(x, y, 'sparkle').setDepth(10).setTint(C.coin);
      this.tweens.add({ targets: sp, scale: { from: 1.6, to: 0 }, alpha: 0, duration: 420, onComplete: () => sp.destroy() });
    }
  }

  flyCoinToHud(coin, i) {
    const cam = this.cameras.main;
    const tx = GAME_W - 70 + cam.scrollX;
    const ty = 46 + cam.scrollY;
    this.time.delayedCall(i * 50, () => {
      this.tweens.add({
        targets: coin,
        x: tx,
        y: ty,
        scale: 0.5,
        duration: 460,
        ease: 'Back.in',
        onComplete: () => {
          coin.destroy();
          this.cb.onCoin?.(1);
        },
      });
    });
  }

  celebrate() {
    if (!this.player || !this.player.body.blocked.down) return;
    this.player.setVelocityY(JUMP_VEL);
  }

  setTouch(state) {
    this.touch = { ...this.touch, ...state };
  }

  clearBlocks() {
    this.blockGroup.clear(true, true);
    this.labels.forEach((l) => l.destroy());
    this.labels = [];
    this.blocks = [];
  }

  // ---- loop -----------------------------------------------------------------
  update() {
    if (!this.player) return;
    const p = this.player;
    const onFloor = p.body.blocked.down;

    let left = false;
    let right = false;
    let jump = false;

    if (this.locked) {
      // freeze input while resolving a selection
    } else if (this.autoMode && this.autoTarget) {
      const dx = this.autoTarget.x - p.x;
      if (Math.abs(dx) > 10) {
        right = dx > 0;
        left = dx < 0;
      } else if (onFloor) {
        // aligned under the block: jump straight up into it
        p.setVelocityX(0);
        p.setVelocityY(JUMP_VEL);
      }
    } else {
      left = this.cursors.left.isDown || this.keys.A.isDown || this.touch.left;
      right = this.cursors.right.isDown || this.keys.D.isDown || this.touch.right;
      jump =
        this.cursors.up.isDown ||
        this.keys.W.isDown ||
        this.keys.SPACE.isDown ||
        this.touch.jump;
    }

    // horizontal
    if (left && !right) {
      p.setVelocityX(-MOVE_SPEED);
      p.setFlipX(true);
    } else if (right && !left) {
      p.setVelocityX(MOVE_SPEED);
      p.setFlipX(false);
    } else {
      p.setVelocityX(p.body.velocity.x * 0.6);
    }

    // jump (edge-triggered for manual control)
    const jumpEdge = jump && !this.jumpPrev;
    if (jumpEdge && onFloor && !this.locked && !this.autoMode) {
      p.setVelocityY(JUMP_VEL);
    }
    this.jumpPrev = jump;

    // animation state
    if (!onFloor) {
      if (p.anims.currentAnim?.key !== 'jump') p.play('jump', true);
    } else if (Math.abs(p.body.velocity.x) > 20) {
      if (p.anims.currentAnim?.key !== 'run') p.play('run', true);
    } else if (p.anims.currentAnim?.key !== 'idle' && !this.locked) {
      p.play('idle', true);
    }
  }
}

export const GAME_CONFIG = { TILE, GAME_W, GAME_H };

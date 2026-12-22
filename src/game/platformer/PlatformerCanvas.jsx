import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import Phaser from 'phaser';
import GameScene, { GAME_CONFIG } from './GameScene.js';

// Mounts the Phaser game exactly once and keeps it alive for the whole
// questionnaire. Exposes an imperative API so React can push question/avatar data
// without rebuilding the world.
const PlatformerCanvas = forwardRef(function PlatformerCanvas(
  { avatar, callbacks },
  ref
) {
  const parentRef = useRef(null);
  const gameRef = useRef(null);
  const sceneRef = useRef(null);
  const cbRef = useRef(callbacks);
  cbRef.current = callbacks;

  useEffect(() => {
    const avatarData = avatar?.sheet
      ? {
          sheetCanvas: avatar.sheet.sheetCanvas,
          frameW: avatar.sheet.frameW,
          frameH: avatar.sheet.frameH,
          frameCount: avatar.sheet.frameCount,
        }
      : null;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: parentRef.current,
      backgroundColor: '#5c94fc',
      pixelArt: true,
      roundPixels: true,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: GAME_CONFIG.GAME_W,
        height: GAME_CONFIG.GAME_H,
      },
      physics: {
        default: 'arcade',
        arcade: { gravity: { y: 1600 }, debug: false },
      },
      scene: [],
    });
    gameRef.current = game;

    // Add + autostart the scene exactly once, with callbacks that always read the
    // latest React handlers.
    game.scene.add(
      'GameScene',
      GameScene,
      true,
      {
        avatar: avatarData,
        callbacks: {
          onReady: () => {
            sceneRef.current = game.scene.getScene('GameScene');
            cbRef.current?.onReady?.();
          },
          onCoin: (n) => cbRef.current?.onCoin?.(n),
          onAnswer: (idx, texts) => cbRef.current?.onAnswer?.(idx, texts),
          onMultiChange: (idx, maxed) => cbRef.current?.onMultiChange?.(idx, maxed),
          onScrollable: (b) => cbRef.current?.onScrollable?.(b),
          onScroll: (x, max) => cbRef.current?.onScroll?.(x, max),
        },
      }
    );

    return () => {
      game.destroy(true);
      gameRef.current = null;
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    loadQuestion: (options, opts) =>
      sceneRef.current?.loadQuestion(options, opts),
    clearBlocks: () => sceneRef.current?.clearBlocks(),
    updateAvatar: (data) => sceneRef.current?.updateAvatar(data),
    setTouch: (state) => sceneRef.current?.setTouch(state),
    celebrate: () => sceneRef.current?.celebrate(),
    getScene: () => sceneRef.current,
  }));

  return (
    <div
      ref={parentRef}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    />
  );
});

export default PlatformerCanvas;

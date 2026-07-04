import { useEffect, useRef, useState } from 'react';

function getQuadrantColor(idx, gridSize, isDark) {
  const row = Math.floor(idx / gridSize);
  const col = idx % gridSize;
  const midR = gridSize / 2;
  const midC = gridSize / 2;
  if (row < midR && col < midC) return isDark ? '#FF6B6B' : '#FF4444';
  if (row < midR && col >= midC) return isDark ? '#4FC3F7' : '#0288D1';
  if (row >= midR && col < midC) return isDark ? '#CE93D8' : '#8E24AA';
  return isDark ? '#66BB6A' : '#2E7D32';
}

export default function Square({
  idx, gridSize, isDark, isActive, flashType, isCollapsing, collapseDelay,
  gameState, onClick,
}) {
  const [shimmer, setShimmer] = useState(false);
  const [suppressHover, setSuppressHover] = useState(false);
  const suppressRef = useRef(null);

  useEffect(() => {
    if (gameState !== 'idle') return;
    const delay = Math.random() * 4000;
    const id = setTimeout(() => {
      setShimmer(true);
      setTimeout(() => setShimmer(false), 600);
    }, delay);
    return () => clearTimeout(id);
  }, [gameState, idx]);

  const color = getQuadrantColor(idx, gridSize, isDark);
  const canClick = gameState === 'input';

  let bg = isDark ? '#2A2A3E' : '#E0E0D8';
  let transform = 'scale(1)';
  let boxShadow = 'none';
  let extraClass = '';

  if (isActive) {
    bg = color;
    transform = 'scale(1.06)';
    boxShadow = `inset 0 0 16px rgba(255,255,255,0.35)`;
    extraClass = 'sq-active';
  } else if (flashType === 'correct') {
    bg = color;
    boxShadow = `inset 0 0 12px rgba(255,255,255,0.3)`;
    extraClass = 'sq-correct';
  } else if (flashType === 'wrong') {
    bg = '#FF3333';
    extraClass = 'sq-wrong';
  } else if (shimmer) {
    bg = isDark ? '#3A3A52' : '#D0D0C8';
    extraClass = 'sq-shimmer';
  }

  if (isCollapsing) extraClass += ' sq-collapse';

  function handleClick() {
    if (!canClick) return;
    // suppress hover state briefly so the square returns to neutral after click
    setSuppressHover(true);
    clearTimeout(suppressRef.current);
    suppressRef.current = setTimeout(() => setSuppressHover(false), 350);
    onClick(idx);
  }

  const style = {
    background: bg,
    transform,
    boxShadow,
    borderRadius: '8px',
    cursor: canClick ? 'pointer' : 'default',
    transition: 'background 0.12s, transform 0.1s, box-shadow 0.12s',
    animationDelay: isCollapsing ? `${collapseDelay}ms` : undefined,
    aspectRatio: '1',
  };

  return (
    <div
      className={`square ${extraClass} ${canClick && !suppressHover ? 'sq-hoverable' : ''}`}
      style={style}
      onClick={handleClick}
    />
  );
}

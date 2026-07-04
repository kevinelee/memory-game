import Square from './Square';

export default function Board({
  gridSize, isDark, activeSquare, flashSquare, collapseWave,
  gameState, boardShake, onSquareClick,
}) {
  const total = gridSize * gridSize;

  function getCollapseDelay(idx) {
    if (collapseWave === null || collapseWave === undefined || collapseWave < 0) return 0;
    const originRow = Math.floor(collapseWave / gridSize);
    const originCol = collapseWave % gridSize;
    const r = Math.floor(idx / gridSize);
    const c = idx % gridSize;
    const dist = Math.abs(r - originRow) + Math.abs(c - originCol);
    return dist * 50;
  }

  const isCollapsing = gameState === 'gameover' || collapseWave !== null;

  return (
    <div
      className={`board ${boardShake ? 'board-shake' : ''}`}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
        gap: `${Math.max(6, 18 - gridSize * 0.7)}px`,
        width: '100%',
        maxWidth: 'min(90vw, 90vh - 180px)',
        margin: '0 auto',
        padding: '16px',
        background: isDark
          ? 'rgba(255,255,255,0.04)'
          : 'rgba(0,0,0,0.05)',
        borderRadius: '16px',
        boxShadow: isDark
          ? '0 0 40px rgba(100,120,255,0.15)'
          : '0 4px 30px rgba(0,0,0,0.12)',
      }}
    >
      {Array.from({ length: total }, (_, i) => (
        <Square
          key={i}
          idx={i}
          gridSize={gridSize}
          isDark={isDark}
          isActive={activeSquare === i}
          flashType={flashSquare?.index === i ? flashSquare.type : null}
          isCollapsing={isCollapsing}
          collapseDelay={getCollapseDelay(i)}
          gameState={gameState}
          onClick={onSquareClick}
        />
      ))}
    </div>
  );
}

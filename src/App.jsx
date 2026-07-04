import { useState } from 'react';
import Board from './Board';
import useGameEngine from './useGameEngine';
import './App.css';

const GRID_SIZES = [3, 5, 7, 9, 11, 13, 15];
const DIFFICULTIES = ['easy', 'normal', 'hard'];

export default function App() {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('simon-theme') !== 'light');
  const [gridSize, setGridSize] = useState(3);
  const [difficulty, setDifficulty] = useState('normal');

  const {
    gameState, activeSquare, flashSquare, boardShake, collapseWave,
    round, highScore, milestone, newBest, timerProgress,
    handleSquareClick, startGame,
  } = useGameEngine(gridSize, difficulty);

  function toggleTheme() {
    setIsDark(d => {
      const next = !d;
      localStorage.setItem('simon-theme', next ? 'dark' : 'light');
      return next;
    });
  }

  const bg = isDark ? '#1A1A2E' : '#F5F5F0';
  const text = isDark ? '#E8E8F0' : '#222233';
  const controlBg = isDark ? '#2A2A3E' : '#E0E0D8';
  const controlBorder = isDark ? '#444466' : '#BBBBAA';

  const stateLabel = {
    idle: 'Press Start to play',
    showing: 'Watch the sequence…',
    input: difficulty === 'hard' ? 'Your turn! (timer running)' : 'Your turn!',
    levelup: '✓ Nice!',
    gameover: `Game over — Round ${round}`,
  }[gameState] || '';

  return (
    <div style={{ minHeight: '100vh', background: bg, color: text, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: 'system-ui, sans-serif', transition: 'background 0.3s, color 0.3s' }}>

      {/* Header */}
      <div style={{ width: '100%', maxWidth: '900px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', boxSizing: 'border-box' }}>
        <button onClick={toggleTheme} style={{ background: controlBg, border: `1px solid ${controlBorder}`, color: text, borderRadius: '8px', padding: '8px 12px', cursor: 'pointer', fontSize: '18px', transition: 'background 0.2s' }}>
          {isDark ? '☀️' : '🌙'}
        </button>

        <h1 style={{ margin: 0, fontSize: 'clamp(1.2rem, 4vw, 1.8rem)', letterSpacing: '0.08em', opacity: 0.9 }}>SIMON</h1>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <select value={difficulty} onChange={e => setDifficulty(e.target.value)}
            style={{ background: controlBg, border: `1px solid ${controlBorder}`, color: text, borderRadius: '8px', padding: '6px 8px', cursor: 'pointer', fontSize: '0.85rem' }}>
            {DIFFICULTIES.map(d => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
          </select>
          <select value={gridSize} onChange={e => setGridSize(Number(e.target.value))}
            style={{ background: controlBg, border: `1px solid ${controlBorder}`, color: text, borderRadius: '8px', padding: '6px 8px', cursor: 'pointer', fontSize: '0.85rem' }}>
            {GRID_SIZES.map(s => <option key={s} value={s}>{s}×{s}</option>)}
          </select>
        </div>
      </div>

      {/* Score */}
      <div style={{ display: 'flex', gap: '40px', alignItems: 'center', marginBottom: '6px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2.8rem', fontWeight: 700, lineHeight: 1 }}>{round}</div>
          <div style={{ fontSize: '0.72rem', opacity: 0.55, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Round</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div className={newBest ? 'hs-pop' : ''} style={{ fontSize: '2rem', fontWeight: 600, lineHeight: 1, color: isDark ? '#FFD700' : '#9A7700' }}>
            {highScore}
            {newBest && <span style={{ fontSize: '0.65rem', marginLeft: '6px', verticalAlign: 'middle' }}>🏆 New Best!</span>}
          </div>
          <div style={{ fontSize: '0.72rem', opacity: 0.55, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Best</div>
        </div>
      </div>

      <div style={{ fontSize: '0.88rem', opacity: 0.65, marginBottom: '10px', minHeight: '1.3em' }}>{stateLabel}</div>

      {/* Board */}
      <div style={{ width: '100%', maxWidth: '900px', padding: '0 12px', boxSizing: 'border-box', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Board
          gridSize={gridSize}
          isDark={isDark}
          activeSquare={activeSquare}
          flashSquare={flashSquare}
          collapseWave={collapseWave}
          gameState={gameState}
          boardShake={boardShake}
          onSquareClick={handleSquareClick}
        />
      </div>

      {/* Hard mode timer bar */}
      {difficulty === 'hard' && gameState === 'input' && (
        <div style={{ width: '100%', maxWidth: '560px', margin: '10px 20px 0', padding: '0 12px', boxSizing: 'border-box' }}>
          <div style={{ height: '7px', background: controlBg, borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${timerProgress * 100}%`,
              background: timerProgress > 0.4 ? '#4FC3F7' : timerProgress > 0.2 ? '#FFB74D' : '#FF5252',
              borderRadius: '4px',
              transition: 'background 0.3s',
            }} />
          </div>
        </div>
      )}

      {/* Start / Restart */}
      <div style={{ margin: '18px 0 28px' }}>
        <button
          onClick={startGame}
          style={{
            background: isDark ? '#5C6BC0' : '#3949AB',
            color: '#fff',
            border: 'none',
            borderRadius: '10px',
            padding: '12px 40px',
            fontSize: '1rem',
            fontWeight: 600,
            cursor: 'pointer',
            letterSpacing: '0.08em',
            boxShadow: isDark ? '0 0 20px rgba(92,107,192,0.4)' : '0 4px 12px rgba(57,73,171,0.3)',
          }}
          onMouseDown={e => e.currentTarget.style.transform = 'scale(0.95)'}
          onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          {gameState === 'idle' || gameState === 'gameover' ? 'Start' : 'Restart'}
        </button>
      </div>

      {/* Milestone overlay */}
      {milestone && (
        <div className="milestone-overlay">
          {milestone}
        </div>
      )}
    </div>
  );
}

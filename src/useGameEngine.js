import { useState, useCallback, useRef, useEffect } from 'react';
import { playRoundTone, playClickTone, playSuccessChime, playFailureSound, resumeCtx } from './audio';

const DIFFICULTY = {
  easy:   { showMs: 900,  gapMs: 400,  timedInput: false, inputMs: 0 },
  normal: { showMs: 600,  gapMs: 300,  timedInput: false, inputMs: 0 },
  hard:   { showMs: 350,  gapMs: 200,  timedInput: true,  inputMs: 4000 },
};

const MILESTONES = { 5: '🔥 On Fire!', 10: '🧠 Memory Master', 15: '⚡ Lightning!', 25: '👑 Legend' };

function randomIndex(size) {
  return Math.floor(Math.random() * size * size);
}

export default function useGameEngine(gridSize, difficulty) {
  const [gameState, setGameState] = useState('idle');
  const [sequence, setSequence] = useState([]);
  const [activeSquare, setActiveSquare] = useState(null);
  const [flashSquare, setFlashSquare] = useState(null);
  const [boardShake, setBoardShake] = useState(false);
  const [collapseWave, setCollapseWave] = useState(null);
  const [round, setRound] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('simon-hs') || 0));
  const [milestone, setMilestone] = useState(null);
  const [newBest, setNewBest] = useState(false);
  const [timerProgress, setTimerProgress] = useState(1);

  const inputIndexRef = useRef(0);
  const timeoutsRef = useRef([]);
  const timerStartRef = useRef(null);
  const rafRef = useRef(null);
  // Keep latest cfg accessible in callbacks without re-creating them
  const cfgRef = useRef(DIFFICULTY[difficulty]);
  cfgRef.current = DIFFICULTY[difficulty];

  const clearTimers = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    cancelAnimationFrame(rafRef.current);
  }, []);

  function addTimeout(fn, ms) {
    const id = setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }

  const startInputTimer = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    timerStartRef.current = performance.now();
    setTimerProgress(1);
    function tick() {
      const elapsed = performance.now() - timerStartRef.current;
      const prog = Math.max(0, 1 - elapsed / cfgRef.current.inputMs);
      setTimerProgress(prog);
      if (prog <= 0) {
        doGameOver(-1);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
  }, []); // eslint-disable-line

  const doGameOver = useCallback((wrongIdx) => {
    clearTimers();
    playFailureSound();
    if (wrongIdx >= 0) setFlashSquare({ index: wrongIdx, type: 'wrong' });
    setBoardShake(true);
    addTimeout(() => setBoardShake(false), 600);
    setCollapseWave(wrongIdx >= 0 ? wrongIdx : null);
    setTimerProgress(0);
    addTimeout(() => {
      setFlashSquare(null);
      setGameState('gameover');
    }, 800);
  }, [clearTimers]);

  const showSequence = useCallback((seq) => {
    setGameState('showing');
    setActiveSquare(null);
    const cfg = cfgRef.current;
    seq.forEach((idx, i) => {
      addTimeout(() => {
        setActiveSquare(idx);
        playRoundTone(seq.length);
        addTimeout(() => {
          setActiveSquare(null);
          if (i === seq.length - 1) {
            addTimeout(() => {
              inputIndexRef.current = 0;
              setGameState('input');
              if (cfgRef.current.timedInput) startInputTimer();
            }, cfg.gapMs);
          }
        }, cfg.showMs);
      }, cfg.gapMs + i * (cfg.showMs + cfg.gapMs));
    });
  }, [startInputTimer]);

  const handleSquareClick = useCallback((idx) => {
    if (gameState !== 'input') return;
    resumeCtx();
    playClickTone();
    const expected = sequence[inputIndexRef.current];
    if (idx !== expected) {
      doGameOver(idx);
      return;
    }
    setFlashSquare({ index: idx, type: 'correct' });
    addTimeout(() => setFlashSquare(null), 250);
    inputIndexRef.current++;
    if (inputIndexRef.current === sequence.length) {
      clearTimers();
      setTimerProgress(1);
      const completedRound = sequence.length;
      if (completedRound > highScore) {
        setHighScore(completedRound);
        localStorage.setItem('simon-hs', completedRound);
        setNewBest(true);
        addTimeout(() => setNewBest(false), 2000);
      }
      if (MILESTONES[completedRound]) {
        setMilestone(MILESTONES[completedRound]);
        addTimeout(() => setMilestone(null), 1800);
      }
      setGameState('levelup');
      playSuccessChime();
      // capture sequence in closure for the timeout
      const nextSeq = [...sequence, randomIndex(gridSize)];
      addTimeout(() => {
        setFlashSquare(null);
        setSequence(nextSeq);
        setRound(nextSeq.length);
        showSequence(nextSeq);
      }, 900);
    }
  }, [gameState, sequence, highScore, gridSize, showSequence, doGameOver, clearTimers]);

  const startGame = useCallback(() => {
    resumeCtx();
    clearTimers();
    setCollapseWave(null);
    setFlashSquare(null);
    setBoardShake(false);
    setTimerProgress(1);
    setMilestone(null);
    setNewBest(false);
    const seq = [randomIndex(gridSize)];
    setSequence(seq);
    setRound(1);
    showSequence(seq);
  }, [gridSize, showSequence, clearTimers]);

  useEffect(() => {
    clearTimers();
    setGameState('idle');
    setSequence([]);
    setRound(0);
    setActiveSquare(null);
    setFlashSquare(null);
    setBoardShake(false);
    setCollapseWave(null);
    setTimerProgress(1);
  }, [gridSize, difficulty]); // eslint-disable-line

  return {
    gameState, sequence, activeSquare, flashSquare, boardShake,
    collapseWave, round, highScore, milestone, newBest, timerProgress,
    handleSquareClick, startGame,
  };
}

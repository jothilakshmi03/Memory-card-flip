import React, { useState, useEffect } from 'react';

const emojis = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'];
const allCards = [...emojis, ...emojis];

const shuffle = (array) => {
  return array
    .map(item => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item);
};

const createCards = () =>
  shuffle(allCards).map((emoji, index) => ({
    id: index,
    emoji,
    flipped: false,
    matched: false,
  }));

export default function App() {
  const [cards, setCards] = useState(createCards());
  const [flippedIds, setFlippedIds] = useState([]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [won, setWon] = useState(false);
  const [disabled, setDisabled] = useState(false);

  // Timer
  useEffect(() => {
    let interval;
    if (running) {
      interval = setInterval(() => setTime(t => t + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [running]);

  // Check win
  useEffect(() => {
    if (cards.every(c => c.matched)) {
      setRunning(false);
      setWon(true);
    }
  }, [cards]);

  const handleFlip = (id) => {
    if (disabled) return;
    if (flippedIds.includes(id)) return;
    if (cards.find(c => c.id === id).matched) return;

    if (!running) setRunning(true);

    const newFlipped = [...flippedIds, id];
    setFlippedIds(newFlipped);
    setCards(prev => prev.map(c => c.id === id ? { ...c, flipped: true } : c));

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      setDisabled(true);
      const [first, second] = newFlipped.map(fid => cards.find(c => c.id === fid));

      if (first.emoji === second.emoji) {
        // Match!
        setCards(prev => prev.map(c =>
          c.id === first.id || c.id === second.id ? { ...c, matched: true } : c
        ));
        setFlippedIds([]);
        setDisabled(false);
      } else {
        // No match - flip back
        setTimeout(() => {
          setCards(prev => prev.map(c =>
            c.id === first.id || c.id === second.id ? { ...c, flipped: false } : c
          ));
          setFlippedIds([]);
          setDisabled(false);
        }, 1000);
      }
    }
  };

  const restart = () => {
    setCards(createCards());
    setFlippedIds([]);
    setMoves(0);
    setTime(0);
    setRunning(false);
    setWon(false);
    setDisabled(false);
  };

  const formatTime = (t) => {
    const m = Math.floor(t / 60).toString().padStart(2, '0');
    const s = (t % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🃏 Memory Card Game!!!</h1>

      {/* Stats */}
      <div style={styles.stats}>
        <div style={styles.statBox}>⏱️ {formatTime(time)}</div>
        <div style={styles.statBox}>🔢 Moves: {moves}</div>
        <button style={styles.restartBtn} onClick={restart}>🔄 Restart</button>
      </div>

      {/* Win Screen */}
      {won && (
        <div style={styles.winBox}>
          <h2>🎉 You Won!</h2>
          <p>Time: {formatTime(time)}</p>
          <p>Moves: {moves}</p>
          <button style={styles.playAgainBtn} onClick={restart}>Play Again</button>
        </div>
      )}

      {/* Card Grid */}
      <div style={styles.grid}>
        {cards.map(card => (
          <div
            key={card.id}
            style={{
              ...styles.card,
              ...(card.flipped || card.matched ? styles.cardFlipped : {}),
              ...(card.matched ? styles.cardMatched : {}),
            }}
            onClick={() => handleFlip(card.id)}
          >
            {card.flipped || card.matched ? (
              <span style={styles.emoji}>{card.emoji}</span>
            ) : (
              <span style={styles.cardBack}>?</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #2f4eda 0%, #16012b 100%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '30px 20px',
    fontFamily: 'Arial, sans-serif',
  },
  title: {
    color: 'white',
    fontSize: '2.5rem',
    marginBottom: '20px',
    textShadow: '0 2px 10px rgba(0,0,0,0.3)',
  },
  stats: {
    display: 'flex',
    gap: '30px',
    alignItems: 'center',
    marginBottom: '30px',
  },
  statBox: {
    background: 'rgba(243, 238, 238, 0.2)',
    color: 'white',
    padding: '10px 20px',
    borderRadius: '10px',
    fontSize: '1.1rem',
    fontWeight: 'bold',
  },
  restartBtn: {
    padding: '10px 20px',
    background: 'white',
    color: '#0a2496',
    border: 'none',
    borderRadius: '10px',
    fontSize: '1rem',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '15px',
    maxWidth: '500px',
  },
  card: {
    width: '100px',
    height: '100px',
    background: 'rgba(255, 255, 255, 0.76)',
    borderRadius: '15px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    border: '3px solid rgba(255,255,255,0.3)',
    transition: 'transform 0.3s ease',
  },
  cardFlipped: {
    background: 'white',
    transform: 'scale(1.05)',
  },
  cardMatched: {
    background: '#d4edda',
    border: '3px solid #0ab833',
    cursor: 'default',
  },
  cardBack: {
    fontSize: '2rem',
    color: 'white',
    fontWeight: 'bold',
  },
  emoji: {
    fontSize: '2.5rem',
  },
  winBox: {
    background: 'white',
    padding: '30px 50px',
    borderRadius: '20px',
    textAlign: 'center',
    marginBottom: '30px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
  },
  playAgainBtn: {
    padding: '12px 30px',
    background: '#03114e',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: '10px',
  },
};
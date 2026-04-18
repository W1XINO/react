import { useState, useEffect, useCallback } from 'react';
import './App.css';

const INITIAL_UPGRADES = [
  { id: 'c1', name: 'Усиленный палец', baseCost: 15, costMultiplier: 1.6, level: 0, type: 'click', valuePerLevel: 1 },
  { id: 'a1', name: 'Авто-бот', baseCost: 50, costMultiplier: 1.5, level: 0, type: 'auto', valuePerLevel: 2 },
  { id: 'c2', name: 'Квантовый клик', baseCost: 500, costMultiplier: 1.7, level: 0, type: 'click', valuePerLevel: 5 },
  { id: 'a2', name: 'Фабрика кликов', baseCost: 1500, costMultiplier: 1.6, level: 0, type: 'auto', valuePerLevel: 15 },
  { id: 'a3', name: 'Нейросеть', baseCost: 10000, costMultiplier: 1.5, level: 0, type: 'auto', valuePerLevel: 100 },
];

const STORAGE_KEY = 'clicker-vadim-save';

export default function App() {
  const [score, setScore] = useState(0);
  const [clickPower, setClickPower] = useState(1);
  const [autoPerSec, setAutoPerSec] = useState(0);
  const [upgrades, setUpgrades] = useState(INITIAL_UPGRADES);
  const [pulse, setPulse] = useState(false);

  // Загрузка сохранения
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setScore(data.score ?? 0);
        setClickPower(data.clickPower ?? 1);
        setAutoPerSec(data.autoPerSec ?? 0);
        setUpgrades(data.upgrades ?? INITIAL_UPGRADES);
      } catch {
        console.warn('Ошибка загрузки сохранения');
      }
    }
  }, []);

  // Автосохранение каждые 2 секунды
  useEffect(() => {
    const timer = setInterval(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ score, clickPower, autoPerSec, upgrades }));
    }, 2000);
    return () => clearInterval(timer);
  }, [score, clickPower, autoPerSec, upgrades]);

  // Плавный авто-кликер (10 обновлений в секунду)
  useEffect(() => {
    if (autoPerSec <= 0) return;
    const interval = setInterval(() => {
      setScore(s => s + autoPerSec / 10);
    }, 100);
    return () => clearInterval(interval);
  }, [autoPerSec]);

  const getCost = useCallback((u) => Math.floor(u.baseCost * Math.pow(u.costMultiplier, u.level)), []);

  const handleClick = useCallback(() => {
    setScore(s => s + clickPower);
    setPulse(true);
    setTimeout(() => setPulse(false), 150);
  }, [clickPower]);

  const buyUpgrade = useCallback((id) => {
    setUpgrades(prev => {
      const upgrade = prev.find(u => u.id === id);
      if (!upgrade) return prev;

      const cost = getCost(upgrade);
      if (score < cost) return prev;

      setScore(s => s - cost);
      if (upgrade.type === 'click') setClickPower(p => p + upgrade.valuePerLevel);
      else setAutoPerSec(a => a + upgrade.valuePerLevel);

      return prev.map(u => u.id === id ? { ...u, level: u.level + 1 } : u);
    });
  }, [score, getCost]);

  return (
    <div className="container">
      <div className={`score ${pulse ? 'bump' : ''}`}>{Math.floor(score).toLocaleString()}</div>
      <div className="stats">
        <span>👆 +{clickPower} за клик</span>
        <span>⚡ +{autoPerSec}/сек</span>
      </div>

      <button className="click-btn" onClick={handleClick} aria-label="Кликнуть">💎</button>

      <div className="upgrades">
        {upgrades.map(u => {
          const cost = getCost(u);
          const canBuy = score >= cost;
          return (
            <div key={u.id} className="upgrade">
              <div className="upgrade-info">
                <h3>{u.name} <span style={{ opacity: 0.6 }}>(Ур. {u.level})</span></h3>
                <p>+{u.valuePerLevel} {u.type === 'click' ? '/клик' : '/сек'}</p>
              </div>
              <button className="buy-btn" disabled={!canBuy} onClick={() => buyUpgrade(u.id)}>
                {cost.toLocaleString()} 💰
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
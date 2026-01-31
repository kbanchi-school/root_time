
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FIXED_MAP, CELL_SIZE } from './constants';
import { Point, GameState } from './types';
import PathLines from './components/PathLines';
import { solveOptimalPath } from './services/algo';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    playerPos: { ...FIXED_MAP.start },
    visitedPath: [{ ...FIXED_MAP.start }],
    collectedCoins: 0,
    totalCoins: FIXED_MAP.coins.length,
    isFinished: false,
    moves: 0,
    showHint: false,
  });

  const optimalPath = useMemo(() => solveOptimalPath(FIXED_MAP), []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameState.isFinished) return;

    // Shift + Q for secret hint toggle
    if (e.shiftKey && e.code === 'KeyQ') {
      setGameState(prev => ({ ...prev, showHint: !prev.showHint }));
      return;
    }

    const { x, y } = gameState.playerPos;
    let nx = x;
    let ny = y;

    switch (e.key) {
      case 'ArrowUp': ny--; break;
      case 'ArrowDown': ny++; break;
      case 'ArrowLeft': nx--; break;
      case 'ArrowRight': nx++; break;
      default: return;
    }

    // Boundary & Wall check
    if (
      nx >= 0 && nx < FIXED_MAP.grid[0].length &&
      ny >= 0 && ny < FIXED_MAP.grid.length &&
      FIXED_MAP.grid[ny][nx] === 0
    ) {
      const newPos = { x: nx, y: ny };
      setGameState(prev => {
        const isCoin = FIXED_MAP.coins.some(c => c.x === nx && c.y === ny);
        
        // Check if this specific coin position has been reached for the first time
        const alreadyVisited = prev.visitedPath.some(p => p.x === nx && p.y === ny);
        const alreadyCollected = prev.visitedPath.some(p => {
          return FIXED_MAP.coins.some(c => c.x === nx && c.y === ny && p.x === nx && p.y === ny);
        });

        const updatedCoins = isCoin && !alreadyCollected ? prev.collectedCoins + 1 : prev.collectedCoins;
        const reachedGoal = nx === FIXED_MAP.goal.x && ny === FIXED_MAP.goal.y;
        const canFinish = reachedGoal && updatedCoins === prev.totalCoins;

        return {
          ...prev,
          playerPos: newPos,
          visitedPath: [...prev.visitedPath, newPos],
          moves: prev.moves + 1,
          collectedCoins: updatedCoins,
          isFinished: canFinish
        };
      });
    }
  }, [gameState]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const resetGame = () => {
    setGameState({
      playerPos: { ...FIXED_MAP.start },
      visitedPath: [{ ...FIXED_MAP.start }],
      collectedCoins: 0,
      totalCoins: FIXED_MAP.coins.length,
      isFinished: false,
      moves: 0,
      showHint: false,
    });
  };

  return (
    <div className="min-h-screen bg-orange-50 flex flex-col items-center py-8 px-4">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold text-orange-600 mb-2 drop-shadow-sm">るーとたいむ</h1>
        <p className="text-orange-400 font-medium">最短経路を考えて、コインをすべて集めてゴールしよう！</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start max-w-6xl w-full justify-center">
        {/* Game Board Container */}
        <div className="relative bg-white p-4 rounded-2xl shadow-xl border-4 border-orange-200">
          <div 
            className="relative grid bg-orange-100" 
            style={{ 
              gridTemplateColumns: `repeat(${FIXED_MAP.grid[0].length}, ${CELL_SIZE}px)`,
              gridTemplateRows: `repeat(${FIXED_MAP.grid.length}, ${CELL_SIZE}px)`
            }}
          >
            {/* Grid Cells */}
            {FIXED_MAP.grid.map((row, y) => 
              row.map((cell, x) => {
                const isStart = x === FIXED_MAP.start.x && y === FIXED_MAP.start.y;
                const isGoal = x === FIXED_MAP.goal.x && y === FIXED_MAP.goal.y;
                const isCoin = FIXED_MAP.coins.some(c => c.x === x && c.y === y);
                const isWall = cell === 1;
                const visitOrder = gameState.visitedPath.findIndex(p => p.x === x && p.y === y);

                return (
                  <div 
                    key={`${x}-${y}`} 
                    className={`
                      relative flex items-center justify-center text-xs font-bold
                      ${isWall ? 'bg-orange-300' : 'bg-white'}
                      border border-orange-50
                    `}
                    style={{ width: CELL_SIZE, height: CELL_SIZE }}
                  >
                    {isStart && <span className="z-10 text-xl">🏠</span>}
                    {isGoal && <span className="z-10 text-xl">🏁</span>}
                    {isCoin && (
                      <span className={`z-10 text-xl transition-transform ${gameState.visitedPath.some(p => p.x === x && p.y === y) ? 'opacity-20 scale-50' : ''}`}>
                        🪙
                      </span>
                    )}
                    {visitOrder !== -1 && !isStart && !isGoal && (
                      <span className="absolute top-0.5 right-0.5 text-[10px] text-red-500 z-10">
                        {visitOrder}
                      </span>
                    )}
                  </div>
                );
              })
            )}

            {/* Path Overlays */}
            {gameState.showHint && (
              <PathLines path={optimalPath} color="#F97316" isHint={true} />
            )}
            <PathLines path={gameState.visitedPath} color="#EF4444" />

            {/* Player Character */}
            <div 
              className="absolute z-30 flex items-center justify-center transition-all duration-150 ease-out"
              style={{
                width: CELL_SIZE,
                height: CELL_SIZE,
                left: gameState.playerPos.x * CELL_SIZE,
                top: gameState.playerPos.y * CELL_SIZE,
              }}
            >
              <div className="text-2xl animate-bounce">🏃‍♂️</div>
            </div>
          </div>
        </div>

        {/* Sidebar Status */}
        <div className="flex-1 min-w-[300px] flex flex-col gap-4">
          <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-orange-100">
            <h2 className="text-xl font-bold text-orange-700 mb-4 flex items-center gap-2">
              <span className="text-2xl">📊</span> ステータス
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-orange-50 p-3 rounded-xl">
                <span className="text-orange-600 font-bold">歩数</span>
                <span className="text-2xl font-black text-orange-800">{gameState.moves}</span>
              </div>
              <div className="flex justify-between items-center bg-orange-50 p-3 rounded-xl">
                <span className="text-orange-600 font-bold">コイン</span>
                <div className="flex items-center gap-1">
                  <span className="text-2xl font-black text-orange-800">{gameState.collectedCoins}</span>
                  <span className="text-orange-400 font-bold">/ {gameState.totalCoins}</span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-sm font-bold text-orange-400 uppercase tracking-wider mb-2">あそびかた</h3>
              <ul className="text-sm text-orange-700 space-y-1">
                <li>• 矢印キーでキャラクターを移動</li>
                <li>• すべてのコインを集めてからゴールへ</li>
                <li>• 赤い線はあなたの通った道</li>
                <li>• 数字は通った順番</li>
              </ul>
            </div>

            <button 
              onClick={resetGame}
              className="w-full mt-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-md transition-all active:scale-95"
            >
              最初からやり直す
            </button>
          </div>

          {gameState.isFinished && (
            <div className="bg-green-100 p-6 rounded-2xl shadow-lg border-2 border-green-300 animate-in fade-in zoom-in duration-300">
              <h2 className="text-2xl font-black text-green-700 mb-2">🎉 クリア！ 🎉</h2>
              <p className="text-green-800">
                おめでとうございます！<br />
                {gameState.moves}歩でゴールしました。
              </p>
              <p className="mt-2 text-sm text-green-600">
                さらに短い経路が見つかるかな？
              </p>
            </div>
          )}
        </div>
      </div>

      <footer className="mt-auto py-8 text-orange-300 text-sm">
        &copy; 2024 るーとたいむ - Route Thinking Web App
      </footer>
    </div>
  );
};

export default App;

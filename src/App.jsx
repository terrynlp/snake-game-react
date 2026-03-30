import { useState, useEffect, useCallback, useRef } from 'react'
import './App.css'

const GRID_SIZE = 20
const CELL_SIZE = 20
const INITIAL_SPEED = 150

const DIRECTIONS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 }
}

function App() {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }])
  const [food, setFood] = useState({ x: 15, y: 15 })
  const [direction, setDirection] = useState(DIRECTIONS.RIGHT)
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const gameLoopRef = useRef(null)
  const directionRef = useRef(direction)

  directionRef.current = direction

  const generateFood = useCallback((currentSnake) => {
    let newFood
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      }
    } while (currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y))
    return newFood
  }, [])

  const resetGame = () => {
    const initialSnake = [{ x: 10, y: 10 }]
    setSnake(initialSnake)
    setFood(generateFood(initialSnake))
    setDirection(DIRECTIONS.RIGHT)
    setGameOver(false)
    setScore(0)
    setIsPlaying(true)
  }

  const checkCollision = (head, snakeBody) => {
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      return true
    }
    return snakeBody.some(segment => segment.x === head.x && segment.y === head.y)
  }

  const moveSnake = useCallback(() => {
    if (gameOver || !isPlaying) return

    setSnake(currentSnake => {
      const newSnake = [...currentSnake]
      const head = { ...newSnake[0] }
      head.x += directionRef.current.x
      head.y += directionRef.current.y

      if (checkCollision(head, newSnake)) {
        setGameOver(true)
        setIsPlaying(false)
        return currentSnake
      }

      newSnake.unshift(head)

      if (head.x === food.x && head.y === food.y) {
        setScore(s => s + 10)
        setFood(generateFood(newSnake))
      } else {
        newSnake.pop()
      }

      return newSnake
    })
  }, [food, gameOver, isPlaying, generateFood])

  useEffect(() => {
    if (isPlaying && !gameOver) {
      gameLoopRef.current = setInterval(moveSnake, INITIAL_SPEED)
    }
    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current)
      }
    }
  }, [isPlaying, gameOver, moveSnake])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isPlaying && !gameOver && e.key === ' ') {
        setIsPlaying(true)
        return
      }

      if (gameOver && e.key === ' ') {
        resetGame()
        return
      }

      switch (e.key) {
        case 'ArrowUp':
          if (directionRef.current !== DIRECTIONS.DOWN) {
            setDirection(DIRECTIONS.UP)
          }
          break
        case 'ArrowDown':
          if (directionRef.current !== DIRECTIONS.UP) {
            setDirection(DIRECTIONS.DOWN)
          }
          break
        case 'ArrowLeft':
          if (directionRef.current !== DIRECTIONS.RIGHT) {
            setDirection(DIRECTIONS.LEFT)
          }
          break
        case 'ArrowRight':
          if (directionRef.current !== DIRECTIONS.LEFT) {
            setDirection(DIRECTIONS.RIGHT)
          }
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [gameOver, isPlaying])

  return (
    <div className="game-container">
      <h1>🐍 贪吃蛇游戏</h1>
      <div className="score-board">
        <span className="score-label">得分</span>
        <span className="score-value">{score}</span>
      </div>
      
      <div 
        className="game-board"
        style={{
          width: GRID_SIZE * CELL_SIZE,
          height: GRID_SIZE * CELL_SIZE
        }}
      >
        {snake.map((segment, index) => (
          <div
            key={index}
            className={`snake-segment ${index === 0 ? 'snake-head' : ''}`}
            style={{
              left: segment.x * CELL_SIZE,
              top: segment.y * CELL_SIZE,
              width: CELL_SIZE,
              height: CELL_SIZE
            }}
          />
        ))}
        
        <div
          className="food"
          style={{
            left: food.x * CELL_SIZE,
            top: food.y * CELL_SIZE,
            width: CELL_SIZE,
            height: CELL_SIZE
          }}
        />

        {!isPlaying && !gameOver && (
          <div className="overlay">
            <div className="message">
              <p>按空格键开始游戏</p>
              <p className="hint">使用方向键控制蛇的移动</p>
            </div>
          </div>
        )}

        {gameOver && (
          <div className="overlay">
            <div className="message">
              <h2>游戏结束</h2>
              <p>最终得分: {score}</p>
              <p className="hint">按空格键重新开始</p>
            </div>
          </div>
        )}
      </div>

      <div className="controls">
        <p>
          使用方向键 <span className="key">↑</span> <span className="key">↓</span> <span className="key">←</span> <span className="key">→</span> 控制蛇的移动
        </p>
      </div>
    </div>
  )
}

export default App

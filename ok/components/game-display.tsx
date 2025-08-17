"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

interface GameDisplayProps {
  gameState: any
}

export function GameDisplay({ gameState }: GameDisplayProps) {
  const [animatingCell, setAnimatingCell] = useState<string | null>(null)
  const [lastHit, setLastHit] = useState<{ row: number; col: number; type: string } | null>(null)

  // Generate grid coordinates (A-N, 1-14)
  const columns = "ABCDEFGHIJKLMN".split("")
  const rows = Array.from({ length: 14 }, (_, i) => i + 1)

  const getCellClass = (row: number, col: number) => {
    const cell = gameState.grid[row]?.[col]
    let baseClass =
      "w-8 h-8 border-2 border-blue-300 grid-cell cursor-pointer flex items-center justify-center text-xs font-bold relative overflow-hidden transition-all duration-500"

    if (cell === "miss") baseClass += " hit-miss animate-pulse"
    else if (cell === "near") baseClass += " hit-near"
    else if (cell === "partial") baseClass += " hit-partial"
    else if (cell === "destroy") baseClass += " hit-destroy"
    else
      baseClass += " bg-gradient-to-br from-blue-100 to-blue-200 hover:from-blue-200 hover:to-blue-300 hover:scale-105"

    // Add special animation for recent hits
    if (lastHit && lastHit.row === row && lastHit.col === col) {
      baseClass += " animate-bounce"
    }

    return baseClass
  }

  const getCellContent = (row: number, col: number) => {
    const cell = gameState.grid[row]?.[col]
    if (cell === "miss") return "💧"
    if (cell === "near") return "🌊"
    if (cell === "partial") return "💥"
    if (cell === "destroy") return "🔥"
    return ""
  }

  const getTeamColor = (index: number) => {
    const colors = ["bg-blue-500", "bg-red-500", "bg-green-500", "bg-yellow-500"]
    return colors[index] || "bg-gray-500"
  }

  const getTeamIcon = (index: number) => {
    const icons = ["🚢", "⛵", "🛥️", "🚤"]
    return icons[index] || "🚢"
  }

  const getTeamCardClass = (index: number) => {
    let baseClass = "p-4 min-w-[200px] team-card transition-all duration-500"
    if (gameState.currentTurn === index) {
      baseClass += " ring-4 ring-yellow-400 ring-opacity-75 shadow-lg transform scale-105"
    }
    return baseClass
  }

  const getEnergyBarColor = (energy: number) => {
    if (energy > 75) return "bg-green-500"
    if (energy > 50) return "bg-yellow-500"
    if (energy > 25) return "bg-orange-500"
    return "bg-red-500"
  }

  // Track hit animations
  useEffect(() => {
    // This would be triggered by game state changes
    const latestMessage = gameState.newsMessages[gameState.newsMessages.length - 1]
    if (latestMessage && latestMessage.includes("ضربة في")) {
      // Extract coordinates and animate
      const coordMatch = latestMessage.match(/([A-N]\d+)/)
      if (coordMatch) {
        const coord = coordMatch[1]
        const col = coord.charAt(0).charCodeAt(0) - 65
        const row = Number.parseInt(coord.slice(1)) - 1
        setLastHit({ row, col, type: gameState.grid[row]?.[col] || "miss" })

        // Clear animation after 3 seconds
        setTimeout(() => setLastHit(null), 3000)
      }
    }
  }, [gameState.newsMessages, gameState.grid])

  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-blue-50 to-blue-100 relative overflow-hidden">
      {/* Enhanced Animated Water Background with 3D effect */}
      <div className="absolute inset-0 opacity-15">
        <div className="wave-animation absolute top-10 left-10 text-blue-400 text-4xl ocean-shimmer">🌊</div>
        <div
          className="wave-animation absolute top-20 right-20 text-blue-300 text-3xl ocean-shimmer"
          style={{ animationDelay: "1s" }}
        >
          🌊
        </div>
        <div
          className="wave-animation absolute bottom-20 left-1/4 text-blue-400 text-5xl ocean-shimmer"
          style={{ animationDelay: "2s" }}
        >
          🌊
        </div>
        <div
          className="wave-animation absolute bottom-10 right-1/3 text-blue-300 text-4xl ocean-shimmer"
          style={{ animationDelay: "0.5s" }}
        >
          🌊
        </div>
        <div
          className="wave-animation absolute top-1/2 left-1/2 text-blue-500 text-6xl ocean-shimmer"
          style={{ animationDelay: "1.5s" }}
        >
          🌊
        </div>
        <div
          className="wave-animation absolute top-1/3 left-1/6 text-blue-400 text-3xl ocean-shimmer"
          style={{ animationDelay: "2.5s" }}
        >
          🌊
        </div>
        <div
          className="wave-animation absolute bottom-1/3 right-1/6 text-blue-300 text-4xl ocean-shimmer"
          style={{ animationDelay: "3s" }}
        >
          🌊
        </div>
      </div>

      {/* Professional Header with enhanced styling */}
      <div className="relative z-10 p-6 text-center bg-gradient-to-r from-blue-600/10 to-blue-800/10 backdrop-blur-sm border-b-2 border-blue-200 shadow-lg">
        <div className="flex items-center justify-center gap-4 mb-4">
          <div className="text-5xl animate-pulse">⚓</div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent drop-shadow-lg">
            المعركة البحرية
          </h1>
          <div className="text-5xl animate-pulse" style={{ animationDelay: "0.5s" }}>
            ⚓
          </div>
        </div>
        {gameState.campName && (
          <p className="text-xl text-blue-700 font-medium bg-white/50 rounded-full px-6 py-2 inline-block shadow-md">
            {gameState.campName}
          </p>
        )}
      </div>

      {/* Teams and Grid - Enhanced layout for 4 teams */}
      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="flex flex-col items-center gap-6 max-w-7xl w-full">
          {/* Top Teams Row */}
          <div className="flex justify-center gap-8 w-full">
            {gameState.teams.slice(0, 2).map((team: any, index: number) => (
              <Card key={index} className={getTeamCardClass(index)}>
                <div className="text-center space-y-3">
                  <div className="text-3xl animate-bounce" style={{ animationDelay: `${index * 0.2}s` }}>
                    {getTeamIcon(index)}
                  </div>
                  <h3 className="font-bold text-lg text-primary">{team.name}</h3>
                  <div className="relative">
                    <Progress
                      value={team.energy || 0}
                      className="w-full h-4 bg-gray-200 rounded-full overflow-hidden shadow-inner"
                    />
                    <div
                      className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ${getEnergyBarColor(team.energy || 0)}`}
                      style={{ width: `${team.energy || 0}%` }}
                    />
                  </div>
                  <p className="text-sm font-bold text-blue-700">الطاقة: {team.energy || 0}%</p>
                  {gameState.currentTurn === index && (
                    <div className="text-xs bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full font-bold animate-pulse">
                      الدور الحالي
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>

          {/* Enhanced Game Grid with professional styling */}
          <Card className="p-6 bg-white/95 backdrop-blur-sm shadow-2xl border-4 border-blue-300 rounded-xl">
            <div className="grid grid-cols-15 gap-1 text-center">
              {/* Column headers */}
              <div></div>
              {columns.map((col) => (
                <div
                  key={col}
                  className="w-8 h-8 flex items-center justify-center font-bold text-blue-700 text-lg bg-blue-100 rounded-md shadow-sm"
                >
                  {col}
                </div>
              ))}

              {/* Grid rows */}
              {rows.map((row) => (
                <div key={row} className="contents">
                  {/* Row header */}
                  <div className="w-8 h-8 flex items-center justify-center font-bold text-blue-700 text-lg bg-blue-100 rounded-md shadow-sm">
                    {row}
                  </div>
                  {/* Grid cells */}
                  {columns.map((col, colIndex) => (
                    <div key={`${row}-${col}`} className={getCellClass(row - 1, colIndex)}>
                      {getCellContent(row - 1, colIndex)}
                      {lastHit && lastHit.row === row - 1 && lastHit.col === colIndex && (
                        <div className="absolute inset-0 bg-white/30 rounded-full animate-ping" />
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </Card>

          {/* Bottom Teams Row */}
          <div className="flex justify-center gap-8 w-full">
            {gameState.teams.slice(2, 4).map((team: any, index: number) => (
              <Card key={index + 2} className={getTeamCardClass(index + 2)}>
                <div className="text-center space-y-3">
                  <div className="text-3xl animate-bounce" style={{ animationDelay: `${(index + 2) * 0.2}s` }}>
                    {getTeamIcon(index + 2)}
                  </div>
                  <h3 className="font-bold text-lg text-primary">{team.name}</h3>
                  <div className="relative">
                    <Progress
                      value={team.energy || 0}
                      className="w-full h-4 bg-gray-200 rounded-full overflow-hidden shadow-inner"
                    />
                    <div
                      className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ${getEnergyBarColor(team.energy || 0)}`}
                      style={{ width: `${team.energy || 0}%` }}
                    />
                  </div>
                  <p className="text-sm font-bold text-blue-700">الطاقة: {team.energy || 0}%</p>
                  {gameState.currentTurn === index + 2 && (
                    <div className="text-xs bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full font-bold animate-pulse">
                      الدور الحالي
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Enhanced News Ticker with professional styling */}
      <div className="relative z-10 bg-gradient-to-r from-blue-700 to-blue-900 text-white p-4 shadow-2xl border-t-4 border-blue-300">
        <div className="flex items-center gap-4">
          <div className="text-2xl animate-pulse">📢</div>
          <div className="flex-1 overflow-hidden bg-blue-800/50 rounded-full px-4 py-2">
            <div className="animate-marquee whitespace-nowrap text-lg font-medium">
              {gameState.newsMessages.length > 0
                ? gameState.newsMessages[gameState.newsMessages.length - 1]
                : "🌊 مرحباً بكم في المعركة البحرية - لعبة تربوية ترفيهية للمخيمات الصيفية 🌊"}
            </div>
          </div>
          <div className="text-2xl animate-pulse" style={{ animationDelay: "1s" }}>
            📻
          </div>
        </div>
      </div>
    </div>
  )
}

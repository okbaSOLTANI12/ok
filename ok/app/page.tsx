"use client"

import { useState } from "react"
import { GameDisplay } from "@/components/game-display"
import { AdminPanel } from "@/components/admin-panel"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function NavalBattleGame() {
  const [currentView, setCurrentView] = useState<"menu" | "display" | "admin">("menu")
  const [gameState, setGameState] = useState({
    campName: "",
    campLogo: "",
    teams: [
      { name: "الفريق الأزرق", color: "blue", energy: 100, ships: [] },
      { name: "الفريق الأحمر", color: "red", energy: 100, ships: [] },
      { name: "الفريق الأخضر", color: "green", energy: 100, ships: [] },
      { name: "الفريق الأصفر", color: "yellow", energy: 100, ships: [] },
    ],
    grid: Array(14)
      .fill(null)
      .map(() => Array(14).fill(null)),
    ships: {
      0: [
        { row: 2, col: 3, size: 3, direction: "horizontal", hits: [] },
        { row: 5, col: 1, size: 2, direction: "vertical", hits: [] },
        { row: 8, col: 5, size: 1, direction: "horizontal", hits: [] },
      ],
      1: [
        { row: 8, col: 7, size: 3, direction: "vertical", hits: [] },
        { row: 1, col: 10, size: 2, direction: "horizontal", hits: [] },
        { row: 11, col: 12, size: 1, direction: "horizontal", hits: [] },
      ],
      2: [
        { row: 10, col: 2, size: 3, direction: "horizontal", hits: [] },
        { row: 3, col: 12, size: 2, direction: "vertical", hits: [] },
        { row: 6, col: 8, size: 1, direction: "horizontal", hits: [] },
      ],
      3: [
        { row: 6, col: 9, size: 3, direction: "vertical", hits: [] },
        { row: 12, col: 5, size: 2, direction: "horizontal", hits: [] },
        { row: 1, col: 1, size: 1, direction: "horizontal", hits: [] },
      ],
    },
    currentTurn: 0,
    gameStarted: false,
    newsMessages: [],
    voiceSettings: {
      voice: "male", // male, female, robotic
      speed: "normal", // slow, normal, fast
    },
  })

  const handleGameStateUpdate = (newState: any) => {
    setGameState((prev) => ({ ...prev, ...newState }))
  }

  if (currentView === "menu") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-700 to-cyan-500 flex items-center justify-center relative overflow-hidden">
        {/* Enhanced animated background */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 text-white text-6xl animate-bounce">⚓</div>
          <div
            className="absolute top-20 right-20 text-blue-200 text-4xl animate-pulse"
            style={{ animationDelay: "1s" }}
          >
            🌊
          </div>
          <div
            className="absolute bottom-20 left-1/4 text-white text-5xl animate-bounce"
            style={{ animationDelay: "2s" }}
          >
            🚢
          </div>
          <div
            className="absolute bottom-10 right-1/3 text-blue-200 text-6xl animate-pulse"
            style={{ animationDelay: "0.5s" }}
          >
            🌊
          </div>
          <div
            className="absolute top-1/2 left-1/2 text-white text-4xl animate-bounce"
            style={{ animationDelay: "1.5s" }}
          >
            ⛵
          </div>
        </div>

        <Card className="p-12 max-w-lg w-full bg-white/95 backdrop-blur-sm shadow-2xl border-4 border-blue-300 rounded-2xl relative z-10">
          <div className="text-center space-y-8">
            <div className="space-y-4">
              <div className="text-8xl mb-6 animate-pulse">⚓</div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent drop-shadow-lg">
                المعركة البحرية
              </h1>
              <p className="text-blue-700 text-xl font-medium">لعبة تربوية ترفيهية للمخيمات الصيفية</p>
              <div className="flex items-center justify-center gap-4 text-3xl">
                <span className="animate-bounce">🚢</span>
                <span className="animate-pulse">⚔️</span>
                <span className="animate-bounce" style={{ animationDelay: "0.5s" }}>
                  ⛵
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <Button
                onClick={() => setCurrentView("display")}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-300"
                size="lg"
              >
                <span className="text-xl">🎮 عرض اللعبة للمشاركين</span>
              </Button>
              <Button
                onClick={() => setCurrentView("admin")}
                variant="outline"
                className="w-full bg-white/80 border-3 border-blue-400 text-blue-700 hover:bg-blue-50 font-bold py-4 px-8 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-300"
                size="lg"
              >
                <span className="text-xl">🔐 دخول المشرف</span>
              </Button>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  if (currentView === "display") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 relative">
        <Button
          onClick={() => setCurrentView("menu")}
          className="absolute top-4 left-4 z-50 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-3 shadow-lg"
        >
          ← العودة للقائمة
        </Button>
        <GameDisplay gameState={gameState} />
      </div>
    )
  }

  if (currentView === "admin") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
        <div className="flex h-screen">
          {/* Admin Panel - Left Side */}
          <div className="w-1/3 border-r-2 border-blue-200 bg-white/90 backdrop-blur-sm shadow-lg relative">
            <Button
              onClick={() => setCurrentView("menu")}
              className="absolute top-4 right-4 z-50 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2 shadow-lg text-sm"
            >
              ← القائمة
            </Button>
            <AdminPanel gameState={gameState} onGameStateUpdate={handleGameStateUpdate} />
          </div>

          {/* Game Display - Right Side */}
          <div className="flex-1">
            <GameDisplay gameState={gameState} />
          </div>
        </div>
      </div>
    )
  }

  return null
}

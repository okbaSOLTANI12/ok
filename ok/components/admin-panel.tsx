"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface AdminPanelProps {
  gameState: any
  onGameStateUpdate: (newState: any) => void
}

export function AdminPanel({ gameState, onGameStateUpdate }: AdminPanelProps) {
  const [coordinates, setCoordinates] = useState("")
  const [newsMessage, setNewsMessage] = useState("")
  const [attackingTeam, setAttackingTeam] = useState("0")
  const [targetTeam, setTargetTeam] = useState("1")
  const [password, setPassword] = useState("")
  const [isAuthenticated, setIsAuthenticated] = useState(true)
  const [editingShip, setEditingShip] = useState<{ teamIndex: number; shipIndex: number } | null>(null)
  const [shipEditForm, setShipEditForm] = useState({ row: 0, col: 0, direction: "horizontal" })

  const calculateHitType = (row: number, col: number, teamIndex: number) => {
    const ships = gameState.ships[teamIndex] || []
    let minDistance = Number.POSITIVE_INFINITY
    let hitShip = null
    let isDirectHit = false

    for (const ship of ships) {
      for (let i = 0; i < ship.size; i++) {
        const shipRow = ship.direction === "horizontal" ? ship.row : ship.row + i
        const shipCol = ship.direction === "horizontal" ? ship.col + i : ship.col

        if (row === shipRow && col === shipCol) {
          isDirectHit = true
          hitShip = ship
          ship.hits.push({ row, col })

          if (ship.hits.length === ship.size) {
            return "destroy"
          } else {
            return "partial"
          }
        }

        const distance = Math.abs(row - shipRow) + Math.abs(col - shipCol)
        minDistance = Math.min(minDistance, distance)
      }
    }

    if (minDistance === 1) {
      return "near"
    } else if (minDistance <= 2) {
      return "near"
    } else {
      return "miss"
    }
  }

  const handleCoordinateHit = () => {
    if (!coordinates || !attackingTeam || !targetTeam) return

    const col = coordinates.charAt(0).toUpperCase().charCodeAt(0) - 65
    const row = Number.parseInt(coordinates.slice(1)) - 1

    if (row >= 0 && row < 14 && col >= 0 && col < 14) {
      const hitType = calculateHitType(row, col, Number.parseInt(targetTeam))

      const newGrid = [...gameState.grid]
      newGrid[row][col] = hitType

      const teams = [...gameState.teams]
      let energyLoss = 0

      switch (hitType) {
        case "near":
          energyLoss = 5
          break
        case "partial":
          energyLoss = 15
          break
        case "destroy":
          energyLoss = 25
          break
        default:
          energyLoss = 0
      }

      teams[Number.parseInt(targetTeam)].energy = Math.max(0, teams[Number.parseInt(targetTeam)].energy - energyLoss)

      const attackingTeamName = teams[Number.parseInt(attackingTeam)].name
      const targetTeamName = teams[Number.parseInt(targetTeam)].name
      const announcement = `${attackingTeamName} يضرب ${targetTeamName} في ${coordinates} - ${getHitTypeText(hitType)}`

      onGameStateUpdate({
        grid: newGrid,
        teams,
        ships: gameState.ships,
        newsMessages: [...gameState.newsMessages, announcement],
        currentTurn:
          hitType === "partial" || hitType === "destroy" ? Number.parseInt(attackingTeam) : Number.parseInt(targetTeam),
      })

      playHitSound(hitType)
      speakArabic(announcement)

      setCoordinates("")
    }
  }

  const playHitSound = (hitType: string) => {
    console.log(`[v0] Playing ${hitType} sound effect`)
  }

  const getHitTypeText = (type: string) => {
    switch (type) {
      case "miss":
        return "ضربة بعيدة"
      case "near":
        return "ضربة قريبة"
      case "partial":
        return "ضربة جزئية"
      case "destroy":
        return "تدمير كامل"
      default:
        return "ضربة"
    }
  }

  const speakArabic = (text: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = "ar-SA"

      switch (gameState.voiceSettings.voice) {
        case "female":
          utterance.pitch = 1.2
          break
        case "robotic":
          utterance.pitch = 0.8
          utterance.rate = 0.6
          break
        default:
          utterance.pitch = 0.9
      }

      switch (gameState.voiceSettings.speed) {
        case "slow":
          utterance.rate = 0.6
          break
        case "fast":
          utterance.rate = 1.2
          break
        default:
          utterance.rate = 0.8
      }

      speechSynthesis.speak(utterance)
    }
  }

  const handleNewsMessage = () => {
    if (!newsMessage) return

    onGameStateUpdate({
      newsMessages: [...gameState.newsMessages, newsMessage],
    })

    speakArabic(newsMessage)
    setNewsMessage("")
  }

  const handleShipPlacement = (teamIndex: number, shipIndex: number, row: number, col: number, direction: string) => {
    const newShips = { ...gameState.ships }
    if (!newShips[teamIndex]) newShips[teamIndex] = []

    newShips[teamIndex][shipIndex] = {
      ...newShips[teamIndex][shipIndex],
      row,
      col,
      direction,
      hits: [],
    }

    onGameStateUpdate({ ships: newShips })
  }

  const handleShipEdit = (teamIndex: number, shipIndex: number) => {
    const ship = gameState.ships[teamIndex][shipIndex]
    setShipEditForm({ row: ship.row, col: ship.col, direction: ship.direction })
    setEditingShip({ teamIndex, shipIndex })
  }

  const handleShipUpdate = () => {
    if (!editingShip) return

    const newShips = { ...gameState.ships }
    const ship = newShips[editingShip.teamIndex][editingShip.shipIndex]

    newShips[editingShip.teamIndex][editingShip.shipIndex] = {
      ...ship,
      row: shipEditForm.row,
      col: shipEditForm.col,
      direction: shipEditForm.direction,
      hits: [],
    }

    onGameStateUpdate({ ships: newShips })
    setEditingShip(null)
  }

  if (!isAuthenticated) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <Card className="w-full max-w-md team-card">
          <CardHeader>
            <CardTitle className="text-center text-primary">🔐 دخول المشرف</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="password">كلمة المرور</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="أدخل كلمة المرور"
                className="border-2"
              />
            </div>
            <Button onClick={() => setIsAuthenticated(password === "admin123")} className="w-full btn-professional">
              دخول
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="h-full bg-gradient-to-b from-white to-blue-50 p-4 overflow-y-auto">
      <div className="space-y-6">
        <div className="text-center bg-gradient-to-r from-blue-600 to-blue-800 text-white p-4 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold mb-2">🎮 لوحة التحكم</h2>
          <p className="text-sm opacity-90">واجهة إدارية سرية للمشرف</p>
        </div>

        <Tabs defaultValue="setup" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-blue-100">
            <TabsTrigger
              value="setup"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-xs"
            >
              الإعداد
            </TabsTrigger>
            <TabsTrigger
              value="ships"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-xs"
            >
              السفن
            </TabsTrigger>
            <TabsTrigger
              value="game"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-xs"
            >
              اللعبة
            </TabsTrigger>
            <TabsTrigger
              value="news"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-xs"
            >
              الأخبار
            </TabsTrigger>
          </TabsList>

          <TabsContent value="setup" className="space-y-4">
            <Card className="team-card">
              <CardHeader>
                <CardTitle className="text-primary">⚙️ إعداد المخيم</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="campName">اسم المخيم</Label>
                  <Input
                    id="campName"
                    value={gameState.campName}
                    onChange={(e) => onGameStateUpdate({ campName: e.target.value })}
                    placeholder="أدخل اسم المخيم"
                    className="border-2"
                  />
                </div>
                {gameState.teams.map((team: any, index: number) => (
                  <div key={index}>
                    <Label htmlFor={`team${index}`}>اسم الفريق {index + 1}</Label>
                    <Input
                      id={`team${index}`}
                      value={team.name}
                      onChange={(e) => {
                        const teams = [...gameState.teams]
                        teams[index] = { ...teams[index], name: e.target.value }
                        onGameStateUpdate({ teams })
                      }}
                      placeholder={`الفريق ${index + 1}`}
                      className="border-2"
                    />
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>نوع الصوت</Label>
                    <Select
                      value={gameState.voiceSettings.voice}
                      onValueChange={(value) =>
                        onGameStateUpdate({
                          voiceSettings: { ...gameState.voiceSettings, voice: value },
                        })
                      }
                    >
                      <SelectTrigger className="border-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">رجل</SelectItem>
                        <SelectItem value="female">امرأة</SelectItem>
                        <SelectItem value="robotic">روبوتي</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>سرعة القراءة</Label>
                    <Select
                      value={gameState.voiceSettings.speed}
                      onValueChange={(value) =>
                        onGameStateUpdate({
                          voiceSettings: { ...gameState.voiceSettings, speed: value },
                        })
                      }
                    >
                      <SelectTrigger className="border-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="slow">بطيئة</SelectItem>
                        <SelectItem value="normal">عادية</SelectItem>
                        <SelectItem value="fast">سريعة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ships" className="space-y-4">
            <Card className="team-card">
              <CardHeader>
                <CardTitle className="text-primary">🚢 تحرير مواقع السفن</CardTitle>
                <p className="text-sm text-muted-foreground">
                  كل فريق لديه: سفينة 3 مربعات، سفينة 2 مربعات، سفينة 1 مربع
                </p>
              </CardHeader>
              <CardContent>
                {gameState.teams.map((team: any, teamIndex: number) => (
                  <div
                    key={teamIndex}
                    className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border-2 border-blue-200"
                  >
                    <h4 className="font-bold text-primary mb-3 text-lg">{team.name}</h4>
                    <div className="space-y-3">
                      {gameState.ships[teamIndex]?.map((ship: any, shipIndex: number) => (
                        <div
                          key={shipIndex}
                          className="flex items-center justify-between p-3 bg-white rounded-lg border shadow-sm"
                        >
                          <div className="flex-1">
                            <span className="font-medium">سفينة {ship.size} مربعات</span>
                            <div className="text-sm text-gray-600">
                              الموقع: {String.fromCharCode(65 + ship.col)}
                              {ship.row + 1}({ship.direction === "horizontal" ? "أفقي" : "عمودي"})
                            </div>
                          </div>
                          <Button
                            onClick={() => handleShipEdit(teamIndex, shipIndex)}
                            size="sm"
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                          >
                            ✏️ تحرير
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {editingShip && (
                  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <Card className="w-96 bg-white">
                      <CardHeader>
                        <CardTitle>تحرير موقع السفينة</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>الصف (1-14)</Label>
                            <Input
                              type="number"
                              min="1"
                              max="14"
                              value={shipEditForm.row + 1}
                              onChange={(e) =>
                                setShipEditForm((prev) => ({ ...prev, row: Number(e.target.value) - 1 }))
                              }
                            />
                          </div>
                          <div>
                            <Label>العمود (A-N)</Label>
                            <Select
                              value={String.fromCharCode(65 + shipEditForm.col)}
                              onValueChange={(value) =>
                                setShipEditForm((prev) => ({ ...prev, col: value.charCodeAt(0) - 65 }))
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {"ABCDEFGHIJKLMN".split("").map((letter) => (
                                  <SelectItem key={letter} value={letter}>
                                    {letter}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label>الاتجاه</Label>
                          <Select
                            value={shipEditForm.direction}
                            onValueChange={(value) => setShipEditForm((prev) => ({ ...prev, direction: value }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="horizontal">أفقي</SelectItem>
                              <SelectItem value="vertical">عمودي</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex gap-2">
                          <Button onClick={handleShipUpdate} className="flex-1 bg-green-600 hover:bg-green-700">
                            ✅ حفظ
                          </Button>
                          <Button onClick={() => setEditingShip(null)} variant="outline" className="flex-1">
                            ❌ إلغاء
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="game" className="space-y-4">
            <Card className="team-card">
              <CardHeader>
                <CardTitle className="text-primary">🎯 إدخال الضربات</CardTitle>
                <p className="text-sm text-muted-foreground">نوع الضربة يتم تحديده تلقائياً حسب القرب من السفن</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="attackingTeam">الفريق المهاجم</Label>
                    <Select value={attackingTeam} onValueChange={setAttackingTeam}>
                      <SelectTrigger className="border-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {gameState.teams.map((team: any, index: number) => (
                          <SelectItem key={index} value={index.toString()}>
                            {team.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="targetTeam">الفريق المستهدف</Label>
                    <Select value={targetTeam} onValueChange={setTargetTeam}>
                      <SelectTrigger className="border-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {gameState.teams.map((team: any, index: number) => (
                          <SelectItem key={index} value={index.toString()}>
                            {team.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="coordinates">الإحداثيات (مثل: A5)</Label>
                  <Input
                    id="coordinates"
                    value={coordinates}
                    onChange={(e) => setCoordinates(e.target.value.toUpperCase())}
                    placeholder="A5"
                    maxLength={3}
                    className="border-2 text-lg font-mono text-center"
                  />
                </div>
                <Button onClick={handleCoordinateHit} className="w-full btn-professional text-lg py-3">
                  🚀 تنفيذ الضربة
                </Button>
              </CardContent>
            </Card>

            <Card className="team-card">
              <CardHeader>
                <CardTitle className="text-primary">📊 حالة الفرق</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {gameState.teams.map((team: any, index: number) => (
                    <div
                      key={index}
                      className={`flex justify-between items-center p-3 rounded-lg border-2 ${
                        gameState.currentTurn === index
                          ? "bg-gradient-to-r from-yellow-100 to-yellow-200 border-yellow-400"
                          : "bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200"
                      }`}
                    >
                      <span className="font-medium text-primary">{team.name}</span>
                      <div className="text-right">
                        <span className="text-sm font-bold">الطاقة: {team.energy}%</span>
                        {gameState.currentTurn === index && (
                          <div className="text-xs text-yellow-600 font-bold">الدور الحالي</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="news" className="space-y-4">
            <Card className="team-card">
              <CardHeader>
                <CardTitle className="text-primary">📢 شريط الأخبار</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="newsMessage">رسالة إخبارية</Label>
                  <Textarea
                    id="newsMessage"
                    value={newsMessage}
                    onChange={(e) => setNewsMessage(e.target.value)}
                    placeholder="أدخل الرسالة الإخبارية"
                    rows={3}
                    className="border-2"
                  />
                </div>
                <Button onClick={handleNewsMessage} className="w-full btn-professional">
                  📻 إرسال الرسالة
                </Button>
              </CardContent>
            </Card>

            <Card className="team-card">
              <CardHeader>
                <CardTitle className="text-primary">📝 الرسائل الأخيرة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {gameState.newsMessages.slice(-5).map((message: string, index: number) => (
                    <div key={index} className="p-2 bg-gradient-to-r from-blue-50 to-blue-100 rounded text-sm border">
                      {message}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            className="bg-yellow-100 border-yellow-300 hover:bg-yellow-200"
            onClick={() => {
              const pauseMessage = "🔔 استراحة مؤقتة - توقف اللعبة لفترة قصيرة"
              speakArabic("توقف مؤقت للاستراحة")
              onGameStateUpdate({ newsMessages: [...gameState.newsMessages, pauseMessage] })
            }}
          >
            🔔 استراحة
          </Button>
          <Button
            variant="destructive"
            className="bg-red-600 hover:bg-red-700"
            onClick={() => {
              const resetState = {
                grid: Array(14)
                  .fill(null)
                  .map(() => Array(14).fill(null)),
                teams: gameState.teams.map((team: any) => ({ ...team, energy: 100 })),
                newsMessages: ["🔄 تم إعادة تعيين اللعبة - بداية جديدة!"],
                currentTurn: 0,
                ships: { ...gameState.ships },
              }
              onGameStateUpdate(resetState)
              speakArabic("تم إعادة تعيين اللعبة")
            }}
          >
            🔄 إعادة تعيين
          </Button>
        </div>
      </div>
    </div>
  )
}

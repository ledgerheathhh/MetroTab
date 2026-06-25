# Pomodoro 计时器磁贴 · 设计文档

## 概述

为 MetroTab 添加经典 Pomodoro 计时器磁贴，以独立组件 + 独立状态管理的方式集成到现有磁贴系统中。

## 需求

- 经典 Pomodoro 周期：25 min 专注 / 5 min 短休，每 4 轮一次 15 min 长休
- 磁贴内按钮控制：开始 / 暂停 / 重置
- 完成时：浏览器 Notification + 提示音
- Medium 磁贴尺寸
- 状态跨页面持久化（localStorage）
- 颜色编码：专注=绿，短休=蓝，长休=紫

## 架构

```
HomeView.vue
  └─ MetroTile.vue (kind 分发)
       └─ kind === 'pomodoro' → <PomodoroTile :tile :editing />
                                  └── usePomodoroStore()
```

- **PomodoroTile.vue** → `src/components/tiles/PomodoroTile.vue`
- **usePomodoroStore()** → `src/stores/pomodoro.ts`（独立于 board.ts）
- MetroTile.vue 只新增一行组件引用

## 数据模型

### `types/tile.ts` 修改

```ts
export type TileKind = 'shortcut' | 'search' | 'clock' | 'note' | 'weather' | 'pomodoro'
```

MetroTile 接口无需新增字段。Pomodoro 状态完全托管在独立 store 中，tile 只需 `kind: 'pomodoro'` 标记类型。

### `types/pomodoro.ts` — 新文件

```ts
export type PomodoroPhase = 'idle' | 'focus' | 'shortBreak' | 'longBreak'

export interface PomodoroWidgetData {
  phase: PomodoroPhase
  secondsLeft: number      // 剩余秒数
  currentRound: number     // 已完成 focus 轮次 (0-4)
  totalRounds: number      // 总轮次 (4)
  paused: boolean
}
```

### Timers 常量

```ts
export const POMODORO = {
  FOCUS: 25 * 60,        // 1500s
  SHORT_BREAK: 5 * 60,   // 300s
  LONG_BREAK: 15 * 60,   // 900s
  ROUNDS_BEFORE_LONG: 4,
} as const
```

## 状态管理 — `src/stores/pomodoro.ts`

独立 Pinia store，用 `tileId` 为 key 管理多实例状态：

```ts
interface PomodoroState {
  timers: Record<string, PomodoroWidgetData>
}
```

### Actions

| Action | 描述 |
|---|---|
| `initTimer(tileId)` | 初始化 idle 状态 |
| `startTimer(tileId)` | 开始专注阶段 |
| `pauseTimer(tileId)` | 暂停当前阶段 |
| `resumeTimer(tileId)` | 继续当前阶段 |
| `resetTimer(tileId)` | 全部重置到 idle |
| `tickAll()` | 所有活跃 timer 减 1 秒 |
| `completePhase(tileId)` | 当前阶段结束，自动切换下一阶段 |
| `removeTimer(tileId)` | 删除磁贴时清理状态 |
| `catchUp(tileId)` | 页面恢复可见时补记流失时间 |

### 自动阶段切换逻辑

```
focus 完成
  → currentRound++
  → currentRound % 4 === 0 ? longBreak : shortBreak
  → 发通知 + 提示音

break 完成
  → 回到 focus

focus 开始
  → secondsLeft = POMODORO.FOCUS
```

## 组件 — `src/components/tiles/PomodoroTile.vue`

### 模板结构

```
┌──────────────────────────────┐
│ 🍅 FOCUS / ☕ BREAK    1/4   │ ← 阶段标签 + 轮次
│                              │
│          18:42               │ ← MM:SS 倒计时
│                              │
│       [▶/⏸]     [⟳]         │ ← 控制按钮
└──────────────────────────────┘
```

### Props

```ts
{
  tile: MetroTile    // tile.kind === 'pomodoro'
  editing: boolean   // 编辑模式禁用点击
}
```

PomodoroTile 直接调用 `usePomodoroStore()` 的 actions，无需 emits 转发。

### 状态颜色

| 阶段 | 颜色 |
|---|---|
| idle | `#881798` (紫) |
| focus | `#107c10` (绿) |
| shortBreak | `#0078d7` (蓝) |
| longBreak | `#881798` (紫) |

## 数据流

### 计时循环

```
HomeView.vue
  └─ onMounted → setInterval(pomodoroStore.tickAll, 1000)
  └─ onUnmounted → clearInterval
```

### 页面可见性

```
document.addEventListener('visibilitychange', () => {
  if (document.hidden) → 停止 tick（自然暂停）
  if (document.visible) → 遍历所有 timer 调用 catchUp(tileId)
    → 用 Date.now() 差值补记流失秒数
    → 如果超过阶段时长，直接 completePhase
})
```

### 持久化

Pinia store 使用 `useLocalStorage` 持久化到 `metrotab.pomodoro.v1` key。重新加载时：

1. 读取持久化数据恢复 `timers`
2. 对每个非 paused 的 timer 执行 `catchUp()`
3. 已过截止时间 → 自动完成阶段

## 通知

### 浏览器 Notification

```ts
if (Notification.permission === 'granted') {
  new Notification('Pomodoro', { body: 'Focus session complete! Time for a break.' })
} else if (Notification.permission === 'default') {
  Notification.requestPermission()
}
```

### 提示音

使用 Web Audio API 生成短暂提示音，无需外部音频文件：

```ts
const ctx = new AudioContext()
const osc = ctx.createOscillator()
osc.type = 'sine'
osc.frequency.value = 880
osc.connect(ctx.destination)
osc.start()
osc.stop(ctx.currentTime + 0.3)
```

## 边界情况

| 场景 | 处理 |
|---|---|
| 页面不可见 | 停止 tick，恢复时补记时间 |
| 浏览器关闭后重启 | catchUp 计算流失时间，超时自动完成 |
| 多个 Pomodoro 磁贴 | `timers` 字典各自独立 |
| 删除 Pomodoro 磁贴 | `removeTile` 同步清理 timer |
| 通知权限被拒绝 | 静默切换阶段，只走内部状态流转 |
| 编辑模式下操作 | 编辑模式禁用所有控制按钮 |

## 文件清单

| 文件 | 操作 |
|---|---|
| `src/types/tile.ts` | 修改 — 加 `'pomodoro'` kind |
| `src/types/pomodoro.ts` | **新建** — PomodoroWidgetData / PomodoroPhase / 常量 |
| `src/stores/pomodoro.ts` | **新建** — Pinia store |
| `src/components/tiles/PomodoroTile.vue` | **新建** — 磁贴 UI 组件 |
| `src/components/MetroTile.vue` | 修改 — 导入 PomodoroTile，加 kind 分支 |
| `src/views/HomeView.vue` | 修改 — 添加 interval tick + visibility 监听 |
| `src/stores/board.ts` | 修改 — removeTile 联动清理 pomodoro timer |

## 测试策略

- Pomodoro 阶段自动切换逻辑（focus → break → focus）
- 4 轮后进入 longBreak 而非 shortBreak
- 持久化后恢复状态准确性
- 页面可见性变化时的时间补偿
- 多实例互不影响
- 通知权限请求逻辑

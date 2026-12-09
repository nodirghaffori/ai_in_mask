import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Limit } from '../types'

const limits = atom({ plugin: 'limits-band', key: 'limits' } as const, [] as Limit[])
const now = atom({ plugin: 'limits-band', key: 'now' } as const, 0)

const LABELS: Record<string, string> = { five_hour: '5 ч', seven_day: 'Неделя' }

const pad = (n: number) => String(n).padStart(2, '0')

// Сколько осталось до сброса: «2ч 14м», «3д 5ч», «12м».
const untilReset = (resetsAt: string | undefined, at: number) => {
  if (!resetsAt) return '—'
  const ms = Date.parse(resetsAt) - at
  if (!Number.isFinite(ms)) return '—'
  if (ms <= 0) return 'сейчас'
  const min = Math.ceil(ms / 60000)
  const d = Math.floor(min / 1440)
  const h = Math.floor((min % 1440) / 60)
  const m = min % 60
  if (d > 0) return `${d}д ${h}ч`
  if (h > 0) return `${h}ч ${pad(m)}м`
  return `${m}м`
}

const DEFAULT_TZ = 'Asia/Dushanbe'
const DAYS: Record<string, string> = {
  Sun: 'вс', Mon: 'пн', Tue: 'вт', Wed: 'ср', Thu: 'чт', Fri: 'пт', Sat: 'сб',
}

type Clock = (ms: number, withDate: boolean) => string

// Часы в выбранном поясе IANA (летнее время учитывается).
// Неизвестное имя пояса или среда без Intl — время по UTC с пометкой «UTC».
const makeClock = (timeZone: string): Clock => {
  try {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
    fmt.format(0)
    return (ms, withDate) => {
      const p: Record<string, string> = {}
      for (const part of fmt.formatToParts(ms)) p[part.type] = part.value
      const hm = `${p.hour}:${p.minute}`
      return withDate ? `${DAYS[p.weekday ?? ""] ?? p.weekday} ${p.day}.${p.month} ${hm}` : hm
    }
  } catch {
    return (ms, withDate) => {
      const t = new Date(ms)
      const hm = `${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())} UTC`
      const days = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб']
      return withDate
        ? `${days[t.getUTCDay()]} ${pad(t.getUTCDate())}.${pad(t.getUTCMonth() + 1)} ${hm}`
        : hm
    }
  }
}

const resetClock = (clock: Clock, resetsAt: string | undefined, kind: string) => {
  if (!resetsAt) return ''
  const ms = Date.parse(resetsAt)
  if (!Number.isFinite(ms)) return ''
  return clock(ms, kind !== 'five_hour')
}

const bar = (left: number, width = 10) => {
  const full = Math.round((left / 100) * width)
  return '█'.repeat(full) + '░'.repeat(width - full)
}

const colorFor = (left: number) => (left <= 10 ? 'red' : left <= 30 ? 'yellow' : 'green')

const pick = (all: readonly Limit[]): Limit[] =>
  all.map(({ kind, percentUsed, resetsAt }) => ({ kind, percentUsed, resetsAt }))

export const register: Register = (on, options) => {
  const tz = typeof options.timeZone === 'string' && options.timeZone.trim() ? options.timeZone.trim() : DEFAULT_TZ
  const clock = makeClock(tz)

  on('session.start', async ($, e, next) => {
    const usage = await $.session.usage()
    await update($, limits, () => pick(usage.rateLimits))
    const t0 = await $.clock.now()
    await update($, now, () => t0)
    // Раз в минуту обновляем «через сколько сброс».
    $.clock.every(60_000, async () => {
      const t = await $.clock.now()
      await update($, now, () => t)
    })
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) {
      const t = await $.clock.now()
      await update($, limits, () => pick(e.rateLimits))
      await update($, now, () => t)
    }
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const all = await read($, limits)
    const shown = all.filter(l => l.kind in LABELS)
    if (e.props.hasSurvey || shown.length === 0) {
      return next(e)
    }

    const at = (await read($, now)) || (await $.clock.now())
    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="row" gap={3}>
        {shown.map(l => {
          const left = Math.max(0, Math.min(100, Math.round(100 - l.percentUsed)))
          return (
            <Box key={l.kind} flexDirection="row" gap={1}>
              <Text bold>{LABELS[l.kind]}:</Text>
              <Text color={colorFor(left)}>{bar(left)}</Text>
              <Text color={colorFor(left)}>осталось {left}%</Text>
              <Text dimColor>
                · сброс через {untilReset(l.resetsAt, at)}
                {l.resetsAt ? ` (${resetClock(clock, l.resetsAt, l.kind)})` : ''}
              </Text>
            </Box>
          )
        })}
      </Box>
    )
  })
}

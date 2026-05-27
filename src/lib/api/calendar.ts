export interface CalendarEvent {
  id: string
  title: string
  startTime: string | null   // null = all-day
  endTime: string | null
  isAllDay: boolean
  colorId: string | null
  meetLink: string | null
  location: string | null
}

export interface CalendarData {
  events: CalendarEvent[]
  date: string  // ISO date string for today
}

export async function fetchCalendarEvents(
  accessToken: string,
  calendarIds: string[] = ['primary']
): Promise<CalendarData> {
  if (!accessToken) throw new Error('No access token')

  const now = new Date()
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000)

  const timeMin = startOfDay.toISOString()
  const timeMax = endOfDay.toISOString()

  const allEvents: CalendarEvent[] = []

  await Promise.allSettled(
    calendarIds.map(async (calId) => {
      const url =
        `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calId)}/events` +
        `?timeMin=${timeMin}&timeMax=${timeMax}&singleEvents=true&orderBy=startTime&maxResults=20`

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      })

      if (!res.ok) {
        if (res.status === 401) throw new Error('Calendar token expired — please reconnect')
        throw new Error(`Calendar API error: ${res.status}`)
      }

      const data = await res.json()
      const items = data.items ?? []

      for (const item of items) {
        const isAllDay = Boolean(item.start?.date)
        allEvents.push({
          id: item.id,
          title: item.summary ?? '(No title)',
          startTime: item.start?.dateTime ?? null,
          endTime: item.end?.dateTime ?? null,
          isAllDay,
          colorId: item.colorId ?? null,
          meetLink:
            item.hangoutLink ??
            item.conferenceData?.entryPoints?.find(
              (e: any) => e.entryPointType === 'video'
            )?.uri ??
            null,
          location: item.location ?? null,
        })
      }
    })
  )

  // Sort by start time
  allEvents.sort((a, b) => {
    if (!a.startTime) return -1
    if (!b.startTime) return 1
    return a.startTime.localeCompare(b.startTime)
  })

  return {
    events: allEvents,
    date: startOfDay.toISOString(),
  }
}

export function formatEventTime(startTime: string | null, endTime: string | null): string {
  if (!startTime) return 'All day'
  const start = new Date(startTime)
  const end = endTime ? new Date(endTime) : null
  const fmt = (d: Date) =>
    d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  return end ? `${fmt(start)} – ${fmt(end)}` : fmt(start)
}
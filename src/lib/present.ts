import { DAY_LABEL, DISCIPLINE, INSTRUCTOR, LEVEL_LABEL, ROOM, SITE, formatTime } from '../domain/catalog'
import type { Session } from '../domain/session'

export function presentSession(s: Session) {
  return {
    title: DISCIPLINE[s.discipline].label,
    instructor: INSTRUCTOR[s.instructor].name,
    room: ROOM[s.room].name,
    site: SITE[ROOM[s.room].site].name,
    level: LEVEL_LABEL[s.level],
    dayShort: DAY_LABEL[s.day].short,
    dayLong: DAY_LABEL[s.day].long,
    start: formatTime(s.start),
    end: formatTime(s.start + s.durationMin),
  }
}

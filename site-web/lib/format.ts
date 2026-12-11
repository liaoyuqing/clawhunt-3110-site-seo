const dateTimeFormatter = new Intl.DateTimeFormat('zh-CN', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Shanghai',
});

const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  dateStyle: 'medium',
  timeZone: 'Asia/Shanghai',
});

const timeFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeStyle: 'short',
  timeZone: 'Asia/Shanghai',
});

export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso));
}

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

export function formatTime(iso: string): string {
  return timeFormatter.format(new Date(iso));
}

export function formatEventRange(startsAt: string, endsAt: string): string {
  const sameDay = startsAt.slice(0, 10) === endsAt.slice(0, 10);
  if (sameDay) {
    return formatDate(startsAt) + ' ' + formatTime(startsAt) + ' 至 ' + formatTime(endsAt);
  }
  return formatDateTime(startsAt) + ' 至 ' + formatDateTime(endsAt);
}

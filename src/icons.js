const stroke = 'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"'

const sunCore = `
  <g ${stroke}>
    <circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none"/>
    <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>
  </g>`

const cloudCore = `<path d="M7 18a4 4 0 1 1 .6-7.96A5.5 5.5 0 0 1 18.2 9.7 4.2 4.2 0 0 1 17.5 18H7z" fill="currentColor" opacity="0.9"/>`

const cloudSmall = `<path d="M7 17a3.5 3.5 0 1 1 .5-6.96A4.8 4.8 0 0 1 17.2 8.5 3.7 3.7 0 0 1 16.5 17H7z" fill="currentColor" opacity="0.9"/>`

const sun = `<svg viewBox="0 0 24 24" width="1em" height="1em">${sunCore}</svg>`

const moon = `<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" fill="currentColor" opacity="0.9"/></svg>`

const cloud = `<svg viewBox="0 0 24 24" width="1em" height="1em">${cloudCore}</svg>`

const partly = `<svg viewBox="0 0 24 24" width="1em" height="1em">
  <g ${stroke}>${sunCore}</g>
  <g transform="translate(5 8)">${cloudCore}</g>
</svg>`

const rain = `<svg viewBox="0 0 24 24" width="1em" height="1em">
  <g transform="translate(3 6)">${cloudSmall}</g>
  <g ${stroke}>
    <path d="M8 17l-1.2 2.5M12.5 17l-1.2 2.5M17 17l-1.2 2.5"/>
  </g></svg>`

const heavyRain = `<svg viewBox="0 0 24 24" width="1em" height="1em">
  <g transform="translate(3 5)">${cloudSmall}</g>
  <g ${stroke}>
    <path d="M7 16l-1.2 2.5M11.5 16l-1.2 2.5M16 16l-1.2 2.5M9.5 18.5L8.3 21M14 18.5l-1.2 2.5"/>
  </g></svg>`

const drizzle = `<svg viewBox="0 0 24 24" width="1em" height="1em">
  <g transform="translate(3 5)">${cloudSmall}</g>
  <g ${stroke}>
    <path d="M9 16v2M13.5 16v2M17.5 16v2"/>
  </g></svg>`

const snow = `<svg viewBox="0 0 24 24" width="1em" height="1em">
  <g transform="translate(3 5)">${cloudSmall}</g>
  <g ${stroke}>
    <path d="M8 16v3M8 16l-1.2-1M8 16l1.2-1M12.5 16v3M12.5 16l-1.2-1M12.5 16l1.2-1M17 16v3M17 16l-1.2-1M17 16l1.2-1"/>
  </g></svg>`

const thunderstorm = `<svg viewBox="0 0 24 24" width="1em" height="1em">
  <g transform="translate(3 6)">${cloudSmall}</g>
  <g ${stroke}>
    <path d="M13 15l-2 4h3l-2 4"/>
  </g></svg>`

const fog = `<svg viewBox="0 0 24 24" width="1em" height="1em">
  <g transform="translate(3 6)">${cloudSmall}</g>
  <g ${stroke}>
    <path d="M5 17h9M5 19h12"/>
  </g></svg>`

const iconByCode = {
  0: 'sun',
  1: 'sun',
  2: 'partly',
  3: 'cloud',
  45: 'fog',
  48: 'fog',
  51: 'drizzle',
  53: 'drizzle',
  55: 'rain',
  56: 'rain',
  57: 'rain',
  61: 'drizzle',
  63: 'rain',
  65: 'heavyRain',
  66: 'rain',
  67: 'heavyRain',
  71: 'snow',
  73: 'snow',
  75: 'snow',
  77: 'snow',
  80: 'drizzle',
  81: 'rain',
  82: 'heavyRain',
  85: 'snow',
  86: 'snow',
  95: 'thunderstorm',
  96: 'thunderstorm',
  99: 'thunderstorm',
}

const map = { sun, moon, partly, cloud, rain, heavyRain, drizzle, snow, thunderstorm, fog }

export const getWeatherIcon = (code, isDay = true) => {
  let key = iconByCode[code] || 'sun'
  if (!isDay && (code === 0 || code === 1)) key = 'moon'
  if (!isDay && code === 2) key = 'cloud'
  return map[key] || sun
}

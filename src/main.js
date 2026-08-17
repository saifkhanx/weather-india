import './style.css'
import { states, getWeatherInfo } from './states.js'
import { getWeatherIcon } from './icons.js'

const API_BASE = 'https://api.open-meteo.com/v1/forecast'
const state = {
  data: null,
  query: '',
  region: 'All',
  sort: 'default',
  loading: true,
  error: null,
  lastUpdated: null,
}

const app = document.querySelector('#app')

const regions = ['All', ...new Set(states.map((s) => s.region))]

const IC = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" width="1em" height="1em">${body}</svg>`
const searchIcon = IC(`<path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>`)
const refreshIcon = IC(`<path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`)
const dropletIcon = IC(`<path d="M12 2.7S6 9.6 6 14a6 6 0 0 0 12 0c0-4.4-6-11.3-6-11.3z" fill="currentColor" opacity="0.9"/>`)
const umbrellaIcon = IC(`<path d="M3 12a9 9 0 0 1 18 0h-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M12 3v17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>`)
const windIcon = IC(`<path d="M3 8h9a3 3 0 1 0-3-3M3 12h13a3 3 0 1 1-3 3M3 16h6a2 2 0 1 1-2 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>`)
const alertIcon = IC(`<path d="M12 3 2.5 20h19L12 3zM12 9v5M12 17.5v.5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"/>`)
const closeIcon = IC(`<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>`)

const fetchWeather = async () => {
  state.loading = true
  state.error = null
  render()

  const lats = states.map((s) => s.latitude)
  const lons = states.map((s) => s.longitude)
  const params = new URLSearchParams({
    latitude: lats.join(','),
    longitude: lons.join(','),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m',
    daily: 'temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: '7',
  })

  try {
    const res = await fetch(`${API_BASE}?${params}`)
    if (!res.ok) throw new Error(`API error ${res.status}`)
    const results = await res.json()
    const list = Array.isArray(results) ? results : [results]

    state.data = states.map((s, i) => {
      const r = list[i] || {}
      const c = r.current || {}
      const d = r.daily || {}
      return {
        ...s,
        current: c,
        daily: d,
        temp: c.temperature_2m,
        tempUnit: (list[i]?.current_units || {}).temperature_2m || '°C',
        weather: getWeatherInfo(c.weather_code, c.is_day),
      }
    })
    state.lastUpdated = new Date()
  } catch (err) {
    state.error = err.message || 'Failed to load weather data'
  } finally {
    state.loading = false
    render()
  }
}

const getFiltered = () => {
  if (!state.data) return []
  let list = [...state.data]
  if (state.region !== 'All') list = list.filter((s) => s.region === state.region)
  if (state.query.trim()) {
    const q = state.query.trim().toLowerCase()
    list = list.filter(
      (s) => s.name.toLowerCase().includes(q) || s.capital.toLowerCase().includes(q)
    )
  }
  if (state.sort === 'temp-asc') list.sort((a, b) => a.temp - b.temp)
  else if (state.sort === 'temp-desc') list.sort((a, b) => b.temp - a.temp)
  else if (state.sort === 'az') list.sort((a, b) => a.name.localeCompare(b.name))
  return list
}

const tempColor = (t) => {
  if (t == null) return 'neutral'
  if (t >= 40) return 'extreme'
  if (t >= 33) return 'hot'
  if (t >= 25) return 'warm'
  if (t >= 15) return 'mild'
  if (t >= 5) return 'cool'
  return 'cold'
}

const formatTime = (d) => (d ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '')
const formatDate = (iso) => {
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
}
const windDir = (deg) => {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return dirs[Math.round(((deg % 360) + 360) % 360 / 45) % 8]
}

const card = (s) => {
  const cls = tempColor(s.temp)
  const daily = s.daily
  const today = daily?.temperature_2m_max?.[0]
  const todayMin = daily?.temperature_2m_min?.[0]
  const pop = daily?.precipitation_probability_max?.[0]
  return `
    <article class="card ${cls}" data-name="${s.name}" tabindex="0" role="button" aria-label="View 7-day forecast for ${s.name}">
      <div class="card-top">
        <div class="state-info">
          <h3>${s.name}</h3>
          <span class="capital">${s.capital} · ${s.region}</span>
        </div>
        <span class="badge ${s.type === 'Union Territory' ? 'ut' : ''}">${s.type === 'State' ? 'State' : 'UT'}</span>
      </div>
      <div class="card-main">
        <div class="temp-wrap">
          <span class="temp">${s.temp != null ? Math.round(s.temp) : '--'}°</span>
          <span class="feels-like">Feels ${s.current?.apparent_temperature != null ? Math.round(s.current.apparent_temperature) : '--'}°</span>
        </div>
        <div class="weather-now">
          <span class="wicon">${getWeatherIcon(s.current?.weather_code, s.current?.is_day)}</span>
          <span class="wlabel">${s.weather.label}</span>
          <span class="range">H ${today != null ? Math.round(today) : '--'}° / L ${todayMin != null ? Math.round(todayMin) : '--'}°</span>
        </div>
      </div>
      <div class="card-meta">
        <span title="Humidity">${dropletIcon} ${s.current?.relative_humidity_2m ?? '--'}%</span>
        <span title="Rain probability">${umbrellaIcon} ${pop != null ? pop : '--'}%</span>
        <span title="Wind">${windIcon} ${s.current?.wind_speed_10m != null ? Math.round(s.current.wind_speed_10m) : '--'} km/h ${s.current?.wind_direction_10m != null ? windDir(s.current.wind_direction_10m) : ''}</span>
      </div>
    </article>
  `
}

const skeleton = () => `
  <div class="grid">
    ${Array.from({ length: 12 }).map(() => `<div class="card skeleton-card"><div class="sk sk-title"></div><div class="sk sk-temp"></div><div class="sk sk-line"></div></div>`).join('')}
  </div>
`

const statsBar = () => {
  if (!state.data?.length) return ''
  const temps = state.data.map((s) => s.temp).filter((t) => t != null)
  const max = state.data.reduce((a, b) => (b.temp > a.temp ? b : a), state.data[0])
  const min = state.data.reduce((a, b) => (b.temp < a.temp ? b : a), state.data[0])
  const avg = temps.reduce((a, b) => a + b, 0) / temps.length
  return `
    <div class="stats">
      <div class="stat"><span class="stat-value">${state.data.length}</span><span class="stat-label">States & UTs</span></div>
      <div class="stat"><span class="stat-value">${avg ? Math.round(avg) : '--'}°</span><span class="stat-label">Avg temp</span></div>
      <div class="stat hot"><span class="stat-value">${Math.round(max.temp)}°</span><span class="stat-label">Hottest · ${max.name}</span></div>
      <div class="stat cold"><span class="stat-value">${Math.round(min.temp)}°</span><span class="stat-label">Coldest · ${min.name}</span></div>
    </div>
  `
}

const render = () => {
  const filtered = getFiltered()
  app.innerHTML = `
    <header class="site-header">
      <div class="header-inner">
        <div class="brand">
          <span class="logo">${getWeatherIcon(2)}</span>
          <div>
            <h1>India Weather</h1>
            <p>Live weather across all ${states.length} states & union territories</p>
          </div>
        </div>
        <div class="controls">
          <div class="search-box">
            <span class="search-icon">${searchIcon}</span>
            <input id="search" type="search" placeholder="Search state or capital…" value="${state.query}" autocomplete="off" />
          </div>
          <select id="region-select" aria-label="Filter by region">
            ${regions.map((r) => `<option value="${r}" ${state.region === r ? 'selected' : ''}>${r}</option>`).join('')}
          </select>
          <select id="sort-select" aria-label="Sort states">
            <option value="default" ${state.sort === 'default' ? 'selected' : ''}>Sort: Default</option>
            <option value="az" ${state.sort === 'az' ? 'selected' : ''}>Sort: A → Z</option>
            <option value="temp-asc" ${state.sort === 'temp-asc' ? 'selected' : ''}>Sort: Coolest first</option>
            <option value="temp-desc" ${state.sort === 'temp-desc' ? 'selected' : ''}>Sort: Hottest first</option>
          </select>
          <button id="refresh" class="refresh" title="Refresh data">${refreshIcon}</button>
        </div>
      </div>
    </header>

    <main class="content">
      <div class="meta-row">
        ${state.lastUpdated ? `<span class="updated">Last updated ${formatTime(state.lastUpdated)} · <span class="live-dot"></span> live</span>` : ''}
        <span class="count">Showing ${filtered.length} of ${state.data?.length || states.length}</span>
      </div>

      ${state.error ? `<div class="error-banner">${alertIcon} ${state.error} — <button id="retry">Retry</button></div>` : ''}

      ${statsBar()}

      ${state.loading ? skeleton() : filtered.length ? `<div class="grid">${filtered.map(card).join('')}</div>` : `<div class="empty">No states match your search.</div>`}
    </main>

    <footer class="site-footer">
      <p>Weather data by <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a> · Coordinates for state capitals · Made in India</p>
    </footer>
  `

  document.getElementById('search').addEventListener('input', (e) => {
    state.query = e.target.value
    render()
  })
  document.getElementById('region-select').addEventListener('change', (e) => {
    state.region = e.target.value
    render()
  })
  document.getElementById('sort-select').addEventListener('change', (e) => {
    state.sort = e.target.value
    render()
  })
  document.getElementById('refresh').addEventListener('click', fetchWeather)
  const retry = document.getElementById('retry')
  if (retry) retry.addEventListener('click', fetchWeather)

  document.querySelectorAll('.card[data-name]').forEach((el) => {
    el.addEventListener('click', () => openModal(el.dataset.name))
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        openModal(el.dataset.name)
      }
    })
  })
}

const openModal = (name) => {
  const s = state.data.find((d) => d.name === name)
  if (!s || !s.daily) return

  const days = s.daily.time.map((d, i) => ({
    date: d,
    max: s.daily.temperature_2m_max?.[i],
    min: s.daily.temperature_2m_min?.[i],
    code: s.daily.weather_code?.[i],
    pop: s.daily.precipitation_probability_max?.[i],
  }))

  const modal = document.createElement('div')
  modal.className = 'modal-overlay'
  modal.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-label="${s.name} forecast">
      <button class="modal-close" aria-label="Close">${closeIcon}</button>
      <div class="modal-header">
        <div class="state-info">
          <h2>${s.name}</h2>
          <span class="capital">${s.capital} · ${s.type} · ${s.region} · ${s.latitude.toFixed(2)}°, ${s.longitude.toFixed(2)}°</span>
        </div>
        <div class="modal-current">
          <span class="wicon">${getWeatherIcon(s.current?.weather_code, s.current?.is_day)}</span>
          <div>
            <div class="temp">${s.temp != null ? Math.round(s.temp) : '--'}°</div>
            <div class="wlabel">${s.weather.label}</div>
          </div>
        </div>
      </div>
      <div class="modal-stats">
        <div><span>Feels like</span><strong>${s.current?.apparent_temperature != null ? Math.round(s.current.apparent_temperature) : '--'}°</strong></div>
        <div><span>Humidity</span><strong>${s.current?.relative_humidity_2m ?? '--'}%</strong></div>
        <div><span>Wind</span><strong>${s.current?.wind_speed_10m != null ? Math.round(s.current.wind_speed_10m) : '--'} km/h</strong></div>
        <div><span>Rain chance</span><strong>${s.daily.precipitation_probability_max?.[0] ?? '--'}%</strong></div>
      </div>
      <div class="forecast-header">7-Day Forecast</div>
      <div class="forecast-list">
        ${days
          .map((d, i) => {
            const info = getWeatherInfo(d.code)
            return `
            <div class="forecast-day ${i === 0 ? 'today' : ''}">
              <span class="day-label">${i === 0 ? 'Today' : formatDate(d.date)}</span>
              <span class="f-icon">${getWeatherIcon(d.code, true)}</span>
              <span class="f-label">${info.label}</span>
              <span class="f-pop">${d.pop != null ? d.pop + '%' : ''}</span>
              <span class="f-range">${Math.round(d.max)}° / ${Math.round(d.min)}°</span>
            </div>`
          })
          .join('')}
      </div>
    </div>
  `

  document.body.appendChild(modal)
  document.body.style.overflow = 'hidden'

  const close = () => {
    modal.remove()
    document.body.style.overflow = ''
  }
  modal.querySelector('.modal-close').addEventListener('click', close)
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close()
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close()
  }, { once: true })
}

fetchWeather()

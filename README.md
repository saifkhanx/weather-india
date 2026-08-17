# India Weather

Live weather across all 36 Indian states and union territories, with 7-day forecasts.

## Features

- Live temperature, humidity, rain probability, and wind for all 36 states & UTs
- 7-day forecast modal for every state
- Search by state or capital name
- Filter by region (North, South, East, West, Central, North East, Islands)
- Sort by name, coolest first, or hottest first
- Overview stats: average, hottest, and coldest state
- Auto-refreshing live data, dark mode support

## Tech Stack

- [Vite](https://vite.dev) + Vanilla JavaScript
- Weather data from [Open-Meteo](https://open-meteo.com) (free, no API key required)

## Getting Started

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev

# Production build
npm run build

# Preview the production build
npm run preview
```

## How It Works

State capitals are bundled with coordinates in `src/states.js`. The app queries the Open-Meteo forecast API in a single batched request for all 36 locations, then renders temperature, current conditions, humidity, rain probability, and wind for each. Clicking any state card opens a 7-day forecast view.

## Project Structure

```
src/
  states.js    # All 36 states/UTs with capital coordinates + WMO weather code labels
  icons.js     # Inline SVG weather icons
  main.js      # App logic, rendering, and modal forecast
  style.css    # Styling (light + dark mode)
```

## License

MIT

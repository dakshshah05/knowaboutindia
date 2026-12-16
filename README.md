# Know About India

Pick a state on the map, then turn the wheel to any year from 2600 BCE to 2026. The page shows who ruled it, what had just happened, how many people lived there and which landmarks existed yet.

Built with React and Vite.

## Run it

You need Node 20.19 or newer.

```
npm install
npm run dev
```

Open http://localhost:5173. `npm run build` writes the finished site to `dist/`, which works from any static host and any folder. `npm test` checks the data files.

## What's in it

- **Map**: colour the states by population, density, literacy or sex ratio, and play 1901 to 2023.
- **State pages**: the year wheel can be dragged, flicked, scrolled, typed into, played, or driven with the arrow keys. The year is in the address, so any moment can be shared as a link, for example `#/state/GJ?year=1411`.
- **Map quiz**, **360° tours**, **Weather**, **Currency** and **Review**.
- Day and night colours, phone layout, keyboard support, and no animation for people who turn motion off.

## Where things live

| Path | What it holds |
| --- | --- |
| `src/data/history-north.txt`, `history-south.txt` | Eras and events for each state. The format is explained at the top of the first file. |
| `src/data/india.txt` | Events across India |
| `src/data/stats.json` | Population, literacy, sex ratio, economy, chief ministers |
| `src/data/content.json` | Descriptions, places, food, traditions |
| `src/components/YearWheel.jsx` | The wheel |
| `public/images/` | Photographs, by state code |

To add or correct history, edit the text files and run `npm test`.

## About the data

- Population is from the census, 1901 to 2011, and official projections for 2023. Years in between are estimates, and the page says so.
- Figures before 1951 use today's state borders. The 1901 to 1941 figures for 17 states were entered without a source to hand. The state totals match the published totals for India, but check individual values before quoting them.
- The history is a short summary written for this site. Early dates and borders are approximate, and it has not been reviewed by a historian.
- Chief ministers come from Wikidata, with some gaps filled by hand.
- The map keeps the original project's 36 regions, so Ladakh is shown with Jammu and Kashmir, and Dadra and Nagar Haveli is separate from Daman and Diu.

Weather is from [Open-Meteo](https://open-meteo.com/), exchange rates from [Exchange Rate API](https://www.exchangerate-api.com), and panoramas from [AirPano](https://www.airpano.com/). None of them needs a key.

# Know About India

Pick a state on the map, then scroll. You fly over a 3D model of it, from one era to the next, and land at each place as its buildings go up and its people walk in. Or turn the wheel to any year from 2600 BCE to 2026. Other pages cover India's borders, politics, land, culture and journeys.

Built with React, Vite and three.js.

## Run it

You need Node 20.19 or newer.

```
npm install
npm run dev
```

Open http://localhost:5173. `npm run build` writes the finished site to `dist/`, which works from any static host and any folder. `npm test` checks the data files.

## What's in it

- **Map**: colour the states by population, density, literacy or sex ratio, and play 1901 to 2023.
- **The flight**: 273 scenes, one for every era of every state, set on real terrain. Scrolling moves the camera and the year together, and the wheel moves the scroll.
- **State pages**: the year wheel can be dragged, flicked, scrolled, typed into, played, or driven with the arrow keys. The year is in the address, so any moment can be shared as a link, for example `#/state/GJ?year=1411`.
- **India in 360°**: over 110 real 360° films, from the Taj Mahal to the Golden Temple, with at least one for every state. Drag to look around.
- **Borders**: 38 maps of who held what, from the Indus cities to today.
- **Politics**: all 18 general elections and over 400 state elections, rulers since 544 BCE, who governs each state, how a bill becomes law, and all 107 constitutional amendments.
- **Land**: a 3D India with its rivers and seven camera flights, the monsoon month by month, reserves and wetlands, cyclone tracks since 1842, earthquakes since 1900, soils, crops and minerals, and 200 million years of drifting plates.
- **Culture**: one sentence in 17 languages, a festival calendar, 609 products with a protected place name, dances, food, dress and UNESCO lists.
- **Journeys**: 14 historic routes and 11 famous trains, stop by stop.
- **Places**: nearly 120,000 forts, temples, rivers, stations, towns and villages to search, with every district.
- **Compare**: any two states, in any year.
- **Sound**: one real recording for each state, such as Bismillah Khan for Uttar Pradesh or a 1906 disc for Odisha. It starts by itself when a state page opens. Browsers block sound until the visitor has clicked, tapped or pressed a key on the site, so on a direct visit it starts at that moment. Pausing is remembered.
- **3D models**: a landmark and a relief map on each state page. 22 also have a detailed model from Sketchfab.
- **Archive**: over 14,000 dated entries that can be searched and filtered, and the full Wikipedia history article for each state.
- **Map quiz**, with names, capitals, history, photographs and music, **Weather**, **Currency** and **Review**.
- Day and night colours, phone layout, keyboard support, and no animation for people who turn motion off.

## Where things live

| Path | What it holds |
| --- | --- |
| `src/data/history-north.txt`, `history-south.txt` | Eras and events for each state. The format is explained at the top of the first file. |
| `src/data/india.txt` | Events across India |
| `src/data/stats.json` | Population, literacy, sex ratio, economy, chief ministers |
| `src/data/content.json` | Descriptions, places, food, traditions |
| `src/data/scenes-north.txt`, `scenes-south.txt` | The place, building and people shown for each era |
| `src/data/landmarks.js`, `scans.json` | The 3D landmark and Sketchfab model for each state |
| `src/data/around.js` | The 360° films, by state |
| `src/data/sounds.js` | The recording for each state, where it starts and who to credit |
| `src/data/powers.txt` | Who held each region in each of the 38 border maps |
| `src/data/rulers.txt`, `festivals.txt`, `land.txt`, `routes.txt` | Dynasties, festivals, soils and crops, and journeys. Each explains its format at the top. |
| `src/data/flights.js`, `trains.js`, `works.js` | Camera flights and plate notes, trains, and how government works |
| `src/data/facts.json` | Symbols, seats, income and forest for each state |
| `public/atlas/` | Elections, places, districts, rain, storms and the other map data. `tools/atlas/shape.py` made them from the raw downloads, which are not in the repository. |
| `src/three/` | Terrain, buildings, figures and the camera flight |
| `src/components/Journey.jsx` | Ties the scroll, the year and the camera together |
| `src/components/YearWheel.jsx` | The wheel |
| `public/archive/`, `public/terrain/` | Crawled entries and height maps |
| `tools/` | `crawl.mjs` then `digest.mjs` rebuild the archive, `terrain.py` the height maps |
| `public/images/` | Photographs, by state code |

To add or correct history, edit the text files and run `npm test`.

## About the data

- Population is from the census, 1901 to 2011, and official projections for 2023. Years in between are estimates, and the page says so.
- Figures before 1951 use today's state borders. The 1901 to 1941 figures for 17 states were entered without a source to hand. The state totals match the published totals for India, but check individual values before quoting them.
- The archive was crawled from Wikidata. Volunteers keep it, so some dates will be wrong, and well-documented states have far more entries than small ones.
- The figures in the 3D scenes are types, such as a weaver or a sultan, not portraits. Buildings are simplified, and scenes that share a city are spread apart so they don't overlap.
- The history is a short summary written for this site. Early dates and borders are approximate, and it has not been reviewed by a historian.
- Chief ministers come from Wikidata, with some gaps filled by hand.
- The map has 37 regions: 28 states and 8 union territories, with Dadra and Nagar Haveli kept separate from Daman and Diu. Ladakh is split from Jammu and Kashmir. Figures for Ladakh before 1951 are counted with Jammu and Kashmir.
- The border maps are approximations made for this site. They colour groups of today's districts, so old frontiers follow modern district lines. Rulers, festivals, soils and crops, journeys and trains were also written by hand for this site and have not been reviewed by a specialist.
- The outline of India follows the official depiction as closely as the source allows. It is not a survey map.
- Political pages report published results and office holders as of December 2026, and take no side.
- No list here is complete. India has about 6.4 lakh villages, for example, and the site knows 74,523.

- The films and recordings stream from YouTube, the Internet Archive and Wikimedia Commons, so they need a connection and can disappear if their owner removes them. On phones YouTube may show a film flat in the browser. The link under it opens the YouTube app, where it turns.
- Many recordings are marked for non-commercial use only (CC BY-NC 4.0), and some state no licence at all. Check each one before using this site commercially.
- Arunachal Pradesh, Meghalaya, Mizoram, Nagaland and Chandigarh use field tapes that cover several states. The starting points follow the order in the tape's title.

## Sources

- 360° films: their makers on [YouTube](https://www.youtube.com/), credited under each one
- Recordings: mostly the [National Cultural Audiovisual Archives](https://ncaa.gov.in/) of the Government of India, through the [Internet Archive](https://archive.org/), with others from [radio aporee](https://aporee.org/maps/) and Wikimedia Commons
- Archive: [Wikidata](https://www.wikidata.org/), CC0
- Long articles: [Wikipedia](https://en.wikipedia.org/), CC BY-SA 4.0, loaded live and credited on the page
- Elevation: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) by Mapzen and Tilezen, which combine SRTM, GMTED2010, ETOPO1 and other public data
- Detailed models: their authors on [Sketchfab](https://sketchfab.com/), credited beside each one
- State and district shapes: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0, by way of [vardhan-maps](https://www.npmjs.com/package/vardhan-maps). The shapes in `src/data/map.json`, `public/atlas/districts/` and `public/atlas/regions.json` are under the same licence.
- Elections: Election Commission of India results compiled by [india-lok-sabha-results](https://github.com/sameerumralkar/india-lok-sabha-results), MIT
- Places and villages: Wikidata, CC0
- Office holders, amendments, reserves, GI products, dances, heritage and languages: Wikipedia, CC BY-SA 4.0. Heritage photographs load from Wikimedia Commons and link to their authors and licences.
- Rivers and railways: [Natural Earth](https://www.naturalearthdata.com/), public domain
- Earthquakes: [US Geological Survey](https://earthquake.usgs.gov/). Cyclones: [NOAA IBTrACS](https://www.ncei.noaa.gov/products/international-best-track-archive)
- Rain: [NASA POWER](https://power.larc.nasa.gov/), and India Meteorological Department records for 1901 to 2015
- Plate positions: [GPlates Web Service](https://gws.gplates.org/), Müller and others, 2019
- Translations: [Universal Declaration of Human Rights in Unicode](https://www.unicode.org/udhr/)
- Photographs of Ladakh, all on Wikimedia Commons under CC BY or CC BY-SA: Bernard Gagnon, Eric Feng, Ashwin Kumar, Yosomono, Rajani Gairshail and Ondřej Havelka
- Weather: [Open-Meteo](https://open-meteo.com/). Exchange rates: [Exchange Rate API](https://www.exchangerate-api.com)

None of them needs a key.

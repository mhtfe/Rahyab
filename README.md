# Rahyab · راه‌یاب

Rahyab is an interactive Persian route planner for a city with 20 locations and 31 one-way roads. It uses Dijkstra’s algorithm to find the fastest trip in minutes. The city is drawn in SVG, with day and night views, zoom controls and a stop-by-stop itinerary.

![Rahyab at night with the full city map and Persian route controls](docs/preview.png)

## Try it

Open `index.html` in a browser. All scripts, artwork and fonts are included. The app runs offline without a build step.

Choose a start and a destination on the map or in the lists. The sample button **نمایش مسیر نمونه** runs the school-to-library example. Three roads take five minutes via the café and museum. The direct road takes nine.

![The five-minute route from A to B via F and G in day view](docs/route.png)

## GitHub Pages

1. Extract the archive and upload its contents to the repository. Keep `index.html`, `graph.json` and the scripts at the repository root. Include both the `fonts` and `docs` folders.
2. Commit the files to the default branch, usually `main`.
3. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the default branch and **/ (root)**, then save. Open **Visit site** when deployment finishes.

## Implementation

| File | Purpose |
| --- | --- |
| `routing.js` | Builds the outgoing neighbor list, computes travel times and reconstructs the route. |
| `app.js` | Loads the graph, draws arrows and locations, and handles selections and map controls. |
| `city.js` | Draws the city scenery underneath the interactive graph. |
| `graph.json` | Provides the nodes, coordinates and directed travel times when served over HTTP or HTTPS. |
| `graph-data.js` | Contains the matching offline copy for direct file access. Keep it synchronized when editing the graph. |
| `styles.css` | Defines the responsive layout, themes and reduced-motion behavior. |

The Persian guide includes the algorithm walkthrough and results for all 400 ordered pairs. [راهنمای اجرا، الگوریتم و نتایج آزمون](GUIDE.md)

## Typography

Noto Sans Arabic © 2015–2020 Google LLC is distributed under the [SIL Open Font License 1.1](fonts/OFL.txt).

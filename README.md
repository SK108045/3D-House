# Ridgeview Estates — Interactive 3D House & Neighborhood

An interactive, self-contained **Three.js** 3D architectural neighborhood centered on a two-story cantilevered modern villa with a full walk-in furnished interior, dynamic lighting and weather, animated civilians and traffic, and tactile interactive objects.

## Features

- **Detailed Modern Hero Villa**: Two-story cantilevered design with cedar louvers, rooftop solar array, skylight, wrap-around glass balcony, in-ground swimming pool, slatted pergola with Edison bistro string lights, fire pit, and a hollow double garage housing a parked emerald coupe.
- **Walk-In Luxury Interior**: Clear panoramic glass walls, wide-plank oak flooring, plush L-sectional lounge, walnut & marble media wall with an 85" OLED TV and linear fireplace, brass chandelier, chef's kitchen with a marble waterfall island, 6-seater dining zone, 14-step floating oak staircase with warm LED under-tread lighting, and a furnished upstairs master suite.
- **Living Neighborhood**: 6 distinct neighboring homes, Jacaranda Park & lily pond with an arched footbridge and gazebo, 16 articulated animated civilians strolling along sidewalks and park paths, and moving vehicles with headlights.
- **Procedural 512×512 Textures & Bump Maps**: Realistic stucco plaster, hand-laid stone cladding, cedar planks with knots, chamfered concrete pavers, cracked aggregate asphalt, layered roof shingles, and glowing interior window textures.
- **Dynamic Time of Day & Weather**: Switch between **Morning**, **Day**, **Golden**, and **Night** lighting, plus **Clear** and **Rainy** weather (with 3D falling rain streaks, splash ripples, wet reflective streets, storm clouds, and occasional distant lightning at night).
- **Interactive Environment & Sound FX**: Click objects directly in 3D or use the quick-action dock to toggle the **front pivot door**, **roll-up garage door**, **house lights**, **TV channels**, **fireplaces**, **pool fountain jets**, and **car horns** (synthesized Web Audio effects with a mute toggle).

## Controls

| Control | Action |
|---|---|
| **Left-drag** | Orbit camera / Look around (in Walk mode) |
| **Scroll / Pinch** | Zoom in & out / Step forward & back (in Walk mode) |
| **Right-drag / Shift+drag** | Pan across the neighborhood |
| **`WASD` / Arrow keys** | Pan (Orbit) or walk smoothly through streets, rooms, and upstairs |
| **`F`** | Toggle Orbit / Walk mode |
| **`O`** | Open / close the Hero Villa front door |
| **`G`** | Open / close the roll-up garage door |
| **`L`** | Cycle Hero Villa interior lights (Auto / Bright / Off) |

## Running Locally

No build step or dependencies required — just open `index.html` in any modern web browser (with internet access to load Three.js r128 from cdnjs). It is also ready to host directly with **GitHub Pages** from the `main` branch.

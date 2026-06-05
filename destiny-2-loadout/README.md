Destiny 2 Loadout Planner
Created by: Ricardo Villanueva

# What This App Does
This app allows users to build and compare Destiny 2 loadouts using live weapon and armor data pulled from a Google Sheet. Users can select weapons for each slot and armor for each piece, filter by activity type, and compare multiple loadouts side by side — including a full breakdown of armor stats like Mobility, Resilience, and Recovery.
It's great for Destiny 2 players who want to theory-craft and optimize builds before jumping into an activity.

# How to Use It

# Connect Your Google Sheet:

Create a sheet with two tabs named exactly Weapons and Armor.
Deploy it as a Google Apps Script Web App (access: Anyone).
Paste the URL into SHEET_URL at the top of App.jsx. Redeploy after any script changes.


# Filter by Activity:

Click PvP, PvE, Raid, or Nightfall to filter weapons to that activity.


# Build a Loadout:

Use the Weapons dropdowns to pick a kinetic, energy, and heavy weapon.
Use the Armor dropdowns to pick a helmet, gauntlets, chest, and legs piece.
Selected weapons show their element type and perks inline.


# Manage Loadouts:

Click + Add to create a second or third loadout (up to 3).
Switch between loadouts using the tabs at the top.
Click ✕ to delete the active loadout — remaining tabs renumber automatically.


# Compare Loadouts:

Click Compare to view all loadouts side by side.
Each loadout shows weapon choices and a full armor stat breakdown with progress bars and a grand total.




# Features

Activity filter for PvP, PvE, Raid, and Nightfall
Weapon dropdowns per slot with element color tags and perk display
Armor dropdowns per slot with perk display
Up to 3 loadouts with tab switching
Delete any loadout tab — remaining tabs renumber automatically
Compare mode with per-stat armor breakdown and grand total
Progress bars that color-code stats (yellow = 70+, green = 40+, grey = below)
Live data fetch from Google Sheets via Apps Script
Loading and error states with a retry button


# React Concepts Used

useState for weapons, armor, loadouts, stats, activity, and UI state
useEffect for fetching sheet data on mount
.map(), .filter(), and .reduce() for rendering and calculating stats
Controlled <select> inputs for weapon and armor selection
Conditional rendering for loading, error, builder, and compare views
Tailwind utility classes for all styling


# Stretch Goals

X Multiple loadouts with tab UI
X Delete loadout with automatic renumbering
X Compare mode
X Element color coding on weapons
X Per-stat armor breakdown with progress bars in compare mode
 Stat tier sliders per loadout (future idea)
 Export loadout as image (future idea)
 Save loadouts to localStorage (future idea)


# Reused Code / Credits
Google Apps Script fetch pattern:
Based on standard Web App deployment docs from Google
Tailwind CSS — utility-first CSS framework: tailwindcss.com
React — UI library: react.dev
Vite — build tool and dev server: vitejs.dev

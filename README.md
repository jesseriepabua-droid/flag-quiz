# FLAG QUIZ BEE 4D — Multiplayer Render-Ready Edition

A real-time multiplayer **4D WebGL (`Three.js`)** Flag Quiz Bee built with Node.js, Express, and Socket.IO, pre-configured for **Render Web Service** deployment (`render.yaml`, `0.0.0.0` dynamic `PORT`, `/health` check) where anyone can join using a **5-character Game Code** or **1-Click Invite Link (`?join=CODE`)**.

## Game Rules & Statistical Scoring
1. **Level 1 (10 Questions, 8.0s per flag)**: Multiple choice (4 options).
2. **Level 2 (10 Questions, 12.0s per flag)**: Exact country typing (case-insensitive, spaces required between multi-word countries like `Dominican Republic` or `United Kingdom`).
3. **1–5 Point Statistical Speed System**:
   - Points scale proportionally to remaining time ratio $r = (T - t)/T$ via $\lceil 1 + 4r \rceil$.
   - Wrong or timed-out answers score **0 points**.
4. **Flashing End-of-Game Standings**: Displays the **#1 Champion**, all contestants ranked from **1st down to last place**, **Population Mean & Standard Deviation**, **Z-Scores ($z$)**, and **Percentiles**.

## How to Deploy on Render
1. Push the contents of **`FlagQuizBee4D_Multiplayer_Render`** to a GitHub repository.
2. Go to [dashboard.render.com](https://dashboard.render.com) -> **New +** -> **Web Service** (or **Blueprint** using `render.yaml`).
3. Set **Build Command** to `npm install` and **Start Command** to `npm start`.
4. Open your live `.onrender.com` URL, click **Create Host Room**, and share the **5-character Game Code** or **Invite Link** with anyone!

# Madyson Young — Editorial Portfolio & Interactive Resume

A sleek, animated portfolio and interactive resume built with **GSAP 3 + ScrollTrigger**, **Lenis Smooth Scroll**, **Lucide Icons**, and a built-in **Local Curator Mode** so you can upload your own videos, Pinterest moodboards, View AI ad, and Edikted x Tinder visuals directly in the browser.

## Run Locally & Curate Media
```bash
python3 server.py
```
Then open `http://localhost:5173`.

1. Click **Curator Mode** in the bottom-right studio dock.
2. **Swap any photo or video:** Click or drag-and-drop `.mp4`, `.mov`, `.jpg`, `.png`, or `.webp` files onto any frame. Files are saved permanently into `media/uploads/` and linked automatically in `data/portfolio.json`.
3. **Edit text or switch moods live:** Switch between *After Dark*, *Leopard Lounge*, and *Velvet Oxblood* and click **Save** to write straight to `data/portfolio.json`.

## Page Order
Invitation intro → Hero (polaroid collage, flash, spotlight) → Leopard ticker → The Taste → The Guest List → The Main Events → Now Playing → Brand Worlds → The Receipts → The Fine Print (resume) → RSVP.

## Deploy Publicly Later (Zero Build Step)
Because all saved media (`media/`) and content (`data/portfolio.json`) live as plain static files in this repo, you can publish free in under 60 seconds via:
- **Vercel:** Push to GitHub and import the repo (Framework Preset: *Other*, Root Directory: `./`).
- **Netlify Drop:** Drag the entire project folder into `app.netlify.com/drop`.
- **GitHub Pages:** Enable Pages on the `main` branch.

*(Curator Mode automatically hides itself when deployed to a public host so recruiters only see the clean editorial experience.)*

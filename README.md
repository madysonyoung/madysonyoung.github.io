# Madyson Young · Marketing & Design Portfolio

Live site: **https://madysonyoung.com**

## How to Update This Portfolio Later

1. **Swap Resume PDF:** Replace `media/Madyson_Young_Resume.pdf` with your updated one-page PDF (keep the same filename).
2. **Edit Copy, Experience, or Mock Campaigns:**
   - Homepage text, resume roles, moodboard brands, and open-book spreads live in `data/portfolio.json` and `index.html`.
   - Individual mock campaign flip cards live in `campaign-ugg-levis.html`, `campaign-rhode.html`, and `campaign-bloom.html`.
3. **Publish Changes Live:**
   ```bash
   git add -A
   git commit -m "Update portfolio"
   git push
   ```
   GitHub Pages automatically republishes `https://madysonyoung.com` within ~30–60 seconds.

## Local Preview

```bash
python3 server.py
# Open http://localhost:5173
```

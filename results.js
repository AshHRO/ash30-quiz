// Ergebnisbild: zeichnet eine Rangliste als PNG und zeigt sie zum Speichern an.
// pl = [[name, punkte, platz], ...] sortiert, meta = Untertitel
const RESULTS = (() => {
  const SERIF = '"Source Serif 4", Georgia, serif', SANS = '"Source Sans 3", Arial, sans-serif';
  function fit(g, text, max) {
    if (g.measureText(text).width <= max) return text;
    let t = text;
    while (t.length > 1 && g.measureText(t + '…').width > max) t = t.slice(0, -1);
    return t + '…';
  }
  function draw(pl, meta) {
    const W = 1080, top = 330, rowH = 52, cols = pl.length > 20 ? 2 : 1;
    const perCol = Math.max(1, Math.ceil(pl.length / cols));
    const H = Math.max(1080, top + perCol * rowH + 140);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#111'; g.textBaseline = 'alphabetic';
    g.font = `700 76px ${SERIF}`;
    g.fillText('Wer kennt Ash', 70, 150);
    g.fillText('am besten?', 70, 236);
    g.font = `600 30px ${SANS}`; g.fillStyle = '#5a5a5a';
    g.fillText(fit(g, meta, W - 140), 70, 288);
    g.fillStyle = '#111'; g.fillRect(70, 308, W - 140, 5);
    const colW = (W - 140 - (cols - 1) * 50) / cols;
    pl.forEach((p, i) => {
      const col = Math.floor(i / perCol), row = i % perCol;
      const x = 70 + col * (colW + 50), y = top + 40 + row * rowH;
      const [name, score, rank] = p;
      if (rank === 1) { g.fillStyle = '#e8f3ea'; g.fillRect(x - 12, y - 38, colW + 24, rowH - 4); }
      g.fillStyle = '#111';
      g.font = `700 32px ${SERIF}`; g.textAlign = 'right'; g.fillText(rank + '.', x + 58, y);
      g.textAlign = 'right'; g.font = `700 32px ${SANS}`;
      const sc = String(score);
      g.fillText(sc, x + colW, y);
      g.textAlign = 'left'; g.font = `${rank <= 3 ? 700 : 600} 32px ${SANS}`;
      g.fillText(fit(g, name, colW - 90 - g.measureText(sc).width - 24), x + 80, y);
    });
    g.textAlign = 'left'; g.font = `600 26px ${SANS}`; g.fillStyle = '#5a5a5a';
    g.fillText('Ash wird 30 · Klock 8, Rostock · 05.12.2026', 70, H - 60);
    return c;
  }
  function show(canvas, filename) {
    const url = canvas.toDataURL('image/png');
    let ov = document.getElementById('resOverlay');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'resOverlay';
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:50;display:flex;align-items:center;justify-content:center;padding:16px';
      document.body.appendChild(ov);
    }
    ov.innerHTML = '';
    const box = document.createElement('div');
    box.style.cssText = 'background:#fff;max-width:min(560px,100%);max-height:100%;overflow:auto;padding:16px;border:3px solid #111';
    const img = document.createElement('img'); img.src = url; img.alt = 'Ergebnis';
    img.style.cssText = 'display:block;width:100%;height:auto;border:1px solid #ddd';
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:10px;margin-top:12px';
    const a = document.createElement('a'); a.href = url; a.download = filename; a.textContent = 'Bild speichern';
    a.style.cssText = 'flex:1;text-align:center;background:#111;color:#fff;font:700 18px "Source Sans 3",Arial,sans-serif;padding:14px;text-decoration:none';
    const x = document.createElement('button'); x.type = 'button'; x.textContent = 'Schließen';
    x.style.cssText = 'flex:1;background:#fff;color:#111;border:2px solid #111;font:700 18px "Source Sans 3",Arial,sans-serif;padding:12px;cursor:pointer';
    x.onclick = () => { ov.hidden = true; };
    const tip = document.createElement('p'); tip.textContent = 'Auf dem Handy: Bild lange drücken und „In Fotos sichern“ wählen.';
    tip.style.cssText = 'font:14px "Source Sans 3",Arial,sans-serif;color:#5a5a5a;margin-top:10px';
    row.append(a, x); box.append(img, row, tip); ov.append(box); ov.hidden = false;
  }
  return {draw, show};
})();

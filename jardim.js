(() => {
  const css = `
  :root{--bg-dark:#e9efff;--bg-card:#fbf9ff;--text-primary:#2f2a4f;--text-secondary:#544d7a;--text-muted:#6d678f;
    --blood:#7552b8;--blood-light:#7a4cc0;--blood-glow:rgba(117,82,184,.3);--glass:rgba(255,255,255,.82);--glass-border:rgba(117,82,184,.18)}
  .wall-texture,.splatter,.chain{display:none}
  .bg-scene{background:linear-gradient(#cfe3ff,#eee8ff 65%,#dcebd9)}
  #jardim-fundo{position:fixed;left:0;bottom:0;width:100%;height:150px;pointer-events:none;opacity:.5}
  #entrada{position:fixed;inset:0;z-index:50;background:linear-gradient(#a9cbff,#d9ccff 55%,#a8cfa0);transition:opacity 1s,visibility 1s}
  #entrada canvas{width:100%;height:100%;display:block}
  #entrada .texto{position:absolute;top:16%;left:0;width:100%;text-align:center}
  #entrada h2{font:400 clamp(34px,8vw,64px) 'Fredoka One',cursive;color:#3b2f6b}
  #entrada .btn{cursor:pointer;border-radius:40px}
  #entrada.saindo{opacity:0;visibility:hidden}
  body.trancado{overflow:hidden}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
  document.querySelector('.bg-scene').insertAdjacentHTML('afterend', '<canvas id="jardim-fundo" aria-hidden="true"></canvas>');
  document.body.insertAdjacentHTML('afterbegin', `
    <div id="entrada">
      <canvas aria-hidden="true"></canvas>
      <div class="texto"><h2>Shantel</h2><button class="btn" type="button">Entrar no jardim</button></div>
    </div>`);
  document.body.classList.add('trancado');

  const entrada = document.getElementById('entrada');
  const botao = entrada.querySelector('button');
  const cores = ['#ffffff', '#f7b7d8', '#b99cf0', '#8fb8ff', '#ffd6a5'];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let inicio = null;

  function criar(canvas, quantas, topo) {
    const ctx = canvas.getContext('2d');
    let flores = [], w, h;
    function medir() {
      const d = devicePixelRatio || 1;
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * d; canvas.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      flores = Array.from({ length: quantas }, () => {
        const y = h * (topo + Math.random() * (1 - topo));
        return { x: Math.random() * w, y, r: 11 + 18 * (y / h) * Math.random(),
          cor: cores[Math.floor(Math.random() * cores.length)],
          atraso: Math.random() * 0.45, fase: Math.random() * 6 };
      }).sort((a, b) => a.y - b.y);
    }
    medir(); addEventListener('resize', medir);
    return (t, aberto) => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flores) {
        const p = Math.min(1, Math.max(0, (aberto - f.atraso) / 0.55));
        const e = 1 - Math.pow(1 - p, 3);
        const x = f.x + (calmo ? 0 : Math.sin(t / 900 + f.fase) * 4);
        ctx.strokeStyle = '#5f9466'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(f.x, f.y + f.r * 3); ctx.quadraticCurveTo(f.x, f.y + f.r, x, f.y); ctx.stroke();
        ctx.save(); ctx.translate(x, f.y); ctx.fillStyle = f.cor;
        for (let i = 0; i < 6; i++) { // fechada: pétalas juntas; aberta: em círculo
          ctx.save(); ctx.rotate((i - 2.5) * (0.12 + e * 0.93));
          ctx.beginPath();
          ctx.ellipse(0, -f.r * (0.4 + e * 0.25), f.r * (0.2 + e * 0.2), f.r * (0.5 + e * 0.2), 0, 0, Math.PI * 2);
          ctx.fill(); ctx.restore();
        }
        ctx.fillStyle = '#f5c542'; ctx.beginPath(); ctx.arc(0, 0, f.r * 0.26 * e, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    };
  }

  const pequeno = innerWidth < 600;
  const campo = criar(entrada.querySelector('canvas'), pequeno ? 90 : 190, 0.45);
  const fundo = criar(document.getElementById('jardim-fundo'), pequeno ? 25 : 60, 0.3);

  requestAnimationFrame(function quadro(t) {
    const aberto = inicio === null ? 0 : Math.min(1, (t - inicio) / (calmo ? 1 : 2200));
    if (!entrada.classList.contains('saindo')) campo(t, aberto);
    fundo(t, 1);
    requestAnimationFrame(quadro);
  });

  botao.addEventListener('click', () => {
    inicio = performance.now();
    botao.style.visibility = 'hidden';
    setTimeout(() => {
      entrada.classList.add('saindo');
      document.body.classList.remove('trancado');
    }, calmo ? 200 : 2800);
  });
})();

document.querySelectorAll('.video-container').forEach(container => {
  const loader = container.querySelector('.loader');
  const video = container.querySelector('video');
  const iframe = container.querySelector('iframe');
  const btn = container.querySelector('.boton');
  let hideTimeout;

  // --- VIDEO ---
  if (video) {
    // Mostrar loader mientras el video se descarga al darle play
    video.addEventListener('waiting', () => {
      if (loader) loader.style.display = 'block';
    });

    // Ocultar loader cuando el video puede continuar
    video.addEventListener('playing', () => {
      if (loader) loader.style.display = 'none';
    });

    // --- Lógica del botón Play/Pause ---

    // Play/pause
    if(btn){
      btn.addEventListener('click', () => {
        if(video.paused){
          video.play();
        } else {
          video.pause();
        }
      });

      video.addEventListener('play', () => btn.textContent = '⏸');
      video.addEventListener('pause', () => btn.textContent = '▶');
      video.addEventListener('ended', () => btn.textContent = '▶');

      const showButton = () => {
        if(!btn) return;
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'all';

        clearTimeout(hideTimeout);
        hideTimeout = setTimeout(() => {
          if(video && !video.paused) {
            btn.style.opacity = '0';
            btn.style.pointerEvents = 'none';
          }
        }, 1000);
      };

      // Mostrar botón temporalmente al mover el ratón
      container.addEventListener('mousemove', showButton);
      container.addEventListener('mouseenter', showButton);
      video.addEventListener('play', showButton);
      video.addEventListener('pause', showButton);
      video.addEventListener('ended', showButton);
    }
  }
});



document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll('ul[id^="T"]').forEach(list => {
    list.classList.remove('open');
    list.style.height = '0';
    list.style.display = 'none';
  });
});

function toggleEpisodes(id, btn) {
  const list = document.getElementById(id);
  if (!list || !btn) return;
  const arrow = btn.querySelector('.arrow');
  const isOpen = list.classList.contains('open');

  // Duration de la animación (ms)
  const DURATION = 600; // ajusta si quieres más rápido/lento

  // Easing para la altura (easeOutCubic)
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  // Si el elemento estaba con display:none (o no renderizado), lo mostramos temporalmente para medir
  const computed = getComputedStyle(list);
  const wasDisplayNone = computed.display === 'none';
  const prevDisplay = list.style.display || '';
  if (wasDisplayNone) {
    list.style.display = 'block'; // mostramos para medir sin flash visual (altura 0 a continuación)
    list.style.height = '0px';
  }

  // Medimos start / target
  const startHeight = list.clientHeight; // si estaba cerrado suele ser 0
  const fullHeight = list.scrollHeight;  // altura completa necesaria
  const targetHeight = isOpen ? 0 : fullHeight;

  // Si abrimos desde 0, ensure startHeight is 0
  // Si estaba "abierto" startHeight será la altura real actual
  let startTime = null;
  const maxRotation = 90; // grados
  // velocidad angular derivada de duración (deg per sec) - la usamos para cálculo por elapsed
  const arrowSpeedDegPerSec = maxRotation / (DURATION / 1000);

  // Desactivar cualquier transition CSS del elemento que pueda interferir
  const prevTransition = list.style.transition;
  list.style.transition = 'none';
  list.style.overflow = 'hidden';

  function animate(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / DURATION, 1);

    // altura con easing (easeOutCubic)
    const ease = easeOutCubic(progress);
    const currentHeight = isOpen
      ? startHeight * (1 - ease)
      : startHeight + (targetHeight - startHeight) * ease;

    list.style.height = currentHeight + 'px';

    // rotación lineal de la flecha (velocidad constante)
    const rotationDelta = Math.min(arrowSpeedDegPerSec * (elapsed / 1000), maxRotation);
    const rotation = isOpen ? (maxRotation - rotationDelta) : rotationDelta;
    if (arrow) arrow.style.transform = `rotate(${rotation}deg)`;

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      // fin de animación: estado final limpio
      if (isOpen) {
        // hemos cerrado
        list.style.height = '0';
        list.classList.remove('open');
      } else {
        // hemos abierto
        list.style.height = 'auto';
        list.classList.add('open');
      }

      // restaurar propiedades temporales
      list.style.transition = prevTransition || '';
      list.style.overflow = '';
      if (wasDisplayNone && !list.classList.contains('open')) {
        // si antes estaba display:none y lo hemos cerrado, ocultamos si quieres
        list.style.display = prevDisplay;
      } else {
        // restauramos display natural (vacío) — permite CSS por defecto
        list.style.display = '';
      }

      // asegurar rotación exacta final
      if (arrow) arrow.style.transform = isOpen ? 'rotate(0deg)' : `rotate(${maxRotation}deg)`;
    }
  }

  requestAnimationFrame(animate);
}

function goToEpisode(id) {
  const episode = document.getElementById(id);
  if(episode) {
    episode.scrollIntoView({behavior: "smooth"});
  }
}

const cursor = document.createElement('div');
cursor.id = 'customCursor';
document.body.appendChild(cursor);

document.addEventListener('mousemove', e => {
  cursor.style.left = e.pageX + 'px';
  cursor.style.top = e.pageY + 'px';
});


const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./visitas.db');

db.serialize(()=>{
  db.run("CREATE TABLE IF NOT EXISTS contador (id INTEGER PRIMARY KEY, total INTEGER)");
  db.get("SELECT COUNT(*) as c FROM contador", (err,row)=>{
    if(row.c === 0) db.run("INSERT INTO contador(total) VALUES(0)");
  });
});

const app = express();

// Incrementa y devuelve el total (GET para simplificar)
app.get('/api/visitas', (req, res) => {
  db.serialize(()=>{
    db.run("UPDATE contador SET total = total + 1 WHERE id = 1");
    db.get("SELECT total FROM contador WHERE id = 1", (err,row)=>{
      res.json({visitas: row.total});
    });
  });
});

app.listen(3000, ()=> console.log('Escuchando en 3000'));

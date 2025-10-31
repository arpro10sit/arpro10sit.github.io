document.addEventListener('DOMContentLoaded', function () {

    // --- LAZY LOADING PARA IFRAMES Y VIDEOS ---
    const lazyMedia = document.querySelectorAll('.lazy-media');

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const media = entry.target;
                const container = media.closest('.video-container');
                const loader = container ? container.querySelector('.loader') : null;

                const src = media.getAttribute('data-src');

                if (src) {
                    media.setAttribute('src', src);
                    media.removeAttribute('data-src');

                    const showMedia = () => {
                        media.style.display = 'block';
                        if (loader) loader.style.display = 'none';
                    };

                    if (media.tagName === 'IFRAME') {
                        media.addEventListener('load', showMedia, { once: true });
                    } else if (media.tagName === 'VIDEO') {
                        // Para videos, 'loadeddata' es un buen evento para empezar a mostrarlo.
                        media.addEventListener('loadeddata', showMedia, { once: true });
                    }
                }

                observer.unobserve(media);
            }
        });
    }, { rootMargin: "200px" }); // Empieza a cargar 200px antes de que sea visible

    lazyMedia.forEach(media => observer.observe(media));


    // --- NAVEGACIÓN DEL ÍNDICE ---
    function goToEpisode(episodeId) {
        const element = document.getElementById(episodeId);
        if (element) {
            element.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    }

    document.querySelectorAll('.episode-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const episodeId = this.getAttribute('href').substring(1);
            goToEpisode(episodeId);
        });
    });


    // --- BOTONES PARA MOSTRAR/OCULTAR TEMPORADAS ---
    window.toggleEpisodes = function(listId, button) {
        const list = document.getElementById(listId);
        const arrow = button.querySelector('.arrow');
        if (list) {
            const isHidden = list.style.display === 'none' || list.style.display === '';
            list.style.display = isHidden ? 'block' : 'none';
            arrow.textContent = isHidden ? '↓' : '→';
        }
    }


    // --- BOTÓN VOLVER AL ÍNDICE ---
    const btnVolverArriba = document.getElementById('btnVolverArriba');
    if (btnVolverArriba) {
        btnVolverArriba.addEventListener('click', function() {
            const indice = document.getElementById('indice');
            if (indice) {
                indice.scrollIntoView({ behavior: "smooth" });
            }
        });
    }


    // --- CURSOR PERSONALIZADO ---
    const cursor = document.getElementById('retroCursor');
    if (cursor) {
        document.addEventListener('mousemove', e => {
            cursor.style.left = e.pageX + 'px';
            cursor.style.top = e.pageY + 'px';
        });
    }


    // --- BOTÓN DE OPTIMIZACIÓN (ANIMACIÓN) ---
    const toggleBtn = document.getElementById('toggleAnimationBtn');
    const bodyElement = document.body;

    if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
            bodyElement.classList.toggle('no-animation');

            if (bodyElement.classList.contains('no-animation')) {
                toggleBtn.textContent = 'Optimización activada';
            } else {
                toggleBtn.textContent = 'Optimización desactivada';
            }
        });
    }

    // --- ELIMINADO EL SCRIPT DE loading.js ---
    // El script <script src="loading.js"></script> parece que ya no es necesario
    // con la implementación de lazy loading mejorada. Si tenía otra funcionalidad,
    // deberías moverla aquí.

});
const lista = document.querySelector(".ItemList");
const items = document.querySelectorAll(".item");

function actualizarTamanos() {

    const centroLista =
        lista.getBoundingClientRect().top + lista.clientHeight / 2;

    items.forEach(item => {

        const rect = item.getBoundingClientRect();
        const centroItem = rect.top + rect.height / 2;

        const distancia = Math.abs(centroLista - centroItem);

        // Escala progresiva
        const escala = Math.max(
            0.75,
            1 - distancia / 400
        );

        item.style.transform = `scale(${escala})`;
        item.style.opacity = Math.max(0.4, escala / 1.2);
        item.style.zIndex = Math.floor(escala * 10);

    });
}

// Al pulsar un elemento, llevarlo al centro
items.forEach(item => {

    item.addEventListener("click", () => {

        item.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });

});

// Actualizar al hacer scroll
lista.addEventListener("scroll", actualizarTamanos);

actualizarTamanos();
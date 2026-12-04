
const list = document.querySelector(".ItemList");
const items = [...list.querySelectorAll(".item")];

let activeIndex = Math.max(
    0,
    items.findIndex(item => item.classList.contains("selected"))
);

let lastWheelStep = 0;
let wheelRemainder = 0;

// Centrar un elemento dentro del contenedor
function centerItem(item, behavior = "smooth") {
    const listRect = list.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();

    const itemCenter =
        itemRect.top -
        listRect.top +
        list.scrollTop +
        itemRect.height / 2;

    const target = itemCenter - list.clientHeight / 2;

    list.scrollTo({
        top: Math.max(0, target),
        behavior
    });
}

// Seleccionar elemento

function selectItem(item, shouldCenter = true) {

    activeIndex = items.indexOf(item);

    items.forEach(element => {
        const selected = element === item;

        element.classList.toggle("selected", selected);

        element.setAttribute(
            "aria-pressed",
            selected ? "true" : "false"
        );
    });

    // Actualizar tamaños de todos los elementos
    updateItemScales();

    if (shouldCenter) {
        requestAnimationFrame(() => {
            centerItem(item);
        });
    }
}


// Click para seleccionar
items.forEach(item => {

    item.setAttribute(
        "aria-pressed",
        item.classList.contains("selected") ? "true" : "false"
    );

    item.addEventListener("click", () => {
        selectItem(item);
    });

});

// Navegación con la rueda del ratón
list.addEventListener("wheel", event => {

    if (items.length < 2) return;

    event.preventDefault();

    const delta =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX)
            ? event.deltaY
            : event.deltaX;

    wheelRemainder += delta;

    const threshold = 12;
    const now = performance.now();

    if (
        Math.abs(wheelRemainder) < threshold ||
        now - lastWheelStep < 65
    ) return;

    const direction = wheelRemainder > 0 ? 1 : -1;

    wheelRemainder = 0;
    lastWheelStep = now;

    const nextIndex = Math.max(
        0,
        Math.min(items.length - 1, activeIndex + direction)
    );

    if (nextIndex !== activeIndex) {
        selectItem(items[nextIndex]);
    }

}, { passive: false });

// Selección y centrado inicial
if (items.length > 0) {

    selectItem(items[activeIndex], false);

    requestAnimationFrame(() => {
        centerItem(items[activeIndex], "auto");
    });

}


function updateItemScales() {

    const styles = getComputedStyle(document.documentElement);

    const activeScale = parseFloat(
        styles.getPropertyValue("--item-scale-active")
    );

    const normalScale = parseFloat(
        styles.getPropertyValue("--item-scale-normal")
    );

    const minScale = parseFloat(
        styles.getPropertyValue("--item-scale-min")
    );

    const minOpacity = parseFloat(
        styles.getPropertyValue("--item-opacity-min")
    );

    items.forEach((item, index) => {

        const distance = Math.abs(index - activeIndex);

        const scale = Math.max(
            minScale,
            activeScale - distance * (activeScale - normalScale)
        );

        const opacity = Math.max(
            minOpacity,
            1 - distance * 0.12
        );

        item.style.transform = `scale(${scale})`;
        item.style.opacity = opacity;

    });

}

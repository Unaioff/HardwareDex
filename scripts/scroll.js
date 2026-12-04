
const list = document.querySelector(".ItemList");

let hardware = [];
let items = [];

let activeIndex = 0;

let lastWheelStep = 0;
let wheelRemainder = 0;


// ========================================
// CARGAR DATOS JSON
// ========================================

async function loadHardware() {

    try {

        const response = await fetch("data/hardware.json");

        if (!response.ok) {
            throw new Error("Error al cargar hardware.json");
        }

        hardware = await response.json();

        // ORDEN ALFABÉTICO POR LETTER
        hardware.sort((a, b) =>
            a.letter.localeCompare(b.letter, "es", {
                sensitivity: "base"
            })
        );

        generateItems();

        initializeList();

    } catch (error) {

        console.error(error);

    }

}


// ========================================
// GENERAR ELEMENTOS
// ========================================

function generateItems() {

    list.innerHTML = "";

    hardware.forEach((component, index) => {

        const item = document.createElement("div");

        item.className = "item";
        item.dataset.id = component.id;

        // LETRA
        const letter = document.createElement("h1");

        letter.textContent = `${component.letter} |`;

        // NOMBRE
        const name = document.createElement("h3");

        name.textContent = component.name;

        // CONTENEDOR DE TIPOS
        const typesContainer = document.createElement("div");

        typesContainer.className = "itemTypes";

        // GENERAR TODOS LOS TIPOS DEL COMPONENTE
        component.types.forEach(type => {

            const typeElement = document.createElement("span");

            typeElement.classList.add("type");

            // Utilizar directamente la clase definida en JSON
            typeElement.classList.add(type.class);

            typeElement.textContent = type.label;

            typesContainer.appendChild(typeElement);

        });

        // AÑADIR ELEMENTOS
        item.appendChild(letter);
        item.appendChild(name);
        item.appendChild(typesContainer);

        // ACCESIBILIDAD
        item.setAttribute("role", "button");
        item.setAttribute("tabindex", "0");

        // EVENTO CLICK
        item.addEventListener("click", () => {

            selectItem(item);

        });

        // EVENTO TECLADO
        item.addEventListener("keydown", event => {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();

                selectItem(item);

            }

        });

        list.appendChild(item);

    });

    items = [...list.querySelectorAll(".item")];

}


// ========================================
// INICIALIZAR LISTA
// ========================================

function initializeList() {

    if (items.length === 0) return;

    activeIndex = 0;

    selectItem(items[activeIndex], false);

    requestAnimationFrame(() => {

        centerItem(items[activeIndex], "auto");

    });

}


// ========================================
// CENTRAR ELEMENTO
// ========================================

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


// ========================================
// SELECCIONAR ELEMENTO
// ========================================

function selectItem(item, shouldCenter = true) {

    activeIndex = items.indexOf(item);

    if (activeIndex === -1) return;

    items.forEach(element => {

        const selected = element === item;

        element.classList.toggle("selected", selected);

        element.setAttribute(
            "aria-pressed",
            selected ? "true" : "false"
        );

    });

    updateItemScales();

    updateHardwareInfo(hardware[activeIndex]);

    if (shouldCenter) {

        requestAnimationFrame(() => {

            centerItem(item);

        });

    }

}


// ========================================
// ACTUALIZAR HARDWARE INFO
// ========================================

function updateHardwareInfo(component) {

    document.getElementById("infoName").textContent =
        component.name;

    document.getElementById("infoFullName").textContent =
        component.fullName;

    document.getElementById("infoDescription").textContent =
        component.description;

    document.getElementById("infoFunction").textContent =
        component.function;

    document.getElementById("infoId").textContent =
        `ID: ${component.id}`;

    document.getElementById("infoLetter").textContent =
        `CATEGORY: ${component.letter}`;

    const image = document.getElementById("infoImage");

    image.src = component.image;

    image.alt = component.name;

}


// ========================================
// NAVEGACIÓN CON RUEDA DEL RATÓN
// ========================================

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


// ========================================
// ESCALADO Y OPACIDAD
// ========================================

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

loadHardware();

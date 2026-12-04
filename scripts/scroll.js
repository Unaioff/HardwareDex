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
// TIPOS (UNO O VARIOS POR ELEMENTO)
// ========================================

// Devuelve SIEMPRE un array de tipos { label, class }.
// Compatible con el formato nuevo (types: [...]) y con el antiguo
// (type: {...} o type: "texto"), para no romper datos existentes.
function getTypes(component) {

    let raw = component.types ?? component.type ?? [];

    if (!Array.isArray(raw)) raw = [raw];

    return raw
        .filter(Boolean)
        .map(type => {

            if (typeof type === "string") {
                return { label: type, class: "type_con" };
            }

            return {
                label: type.label ?? "",
                class: type.class ?? "type_con"
            };

        })
        .filter(type => type.label);

}

// Crea el contenedor con una "etiqueta" por cada tipo.
function createTypesElement(component, className = "itemTypes") {

    const container = document.createElement("div");

    container.className = className;

    getTypes(component).forEach(type => {

        const tag = document.createElement("span");

        tag.classList.add("type", type.class);

        tag.textContent = type.label;

        container.appendChild(tag);

    });

    return container;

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

        letter.className = "itemLetter";

        letter.textContent = `${component.letter} |`;

        // BLOQUE DE TEXTO: nombre y tipos (debajo)
        const body = document.createElement("div");

        body.className = "itemBody";

        const name = document.createElement("h3");

        name.className = "itemName";

        name.textContent = component.name;

        body.appendChild(name);

        // TIPOS (uno o varios) debajo del nombre
        body.appendChild(createTypesElement(component));

        // AÑADIR ELEMENTOS
        item.appendChild(letter);
        item.appendChild(body);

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

    // TIPOS bajo el nombre completo (se regeneran en cada selección)
    const infoTypes = document.getElementById("infoTypes");

    if (infoTypes) {

        infoTypes.replaceChildren(
            ...createTypesElement(component, "").childNodes
        );

    }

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
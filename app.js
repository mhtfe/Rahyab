"use strict";

const byId = id => document.getElementById(id);
const map = byId("map");
const startField = byId("start");
const endField = byId("end");
const fa = new Intl.NumberFormat("fa-IR");
const names = {
  A: "مدرسه", B: "کتابخانه", C: "پارک", D: "بازار", E: "برج",
  F: "کافه", G: "موزه", H: "ورزشگاه", I: "استخر", J: "باغ",
  K: "ایستگاه", L: "بازی‌کده", M: "میدان", N: "سینما", O: "دریاچه",
  P: "نانوایی", Q: "استودیو", R: "اسکله", S: "مرکز خرید", T: "فانوس دریایی"
};
const places = new Map();
const roads = new Map();
let outgoing;

function svg(tag, attributes, parent, text) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  if (text !== undefined) element.textContent = text;
  parent.append(element);
  return element;
}

function drawRoad(edge, from, to, size) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  const road = svg("g", { class: "road" }, byId("roads"));
  roads.set(edge.from + edge.to, road);

  // Draw along the local x axis and rotate the arrow toward the destination.
  const arrow = svg("g", { transform: `translate(${from.x} ${from.y}) rotate(${angle})` }, road);
  const tip = length - 30 * size;
  for (const style of ["casing", "line", "flow"]) {
    svg("path", { class: style, d: `M${21 * size} 0 H${tip - 7 * size}` }, arrow);
  }
  svg("path", {
    class: "head", d: "M0 0 l-14 -7.5 2 7.5 -2 7.5Z",
    transform: `translate(${tip} 0) scale(${size})`
  }, arrow);

  const x = (from.x + to.x) / 2;
  const y = (from.y + to.y) / 2;
  const label = svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, road);
  svg("rect", { class: "time", x: -14, y: -12, width: 28, height: 24, rx: 9 }, label);
  svg("text", { class: "minutes", y: 5 }, label, fa.format(edge.weight));
}

function drawPlace({ id, name }) {
  const label = names[id] || name;
  const group = svg("g", {
    class: "place", role: "button", tabindex: 0, "aria-label": id + " " + label
  }, byId("places"));
  places.set(id, group);
  svg("title", {}, group, id + " · " + name);
  svg("circle", { class: "ring", r: 28 }, group);
  svg("circle", { class: "marker", r: 21 }, group);
  svg("text", { class: "letter", y: 7 }, group, id);
  svg("text", { class: "name", y: 36, direction: "rtl" }, group, label);
  group.addEventListener("click", () => selectPlace(id));
  group.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectPlace(id);
    }
  });
  for (const field of [startField, endField]) {
    const option = new Option(label + "  ·  " + id, id);
    option.title = name;
    field.add(option);
  }
}

function selectPlace(id) {
  if (startField.value && endField.value) {
    startField.value = id;
    endField.value = "";
  } else if (startField.value) {
    endField.value = id;
  } else {
    startField.value = id;
  }
  renderRoute();
}

function showStops(route) {
  const { stops, minutes } = route;
  byId("duration").textContent = fa.format(minutes) + " دقیقه";
  byId("hops").textContent = fa.format(stops.length - 1) + " خیابان";
  let elapsed = 0;
  stops.forEach((id, index) => {
    if (index > 0) {
      const previous = stops[index - 1];
      roads.get(previous + id).classList.add("active");
      elapsed += outgoing.get(previous).find(edge => edge.to === id).weight;
    }
    if (index > 0 && index < stops.length - 1) places.get(id).classList.add("via");
    const row = document.createElement("li");
    row.className = "stop";
    const letter = document.createElement("b");
    letter.textContent = id;
    const time = document.createElement("small");
    time.textContent = fa.format(elapsed) + " دقیقه";
    row.append(letter, names[id], time);
    byId("stops").append(row);
  });
}

function showPrompt(heading, detail) {
  byId("prompt").querySelector("h3").textContent = heading;
  byId("prompt").querySelector("p").textContent = detail;
}

function renderRoute() {
  const start = startField.value;
  const end = endField.value;
  for (const [id, place] of places) {
    place.classList.remove("via");
    place.classList.toggle("start", id === start);
    place.classList.toggle("end", id === end);
    place.setAttribute("aria-pressed", String(id === start || id === end));
  }
  for (const road of roads.values()) road.classList.remove("active");
  const empty = !start && !end;
  byId("clear").hidden = empty;
  byId("sample").hidden = !empty;
  startField.classList.toggle("chosen", Boolean(start));
  endField.classList.toggle("chosen", Boolean(end));
  byId("stops").replaceChildren();
  byId("stops").scrollLeft = 0;
  byId("status").scrollTop = 0;
  const route = start && end ? fastestRoute(outgoing, start, end) : null;
  map.classList.toggle("routed", Boolean(route && route.stops.length > 1));
  byId("result").hidden = !route;
  byId("prompt").hidden = Boolean(route);
  if (route) {
    showStops(route);
  } else if (start && end) {
    showPrompt("مسیری پیدا نشد (No route)", `با توجه به جهت خیابان‌ها، از ${names[start]} به ${names[end]} راهی وجود ندارد.`);
  } else if (start) {
    showPrompt("مقصد را انتخاب کن", `از ${names[start]} به کجا می‌روی؟`);
  } else if (end) {
    showPrompt("مبدأ را انتخاب کن", `از کجا به ${names[end]} می‌روی؟`);
  } else {
    showPrompt("از کجا به کجا؟", "روی نقشه اول مبدأ و بعد مقصد را انتخاب کن.");
  }
}

function positionMap(graph, stretch, size) {
  const nodes = new Map();
  for (const node of graph.nodes) {
    const { id, x } = node;
    const y = 300 + (node.y - 300) * stretch;
    nodes.set(id, { x, y });
    const place = places.get(id);
    place.setAttribute("transform", `translate(${x} ${y}) scale(${size})`);
    const label = place.querySelector(".name");
    // Keep names beside vertical roads and inside the eastern edge of the map.
    let offset = 42;
    if (node.y === 525) offset = 0;
    else if (node.x === 860 && size > 1.25) offset = 30;
    label.setAttribute("x", offset);
  }
  byId("scenery").setAttribute("transform", `translate(0 300) scale(1 ${stretch}) translate(0 -300)`);
  byId("roads").replaceChildren();
  for (const edge of graph.edges) drawRoad(edge, nodes.get(edge.from), nodes.get(edge.to), size);
  renderRoute();
}

function enableNavigation(graph) {
  let zoom = 1;
  let centerX = 480;
  let centerY = 300;
  let scale;
  let drag;
  let stretch;
  let markerSize;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function updateView() {
    const width = map.clientWidth;
    const height = map.clientHeight;
    const compact = getComputedStyle(document.querySelector(".panel")).display === "contents";
    const usableHeight = Math.max(180, height - (compact ? 110 : 88));
    // Use spare vertical space in portrait mode to spread out the four rows.
    const rowScale = compact ? clamp(usableHeight * 1.6 / width, 1, 1.8) : 1;
    const size = clamp(740 / width, 1, Math.min(1.52, rowScale * 1.24));
    if (rowScale !== stretch || markerSize !== size) {
      stretch = rowScale;
      markerSize = size;
      positionMap(graph, stretch, markerSize);
    }
    scale = Math.min(width / 960, usableHeight / (600 * stretch)) * zoom;
    centerX = clamp(centerX, 100, 860);
    centerY = clamp(centerY, 300 - 225 * stretch, 300 + 225 * stretch);
    const viewWidth = width / scale;
    const viewHeight = height / scale;
    const top = centerY - viewHeight / 2 + (compact ? 0 : 26 / scale);
    map.setAttribute("viewBox", [centerX - viewWidth / 2, top, viewWidth, viewHeight].join(" "));
    byId("zoom-in").disabled = zoom >= 3;
    byId("zoom-out").disabled = zoom <= 1;
  }

  function zoomTo(value, event) {
    const next = clamp(value, 1, 3);
    if (next === 1) {
      centerX = 480;
      centerY = 300;
    } else if (event) {
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(map.getScreenCTM().inverse());
      centerX += (point.x - centerX) * (1 - zoom / next);
      centerY += (point.y - centerY) * (1 - zoom / next);
    }
    zoom = next;
    updateView();
  }

  byId("zoom-in").onclick = () => zoomTo(zoom + 0.5);
  byId("zoom-out").onclick = () => zoomTo(zoom - 0.5);
  byId("fit-map").onclick = () => zoomTo(1);
  map.addEventListener("wheel", event => {
    if (event.ctrlKey) return;
    event.preventDefault();
    zoomTo(zoom - Math.sign(event.deltaY) * 0.25, event);
  }, { passive: false });
  map.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary) return;
    drag = { x: event.clientX, y: event.clientY, centerX, centerY };
  });
  map.addEventListener("pointermove", event => {
    if (!drag || !event.buttons || !event.isPrimary) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.hypot(dx, dy) < 5) return;
    map.setPointerCapture(event.pointerId);
    map.classList.add("dragging");
    centerX = drag.centerX - dx / scale;
    centerY = drag.centerY - dy / scale;
    updateView();
  });
  function stopDrag() {
    drag = null;
    map.classList.remove("dragging");
  }
  window.addEventListener("pointerup", stopDrag);
  window.addEventListener("pointercancel", stopDrag);
  updateView();
  new ResizeObserver(updateView).observe(map);
}

function setDaylight(day) {
  document.documentElement.classList.toggle("day", day);
  const button = byId("theme");
  button.title = day ? "نمای شب" : "نمای روز";
  button.setAttribute("aria-label", button.title);
  button.querySelector("use").setAttribute("href", day ? "#moon" : "#sun");
  byId("taxi").src = day ? "taxi.svg" : "taxi-night.svg";
  document.querySelector('meta[name="theme-color"]').content = day ? "#f8fafc" : "#101c33";
  drawCity(byId("scenery"), day);
}

function initialize(graph) {
  outgoing = buildNeighbors(graph);
  setDaylight(false);
  graph.nodes.forEach(drawPlace);
  startField.onchange = endField.onchange = renderRoute;
  byId("reverse").onclick = () => {
    [startField.value, endField.value] = [endField.value, startField.value];
    renderRoute();
  };
  byId("sample").onclick = () => {
    startField.value = "A";
    endField.value = "B";
    byId("fit-map").click();
    renderRoute();
  };
  byId("clear").onclick = () => {
    startField.value = endField.value = "";
    renderRoute();
  };
  byId("guide").onclick = () => document.querySelector("dialog").showModal();
  byId("theme").onclick = () => setDaylight(!document.documentElement.classList.contains("day"));
  enableNavigation(graph);
}

async function loadGraph() {
  if (location.protocol === "file:") return offlineGraph;
  const response = await fetch("graph.json");
  if (!response.ok) throw new Error("Cannot load graph.json");
  return response.json();
}

loadGraph().then(initialize).catch(error => {
  console.error(error);
  showPrompt("نقشه بارگذاری نشد", "فایل‌های برنامه را بررسی کن و صفحه را دوباره باز کن.");
});

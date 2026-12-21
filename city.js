"use strict";

// Scenery lives below the graph and never participates in route selection.
function drawCity(layer, day) {
  layer.replaceChildren();
  const defs = svg("defs", {}, layer);
  const street = day ? "#fdfdfb" : "#101c30";
  const pavement = day ? "#e4e6e2" : "#20324a";
  const grass = day ? "#c0e4b7" : "#194047";
  const water = day ? "#83d1ed" : "#125787";
  const trail = day ? "#f5f2d9" : "#386360";
  const light = day ? "#fff7e2" : "#ffda8b";

  function rect(parent, x, y, width, height, rx, fill) {
    return svg("rect", { x, y, width, height, rx, fill }, parent);
  }

  function path(parent, d, stroke, width, extra = {}) {
    return svg("path", {
      d, stroke, "stroke-width": width, "stroke-linecap": "round", fill: "none", ...extra
    }, parent);
  }

  function group(parent, x, y, angle = 0) {
    return svg("g", { transform: `translate(${x} ${y}) rotate(${angle})` }, parent);
  }

  function glow(id, color, opacity) {
    const gradient = svg("radialGradient", { id }, defs);
    svg("stop", { offset: 0, "stop-color": color, "stop-opacity": opacity }, gradient);
    svg("stop", { offset: 1, "stop-color": color, "stop-opacity": 0 }, gradient);
  }

  glow("lamp-glow", "#ffba60", day ? 0 : .38);
  glow("pool-glow", "#43e4ff", day ? 0 : .24);

  function lamp(parent, x, y) {
    svg("circle", { cx: x, cy: y, r: 12, fill: "url(#lamp-glow)" }, parent);
    svg("circle", { cx: x, cy: y, r: 1.55, fill: light }, parent);
  }

  const tree = svg("g", { id: "tree" }, defs);
  svg("ellipse", { cx: 2, cy: 4, rx: 7, ry: 6, fill: "#052d37", opacity: .25 }, tree);
  svg("circle", { r: 7, fill: day ? "#65b585" : "#103735" }, tree);
  svg("circle", { cx: -1, cy: -1.6, r: 5.8, fill: day ? "#96d199" : "#256055" }, tree);
  path(tree, "M-5 -2q.5-3 4-4", day ? "#c3e7a1" : "#347c67", 1.5);
  function trees(parent, positions) {
    for (const [x, y, size = 1] of positions) {
      svg("use", { href: "#tree", transform: `translate(${x} ${y}) scale(${size})` }, parent);
    }
  }

  // A small set of street blocks repeats beyond the playable area when panning.
  const roofs = day ? ["#faf8f2", "#f2f1e9", "#fdfaf7", "#eeece8"]
                    : ["#304662", "#344963", "#293f59", "#2c4462"];
  function building(parent, x, y, w, h, variant) {
    const depth = 4 + variant * 2;
    rect(parent, x + 3, y + depth + 2, w, h, 3, day ? "#d1d7d4" : "#16273d");
    rect(parent, x, y + depth, w, h, 2, day ? "#c9ced1" : "#142338");
    const glass = day ? "#b0c1c6" : variant % 2 ? "#ffc77e" : "#a2dcfa";
    for (let i = 3; i < w - 4; i += 6) {
      if ((i + x + variant) % 5 < 3) {
        const window = rect(parent, x + i, y + h + 1, 3, 2, .5, glass);
        window.setAttribute("opacity", .48);
      }
    }
    rect(parent, x, y, w, h, 2, roofs[variant]);
    path(parent, `M${x + 2} ${y + h - 1}h${w - 4}`, day ? "#fff" : "#415770", 1.2);
    if (w >= 28) {
      rect(parent, x + 5, y + 4, w * .36, h * .44, 1, day ? "#e5e6e3" : "#273a51");
      rect(parent, x + 6, y + 4, w * .36 - 2, h * .44 - 2, 1, day ? "#f4f4f1" : "#3c516a");
    }
  }

  const district = svg("pattern", {
    id: "district", x: 100, y: 75, width: 380, height: 300, patternUnits: "userSpaceOnUse"
  }, defs);
  rect(district, 0, 0, 380, 300, 0, street);
  const lots = [
    [[22, 21, 21, 32], [49, 21, 26, 20], [49, 53, 26, 29], [22, 69, 21, 25],
     [21, 105, 54, 16], [94, 21, 44, 32], [144, 21, 24, 32], [94, 69, 22, 51],
     [123, 69, 45, 19], [123, 102, 45, 19]],
    [[22, 22, 39, 26], [68, 22, 20, 26], [95, 22, 34, 26], [137, 22, 30, 26],
     [22, 74, 26, 42], [54, 74, 27, 21], [54, 106, 27, 14], [99, 74, 38, 46],
     [143, 74, 24, 20], [144, 104, 23, 16]],
    [[22, 20, 53, 36], [84, 20, 20, 36], [120, 21, 48, 14], [120, 45, 48, 22],
     [120, 80, 19, 40], [146, 80, 22, 40], [22, 81, 24, 39], [52, 81, 52, 17], [52, 109, 52, 13]],
    [[24, 21, 30, 25], [60, 21, 39, 25], [24, 61, 30, 24], [60, 61, 39, 24],
     [24, 99, 75, 20], [123, 21, 45, 41], [123, 79, 45, 40]]
  ];
  const alleys = ["M84 14V136M85 64H176", "M14 62H176M90 62V136",
    "M112 14V136M14 72H112", "M110 14V136"];
  lots.forEach((buildings, i) => {
    const block = group(district, (i % 2) * 190, Math.floor(i / 2) * 150);
    rect(block, 12, 12, 166, 126, 12, day ? "#dadece" : "#293b51");
    rect(block, 14, 14, 162, 122, 10, pavement);
    path(block, alleys[i], street, 6);
    buildings.forEach(([x, y, w, h], j) => building(block, x, y, w, h, (i + j) % 4));
    lamp(block, 16, 95 - i * 12);
    lamp(block, 133 - i * 18, 135);
    trees(block, [[91 + i * 10, 15, .66], [173, 90 - i * 13, .68], [58, 133, .63]]);
  });
  rect(layer, -3000, -3000, 6000, 6000, 0, "url(#district)");

  function park(x, y, width, height) {
    const garden = group(layer, x, y);
    rect(garden, 0, 0, width, height, 11, grass);
    path(garden, `M0 ${height * .75}Q${width * .53} ${height * .9} ${width} ${height * .22}
      M${width * .18} 0Q${width * .3} ${height * .6} ${width * .8} ${height}`, trail, 4);
    trees(garden, [[15, 17], [12, 31, .75], [width - 17, height - 19, 1.2],
      [width - 32, height - 13, .8], [width - 30, 12], [26, height - 13, .8],
      [width - 16, 19, .85], [width * .55, 17, .7], [16, height - 23, .62]]);
    lamp(garden, width * .23, height * .78);
    lamp(garden, width * .72, height * .47);
    return garden;
  }
  park(113, -62, 163, 63);
  park(303, -63, 164, 125);
  park(493, 88, 83, 124);
  park(683, -61, 93, 123);
  park(873, 88, 164, 124);
  park(683, 238, 51, 124);
  park(303, 538, 164, 124);
  park(683, 538, 164, 124);
  park(-77, 538, 164, 124);
  park(1063, 238, 164, 124);

  const square = park(113, 238, 164, 124);
  path(square, "M0 62H164M82 0V124", trail, 7);
  for (const [r, fill] of [[35, trail], [29, pavement], [24, water], [14, "#58b8cf"], [6, "#baeff7"]]) {
    svg("circle", { cx: 82, cy: 62, r, fill }, square);
  }
  svg("circle", { cx: 82, cy: 62, r: 47, fill: "url(#pool-glow)" }, square);
  trees(square, [[38, 23, 1.2], [124, 26, .9], [41, 101], [127, 95, 1.15]]);
  const stadium = park(303, 238, 164, 124);
  rect(stadium, 25, 24, 114, 76, 36, day ? "#ee967f" : "#9a5d55");
  rect(stadium, 30, 29, 104, 66, 31, day ? "#86cb94" : "#287365");
  for (const x of [44, 64, 84, 104]) {
    rect(stadium, x, 38, 10, 48, 0, day ? "#98d69c" : "#317f67");
  }
  path(stadium, "M44 38h76v48H44z M82 38v48 M44 52h12v20H44 M120 52h-12v20h12 M90 62a8 8 0 1 1-16 0 8 8 0 1 1 16 0", "#caefdc", 1.6);
  for (const x of [42, 122]) {
    for (const y of [28, 96]) {
      svg("circle", { cx: x, cy: y, r: 30, fill: "url(#pool-glow)" }, stadium);
      path(stadium, `M${x - 5} ${y}h10`, "#dbf6ff", 3);
    }
  }
  const pool = park(683, 88, 164, 124);
  rect(pool, 26, 28, 112, 70, 10, day ? "#fff5db" : "#386078");
  rect(pool, 31, 33, 102, 60, 5, day ? "#73d0f1" : "#197c9e");
  for (const y of [45, 57, 69, 81]) {
    path(pool, `M36 ${y}h92`, "#a4eff6", 1.7, { "stroke-dasharray": "4 4" });
  }
  svg("circle", { cx: 82, cy: 64, r: 67, fill: "url(#pool-glow)" }, pool);
  const lake = park(873, 238, 164, 124);
  svg("path", {
    d: "M26 87C2 45 45 17 74 34S123 14 140 38 124 90 91 82 44 111 26 87Z",
    fill: water, stroke: day ? "#c3e9ee" : "#28749a", "stroke-width": 4
  }, lake);

  const river = "M-115 -300C-145 -55 55 31 29 209S-12 409 178 454C302 484 390 417 528 448S663 472 776 453S948 487 944 600 865 795 1100 1000";
  for (const [stroke, width] of [[street, 72], [grass, 61], [day ? "#addef2" : "#246a92", 49], [water, 43]]) {
    path(layer, river, stroke, width);
  }
  path(layer, river, day ? "#effaff" : "#4d98c2", 1.6, {
    "stroke-dasharray": "13 25 4 73 18 42", transform: "translate(-6 -8)"
  });
  path(layer, river, day ? "#d2f3ff" : "#27719f", 2, {
    "stroke-dasharray": "40 20 24 33 12 62", transform: "translate(5 10)"
  });
  const railing = day ? "#c4c5ba" : "#405774";
  path(layer, "M860 375 670 525", railing, 30);
  path(layer, "M860 375 670 525", street, 24);
  for (const [x, y, angle] of [[100, 430, 0], [290, 461, 0], [480, 441, 0], [670, 465, 0], [860, 454, 0], [938, 525, 90]]) {
    const bridge = group(layer, x, y, angle);
    rect(bridge, -16, -41, 32, 82, 3, street);
    path(bridge, "M-15 -39v78 M15 -39v78", railing, 3);
    for (const side of [-15, 15]) {
      lamp(bridge, side, -28);
      lamp(bridge, side, 28);
    }
  }
  for (const [x, y, angle] of [[190, 458, 12], [580, 465, 9], [24, 279, -78], [934, 592, 92]]) {
    const boat = group(layer, x, y, angle);
    svg("path", { d: "M-11 -5H1Q9 -5 13 0 9 5 1 5H-11Z", stroke: water, fill: "#d5eaf7" }, boat);
    rect(boat, -6, -3, 10, 6, 2, "#f18651");
    path(boat, "M-16 -4l-9 -2M-16 4l-9 2", day ? "#daf6ff" : "#67aace", 2);
    lamp(boat, 8, 0);
  }
}

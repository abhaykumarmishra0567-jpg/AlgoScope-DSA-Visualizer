"use strict";

const $ = id => document.getElementById(id);
const defaultArray = "42, 17, 68, 9, 31, 55, 24, 80";
const defaultEdges = "A-B, A-C, B-D, B-E, C-F, E-F";
let selected = "bubble", frames = [], index = 0, timer = null, installPrompt;
const groups = Object.groupBy
    ? Object.groupBy(Object.keys(catalog), k => catalog[k].group)
    : Object.keys(catalog).reduce((out, k) => ((out[catalog[k].group] ??= []).push(k), out), {});

function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
}

for (const [group, keys] of Object.entries(groups)) {
    $("navigation").append(element("h3", group));
    for (const key of keys) {
        const button = element("button", catalog[key].title);
        button.dataset.key = key;
        button.onclick = () => selectAlgorithm(key);
        $("navigation").append(button);
    }
}

const group = () => catalog[selected].group;
function pause() {
    clearTimeout(timer);
    timer = null;
    $("play").textContent = "▶ Play";
}

function selectAlgorithm(key) {
    const before = group();
    pause();
    selected = key;
    const info = catalog[key], g = group();
    $("group").textContent = info.group;
    $("title").textContent = info.title;
    $("description").textContent = info.description;
    $("time").textContent = info.time;
    $("space").textContent = info.space;
    document.querySelectorAll("nav button").forEach(b => {
        b.classList.toggle("selected", b.dataset.key === key);
        b.setAttribute("aria-current", b.dataset.key === key ? "true" : "false");
    });
    if (g === "Graphs" && before !== "Graphs") {
        $("input").value = defaultEdges;
        $("operand").value = "A";
    } else if (g !== "Graphs" && before === "Graphs") {
        $("input").value = defaultArray;
        $("operand").value = "31";
    }
    $("inputLabel").textContent = g === "Graphs" ? "Undirected edges (A-B, B-C)" :
        g === "Trees" ? "Tree insertion order" : "Values (comma separated)";
    $("operandLabel").textContent = g === "Graphs" ? "Start vertex" : g === "Searching" ? "Target" : "Value";
    $("operationGroup").hidden = !["Trees", "Data structures"].includes(g);
    const ops = selected === "bst" ? [
        ["inorder", "Inorder"], ["preorder", "Preorder"], ["postorder", "Postorder"],
        ["insert", "Insert"], ["remove", "Delete"]
    ] : selected === "stack" ? [["insert", "Push"], ["remove", "Pop"], ["inspect", "Peek"]] :
        selected === "queue" ? [["insert", "Enqueue"], ["remove", "Dequeue"], ["inspect", "Peek"]] :
        [["insert", "Append"], ["remove", "Delete value"], ["inspect", "Traverse"]];
    $("operation").replaceChildren(...ops.map(([v, t]) => new Option(t, v)));
    toggleOperand();
    $("random").hidden = g === "Graphs";
    $("pseudocode").replaceChildren(...info.steps.map(s => element("li", s)));
    showCode();
    prepare();
}

function toggleOperand() {
    const op = $("operation").value, g = group();
    $("operandGroup").hidden = !(g === "Searching" || g === "Graphs" ||
        (["Data structures", "Trees"].includes(g) && (op === "insert" ||
        (op === "remove" && ["bst", "list"].includes(selected)))));
}

function number(text) {
    if (!/^-?\d+$/.test(text.trim())) throw Error("Use whole numbers.");
    const n = Number(text);
    if (!Number.isSafeInteger(n) || Math.abs(n) > 999) throw Error("Values must be between -999 and 999.");
    return n;
}

function prepare() {
    pause();
    $("error").hidden = true;
    try {
        const g = group(), raw = $("input").value.trim(), op = $("operation").value;
        let result;
        if (g === "Graphs") {
            const start = $("operand").value.trim();
            if (!/^[A-Za-z0-9]{1,3}$/.test(start)) throw Error("Start vertex must contain 1–3 letters or digits.");
            const edges = raw ? raw.split(",").map(text => {
                const pair = text.trim().split("-").map(t => t.trim());
                if (pair.length !== 2 || pair.some(n => !/^[A-Za-z0-9]{1,3}$/.test(n)))
                    throw Error("Use comma-separated edges such as A-B, B-C.");
                return pair;
            }) : [];
            if (edges.length > 35 || new Set([start, ...edges.flat()]).size > 12)
                throw Error("Use at most 12 vertices and 35 edges.");
            if (edges.some(([a, b]) => a === b)) throw Error("Self-loops are not supported.");
            result = algorithms.graph(selected, edges, start);
        } else {
            const values = raw ? raw.split(",").map(number) : [];
            if (values.length > 24) throw Error("Use at most 24 values.");
            if (["Data structures", "Trees"].includes(g) && op === "insert" && values.length >= 24)
                throw Error("Use fewer than 24 values before inserting.");
            if (["Sorting", "Searching"].includes(g) && !values.length) throw Error("Enter at least one value.");
            const value = $("operandGroup").hidden ? null : number($("operand").value);
            if (g === "Sorting") result = algorithms.sort(selected, values);
            else if (g === "Searching") result = algorithms.search(selected, values, value);
            else if (g === "Trees") result = algorithms.bst(values, op, value);
            else result = algorithms.structure(selected, values, op, value);
        }
        frames = result;
        index = 0;
        $("seek").max = frames.length - 1;
        render();
    } catch (err) {
        frames = [];
        index = 0;
        $("viz").replaceChildren();
        $("message").textContent = "Correct the input and try again.";
        $("stats").replaceChildren();
        $("stepCount").textContent = "";
        $("seek").max = 0;
        $("play").disabled = $("previous").disabled = $("next").disabled = true;
        $("commit").hidden = true;
        $("error").textContent = err.message;
        $("error").hidden = false;
    }
}

function showCode() {
    $("code").textContent = catalog[selected][$("language").value];
}

function render() {
    if (!frames.length) return;
    const f = frames[index], g = group(), last = index === frames.length - 1;
    $("stepCount").textContent = (index + 1) + " / " + frames.length;
    $("seek").value = index;
    $("message").textContent = f.message;
    $("previous").disabled = index === 0;
    $("next").disabled = last;
    $("play").disabled = frames.length < 2;
    $("pseudocode").querySelectorAll("li").forEach((li, i) => li.classList.toggle("current", i === f.line));
    $("viz").replaceChildren();
    if (["Sorting", "Searching"].includes(g)) renderBars(f, last);
    else if (g === "Data structures") renderNodes(f);
    else drawNetwork(f);
    const stats = [];
    for (const [key, label] of [["comparisons", "Comparisons"], ["swaps", "Swaps"], ["writes", "Writes"]])
        if (f[key] != null) stats.push([label, f[key]]);
    if (f.order) stats.push(["Visit order", f.order.join(" → ") || "—"]);
    if (f.frontier) stats.push([selected === "bfs" ? "Queue" : "Stack", f.frontier.join(", ") || "Empty"]);
    if (g === "Data structures") stats.push(["Size", f.values.length]);
    if (["Sorting", "Searching"].includes(g) && f.values.some(v => v < 0))
        stats.push(["Bar height", "Absolute value"]);
    $("stats").replaceChildren(...stats.map(([label, value]) => {
        const node = element("span", label, "stat");
        node.append(element("b", value));
        return node;
    }));
    $("commit").hidden = !(last && ["Trees", "Data structures"].includes(g) && ["insert", "remove"].includes($("operation").value));
}

function renderBars(f, last) {
    const bars = element("div", null, "bars");
    const max = Math.max(1, ...f.values.map(Math.abs));
    for (const [i, value] of f.values.entries()) {
        const slot = element("div", null, "bar-slot");
        const bar = element("div", value, "bar");
        bar.style.height = (Math.abs(value) / max * 85 + 10) + "%";
        bar.title = "Index " + i + ": " + value + " (height = absolute magnitude)";
        if (last && (group() === "Sorting" || f.found === i)) bar.classList.add("finished");
        else if (f.active.includes(i)) bar.classList.add("current");
        else if (f.range && (i < f.range[0] || i > f.range[1])) bar.classList.add("faded");
        slot.append(bar, element("small", i));
        bars.append(slot);
    }
    $("viz").append(bars);
}

function renderNodes(f) {
    const nodes = element("div", null, "nodes" + (selected === "stack" ? " stack" : ""));
    f.values.forEach((v, i) => {
        const cell = element("div", v, "node");
        if (f.active.includes(i)) cell.classList.add("current");
        const label = selected === "stack" && i === f.values.length - 1 ? "TOP" :
            selected === "queue" ? (i === 0 && i === f.values.length - 1 ? "FRONT / REAR" : i === 0 ? "FRONT" : i === f.values.length - 1 ? "REAR" : "") :
            selected === "list" && i === 0 ? "HEAD" : "";
        if (label) cell.append(element("small", label));
        nodes.append(cell);
        if (selected === "list") nodes.append(element("span", "→", "arrow"));
    });
    if (selected === "list") nodes.append(element("span", "null", "arrow"));
    else if (!f.values.length) nodes.append(element("p", "Empty structure"));
    $("viz").append(nodes);
}

function drawNetwork(f) {
    const canvas = element("canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", f.message + (f.order ? "; visited " + f.order.join(", ") : ""));
    $("viz").append(canvas);
    const width = Math.max(280, $("viz").clientWidth), height = 310;
    const scale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(scale, scale);
    const css = getComputedStyle(document.documentElement);
    const color = p => css.getPropertyValue(p).trim();
    const positions = new Map(), links = [];
    if (group() === "Trees") {
        let count = 0, maxDepth = 0;
        const collect = (n, depth) => {
            if (!n) return;
            collect(n.left, depth + 1);
            positions.set(n.value, { col: count++, depth });
            maxDepth = Math.max(maxDepth, depth);
            if (n.left) links.push([n.value, n.left.value]);
            if (n.right) links.push([n.value, n.right.value]);
            collect(n.right, depth + 1);
        };
        collect(f.tree, 0);
        const expandedWidth = Math.max(width, count * 48 + 24);
        const expandedHeight = Math.max(height, (maxDepth + 1) * 50 + 30);
        if (expandedWidth !== width || expandedHeight !== height) {
            canvas.style.width = expandedWidth + "px";
            canvas.style.height = expandedHeight + "px";
            canvas.width = expandedWidth * scale;
            canvas.height = expandedHeight * scale;
            ctx.scale(scale, scale);
        }
        const w = expandedWidth, h = expandedHeight;
        for (const p of positions.values()) {
            p.x = 24 + (w - 48) * (p.col + .5) / Math.max(1, count);
            p.y = maxDepth ? 28 + (h - 56) * p.depth / maxDepth : h / 2;
        }
    } else {
        const radius = Math.min(width, height) / 2 - 38;
        f.nodes.forEach((n, i) => {
            const angle = -Math.PI / 2 + 2 * Math.PI * i / f.nodes.length;
            positions.set(n, { x: width / 2 + radius * Math.cos(angle), y: height / 2 + radius * Math.sin(angle) });
        });
        links.push(...f.edges);
    }
    ctx.strokeStyle = color("--muted");
    ctx.lineWidth = 1.5;
    for (const [a, b] of links) {
        const p = positions.get(a), q = positions.get(b);
        if (!p || !q) continue;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
    }
    for (const [node, p] of positions) {
        ctx.fillStyle = f.active.includes(node) ? color("--current") :
            f.order.includes(node) ? color("--success") : color("--bar");
        ctx.beginPath(); ctx.arc(p.x, p.y, 19, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#111827"; ctx.font = "bold 13px system-ui";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(node, p.x, p.y);
    }
    if (!positions.size) {
        ctx.fillStyle = color("--muted"); ctx.font = "14px system-ui";
        ctx.textAlign = "center"; ctx.fillText("Empty tree", width / 2, height / 2);
    }
}

$("prepare").onclick = prepare;
$("operation").onchange = () => { toggleOperand(); prepare(); };
$("random").onclick = () => {
    $("input").value = Array.from({ length: 10 }, () => Math.floor(Math.random() * 90) + 10).join(", ");
    prepare();
};
$("reset").onclick = () => { pause(); index = 0; render(); };
$("previous").onclick = () => { pause(); index = Math.max(0, index - 1); render(); };
$("next").onclick = () => { pause(); index = Math.min(frames.length - 1, index + 1); render(); };
$("seek").oninput = () => { pause(); index = Number($("seek").value); render(); };
$("play").onclick = () => {
    if (timer !== null) { pause(); return; }
    if (index === frames.length - 1) index = 0;
    $("play").textContent = "Ⅱ Pause";
    render();
    const tick = () => {
        if (index >= frames.length - 1) { pause(); return; }
        index++;
        render();
        if (index >= frames.length - 1) pause();
        else timer = setTimeout(tick, 1050 - Number($("speed").value) * 95);
    };
    timer = setTimeout(tick, 1050 - Number($("speed").value) * 95);
};
$("commit").onclick = () => {
    const f = frames[index], values = [];
    if (group() === "Trees") {
        const walk = n => { if (n) { values.push(n.value); walk(n.left); walk(n.right); } };
        walk(f.tree);
    } else values.push(...f.values);
    $("input").value = values.join(", ");
    // Do not immediately repeat the operation on the resulting structure.
    $("operation").value = group() === "Trees" ? "inorder" : "inspect";
    toggleOperand();
    prepare();
};
$("language").onchange = showCode;
$("copy").onclick = async () => {
    try {
        await navigator.clipboard.writeText($("code").textContent);
        $("copy").textContent = "Copied";
    } catch {
        $("copy").textContent = "Select code to copy";
    }
    setTimeout(() => $("copy").textContent = "Copy", 1600);
};
try { document.documentElement.dataset.theme = localStorage.getItem("algoscope-theme") || "dark"; } catch {}
$("theme").onclick = () => {
    const theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("algoscope-theme", theme); } catch {}
    render();
};
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installPrompt = e; });
$("install").onclick = async () => {
    if (installPrompt) {
        await installPrompt.prompt();
        installPrompt = null;
    } else alert("On the deployed HTTPS site, use your browser menu → Install app or Add to Home Screen.");
};
window.addEventListener("resize", () => { if (frames.length && ["Trees", "Graphs"].includes(group())) render(); });
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("./sw.js").catch(console.warn);
selectAlgorithm(selected);

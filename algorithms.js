"use strict";

const algorithms = (() => {
    const copy = value => JSON.parse(JSON.stringify(value));

    function sort(name, input) {
        const a = [...input], frames = [];
        let comparisons = 0, swaps = 0, writes = 0;
        const frame = (message, active = [], line = 0) =>
            frames.push({ values: [...a], active, message, line, comparisons, swaps, writes });
        const compare = (i, j) => {
            comparisons++;
            frame("Compare " + a[i] + " and " + a[j], [i, j], 1);
            return a[i] - a[j];
        };
        const swap = (i, j) => {
            if (i === j) return;
            [a[i], a[j]] = [a[j], a[i]];
            swaps++;
            writes += 2;
            frame("Swap positions " + i + " and " + j, [i, j], 2);
        };
        frame("Initial array");
        if (name === "bubble") {
            for (let end = a.length - 1; end > 0; end--) {
                let changed = false;
                for (let j = 0; j < end; j++) {
                    if (compare(j, j + 1) > 0) {
                        swap(j, j + 1);
                        changed = true;
                    }
                }
                if (!changed) break;
            }
        } else if (name === "selection") {
            for (let i = 0; i < a.length - 1; i++) {
                let min = i;
                for (let j = i + 1; j < a.length; j++)
                    if (compare(j, min) < 0) min = j;
                swap(i, min);
            }
        } else if (name === "insertion") {
            for (let i = 1; i < a.length; i++) {
                let j = i;
                while (j > 0 && compare(j - 1, j) > 0) {
                    swap(j - 1, j);
                    j--;
                }
            }
        } else if (name === "merge") {
            function merge(lo, hi) {
                if (hi - lo < 2) return;
                const mid = Math.floor((lo + hi) / 2);
                merge(lo, mid);
                merge(mid, hi);
                const left = a.slice(lo, mid), right = a.slice(mid, hi);
                let i = 0, j = 0, k = lo;
                while (i < left.length && j < right.length) {
                    comparisons++;
                    frame("Compare " + left[i] + " and " + right[j] + " from temporary halves", [k], 1);
                    a[k] = left[i] <= right[j] ? left[i++] : right[j++];
                    writes++;
                    frame("Write " + a[k] + " at position " + k, [k++], 2);
                }
                for (const value of [...left.slice(i), ...right.slice(j)]) {
                    a[k] = value;
                    writes++;
                    frame("Copy remaining value " + value, [k++], 2);
                }
            }
            merge(0, a.length);
        } else if (name === "quick") {
            function quick(lo, hi) {
                if (lo >= hi) return;
                let i = lo;
                frame("Choose pivot " + a[hi], [hi], 0);
                for (let j = lo; j < hi; j++)
                    if (compare(j, hi) <= 0) swap(i++, j);
                swap(i, hi);
                quick(lo, i - 1);
                quick(i + 1, hi);
            }
            quick(0, a.length - 1);
        } else if (name === "heap") {
            function sift(n, i) {
                while (true) {
                    let largest = i;
                    const l = i * 2 + 1, r = l + 1;
                    if (l < n && compare(l, largest) > 0) largest = l;
                    if (r < n && compare(r, largest) > 0) largest = r;
                    if (largest === i) break;
                    swap(i, largest);
                    i = largest;
                }
            }
            for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) sift(a.length, i);
            for (let end = a.length - 1; end > 0; end--) {
                swap(0, end);
                sift(end, 0);
            }
        } else throw Error("Unknown sorting algorithm");
        frame("Sorted in ascending order", [], 3);
        return frames;
    }

    function search(name, input, target) {
        const a = name === "binary" ? [...input].sort((x, y) => x - y) : [...input];
        const frames = [];
        let comparisons = 0, found = -1;
        const frame = (message, active = [], line = 0, range = null) =>
            frames.push({ values: [...a], active, message, line, range, comparisons, found });
        frame(name === "binary" ? "Binary search uses a sorted array" : "Start at index 0");
        if (name === "binary") {
            let lo = 0, hi = a.length - 1;
            while (lo <= hi) {
                const mid = Math.floor((lo + hi) / 2);
                comparisons++;
                frame("Compare target " + target + " with " + a[mid], [mid], 1, [lo, hi]);
                if (a[mid] === target) { found = mid; break; }
                if (a[mid] < target) lo = mid + 1;
                else hi = mid - 1;
                frame("Narrow the search interval", [], 2, [lo, hi]);
            }
        } else {
            for (let i = 0; i < a.length; i++) {
                comparisons++;
                frame("Check index " + i + ": " + a[i], [i], 1);
                if (a[i] === target) { found = i; break; }
            }
        }
        frame(found < 0 ? "Target not found" : "Found at index " + found, found < 0 ? [] : [found], 3);
        return frames;
    }

    function structure(name, input, operation, value) {
        const a = [...input], frames = [];
        const frame = (message, active = [], line = 0) =>
            frames.push({ values: [...a], active, message, line });
        frame("Initial " + name);
        if (operation === "insert") {
            a.push(value);
            frame("Insert " + value + " at the " + (name === "stack" ? "top" : "end"), [a.length - 1], 1);
        } else if (operation === "remove") {
            if (!a.length) frame("Structure is empty", [], 2);
            else if (name === "stack") {
                frame("Remove top value " + a[a.length - 1], [a.length - 1], 1);
                a.pop();
                frame("Top removed", [], 2);
            } else if (name === "queue") {
                frame("Remove front value " + a[0], [0], 1);
                a.shift();
                frame("Front removed", [], 2);
            } else {
                const index = a.indexOf(value);
                for (let i = 0; i < (index < 0 ? a.length : index + 1); i++)
                    frame("Visit node " + a[i], [i], 1);
                if (index < 0) frame("Value not found", [], 2);
                else { a.splice(index, 1); frame("Delete node and reconnect links", [], 2); }
            }
        } else if (operation === "inspect") {
            if (name === "list") {
                a.forEach((v, i) => frame("Visit " + v, [i], 1));
                frame("Traversal complete", [], 2);
            } else {
                const i = name === "stack" ? a.length - 1 : 0;
                frame(a.length ? "Next value: " + a[i] : "Structure is empty", a.length ? [i] : [], 2);
            }
        }
        return frames;
    }

    function bst(input, operation, value) {
        const frames = [];
        let root = null, order = [];
        const frame = (message, active = [], line = 0) =>
            frames.push({ tree: copy(root), active, order: [...order], message, line });
        function insert(node, v, show = false) {
            if (!node) return { value: v, left: null, right: null };
            if (show) frame("Compare " + v + " with " + node.value, [node.value], 1);
            if (v < node.value) node.left = insert(node.left, v, show);
            else if (v > node.value) node.right = insert(node.right, v, show);
            return node;
        }
        function remove(node, v) {
            if (!node) return null;
            frame("Visit " + node.value, [node.value], 1);
            if (v < node.value) node.left = remove(node.left, v);
            else if (v > node.value) node.right = remove(node.right, v);
            else {
                if (!node.left) return node.right;
                if (!node.right) return node.left;
                let next = node.right;
                while (next.left) next = next.left;
                const successor = next.value;
                node.right = remove(node.right, successor);
                node.value = successor;
            }
            return node;
        }
        for (const v of input) root = insert(root, v);
        frame("Initial binary search tree (duplicates ignored)");
        if (operation === "insert") {
            root = insert(root, value, true);
            frame("Insertion complete", [value], 2);
        } else if (operation === "remove") {
            root = remove(root, value);
            frame("Deletion complete", [], 2);
        } else {
            const visit = node => {
                order.push(node.value);
                frame("Visit " + node.value, [node.value], 1);
            };
            function walk(node) {
                if (!node) return;
                if (operation === "preorder") visit(node);
                walk(node.left);
                if (operation === "inorder") visit(node);
                walk(node.right);
                if (operation === "postorder") visit(node);
            }
            walk(root);
            frame("Traversal complete", [], 2);
        }
        return frames;
    }

    function graph(name, edges, start) {
        const nodes = [...new Set([start, ...edges.flat()])].sort();
        const adj = Object.fromEntries(nodes.map(n => [n, []]));
        for (const [a, b] of edges) {
            if (!adj[a].includes(b)) adj[a].push(b);
            if (!adj[b].includes(a)) adj[b].push(a);
        }
        const frames = [], visited = new Set(), order = [], work = [start], queued = new Set([start]);
        const frame = (message, active = [], line = 0) =>
            frames.push({ nodes, edges, active, order: [...order], frontier: [...work], message, line });
        frame("Start at " + start, [start]);
        while (work.length) {
            const node = name === "bfs" ? work.shift() : work.pop();
            if (visited.has(node)) continue;
            visited.add(node);
            order.push(node);
            frame("Visit " + node, [node], 1);
            const neighbors = adj[node].filter(n => !visited.has(n) && (name !== "bfs" || !queued.has(n)));
            work.push(...(name === "dfs" ? neighbors.reverse() : neighbors));
            if (name === "bfs") neighbors.forEach(n => queued.add(n));
            frame("Add unvisited neighbors", [node], 2);
        }
        frame("Traversal complete — reachable nodes only", [], 3);
        return frames;
    }

    return { sort, search, structure, bst, graph };
})();

if (typeof module !== "undefined") module.exports = algorithms;

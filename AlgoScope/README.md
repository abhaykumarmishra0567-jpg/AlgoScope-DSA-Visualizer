# AlgoScope

Interactive data structures and algorithms visualizer using vanilla JavaScript.

- Six sorting algorithms, linear and binary search.
- Stack, queue, singly linked list, BST insertion/deletion/traversals, BFS and DFS.
- Custom inputs, playback, step navigation, counters and Java/Python snippets.
- Installable PWA with offline support after caching.

Open `index.html` or serve the folder with `python -m http.server 8000`. PWA installation needs HTTPS or localhost. Deploy directly using GitHub Pages: main branch, root folder.

Run tests: `node --test tests/algorithms.test.cjs`.

Visualizations use snapshots for teaching; displayed complexity refers to the underlying algorithm, not snapshot storage. Negative bars show absolute magnitude with signed labels.

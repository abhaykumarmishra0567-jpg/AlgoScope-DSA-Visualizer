const { test } = require("node:test");
const assert = require("node:assert/strict");
const A = require("../algorithms.js");

for (const name of ["bubble", "selection", "insertion", "merge", "quick", "heap"]) {
    test(name + " sort", () => {
        for (const input of [[], [3], [4, -1, 4, 0, 9], [5, 4, 3, 2, 1], [1, 2, 3], Array.from({length: 24}, (_, i) => (i * 17 % 19) - 9)]) {
            const original = [...input];
            assert.deepEqual(A.sort(name, input).at(-1).values, [...input].sort((a, b) => a - b));
            assert.deepEqual(input, original);
        }
    });
}
for (const name of ["linear", "binary"]) {
    test(name + " search", () => {
        let f = A.search(name, [8, 1, 5, 5], 5).at(-1);
        assert.equal(f.values[f.found], 5);
        assert.equal(A.search(name, [1, 2], 3).at(-1).found, -1);
    });
}
test("stack", () => assert.deepEqual(A.structure("stack", [1, 2], "remove", null).at(-1).values, [1]));
test("queue", () => assert.deepEqual(A.structure("queue", [1, 2], "remove", null).at(-1).values, [2]));
test("list", () => assert.deepEqual(A.structure("list", [1, 4, 2, 4], "remove", 4).at(-1).values, [1, 2, 4]));
test("BST traversal", () => {
    assert.deepEqual(A.bst([4, 2, 6, 1, 3], "inorder").at(-1).order, [1, 2, 3, 4, 6]);
    assert.deepEqual(A.bst([4, 2, 6, 1, 3], "preorder").at(-1).order, [4, 2, 1, 3, 6]);
    assert.deepEqual(A.bst([4, 2, 6, 1, 3], "postorder").at(-1).order, [1, 3, 2, 6, 4]);
});
test("BST deletion with two children", () => {
    const tree = A.bst([4, 2, 6, 5, 7], "remove", 4).at(-1).tree;
    assert.equal(tree.value, 5);
    assert.equal(tree.right.left, null);
    assert.equal(tree.left.value, 2);
});
const edges = [["A", "B"], ["A", "C"], ["B", "D"], ["C", "D"], ["X", "Y"]];
test("BFS", () => assert.deepEqual(A.graph("bfs", edges, "A").at(-1).order, ["A", "B", "C", "D"]));
test("DFS", () => assert.deepEqual(A.graph("dfs", edges, "A").at(-1).order, ["A", "B", "D", "C"]));

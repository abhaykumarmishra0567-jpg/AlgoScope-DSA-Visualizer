"use strict";

const catalog = {
    bubble: {
        group: "Sorting", title: "Bubble Sort", time: "O(n²)", space: "O(1)",
        description: "Repeatedly compare neighboring values and move the largest remaining value to the end.",
        steps: ["Start with the unsorted array.", "Compare neighboring elements.", "Swap if they are out of order.", "Repeat until no swaps are needed."],
        java: `static void bubble(int[] a) {
    for (int end = a.length - 1; end > 0; end--) {
        boolean changed = false;
        for (int j = 0; j < end; j++) {
            if (a[j] > a[j + 1]) {
                int t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
                changed = true;
            }
        }
        if (!changed) break;
    }
}`,
        python: `def bubble(a):
    for end in range(len(a)-1, 0, -1):
        changed = False
        for j in range(end):
            if a[j] > a[j+1]:
                a[j], a[j+1] = a[j+1], a[j]
                changed = True
        if not changed:
            break`
    },
    selection: {
        group: "Sorting", title: "Selection Sort", time: "O(n²)", space: "O(1)",
        description: "Find the minimum in the unsorted portion and place it in the next sorted position.",
        steps: ["Choose the first unsorted position.", "Find the minimum remaining value.", "Swap it into its final position.", "Continue until sorted."],
        java: `static void selection(int[] a) {
    for (int i = 0; i < a.length - 1; i++) {
        int min = i;
        for (int j = i + 1; j < a.length; j++)
            if (a[j] < a[min]) min = j;
        int t = a[i];
        a[i] = a[min];
        a[min] = t;
    }
}`,
        python: `def selection(a):
    for i in range(len(a)-1):
        m = i
        for j in range(i+1, len(a)):
            if a[j] < a[m]:
                m = j
        a[i], a[m] = a[m], a[i]`
    },
    insertion: {
        group: "Sorting", title: "Insertion Sort", time: "O(n²)", space: "O(1)",
        description: "Extend a sorted prefix by moving each new element left until it is in order.",
        steps: ["Start with a sorted prefix of size one.", "Compare the current value with its left neighbor.", "Move it left by swapping if needed.", "Repeat for every element."],
        java: `static void insertion(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int j = i;
        while (j > 0 && a[j-1] > a[j]) {
            int t = a[j];
            a[j] = a[j-1];
            a[--j] = t;
        }
    }
}`,
        python: `def insertion(a):
    for i in range(1, len(a)):
        j = i
        while j > 0 and a[j-1] > a[j]:
            a[j-1], a[j] = a[j], a[j-1]
            j -= 1`
    },
    merge: {
        group: "Sorting", title: "Merge Sort", time: "O(n log n)", space: "O(n)",
        description: "Divide the array into halves, sort recursively, and merge using temporary arrays.",
        steps: ["Split into smaller halves.", "Compare the first unused values in both halves.", "Write the smaller value, then copy remainders.", "All halves are merged."],
        java: `static void mergeSort(int[] a, int lo, int hi) {
    if (hi - lo < 2) return;
    int mid = (lo + hi) / 2;
    mergeSort(a, lo, mid);
    mergeSort(a, mid, hi);
    int[] t = new int[hi-lo];
    int i = lo, j = mid, k = 0;
    while (i < mid && j < hi)
        t[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i < mid) t[k++] = a[i++];
    while (j < hi) t[k++] = a[j++];
    System.arraycopy(t, 0, a, lo, t.length);
}`,
        python: `def merge_sort(a):
    if len(a) < 2:
        return a
    m = len(a)//2
    l, r = merge_sort(a[:m]), merge_sort(a[m:])
    i = j = 0
    out = []
    while i < len(l) and j < len(r):
        if l[i] <= r[j]:
            out.append(l[i]); i += 1
        else:
            out.append(r[j]); j += 1
    return out + l[i:] + r[j:]`
    },
    quick: {
        group: "Sorting", title: "Quick Sort", time: "O(n²)", space: "O(n)",
        description: "Partition around a pivot, then recursively sort both sides. Average time is O(n log n).",
        steps: ["Choose the final element as pivot.", "Compare values against the pivot.", "Swap to partition and place the pivot.", "Recursively sort remaining partitions."],
        java: `static void quick(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int i = lo;
    for (int j = lo; j < hi; j++) {
        if (a[j] <= a[hi]) {
            int t = a[i]; a[i++] = a[j]; a[j] = t;
        }
    }
    int t = a[i]; a[i] = a[hi]; a[hi] = t;
    quick(a, lo, i-1);
    quick(a, i+1, hi);
}`,
        python: `def quick(a, lo, hi):
    if lo >= hi:
        return
    i = lo
    for j in range(lo, hi):
        if a[j] <= a[hi]:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    quick(a, lo, i-1)
    quick(a, i+1, hi)`
    },
    heap: {
        group: "Sorting", title: "Heap Sort", time: "O(n log n)", space: "O(1)",
        description: "Build a maximum heap, then move its root to the end and restore the heap repeatedly.",
        steps: ["Build a maximum heap.", "Compare parent and child values.", "Swap to restore heap or extract maximum.", "Repeat until the heap is empty."],
        java: `static void heap(int[] a) {
    for (int i = a.length/2-1; i >= 0; i--)
        sift(a, a.length, i);
    for (int n = a.length-1; n > 0; n--) {
        int t = a[0]; a[0] = a[n]; a[n] = t;
        sift(a, n, 0);
    }
}
static void sift(int[] a, int n, int i) {
    while (2*i+1 < n) {
        int j = 2*i+1;
        if (j+1 < n && a[j+1] > a[j]) j++;
        if (a[i] >= a[j]) break;
        int t = a[i]; a[i] = a[j]; a[j] = t;
        i = j;
    }
}`,
        python: `def heap(a):
    def sift(n, i):
        while 2*i+1 < n:
            j = 2*i+1
            if j+1 < n and a[j+1] > a[j]:
                j += 1
            if a[i] >= a[j]:
                break
            a[i], a[j] = a[j], a[i]
            i = j
    for i in range(len(a)//2-1, -1, -1):
        sift(len(a), i)
    for n in range(len(a)-1, 0, -1):
        a[0], a[n] = a[n], a[0]
        sift(n, 0)`
    },
    linear: {
        group: "Searching", title: "Linear Search", time: "O(n)", space: "O(1)",
        description: "Check each element from left to right until the target is found.",
        steps: ["Start at the first index.", "Compare the current value with the target.", "Advance when unequal.", "Return the matching index or -1."],
        java: `static int linear(int[] a, int target) {
    for (int i = 0; i < a.length; i++)
        if (a[i] == target) return i;
    return -1;
}`,
        python: `def linear(a, target):
    for i, value in enumerate(a):
        if value == target:
            return i
    return -1`
    },
    binary: {
        group: "Searching", title: "Binary Search", time: "O(log n)", space: "O(1)",
        description: "Halve a sorted search interval. The visualizer sorts your input first; complexity excludes that preparation.",
        steps: ["Set low and high on the sorted array.", "Compare the middle value with the target.", "Discard the impossible half.", "Return the matching sorted index or -1."],
        java: `static int binary(int[] a, int target) {
    int lo = 0, hi = a.length-1;
    while (lo <= hi) {
        int m = lo + (hi-lo)/2;
        if (a[m] == target) return m;
        if (a[m] < target) lo = m+1;
        else hi = m-1;
    }
    return -1;
}`,
        python: `def binary(a, target):
    lo, hi = 0, len(a)-1
    while lo <= hi:
        m = (lo+hi)//2
        if a[m] == target:
            return m
        if a[m] < target:
            lo = m+1
        else:
            hi = m-1
    return -1`
    },
    stack: {
        group: "Data structures", title: "Stack", time: "O(1)*", space: "O(1)",
        description: "Last in, first out. Push, pop or peek at the top. *Amortized push for dynamic arrays.",
        steps: ["Inspect the current stack.", "Operate at the top.", "Update the stack or return the top value."],
        java: `// java.util.ArrayDeque<Integer>
        var stack = new java.util.ArrayDeque<Integer>();
        stack.push(10);
        stack.push(20);
        int top = stack.peek();
        int removed = stack.pop();`,
        python: `stack = []
stack.append(10)
stack.append(20)
top = stack[-1]
removed = stack.pop()`
    },
    queue: {
        group: "Data structures", title: "Queue", time: "O(1)*", space: "O(1)",
        description: "First in, first out. Enqueue at the rear and dequeue from the front. *Amortized with a deque.",
        steps: ["Inspect the current queue.", "Insert at rear or remove from front.", "Update the queue or return its front."],
        java: `var queue = new java.util.ArrayDeque<Integer>();
queue.addLast(10);
queue.addLast(20);
int front = queue.peekFirst();
int removed = queue.removeFirst();`,
        python: `from collections import deque
queue = deque()
queue.append(10)
queue.append(20)
front = queue[0]
removed = queue.popleft()`
    },
    list: {
        group: "Data structures", title: "Singly Linked List", time: "O(n)", space: "O(1)",
        description: "Append, remove the first matching value, or traverse a sequence of linked nodes.",
        steps: ["Start at the head.", "Follow links to the required node.", "Reconnect links or complete traversal."],
        java: `class Node {
    int value;
    Node next;
    Node(int v) { value = v; }
}
static Node append(Node head, int v) {
    Node n = new Node(v);
    if (head == null) return n;
    Node p = head;
    while (p.next != null) p = p.next;
    p.next = n;
    return head;
}
static Node remove(Node head, int v) {
    if (head == null) return null;
    if (head.value == v) return head.next;
    Node p = head;
    while (p.next != null && p.next.value != v)
        p = p.next;
    if (p.next != null) p.next = p.next.next;
    return head;
}`,
        python: `class Node:
    def __init__(self, v):
        self.value, self.next = v, None

def append(head, v):
    n = Node(v)
    if head is None:
        return n
    p = head
    while p.next:
        p = p.next
    p.next = n
    return head

def remove(head, v):
    if head is None:
        return None
    if head.value == v:
        return head.next
    p = head
    while p.next and p.next.value != v:
        p = p.next
    if p.next:
        p.next = p.next.next
    return head`
    },
    bst: {
        group: "Trees", title: "Binary Search Tree", time: "O(n)", space: "O(h)",
        description: "Build a BST, insert or delete values, and visualize inorder, preorder and postorder traversal. h is tree height.",
        steps: ["Build the tree from input values.", "Compare or visit a node.", "Update the tree or complete traversal."],
        java: `class Node {
    int value;
    Node left, right;
    Node(int v) { value = v; }
}
static Node insert(Node n, int v) {
    if (n == null) return new Node(v);
    if (v < n.value) n.left = insert(n.left, v);
    else if (v > n.value) n.right = insert(n.right, v);
    return n;
}
static void inorder(Node n) {
    if (n == null) return;
    inorder(n.left);
    System.out.print(n.value + " ");
    inorder(n.right);
}`,
        python: `class Node:
    def __init__(self, v):
        self.value = v
        self.left = self.right = None

def insert(n, v):
    if n is None:
        return Node(v)
    if v < n.value:
        n.left = insert(n.left, v)
    elif v > n.value:
        n.right = insert(n.right, v)
    return n

def inorder(n):
    if n:
        yield from inorder(n.left)
        yield n.value
        yield from inorder(n.right)`
    },
    bfs: {
        group: "Graphs", title: "Breadth-First Search", time: "O(V+E)", space: "O(V)",
        description: "Explore an undirected graph level by level using a queue.",
        steps: ["Put the start vertex in the queue.", "Visit the next unseen vertex.", "Enqueue its unvisited neighbors.", "Finish when the queue is empty."],
        java: `// adj: Map<String, List<String>>
static void bfs(java.util.Map<String,
    java.util.List<String>> adj, String start) {
    var q = new java.util.ArrayDeque<String>();
    var seen = new java.util.HashSet<String>();
    q.add(start); seen.add(start);
    while (!q.isEmpty()) {
        String v = q.remove();
        System.out.println(v);
        for (String u : adj.get(v))
            if (seen.add(u)) q.add(u);
    }
}`,
        python: `from collections import deque
def bfs(adj, start):
    q, seen = deque([start]), {start}
    while q:
        v = q.popleft()
        yield v
        for u in adj[v]:
            if u not in seen:
                seen.add(u)
                q.append(u)`
    },
    dfs: {
        group: "Graphs", title: "Depth-First Search", time: "O(V+E)", space: "O(V+E)",
        description: "Explore deep branches before returning using an explicit stack. Pending duplicate vertices can use O(E) space.",
        steps: ["Push the start vertex on the stack.", "Visit the next unseen vertex.", "Push unvisited neighbors in reverse order.", "Finish when the stack is empty."],
        java: `static void dfs(java.util.Map<String,
    java.util.List<String>> adj, String start) {
    var stack = new java.util.ArrayDeque<String>();
    var seen = new java.util.HashSet<String>();
    stack.push(start);
    while (!stack.isEmpty()) {
        String v = stack.pop();
        if (!seen.add(v)) continue;
        System.out.println(v);
        var list = adj.get(v);
        for (int i = list.size()-1; i >= 0; i--)
            if (!seen.contains(list.get(i)))
                stack.push(list.get(i));
    }
}`,
        python: `def dfs(adj, start):
    stack, seen = [start], set()
    while stack:
        v = stack.pop()
        if v in seen:
            continue
        seen.add(v)
        yield v
        stack.extend(u for u in reversed(adj[v])
                     if u not in seen)`
    }
};

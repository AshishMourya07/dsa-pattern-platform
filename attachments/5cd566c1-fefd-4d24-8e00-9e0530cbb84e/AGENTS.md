# Project Kit: Pattern-Based DSA Practice, YouTube Revision & GitHub Auto-Commit Platform

## 1. Project Summary & Vision
Build a full-stack **Pattern-Based DSA Practice Platform** where users practice Data Structures & Algorithms by **Pattern** instead of random problem lists:
- **Manual & Difficulty Selection:** Users can browse patterns and filter problems by **Difficulty** (`Easy`, `Medium`, `Hard`), **Platform** (`LeetCode`, `GeeksforGeeks`, `Other`), **Sub-Pattern**, or **Curriculum Source** (`Original Sheet` vs. `Recommended Additions` vs. `All`).
- **Auto-Recommend & Compatibility Engine:**
  - Inside any pattern, clicking **Auto-Recommend Next** picks the next unsolved problem following `orderInPattern` (ordered from `Easy` -> `Medium` -> `Hard`).
  - Cross-pattern **Compatibility** uses `secondaryPatterns` (and shared problem links across patterns) so users see related/compatible patterns (e.g., *Sliding Window* <-> *Prefix Sum* / *Stack & Monotonic Stack*, *Graphs* <-> *Union-Find (DSU) & MST* / *Heap*) when completing or exploring a pattern.
- **YouTube Revision Sync:**
  - Embeds revision videos directly in the workspace via YouTube `<iframe>` (converting `youtube.com/watch?v=...` and `youtu.be/...` URLs safely).
  - Preserves existing `youtubeRevision` links from the source sheet (such as Recursion & Backtracking videos) and lets users attach custom YouTube video/playlist URLs plus quick timestamp notes per problem or pattern.
- **Code Execution & GitHub Auto-Commit:**
  - Users write code in **Monaco Editor** (`@monaco-editor/react`) across multiple languages (`Python`, `Java`, `C++`, `JavaScript`), run/submit via a server route (`/api/execute` using Piston or Judge0), and—upon solving/submitting—automatically commit their code to their GitHub repository via `/api/github/commit`.

---

## 2. Source Sheet Extraction & Cleanup Findings
This dataset originates from the user's **DSA patterns Cheat Sheet** (213 rows across 2 PDF pages, covering 14 patterns / 166 cleaned problems) and expands it with **87 high-impact interview problems** and **6 missing core patterns** from NeetCode 150, Blind 75, and Striver's A2Z—totaling **20 patterns and 253 problems** in `data/dsa_platform_seed.json`.

### Key Cleanup & Normalization Applied
1. **Deduplication:** Merged duplicate entries pointing to the same problem (e.g., *Smallest Subarray with a given sum* and *Minimum size subarray SUM* in *Sliding Window*).
2. **Missing URLs Resolved:** Added canonical problem URLs where links were blank in the sheet (e.g., *Reverse String* under *Stack*; mapped *Path With Maximum Sum* under *Graphs* to *Path with Maximum Probability* on LeetCode).
3. **Title & Metadata Cleaning:** Removed `"Homework"` text from *Tree Pattern* link cells/titles (*Postorder*, *Level Order II*, *Same Tree*), standardized difficulty labels to `Easy` / `Medium` / `Hard`, and added `subPattern` tags (e.g., *Monotonic Stack*, *BS on Answer*, *2D Matrix*, *Greedy + Heap*, *Two Heaps*, *Traversal*, *Mirror & Symmetry*, *Search & BST*, *Validation*, *Path Sum*, *Construction*).
4. **Cross-Pattern Compatibility Mapping:** Problems appearing in multiple patterns or bridging two techniques (e.g., *Kth Smallest Element in a Sorted Matrix* in *Binary Search* & *Heap*, *Trapping Rain Water*, *Subarray Sum Equals K*, *Number of Provinces*) are linked via `secondaryPatterns`.

---

## 3. Complete Breakdown of `data/dsa_platform_seed.json`

### Top-Level Structure
- `schemaVersion`: `"1.0.0"`
- `metadata`:
  - `totalPatterns`: `20`
  - `totalProblems`: `253`
  - `fromOriginalSheet`: `166`
  - `recommendedAdditions`: `87`
  - `difficultyBreakdown`: `{ "Easy": 66, "Medium": 157, "Hard": 30 }`
- `patterns`: Array of **20 pattern objects**, each containing an ordered `problems[]` array.

### Pattern Object Fields
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Unique kebab-case slug (e.g., `"two-pointers"`, `"dynamic-programming"`) |
| `order` | `number` | Display order (`1` to `20`) |
| `name` | `string` | Pattern display title |
| `origin` | `"sheet" \| "recommended_addition"` | Whether the pattern came from the user's sheet (`1..14`) or was added for completeness (`15..20`) |
| `description` | `string` | Concise explanation of when and how to apply the pattern |
| `youtubeConceptVideos` | `array` | Pattern-level revision video entries (`{ creator, url }`) |
| `problems` | `Problem[]` | Ordered list of problems belonging to this pattern |

### Problem Object Fields
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Unique problem slug (no duplicates across the entire dataset) |
| `title` | `string` | Clean problem title |
| `difficulty` | `"Easy" \| "Medium" \| "Hard"` | Standardized difficulty level |
| `platform` | `"LeetCode" \| "GeeksforGeeks" \| "Other"` | Source coding platform |
| `problemUrl` | `string` | Direct link to the problem |
| `source` | `"sheet" \| "recommended_addition"` | Tracks whether the problem was in the original sheet or added from external benchmarks |
| `subPattern` | `string \| null` | Optional sub-category inside the pattern |
| `secondaryPatterns` | `string[]` | Array of related pattern `id`s used for pattern compatibility & cross-linking |
| `youtubeRevision` | `array` | Array of `{ creator, url }` objects for revision videos |
| `notes` | `string` *(optional)* | Cleanup/context notes (e.g., *Dutch National Flag Problem*, deduplication/URL notes) |
| `orderInPattern` | `number` | `1`-based sequence inside the pattern (`Easy` -> `Medium` -> `Hard`) |
| `primaryPattern` | `string` | Parent pattern `id` |

### All 20 Patterns in the Seed File
1. `two-pointers` — **Two Pointers** (`origin`: `sheet`)
2. `fast-and-slow-pointers` — **Fast & Slow Pointers** (`origin`: `sheet`)
3. `sliding-window` — **Sliding Window** (`origin`: `sheet`)
4. `kadane-pattern` — **Kadane Pattern** (`origin`: `sheet`)
5. `prefix-sum` — **Prefix Sum** (`origin`: `sheet`)
6. `merge-intervals` — **Merge Intervals** (`origin`: `sheet`)
7. `in-place-linked-list-reversal` — **In-place Reversal of a LinkedList** (`origin`: `sheet`)
8. `stack-monotonic-stack` — **Stack & Monotonic Stack** (`origin`: `sheet`)
9. `hash-maps` — **Hash Maps** (`origin`: `sheet`)
10. `binary-search` — **Binary Search** (`origin`: `sheet`)
11. `heap-priority-queue` — **Heap (Priority Queue)** (`origin`: `sheet`)
12. `recursion-backtracking` — **Recursion & Backtracking** (`origin`: `sheet`)
13. `trees` — **Trees (Binary Tree & BST)** (`origin`: `sheet`)
14. `graphs` — **Graphs** (`origin`: `sheet`)
15. `dynamic-programming` — **Dynamic Programming (1D & 2D)** (`origin`: `recommended_addition`)
16. `trie` — **Trie (Prefix Tree)** (`origin`: `recommended_addition`)
17. `union-find-mst` — **Union-Find (DSU) & MST** (`origin`: `recommended_addition`)
18. `greedy` — **Greedy** (`origin`: `recommended_addition`)
19. `bit-manipulation` — **Bit Manipulation** (`origin`: `recommended_addition`)
20. `cyclic-sort-matrix` — **Cyclic Sort & 2D Matrix** (`origin`: `recommended_addition`)

---

## 4. Recommended Tech Stack & Target Architecture
- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS (Dark mode first, glassmorphism cards, bento-grid dashboard layout)
- **Code Editor:** `@monaco-editor/react`
- **Auth & GitHub Integration:** NextAuth.js (or GitHub OAuth) requesting `repo` scope + GitHub REST API (`/user/repos`, `/repos/{owner}/{repo}/contents/{path}`)
- **Code Runner:** Piston API or Judge0 API called from `/api/execute`
- **Suggested Folder Structure:**
  ```text
  dsa-pattern-platform/
  ├── AGENTS.md
  ├── data/
  │   └── dsa_platform_seed.json
  ├── src/
  │   ├── app/
  │   │   ├── page.tsx                  # Bento-Grid Pattern Dashboard
  │   │   ├── problem/[id]/page.tsx     # Split-Screen Workspace + YouTube + Monaco
  │   │   └── api/
  │   │       ├── execute/route.ts      # Code execution proxy (Piston / Judge0)
  │   │       └── github/commit/route.ts# Auto-commit solved code to GitHub
  │   ├── components/
  │   │   ├── PatternBentoGrid.tsx
  │   │   ├── ProblemWorkspace.tsx
  │   │   ├── YouTubeRevisionPanel.tsx
  │   │   └── CodeEditorPane.tsx
  │   └── lib/
  │       ├── curriculum.ts             # Load & query data/dsa_platform_seed.json
  │       ├── recommendations.ts        # Auto-recommend & pattern compatibility helpers
  │       └── youtube.ts                # YouTube watch/share URL -> embed ID parser
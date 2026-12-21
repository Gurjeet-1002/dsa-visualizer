# DSA Visualizer

Watch sorting algorithms and array problems run step by step, with the Python code highlighted line by line as it runs.

**Live:** https://gurjeet-1002.github.io/dsa-visualizer/

The algorithms are the ones from my own DSA practice in Python, so the code on screen is the code I wrote while learning them.

## What's in it

**Sorting:** selection sort, bubble sort, insertion sort, merge sort, and quick sort (pivot = the first number).

**Array problems:**
- remove duplicates from a sorted array (two pointers);
- rotate an array by k (three reversals);
- move all zeros to the end (a temp list).

## What you can do

- **Play, pause, step forwards or backwards,** or drag the slider to any step. On the keyboard: Space, ← → and Home.
- See **what each step does** in a sentence ("Is 63 > pivot 7? Then j moves back").
- Watch the **Python line that is running** light up.
- **Follow the colours:**
  - yellow: being compared;
  - orange: swapped or placed;
  - purple: the pivot, the smallest so far, or the key;
  - green: done.
- See the pointers (i, j, low, high, min…) under the bars and the helper list (merge's `result`, insertion's `key`, zeros' `temp`) under the array.
- Count **comparisons and swaps/writes** live, and see each algorithm's best, average and worst time, space, and stability.
- Change the speed and the number of values, get new random numbers, or **type your own**. Turn on **sound** for a tone that rises with each value.
- **The race:** all five sorts on the same numbers (random, nearly sorted, reversed or few unique). Each gets the same number of operations per tick, so whoever needs the fewest finishes first.
- **Side by side:** a table of every algorithm's complexity, with the operations it actually took on 30 random numbers.

## How it works

```
algorithms.js   each algorithm runs once and records every step:
                the array, the Python line, what's compared or moved,
                the pointers, a sentence, and the counts so far
app.js          plays the steps back (any speed, either way), runs the race,
                and builds the table
```

Recording the steps up front is what makes stepping backwards and jumping around possible. It's plain HTML, CSS and JavaScript, with no libraries and no build step.

## Run it

```bash
python3 -m http.server 8000      # then open http://localhost:8000
```

## Built with

HTML · CSS · JavaScript · Python (the algorithms) · GitHub Pages

---

Made by [Gurjeet Singh](https://github.com/Gurjeet-1002).

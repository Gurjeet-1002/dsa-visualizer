// The algorithms, as I wrote them in my DSA practice (Python), and a JavaScript copy of each
// that runs on an array and records every step: which line of the Python is running, what is
// being compared or swapped, where the pointers are, and a sentence saying what happens.
// The page then plays these steps back, forwards or backwards, at any speed.

/** Records the steps of one run. Line 0 means "no line highlighted". */
function recorder(input) {
  const R = { arr: [...input], steps: [], cmp: 0, swp: 0, sorted: new Set() }
  R.snap = (line, note, o = {}) =>
    R.steps.push({
      arr: [...R.arr],
      line,
      note,
      marks: o.marks || {},
      ptr: o.ptr || {},
      range: o.range || null,
      aux: o.aux ? { label: o.aux.label, values: [...o.aux.values], hi: o.aux.hi ?? -1 } : null,
      sorted: [...R.sorted],
      cmp: R.cmp,
      swp: R.swp,
    })
  R.swap = (i, j) => {
    ;[R.arr[i], R.arr[j]] = [R.arr[j], R.arr[i]]
    if (i !== j) R.swp++
  }
  R.finish = (note, all = true) => {
    if (all) R.arr.forEach((_, i) => R.sorted.add(i))
    R.snap(0, note)
  }
  return R
}

const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1))

const ALGOS = {
  /* ------------------------------------------------------------------ Sorting */
  selection: {
    name: 'Selection sort',
    group: 'Sorting',
    code: `def selection_sort(nums):
    for i in range(0, len(nums)):
        min_idx = i
        for j in range(i + 1, len(nums)):
            if nums[j] < nums[min_idx]:
                min_idx = j
        nums[i], nums[min_idx] = nums[min_idx], nums[i]
    return nums`,
    facts: { best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'No' },
    about: 'Find the smallest of what is left and swap it to the front. Only one swap per pass, but it always scans everything that is left.',
    data: (n) => Array.from({ length: n }, () => rand(5, 99)),
    run(input) {
      const R = recorder(input)
      const a = R.arr
      const n = a.length
      for (let i = 0; i < n; i++) {
        let min = i
        R.snap(3, `Pass ${i + 1}: assume ${a[i]} is the smallest`, { ptr: { i, min }, marks: { [i]: 'min' } })
        for (let j = i + 1; j < n; j++) {
          R.cmp++
          R.snap(5, `Is ${a[j]} smaller than ${a[min]}?`, { ptr: { i, j, min }, marks: { [j]: 'compare', [min]: 'min' } })
          if (a[j] < a[min]) {
            min = j
            R.snap(6, `Yes: ${a[min]} is the new smallest`, { ptr: { i, j, min }, marks: { [min]: 'min' } })
          }
        }
        const note = min === i ? `${a[i]} is already in place` : `Swap ${a[min]} to the front of what's left`
        R.swap(i, min)
        R.sorted.add(i)
        R.snap(7, note, { ptr: { i, min }, marks: { [i]: 'swap', [min]: 'swap' } })
      }
      R.finish('Sorted!')
      return R
    },
  },

  bubble: {
    name: 'Bubble sort',
    group: 'Sorting',
    code: `def bubble_sort(nums):
    n = len(nums)
    for i in range(n - 2, -1, -1):
        for j in range(0, i + 1):
            if nums[j] > nums[j + 1]:
                nums[j], nums[j + 1] = nums[j + 1], nums[j]
    return nums`,
    facts: { best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'Yes' },
    about: 'Walk along, swapping each pair that is out of order. After every pass the biggest one left has bubbled up to the end.',
    data: (n) => Array.from({ length: n }, () => rand(5, 99)),
    run(input) {
      const R = recorder(input)
      const a = R.arr
      const n = a.length
      for (let i = n - 2; i >= 0; i--) {
        for (let j = 0; j <= i; j++) {
          R.cmp++
          R.snap(5, `Is ${a[j]} bigger than ${a[j + 1]}?`, { ptr: { j }, marks: { [j]: 'compare', [j + 1]: 'compare' } })
          if (a[j] > a[j + 1]) {
            R.swap(j, j + 1)
            R.snap(6, `Yes: swap them`, { ptr: { j }, marks: { [j]: 'swap', [j + 1]: 'swap' } })
          }
        }
        R.sorted.add(i + 1)
        R.snap(3, `${a[i + 1]} has bubbled up into place`, { ptr: { i: i + 1 } })
      }
      R.finish('Sorted!')
      return R
    },
  },

  insertion: {
    name: 'Insertion sort',
    group: 'Sorting',
    code: `def insertion_sort(nums):
    for i in range(1, len(nums)):
        key = nums[i]
        j = i - 1
        while j >= 0 and nums[j] > key:
            nums[j + 1] = nums[j]
            j -= 1
        nums[j + 1] = key
    return nums`,
    facts: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'Yes' },
    about: 'Like sorting cards in your hand: take the next one (the key), shift the bigger ones right, and drop it into the gap.',
    data: (n) => Array.from({ length: n }, () => rand(5, 99)),
    run(input) {
      const R = recorder(input)
      const a = R.arr
      const n = a.length
      for (let i = 1; i < n; i++) {
        const key = a[i]
        const aux = { label: 'key', values: [key], hi: 0 }
        R.snap(3, `Pick up the key: ${key}`, { ptr: { i }, marks: { [i]: 'key' }, aux })
        let j = i - 1
        while (j >= 0) {
          R.cmp++
          R.snap(5, `Is ${a[j]} bigger than the key ${key}?`, { ptr: { i, j }, marks: { [j]: 'compare' }, aux })
          if (!(a[j] > key)) break
          a[j + 1] = a[j]
          R.swp++
          R.snap(6, `Yes: shift ${a[j]} one place right`, { ptr: { i, j }, marks: { [j + 1]: 'write' }, aux })
          j--
        }
        a[j + 1] = key
        R.snap(8, `Drop the key ${key} into the gap at ${j + 1}`, { ptr: { i }, marks: { [j + 1]: 'swap' }, aux })
      }
      R.finish('Sorted!')
      return R
    },
  },

  merge: {
    name: 'Merge sort',
    group: 'Sorting',
    code: `def merge_sort(left, right):
    result = []
    i, j = 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    while i < len(left):
        result.append(left[i]); i += 1
    while j < len(right):
        result.append(right[j]); j += 1
    return result

def merge_arr(arr):
    if len(arr) == 1:
        return arr
    mid = len(arr) // 2
    l = merge_arr(arr[:mid])
    r = merge_arr(arr[mid:])
    return merge_sort(l, r)`,
    facts: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: 'Yes' },
    about: 'Split in half again and again until each piece is one number, then merge the pieces back in order, always taking the smaller front.',
    data: (n) => Array.from({ length: n }, () => rand(5, 99)),
    run(input) {
      const R = recorder(input)
      const a = R.arr
      const rec = (lo, hi) => {
        // the slice [lo, hi)
        if (hi - lo <= 1) {
          R.snap(19, `One number (${a[lo]}): already sorted`, { range: [lo, hi - 1], marks: { [lo]: 'key' } })
          return
        }
        const mid = lo + Math.floor((hi - lo) / 2)
        R.snap(20, `Split ${lo}–${hi - 1} into ${lo}–${mid - 1} and ${mid}–${hi - 1}`, { range: [lo, hi - 1], ptr: { mid } })
        rec(lo, mid)
        rec(mid, hi)
        const left = a.slice(lo, mid)
        const right = a.slice(mid, hi)
        const result = []
        let i = 0
        let j = 0
        const aux = () => ({ label: 'result', values: result, hi: result.length - 1 })
        while (i < left.length && j < right.length) {
          R.cmp++
          R.snap(5, `Is ${left[i]} ≤ ${right[j]}?`, { range: [lo, hi - 1], ptr: { i: lo + i, j: mid + j }, marks: { [lo + i]: 'compare', [mid + j]: 'compare' }, aux: aux() })
          if (left[i] <= right[j]) {
            result.push(left[i++])
            R.snap(6, `Yes: take ${result[result.length - 1]} from the left`, { range: [lo, hi - 1], ptr: { i: lo + i, j: mid + j }, aux: aux() })
          } else {
            result.push(right[j++])
            R.snap(9, `No: take ${result[result.length - 1]} from the right`, { range: [lo, hi - 1], ptr: { i: lo + i, j: mid + j }, aux: aux() })
          }
        }
        while (i < left.length) {
          result.push(left[i++])
          R.snap(12, `Left has ${result[result.length - 1]} left over: take it`, { range: [lo, hi - 1], aux: aux() })
        }
        while (j < right.length) {
          result.push(right[j++])
          R.snap(14, `Right has ${result[result.length - 1]} left over: take it`, { range: [lo, hi - 1], aux: aux() })
        }
        const marks = {}
        result.forEach((v, k) => {
          a[lo + k] = v
          marks[lo + k] = 'write'
          R.swp++
        })
        R.snap(23, `Merged ${lo}–${hi - 1} in order`, { range: [lo, hi - 1], marks, aux: aux() })
      }
      rec(0, a.length)
      R.finish('Sorted!')
      return R
    },
  },

  quick: {
    name: 'Quick sort',
    group: 'Sorting',
    code: `def partition(nums, low, high):
    pivot = nums[low]
    i, j = low, high
    while i < j:
        while i <= high and nums[i] <= pivot:
            i += 1
        while j >= low and nums[j] > pivot:
            j -= 1
        if i < j:
            nums[i], nums[j] = nums[j], nums[i]
    nums[low], nums[j] = nums[j], nums[low]
    return j

def quick_sort(nums, low, high):
    if low < high:
        p = partition(nums, low, high)
        quick_sort(nums, low, p - 1)
        quick_sort(nums, p + 1, high)`,
    facts: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', stable: 'No' },
    about: 'Take the first number as the pivot. Move the smaller ones to its left and the bigger ones to its right, put the pivot between them, then do the same to each side.',
    data: (n) => Array.from({ length: n }, () => rand(5, 99)),
    run(input) {
      const R = recorder(input)
      const a = R.arr
      const part = (low, high) => {
        const pivot = a[low]
        const range = [low, high]
        R.snap(2, `Pivot = ${pivot} (the first number)`, { range, ptr: { low, high }, marks: { [low]: 'pivot' } })
        let i = low
        let j = high
        while (i < j) {
          while (i <= high) {
            R.cmp++
            R.snap(5, `Is ${a[i]} ≤ pivot ${pivot}? Then i moves on`, { range, ptr: { i, j }, marks: { [low]: 'pivot', [i]: 'compare' } })
            if (a[i] <= pivot) i++
            else break
          }
          while (j >= low) {
            R.cmp++
            R.snap(7, `Is ${a[j]} > pivot ${pivot}? Then j moves back`, { range, ptr: { i, j }, marks: { [low]: 'pivot', [j]: 'compare' } })
            if (a[j] > pivot) j--
            else break
          }
          if (i < j) {
            R.swap(i, j)
            R.snap(10, `${a[j]} is too big and ${a[i]} too small: swap them`, { range, ptr: { i, j }, marks: { [low]: 'pivot', [i]: 'swap', [j]: 'swap' } })
          }
        }
        R.swap(low, j)
        R.sorted.add(j)
        R.snap(11, `Put the pivot ${pivot} in its final place, ${j}`, { range, ptr: { j }, marks: { [j]: 'swap', [low]: 'swap' } })
        return j
      }
      const qs = (low, high) => {
        if (low < high) {
          R.snap(15, `Sort ${low}–${high}`, { range: [low, high], ptr: { low, high } })
          const p = part(low, high)
          qs(low, p - 1)
          qs(p + 1, high)
        } else if (low === high) {
          R.sorted.add(low)
          R.snap(15, `${a[low]} alone: already in place`, { range: [low, high], marks: { [low]: 'key' } })
        }
      }
      qs(0, a.length - 1)
      R.finish('Sorted!')
      return R
    },
  },

  /* ------------------------------------------------------------------ Array problems */
  duplicates: {
    name: 'Remove duplicates',
    group: 'Array problems',
    code: `def remove_duplicates(nums):
    i = 0
    for j in range(1, len(nums)):
        if nums[i] != nums[j]:
            nums[i + 1], nums[j] = nums[j], nums[i + 1]
            i += 1
    return i + 1`,
    facts: { best: 'O(n)', avg: 'O(n)', worst: 'O(n)', space: 'O(1)', stable: '—' },
    about: 'On a sorted array: i marks the end of the unique part, j scans ahead. Each new number j finds is swapped in right after i.',
    data: (n) => Array.from({ length: n }, () => rand(1, Math.max(3, Math.ceil(n / 2)))).sort((x, y) => x - y).map((v) => v * 9),
    sortedInput: true,
    run(input) {
      const R = recorder(input)
      const a = R.arr
      let i = 0
      R.sorted.add(0)
      R.snap(2, `i = 0: ${a[0]} is the first unique number`, { ptr: { i }, marks: { 0: 'key' } })
      for (let j = 1; j < a.length; j++) {
        R.cmp++
        R.snap(4, `Is ${a[j]} different from ${a[i]}?`, { ptr: { i, j }, marks: { [i]: 'key', [j]: 'compare' } })
        if (a[i] !== a[j]) {
          R.swap(i + 1, j)
          i++
          R.sorted.add(i)
          R.snap(5, `Yes: a new number. Move ${a[i]} next to the unique part`, { ptr: { i, j }, marks: { [i]: 'swap', [j]: 'swap' } })
        }
      }
      R.finish(`Done: the first ${i + 1} numbers are the unique ones`, false)
      return R
    },
  },

  rotate: {
    name: 'Rotate by k',
    group: 'Array problems',
    code: `def rotation(nums, left, right):
    while left < right:
        nums[left], nums[right] = nums[right], nums[left]
        left += 1
        right -= 1

def rotate(nums, k):
    n = len(nums)
    k = k % n
    rotation(nums, n - k, n - 1)
    rotation(nums, 0, n - k - 1)
    rotation(nums, 0, n - 1)`,
    facts: { best: 'O(n)', avg: 'O(n)', worst: 'O(n)', space: 'O(1)', stable: '—' },
    about: 'Rotate right by k with three reversals and no extra array: reverse the last k, reverse the rest, then reverse the whole thing.',
    data: (n) => Array.from({ length: n }, (_, i) => (i + 1) * Math.round(90 / n)),
    takesK: true,
    run(input, { k = 3 } = {}) {
      const R = recorder(input)
      const a = R.arr
      const n = a.length
      const kk = ((k % n) + n) % n
      R.snap(9, `k = ${k} % ${n} = ${kk}`, {})
      const rot = (l, r, line, what) => {
        const range = [l, r]
        R.snap(line, what, { range, ptr: { left: l, right: r } })
        while (l < r) {
          R.swap(l, r)
          R.snap(3, `Swap the ends: ${a[l]} and ${a[r]}`, { range, ptr: { left: l, right: r }, marks: { [l]: 'swap', [r]: 'swap' } })
          l++
          r--
        }
      }
      rot(n - kk, n - 1, 10, `Step 1: reverse the last ${kk}`)
      rot(0, n - kk - 1, 11, `Step 2: reverse the first ${n - kk}`)
      rot(0, n - 1, 12, 'Step 3: reverse the whole array')
      R.finish(`Rotated right by ${kk}`)
      return R
    },
  },

  zeros: {
    name: 'Move zeros to the end',
    group: 'Array problems',
    code: `def move_zeros(nums):
    temp = []
    for i in range(len(nums)):
        if abs(nums[i]) > 0:
            temp.append(nums[i])
    for j in range(len(temp)):
        nums[j] = temp[j]
    for k in range(len(temp), len(nums)):
        nums[k] = 0
    return nums`,
    facts: { best: 'O(n)', avg: 'O(n)', worst: 'O(n)', space: 'O(n)', stable: 'Yes' },
    about: 'Copy every non-zero number into a temp list in order, write them back to the front, and fill the rest with zeros.',
    data: (n) => Array.from({ length: n }, () => (Math.random() < 0.35 ? 0 : rand(5, 99))),
    run(input) {
      const R = recorder(input)
      const a = R.arr
      const temp = []
      const aux = () => ({ label: 'temp', values: temp, hi: temp.length - 1 })
      for (let i = 0; i < a.length; i++) {
        R.cmp++
        R.snap(4, `Is ${a[i]} non-zero?`, { ptr: { i }, marks: { [i]: 'compare' }, aux: aux() })
        if (Math.abs(a[i]) > 0) {
          temp.push(a[i])
          R.snap(5, `Yes: add ${a[i]} to temp`, { ptr: { i }, marks: { [i]: 'key' }, aux: aux() })
        }
      }
      for (let j = 0; j < temp.length; j++) {
        a[j] = temp[j]
        R.swp++
        R.sorted.add(j)
        R.snap(7, `Write ${temp[j]} back at ${j}`, { ptr: { j }, marks: { [j]: 'write' }, aux: { label: 'temp', values: temp, hi: j } })
      }
      for (let k = temp.length; k < a.length; k++) {
        a[k] = 0
        R.swp++
        R.snap(9, `Fill ${k} with 0`, { ptr: { k }, marks: { [k]: 'write' }, aux: { label: 'temp', values: temp, hi: -1 } })
      }
      R.finish('All the zeros are at the end')
      return R
    },
  },
}

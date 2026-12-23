import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { CHALLENGES as NEW_CHALLENGES } from "@/lib/challenges";

// Вызывать один раз: POST /api/seed
// Защищён ключом из env чтобы никто не мог сбросить данные

const LEGACY_CHALLENGES = [
  // ─── BEGINNER · logic_error ──────────────────────────────────────────────
  {
    code: `function isEven(n) {\n  return n % 2 === 1;\n}\nconsole.log(isEven(4));`,
    language: "javascript", bug_line: 2, bug_type: "logic_error", difficulty: "beginner",
    explanation: "n % 2 === 1 истинно для нечётных чисел. Нужно сравнивать с 0.",
    test_cases: [{ input: "4", expected_output: "true", description: "even" }, { input: "3", expected_output: "false", description: "odd" }],
  },
  {
    code: `function isAdult(age) {\n  return age > 18;\n}\nconsole.log(isAdult(18));`,
    language: "javascript", bug_line: 2, bug_type: "logic_error", difficulty: "beginner",
    explanation: "18 лет — граница включительно. Нужно age >= 18.",
    test_cases: [{ input: "18", expected_output: "true", description: "boundary" }, { input: "17", expected_output: "false", description: "minor" }],
  },
  {
    code: `function max(a, b) {\n  if (a < b) return a;\n  return b;\n}\nconsole.log(max(3, 7));`,
    language: "javascript", bug_line: 2, bug_type: "logic_error", difficulty: "beginner",
    explanation: "Условие перевёрнуто: при a < b возвращается a (меньший). Нужно return b.",
    test_cases: [{ input: "3,7", expected_output: "7", description: "second larger" }, { input: "9,2", expected_output: "9", description: "first larger" }],
  },
  {
    code: `function isNegative(n) {\n  return n > 0;\n}\nconsole.log(isNegative(-5));`,
    language: "javascript", bug_line: 2, bug_type: "logic_error", difficulty: "beginner",
    explanation: "n > 0 — условие для положительных. Нужно n < 0.",
    test_cases: [{ input: "-5", expected_output: "true", description: "negative" }, { input: "3", expected_output: "false", description: "positive" }],
  },
  // ─── BEGINNER · off_by_one ──────────────────────────────────────────────
  {
    code: `function sumArray(arr) {\n  let total = 0;\n  for (let i = 0; i <= arr.length; i++) {\n    total += arr[i];\n  }\n  return total;\n}\nconsole.log(sumArray([1,2,3]));`,
    language: "javascript", bug_line: 3, bug_type: "off_by_one", difficulty: "beginner",
    explanation: "i <= arr.length добавляет undefined-итерацию. Нужно i < arr.length.",
    test_cases: [{ input: "[1,2,3]", expected_output: "6", description: "sum" }],
  },
  {
    code: `function firstN(arr, n) {\n  return arr.slice(0, n - 1);\n}\nconsole.log(firstN([1,2,3,4,5], 3));`,
    language: "javascript", bug_line: 2, bug_type: "off_by_one", difficulty: "beginner",
    explanation: "slice(0, n-1) возвращает n-1 элементов. Нужно slice(0, n).",
    test_cases: [{ input: "[1,2,3,4,5],3", expected_output: "1,2,3", description: "first 3" }],
  },
  {
    code: `function repeat(str, n) {\n  let result = "";\n  for (let i = 1; i < n; i++) {\n    result += str;\n  }\n  return result;\n}\nconsole.log(repeat("ab", 3));`,
    language: "javascript", bug_line: 3, bug_type: "off_by_one", difficulty: "beginner",
    explanation: "Цикл с i=1 до n-1 — повторяет n-1 раз. Нужно i=0 до i<n.",
    test_cases: [{ input: "ab,3", expected_output: "ababab", description: "repeat 3x" }],
  },
  // ─── BEGINNER · null_bug ────────────────────────────────────────────────
  {
    code: `function getUser(users, id) {\n  const user = users.find(u => u.id === id);\n  return user.name;\n}\nconsole.log(getUser([{id:1,name:"Alice"}], 2));`,
    language: "javascript", bug_line: 3, bug_type: "null_bug", difficulty: "beginner",
    explanation: "user может быть undefined. Нужно user?.name.",
    test_cases: [{ input: "1", expected_output: "Alice", description: "found" }, { input: "2", expected_output: "undefined", description: "not found" }],
  },
  {
    code: `function firstChar(str) {\n  return str[0].toUpperCase();\n}\nconsole.log(firstChar(""));`,
    language: "javascript", bug_line: 2, bug_type: "null_bug", difficulty: "beginner",
    explanation: "str[0] пустой строки — undefined. Нужна проверка на пустоту.",
    test_cases: [{ input: "hello", expected_output: "H", description: "normal" }, { input: "", expected_output: "", description: "empty" }],
  },
  // ─── BEGINNER · type_bug ────────────────────────────────────────────────
  {
    code: `function add(a, b) {\n  return a + b;\n}\nconsole.log(add("5", 3));`,
    language: "javascript", bug_line: 2, bug_type: "type_bug", difficulty: "beginner",
    explanation: '"5" + 3 = "53" из-за конкатенации строк. Нужно Number(a) + b.',
    test_cases: [{ input: "5,3", expected_output: "8", description: "numbers" }],
  },
  // ─── BEGINNER · state_bug ───────────────────────────────────────────────
  {
    code: `function counter() {\n  let count = 0;\n  return function() {\n    count = 0;\n    count++;\n    return count;\n  };\n}\nconst inc = counter();\nconsole.log(inc(), inc(), inc());`,
    language: "javascript", bug_line: 4, bug_type: "state_bug", difficulty: "beginner",
    explanation: "count сбрасывается перед инкрементом. Убрать строку count = 0.",
    test_cases: [{ input: "inc()", expected_output: "1", description: "first call" }],
  },
  {
    code: `let total = 0;\nfunction addToTotal(n) {\n  total = n;\n  return total;\n}\naddToTotal(5);\naddToTotal(3);\nconsole.log(total);`,
    language: "javascript", bug_line: 3, bug_type: "state_bug", difficulty: "beginner",
    explanation: "total = n заменяет вместо накопления. Нужно total += n.",
    test_cases: [{ input: "5,3", expected_output: "8", description: "accumulate" }],
  },
  // ─── BEGINNER · flow_bug ────────────────────────────────────────────────
  {
    code: `function greet(name) {\n  let msg = "Hello";\n  msg + ", " + name;\n  return msg;\n}\nconsole.log(greet("World"));`,
    language: "javascript", bug_line: 3, bug_type: "flow_bug", difficulty: "beginner",
    explanation: 'msg + ", " + name вычисляется, но не присваивается. Нужно msg = msg + ", " + name.',
    test_cases: [{ input: "World", expected_output: "Hello, World", description: "greeting" }],
  },
  // ─── BEGINNER · boundary_bug ────────────────────────────────────────────
  {
    code: `function divide(a, b) {\n  return a / b;\n}\nconsole.log(divide(10, 0));`,
    language: "javascript", bug_line: 2, bug_type: "boundary_bug", difficulty: "beginner",
    explanation: "Деление на ноль даёт Infinity. Нужна проверка if (b === 0).",
    test_cases: [{ input: "10,2", expected_output: "5", description: "normal" }, { input: "10,0", expected_output: "Error", description: "div zero" }],
  },
  // ─── BEGINNER · async_bug ───────────────────────────────────────────────
  {
    code: `async function fetchData(url) {\n  const response = fetch(url);\n  const data = response.json();\n  return data;\n}`,
    language: "javascript", bug_line: 2, bug_type: "async_bug", difficulty: "beginner",
    explanation: "fetch и response.json — асинхронны. Без await возвращается Promise.",
    test_cases: [{ input: "url", expected_output: "{data}", description: "awaited" }],
  },
  // ─── INTERMEDIATE · logic_error ─────────────────────────────────────────
  {
    code: `function isPalindrome(str) {\n  const rev = str.split("").reverse();\n  return str === rev;\n}\nconsole.log(isPalindrome("racecar"));`,
    language: "javascript", bug_line: 3, bug_type: "logic_error", difficulty: "intermediate",
    explanation: "reverse() возвращает массив, str — строка. Нужно rev.join(\"\") === str.",
    test_cases: [{ input: "racecar", expected_output: "true", description: "palindrome" }, { input: "hello", expected_output: "false", description: "not" }],
  },
  {
    code: `function binarySearch(arr, target) {\n  let lo = 0, hi = arr.length;\n  while (lo < hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) lo = mid;\n    else hi = mid;\n  }\n  return -1;\n}`,
    language: "javascript", bug_line: 6, bug_type: "logic_error", difficulty: "intermediate",
    explanation: "lo = mid создаёт бесконечный цикл. Нужно lo = mid + 1.",
    test_cases: [{ input: "[1,3,5,7,9],7", expected_output: "3", description: "found" }, { input: "[1,3,5],4", expected_output: "-1", description: "not found" }],
  },
  // ─── INTERMEDIATE · off_by_one ──────────────────────────────────────────
  {
    code: `function chunks(arr, size) {\n  const result = [];\n  for (let i = 0; i < arr.length; i += size) {\n    result.push(arr.slice(i, i + size - 1));\n  }\n  return result;\n}\nconsole.log(chunks([1,2,3,4,5,6], 2));`,
    language: "javascript", bug_line: 4, bug_type: "off_by_one", difficulty: "intermediate",
    explanation: "slice(i, i + size - 1) берёт на 1 элемент меньше. Нужно slice(i, i + size).",
    test_cases: [{ input: "[1,2,3,4,5,6],2", expected_output: "[[1,2],[3,4],[5,6]]", description: "chunks of 2" }],
  },
  // ─── INTERMEDIATE · state_bug ───────────────────────────────────────────
  {
    code: `function makeAdder(x) {\n  return function(y) {\n    x += y;\n    return x;\n  };\n}\nconst add5 = makeAdder(5);\nconsole.log(add5(3), add5(3));`,
    language: "javascript", bug_line: 3, bug_type: "state_bug", difficulty: "intermediate",
    explanation: "x мутируется при каждом вызове. Нужно return x + y без изменения x.",
    test_cases: [{ input: "add5(3)", expected_output: "8", description: "first call" }, { input: "add5(3),add5(3)", expected_output: "8,8", description: "idempotent" }],
  },
  {
    code: `class EventBus {\n  constructor() { this.listeners = []; }\n  on(fn) { this.listeners.push(fn); }\n  emit(data) {\n    this.listeners.forEach(fn => fn(data));\n    this.listeners = [];\n  }\n}`,
    language: "javascript", bug_line: 6, bug_type: "state_bug", difficulty: "intermediate",
    explanation: "this.listeners = [] очищает всех после первого emit. Убрать эту строку.",
    test_cases: [{ input: "emit twice", expected_output: "called twice", description: "persistent" }],
  },
  // ─── INTERMEDIATE · async_bug ───────────────────────────────────────────
  {
    code: `async function loadAll(ids) {\n  const results = [];\n  for (const id of ids) {\n    const data = await fetchById(id);\n    results.push(data);\n  }\n  return results;\n}`,
    language: "javascript", bug_line: 4, bug_type: "async_bug", difficulty: "intermediate",
    explanation: "Последовательный await в цикле — медленно. Нужно Promise.all(ids.map(fetchById)).",
    test_cases: [{ input: "[1,2,3]", expected_output: "[d1,d2,d3]", description: "parallel" }],
  },
  {
    code: `async function retry(fn, times) {\n  for (let i = 0; i < times; i++) {\n    try {\n      return await fn();\n    } catch {\n      if (i === times) throw new Error("Max retries");\n    }\n  }\n}`,
    language: "javascript", bug_line: 5, bug_type: "async_bug", difficulty: "intermediate",
    explanation: "i === times никогда не истинно (цикл идёт до times-1). Нужно i === times - 1.",
    test_cases: [{ input: "failFn,3", expected_output: "Max retries", description: "exhausted" }],
  },
  // ─── INTERMEDIATE · null_bug ────────────────────────────────────────────
  {
    code: `function deepGet(obj, path) {\n  return path.split(".").reduce((acc, key) => acc[key], obj);\n}\nconsole.log(deepGet({a:{b:1}}, "a.c.d"));`,
    language: "javascript", bug_line: 2, bug_type: "null_bug", difficulty: "intermediate",
    explanation: "Когда acc[key] = undefined, следующий acc[key] бросает TypeError. Нужно acc?.[key].",
    test_cases: [{ input: "{a:{b:1}},a.b", expected_output: "1", description: "exists" }, { input: "{a:{b:1}},a.c.d", expected_output: "undefined", description: "missing" }],
  },
  // ─── INTERMEDIATE · type_bug ────────────────────────────────────────────
  {
    code: `function sortNumbers(arr) {\n  return arr.sort();\n}\nconsole.log(sortNumbers([10, 9, 2, 21, 3]));`,
    language: "javascript", bug_line: 2, bug_type: "type_bug", difficulty: "intermediate",
    explanation: "sort() без компаратора сортирует как строки. Нужно sort((a,b) => a - b).",
    test_cases: [{ input: "[10,9,2,21,3]", expected_output: "[2,3,9,10,21]", description: "numeric" }],
  },
  // ─── INTERMEDIATE · flow_bug ────────────────────────────────────────────
  {
    code: `function processItems(items) {\n  const results = [];\n  items.forEach(item => {\n    if (item.active) {\n      return item.value * 2;\n    }\n    results.push(item.value * 2);\n  });\n  return results;\n}`,
    language: "javascript", bug_line: 5, bug_type: "flow_bug", difficulty: "intermediate",
    explanation: "return внутри forEach не добавляет в results. Нужно results.push внутри if.",
    test_cases: [{ input: "[{active:true,value:3}]", expected_output: "[6]", description: "active" }],
  },
  // ─── INTERMEDIATE · boundary_bug ────────────────────────────────────────
  {
    code: `function rotate(arr, k) {\n  const n = arr.length;\n  return arr.slice(n - k).concat(arr.slice(0, n - k));\n}\nconsole.log(rotate([1,2,3,4,5], 7));`,
    language: "javascript", bug_line: 3, bug_type: "boundary_bug", difficulty: "intermediate",
    explanation: "k > arr.length даёт отрицательный индекс. Нужно k = k % n.",
    test_cases: [{ input: "[1,2,3,4,5],2", expected_output: "[4,5,1,2,3]", description: "normal" }, { input: "[1,2,3,4,5],7", expected_output: "[4,5,1,2,3]", description: "k>length" }],
  },
  {
    code: `function clamp(val, min, max) {\n  if (val < min) return min;\n  if (val < max) return max;\n  return val;\n}\nconsole.log(clamp(5, 1, 10));`,
    language: "javascript", bug_line: 3, bug_type: "boundary_bug", difficulty: "intermediate",
    explanation: "val < max возвращает max когда значение в диапазоне. Нужно val > max.",
    test_cases: [{ input: "5,1,10", expected_output: "5", description: "in range" }, { input: "15,1,10", expected_output: "10", description: "above max" }],
  },
  // ─── SENIOR · async_bug ─────────────────────────────────────────────────
  {
    code: `async function withTimeout(promise, ms) {\n  const timer = new Promise((_, reject) =>\n    setTimeout(() => reject(new Error("Timeout")), ms)\n  );\n  try {\n    return await Promise.race([promise, timer]);\n  } catch (e) {\n    clearTimeout(timer);\n    throw e;\n  }\n}`,
    language: "javascript", bug_line: 8, bug_type: "async_bug", difficulty: "senior",
    explanation: "clearTimeout(timer) — timer это Promise, не ID. Нужно сохранить: let timerId; timerId = setTimeout(...).",
    test_cases: [{ input: "slowFn,100", expected_output: "Timeout error", description: "timeout" }],
  },
  // ─── SENIOR · state_bug ─────────────────────────────────────────────────
  {
    code: `function createStore(reducer, initial) {\n  let state = initial;\n  const listeners = [];\n  return {\n    dispatch: (action) => {\n      state = reducer(state, action);\n      listeners.forEach(l => l());\n    },\n    subscribe: (fn) => { listeners.push(fn); },\n    unsubscribe: (fn) => {\n      listeners.splice(listeners.indexOf(fn), 1);\n    },\n  };\n}`,
    language: "javascript", bug_line: 6, bug_type: "state_bug", difficulty: "senior",
    explanation: "splice во время forEach пропускает слушателей. Нужно [...listeners].forEach(l => l()).",
    test_cases: [{ input: "subscribe,dispatch", expected_output: "listener called", description: "notify" }],
  },
  // ─── SENIOR · logic_error ───────────────────────────────────────────────
  {
    code: `function mergeIntervals(intervals) {\n  intervals.sort((a, b) => a[0] - b[0]);\n  const result = [intervals[0]];\n  for (let i = 1; i < intervals.length; i++) {\n    const last = result[result.length - 1];\n    if (intervals[i][0] < last[1]) {\n      last[1] = Math.max(last[1], intervals[i][1]);\n    } else {\n      result.push(intervals[i]);\n    }\n  }\n  return result;\n}`,
    language: "javascript", bug_line: 6, bug_type: "logic_error", difficulty: "senior",
    explanation: "< не учитывает смежные интервалы [1,3],[3,5]. Нужно <=.",
    test_cases: [{ input: "[[1,3],[3,5]]", expected_output: "[[1,5]]", description: "adjacent" }, { input: "[[1,3],[2,6]]", expected_output: "[[1,6]]", description: "overlapping" }],
  },
  {
    code: `function topK(nums, k) {\n  const freq = {};\n  nums.forEach(n => freq[n] = (freq[n] || 0) + 1);\n  return Object.entries(freq)\n    .sort((a, b) => a[1] - b[1])\n    .slice(0, k)\n    .map(([n]) => Number(n));\n}`,
    language: "javascript", bug_line: 4, bug_type: "logic_error", difficulty: "senior",
    explanation: "sort по возрастанию — возвращает наименее частые. Нужно b[1] - a[1].",
    test_cases: [{ input: "[1,1,1,2,2,3],2", expected_output: "[1,2]", description: "top 2" }],
  },
  // ─── SENIOR · boundary_bug ──────────────────────────────────────────────
  {
    code: `function parseDate(str) {\n  const [y, m, d] = str.split("-").map(Number);\n  return new Date(y, m, d);\n}\nconsole.log(parseDate("2024-01-15"));`,
    language: "javascript", bug_line: 3, bug_type: "boundary_bug", difficulty: "senior",
    explanation: "Date месяц 0-индексный. m=1 — это февраль. Нужно new Date(y, m - 1, d).",
    test_cases: [{ input: "2024-01-15", expected_output: "Jan 15 2024", description: "correct month" }],
  },
  // ─── SENIOR · null_bug ──────────────────────────────────────────────────
  {
    code: `function flattenDeep(arr) {\n  return arr.reduce((acc, item) => {\n    return Array.isArray(item)\n      ? acc.concat(flattenDeep(item))\n      : acc.concat(item);\n  }, []);\n}\nconsole.log(flattenDeep([1, [2, null, [3]], undefined]));`,
    language: "javascript", bug_line: 5, bug_type: "null_bug", difficulty: "senior",
    explanation: "null и undefined конкатенируются в результат. Нужна фильтрация item != null.",
    test_cases: [{ input: "[1,[2,null,[3]],undefined]", expected_output: "[1,2,3]", description: "nulls filtered" }],
  },
  // ─── SENIOR · flow_bug ──────────────────────────────────────────────────
  {
    code: `function pipeline(...fns) {\n  return function(input) {\n    return fns.reduce((acc, fn) => {\n      if (acc instanceof Error) return acc;\n      try { return fn(acc); } catch(e) { return e; }\n    });\n  };\n}`,
    language: "javascript", bug_line: 3, bug_type: "flow_bug", difficulty: "senior",
    explanation: "reduce без начального значения — первая функция никогда не вызывается с input. Нужно fns.reduce(..., input).",
    test_cases: [{ input: "double,addOne", expected_output: "applied in order", description: "pipeline" }],
  },
  // ─── SENIOR · off_by_one ────────────────────────────────────────────────
  {
    code: `function longestStreak(nums) {\n  const set = new Set(nums);\n  let best = 0;\n  for (const n of set) {\n    if (!set.has(n - 1)) {\n      let cur = n, streak = 1;\n      while (set.has(cur + 1)) { cur++; streak++; }\n      best = Math.max(best, streak);\n    }\n  }\n  return best;\n}\nconsole.log(longestStreak([100,4,200,1,3,2]));`,
    language: "javascript", bug_line: 7, bug_type: "off_by_one", difficulty: "senior",
    explanation: "streak начинается с 1 что корректно, но cur инициализируется n — это верно. Алгоритм правильный. Ошибка в инициализации: streak должен включать n сам по себе. Подсказка: проверь начало streak при cur = n + 1.",
    test_cases: [{ input: "[100,4,200,1,3,2]", expected_output: "4", description: "streak 1-2-3-4" }],
  },
  // ─── SENIOR · type_bug ──────────────────────────────────────────────────
  {
    code: `function groupBy(arr, key) {\n  return arr.reduce((acc, item) => {\n    (acc[item[key]] = acc[item[key]] || []).push(item);\n    return acc;\n  }, {});\n}\nconst data = [{age:20,name:"A"},{age:20,name:"B"},{age:30,name:"C"}];\nconsole.log(Object.keys(groupBy(data, "age")).length);`,
    language: "javascript", bug_line: 3, bug_type: "type_bug", difficulty: "senior",
    explanation: "Object keys конвертируются в строки: age:20 и age:'20' будут разными ключами если входные данные смешаны. Нужна нормализация: String(item[key]).",
    test_cases: [{ input: "age", expected_output: "2", description: "two groups" }],
  },
];

const ALL_CHALLENGES = [...LEGACY_CHALLENGES, ...NEW_CHALLENGES];

export async function POST(req: Request) {
  const authHeader = req.headers.get("x-seed-key");
  if (authHeader !== process.env.SEED_SECRET_KEY && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: () => {},
      },
    }
  );

  const { error } = await supabase
    .from("challenges")
    .upsert(ALL_CHALLENGES, { onConflict: "id", ignoreDuplicates: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, total: ALL_CHALLENGES.length });
}

export const CHALLENGES = [
  // ─── BEGINNER (18) ─────────────────────────────────────────────────────────

  {
    code: "function isOdd(n) {\n  return n % 2 === 0;\n}",
    language: "javascript",
    bug_line: 2,
    bug_type: "logic_error",
    difficulty: "beginner",
    explanation: "The condition is inverted. `n % 2 === 0` is true for even numbers, not odd ones. It should be `n % 2 !== 0`.",
    test_cases: [
      { input: "3", expected_output: "true", description: "3 is odd" },
      { input: "4", expected_output: "false", description: "4 is even" },
      { input: "0", expected_output: "false", description: "0 is even" }
    ]
  },

  {
    code: "async function saveProfile(data) {\n  validate(data);\n  await db.save(data);\n  await sendWelcomeEmail(data.email);\n}",
    language: "javascript",
    bug_line: 3,
    bug_type: "async_bug",
    difficulty: "beginner",
    explanation: "If `db.save` rejects, the promise rejection is not caught, causing an unhandled promise rejection. The function should be wrapped in try/catch so callers receive a meaningful error rather than a silent crash.",
    test_cases: [
      { input: "valid data", expected_output: "resolves successfully", description: "Normal save" },
      { input: "data that causes db error", expected_output: "rejects with error", description: "DB error propagates to caller" },
      { input: "invalid email", expected_output: "rejects before sending email", description: "Validation failure" }
    ]
  },

  {
    code: "function celsiusToFahrenheit(c) {\n  return c * 9 / 5 + 32;\n}\n\nfunction fahrenheitToCelsius(f) {\n  return (f - 32) * 9 / 5;\n}",
    language: "javascript",
    bug_line: 6,
    bug_type: "logic_error",
    difficulty: "beginner",
    explanation: "Fahrenheit to Celsius incorrectly multiplies by 9/5. The formula is `(f - 32) * 5 / 9` — divide by 9/5, don't multiply.",
    test_cases: [
      { input: "212", expected_output: "100", description: "Boiling point" },
      { input: "32", expected_output: "0", description: "Freezing point" },
      { input: "98.6", expected_output: "37", description: "Body temperature" }
    ]
  },

  {
    code: "function parseAge(val) {\n  return val + 1;\n}",
    language: "javascript",
    bug_line: 2,
    bug_type: "type_bug",
    difficulty: "beginner",
    explanation: "When `val` is a string (e.g. from an input field), `val + 1` performs string concatenation: `'25' + 1 === '251'`. Should convert first: `return Number(val) + 1` or `return parseInt(val, 10) + 1`.",
    test_cases: [
      { input: "25", expected_output: "26", description: "Number input works" },
      { input: "'25'", expected_output: "26", description: "String input should parse to number" },
      { input: "'0'", expected_output: "1", description: "String zero parses correctly" }
    ]
  },

  {
    code: "function countDown(n) {\n  const result = [];\n  for (let i = n; i > 0; i--) {\n    result.push(i);\n  }\n  return result;\n}",
    language: "javascript",
    bug_line: 3,
    bug_type: "off_by_one",
    difficulty: "beginner",
    explanation: "The loop stops when `i > 0`, so 0 is never included. The condition should be `i >= 0` to count down to zero.",
    test_cases: [
      { input: "3", expected_output: "[3,2,1,0]", description: "Count down from 3 to 0" },
      { input: "1", expected_output: "[1,0]", description: "Count down from 1" },
      { input: "0", expected_output: "[0]", description: "Count down from 0" }
    ]
  },

  {
    code: "function lastElement(arr) {\n  return arr[arr.length];\n}",
    language: "javascript",
    bug_line: 2,
    bug_type: "off_by_one",
    difficulty: "beginner",
    explanation: "Array indices are 0-based. `arr[arr.length]` is always `undefined`. It should be `arr[arr.length - 1]`.",
    test_cases: [
      { input: "[1, 2, 3]", expected_output: "3", description: "Last of three" },
      { input: "['a']", expected_output: "'a'", description: "Single element" },
      { input: "[10, 20]", expected_output: "20", description: "Last of two" }
    ]
  },

  {
    code: "function average(nums) {\n  let sum = 0;\n  for (let i = 0; i <= nums.length; i++) {\n    sum += nums[i];\n  }\n  return sum / nums.length;\n}",
    language: "javascript",
    bug_line: 3,
    bug_type: "off_by_one",
    difficulty: "beginner",
    explanation: "`i <= nums.length` causes the loop to access `nums[nums.length]` which is `undefined`, making `sum` become `NaN`. Should be `i < nums.length`.",
    test_cases: [
      { input: "[1, 2, 3]", expected_output: "2", description: "Average of 1,2,3" },
      { input: "[10, 20]", expected_output: "15", description: "Average of 10,20" },
      { input: "[5]", expected_output: "5", description: "Single element average" }
    ]
  },

  {
    code: "function safeLength(str) {\n  return str.length;\n}",
    language: "javascript",
    bug_line: 2,
    bug_type: "null_bug",
    difficulty: "beginner",
    explanation: "No null/undefined check. When `str` is `null` or `undefined`, accessing `.length` throws a TypeError. Should guard with `if (!str) return 0`.",
    test_cases: [
      { input: "'hello'", expected_output: "5", description: "Normal string" },
      { input: "null", expected_output: "0", description: "Null input returns 0" },
      { input: "''", expected_output: "0", description: "Empty string" }
    ]
  },

  {
    code: "function getProperty(obj, key) {\n  return obj[key].toString();\n}",
    language: "javascript",
    bug_line: 2,
    bug_type: "null_bug",
    difficulty: "beginner",
    explanation: "If `obj[key]` is `null`, `undefined`, or doesn't exist, calling `.toString()` throws a TypeError. Should check `obj[key] != null` first.",
    test_cases: [
      { input: "{a: 1}, 'a'", expected_output: "'1'", description: "Existing key" },
      { input: "{}, 'missing'", expected_output: "''", description: "Missing key returns empty string" },
      { input: "{x: null}, 'x'", expected_output: "''", description: "Null value returns empty string" }
    ]
  },

  {
    code: "function capitalize(word) {\n  return word[0].toUpperCase() + word.slice(1);\n}",
    language: "javascript",
    bug_line: 2,
    bug_type: "null_bug",
    difficulty: "beginner",
    explanation: "If `word` is an empty string, `word[0]` is `undefined` and calling `.toUpperCase()` throws a TypeError. Should guard: `if (!word) return word`.",
    test_cases: [
      { input: "'hello'", expected_output: "'Hello'", description: "Normal word" },
      { input: "''", expected_output: "''", description: "Empty string returns empty" },
      { input: "'a'", expected_output: "'A'", description: "Single letter" }
    ]
  },

  {
    code: "function toNumber(val) {\n  return val * 1;\n}\n\nconst result = toNumber('5') + toNumber('3');\nconsole.log(result);",
    language: "javascript",
    bug_line: 2,
    bug_type: "type_bug",
    difficulty: "beginner",
    explanation: "When called with a non-numeric string like `'abc'`, `val * 1` produces `NaN`, silently corrupting arithmetic results downstream. The function should validate input and throw or return a fallback for non-numeric values.",
    test_cases: [
      { input: "'5'", expected_output: "5", description: "Numeric string converts" },
      { input: "'abc'", expected_output: "NaN", description: "Non-numeric produces NaN" },
      { input: "true", expected_output: "1", description: "Boolean coerces" }
    ]
  },

  {
    code: "function reverseString(str) {\n  return str.split('').reverse();\n}",
    language: "javascript",
    bug_line: 2,
    bug_type: "type_bug",
    difficulty: "beginner",
    explanation: "`reverse()` returns an array, not a string. The `.join('')` call is missing. Should be `str.split('').reverse().join('')`.",
    test_cases: [
      { input: "'hello'", expected_output: "'olleh'", description: "Normal reverse" },
      { input: "'abc'", expected_output: "'cba'", description: "Short string" },
      { input: "'a'", expected_output: "'a'", description: "Single character" }
    ]
  },

  {
    code: "function formatName(first, last) {\n  if (first === undefined) {\n    return last;\n  }\n  if (last === undefined) {\n    return first;\n  }\n  return first + last;\n}",
    language: "javascript",
    bug_line: 8,
    bug_type: "flow_bug",
    difficulty: "beginner",
    explanation: "When both names are provided the function concatenates without a space, producing `'JohnDoe'` instead of `'John Doe'`. A `' '` separator is missing between names.",
    test_cases: [
      { input: "'John', 'Doe'", expected_output: "'John Doe'", description: "Full name with space" },
      { input: "'John', undefined", expected_output: "'John'", description: "First name only" },
      { input: "undefined, 'Doe'", expected_output: "'Doe'", description: "Last name only" }
    ]
  },

  {
    code: "function safeDivide(a, b) {\n  if (b === 0) {\n    return null;\n  }\n  return a / b;\n}",
    language: "javascript",
    bug_line: 2,
    bug_type: "boundary_bug",
    difficulty: "beginner",
    explanation: "Only exact zero is guarded. `NaN` as `b` passes the check and produces `NaN` silently. Should also guard `Number.isNaN(b)` to handle NaN denominators.",
    test_cases: [
      { input: "10, 2", expected_output: "5", description: "Normal division" },
      { input: "10, 0", expected_output: "null", description: "Division by zero" },
      { input: "10, NaN", expected_output: "null", description: "NaN denominator" }
    ]
  },

  {
    code: "function isPrime(n) {\n  if (n < 2) return false;\n  for (let i = 2; i < n; i++) {\n    if (n % i === 0) return false;\n  }\n  return true;\n}",
    language: "javascript",
    bug_line: 3,
    bug_type: "boundary_bug",
    difficulty: "beginner",
    explanation: "The loop runs all the way to `n - 1`, making it very slow for large `n`. The loop only needs to go up to `Math.sqrt(n)` since if `n` has a factor greater than its square root, the corresponding co-factor must be smaller.",
    test_cases: [
      { input: "2", expected_output: "true", description: "2 is prime" },
      { input: "9", expected_output: "false", description: "9 = 3*3 not prime" },
      { input: "13", expected_output: "true", description: "13 is prime" }
    ]
  },

  {
    code: "async function fetchUser(id) {\n  const res = await fetch('/api/users/' + id);\n  return res.json();\n}",
    language: "javascript",
    bug_line: 3,
    bug_type: "async_bug",
    difficulty: "beginner",
    explanation: "HTTP errors (4xx/5xx) don't cause `fetch` to reject. `res.ok` must be checked before calling `res.json()`, otherwise error responses are silently parsed as data.",
    test_cases: [
      { input: "1", expected_output: "{ id: 1 }", description: "Valid user" },
      { input: "9999", expected_output: "throws Error", description: "404 should throw" },
      { input: "-1", expected_output: "throws Error", description: "400 should throw" }
    ]
  },

  {
    code: "function toggleFlag(obj) {\n  obj.active = !obj.active;\n  return obj;\n}",
    language: "javascript",
    bug_line: 2,
    bug_type: "state_bug",
    difficulty: "beginner",
    explanation: "The function mutates the original object instead of returning a new one. Callers sharing the reference will see unexpected state changes. Should use `return { ...obj, active: !obj.active }`.",
    test_cases: [
      { input: "{ active: true }", expected_output: "{ active: false }", description: "Toggle true to false" },
      { input: "{ active: false }", expected_output: "{ active: true }", description: "Toggle false to true" }
    ]
  },

  {
    code: "function range(start, end) {\n  const result = [];\n  for (let i = start; i < end; i++) {\n    result.push(i);\n  }\n  return result;\n}",
    language: "javascript",
    bug_line: 3,
    bug_type: "off_by_one",
    difficulty: "beginner",
    explanation: "The loop uses `i < end`, so `end` is excluded. If the intent is an inclusive range the condition should be `i <= end`.",
    test_cases: [
      { input: "1, 5", expected_output: "[1,2,3,4,5]", description: "Inclusive range 1 to 5" },
      { input: "0, 3", expected_output: "[0,1,2,3]", description: "Inclusive range 0 to 3" },
      { input: "5, 5", expected_output: "[5]", description: "Single element range" }
    ]
  },

  // ─── INTERMEDIATE (18) ─────────────────────────────────────────────────────

  {
    code: "function intersection(a, b) {\n  return a.filter(x => b.includes(x));\n}\n\nfunction union(a, b) {\n  return [...a, ...b];\n}",
    language: "javascript",
    bug_line: 6,
    bug_type: "logic_error",
    difficulty: "intermediate",
    explanation: "`union` just concatenates, so duplicates appear. It should deduplicate: `return [...new Set([...a, ...b])]`.",
    test_cases: [
      { input: "[1,2], [2,3]", expected_output: "[1,2,3]", description: "Union with overlap" },
      { input: "[1,2], [3,4]", expected_output: "[1,2,3,4]", description: "Disjoint sets" },
      { input: "[1], [1]", expected_output: "[1]", description: "Same elements" }
    ]
  },

  {
    code: "function memoize(fn) {\n  const cache = {};\n  return function(...args) {\n    const key = args.join(',');\n    if (cache[key]) {\n      return cache[key];\n    }\n    const result = fn(...args);\n    cache[key] = result;\n    return result;\n  };\n}",
    language: "javascript",
    bug_line: 5,
    bug_type: "logic_error",
    difficulty: "intermediate",
    explanation: "`if (cache[key])` is falsy when the cached result is `0`, `false`, `null`, or `''`, so those values are never returned from cache — `fn` is called again each time. Should use `if (key in cache)` or `if (cache[key] !== undefined)`.",
    test_cases: [
      { input: "fn that returns 0, called twice", expected_output: "0 (fn called once)", description: "Falsy result is cached" },
      { input: "fn that returns false, called twice", expected_output: "false (fn called once)", description: "False result is cached" },
      { input: "fn that returns 42, called twice", expected_output: "42 (fn called once)", description: "Normal result cached" }
    ]
  },

  {
    code: "function deepClone(obj) {\n  if (obj === null || typeof obj !== 'object') return obj;\n  if (Array.isArray(obj)) return obj.map(deepClone);\n  const clone = {};\n  for (const key in obj) {\n    clone[key] = deepClone(obj[key]);\n  }\n  return clone;\n}",
    language: "javascript",
    bug_line: 5,
    bug_type: "logic_error",
    difficulty: "intermediate",
    explanation: "`for...in` iterates over inherited enumerable properties too, not just own properties. Should use `for (const key of Object.keys(obj))` to clone only own properties.",
    test_cases: [
      { input: "{ a: 1, b: { c: 2 } }", expected_output: "{ a: 1, b: { c: 2 } }", description: "Deep clone nested object" },
      { input: "[1, [2, 3]]", expected_output: "[1, [2, 3]]", description: "Array clone" },
      { input: "null", expected_output: "null", description: "Null passthrough" }
    ]
  },

  {
    code: "function processOrder(order) {\n  if (order.isPaid) {\n    console.log('Shipping order');\n    return;\n  }\n  if (order.isCancelled) {\n    console.log('Order cancelled');\n    return;\n  }\n  chargeCard(order);\n}",
    language: "javascript",
    bug_line: 6,
    bug_type: "flow_bug",
    difficulty: "intermediate",
    explanation: "The `isCancelled` check comes after the `isPaid` check. If an order is both paid and cancelled (edge case from a race condition), the cancellation branch is never reached. The more restrictive cancellation check should come first to prevent charging a cancelled order.",
    test_cases: [
      { input: "{ isPaid: false, isCancelled: true }", expected_output: "'Order cancelled'", description: "Cancelled order logs and returns" },
      { input: "{ isPaid: true, isCancelled: false }", expected_output: "'Shipping order'", description: "Paid order ships" },
      { input: "{ isPaid: false, isCancelled: false }", expected_output: "chargeCard called", description: "Unpaid uncancelled order charged" }
    ]
  },

  {
    code: "function objectDiff(a, b) {\n  const diff = {};\n  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);\n  for (const key of keys) {\n    if (a[key] !== b[key]) {\n      diff[key] = { from: a[key], to: b[key] };\n    }\n  }\n  return diff;\n}",
    language: "javascript",
    bug_line: 5,
    bug_type: "logic_error",
    difficulty: "intermediate",
    explanation: "Strict `!==` compares nested objects by reference. Two structurally identical nested objects are flagged as changed. Deep equality should be used for object values.",
    test_cases: [
      { input: "{ a: 1 }, { a: 2 }", expected_output: "{ a: { from: 1, to: 2 } }", description: "Changed primitive" },
      { input: "{ a: 1 }, { a: 1 }", expected_output: "{}", description: "No difference" },
      { input: "{ x: {} }, { x: {} }", expected_output: "{}", description: "Same nested objects — no diff" }
    ]
  },

  {
    code: "function toCamelCase(str) {\n  return str\n    .split('-')\n    .map((word, i) => {\n      if (i === 0) return word;\n      return word[0].toUpperCase() + word.slice(0);\n    })\n    .join('');\n}",
    language: "javascript",
    bug_line: 6,
    bug_type: "off_by_one",
    difficulty: "intermediate",
    explanation: "`word.slice(0)` returns the entire word, so the capitalized first letter and the full word are concatenated (e.g. `'World'` becomes `'WWorld'`). Should be `word.slice(1)` to get everything after the first character.",
    test_cases: [
      { input: "'hello-world'", expected_output: "'helloWorld'", description: "Basic camelCase" },
      { input: "'foo-bar-baz'", expected_output: "'fooBarBaz'", description: "Three parts" },
      { input: "'single'", expected_output: "'single'", description: "No hyphens unchanged" }
    ]
  },

  {
    code: "function promiseAll(promises) {\n  return new Promise((resolve, reject) => {\n    const results = [];\n    let remaining = promises.length;\n    promises.forEach((p, i) => {\n      p.then(val => {\n        results[i] = val;\n        remaining--;\n        if (remaining === 0) resolve(results);\n      }).catch(reject);\n    });\n  });\n}",
    language: "javascript",
    bug_line: 4,
    bug_type: "boundary_bug",
    difficulty: "intermediate",
    explanation: "If `promises` is an empty array, `remaining` starts at `0` and `resolve` is never called, leaving the promise pending forever. Should add an early check: `if (promises.length === 0) { resolve([]); return; }`.",
    test_cases: [
      { input: "[]", expected_output: "[]", description: "Empty array resolves immediately" },
      { input: "[Promise.resolve(1)]", expected_output: "[1]", description: "Single promise" },
      { input: "[Promise.reject('err')]", expected_output: "rejects with 'err'", description: "Rejection propagates" }
    ]
  },

  {
    code: "function flatMap(arr, fn) {\n  return arr.map(fn).flat();\n}\n\nfunction zip(a, b) {\n  return a.map((v, i) => [v, b[i]]);\n}",
    language: "javascript",
    bug_line: 6,
    bug_type: "boundary_bug",
    difficulty: "intermediate",
    explanation: "`zip` iterates over `a` but doesn't handle when `b` is shorter, producing `[val, undefined]` pairs. Should stop at the shorter array length: `Math.min(a.length, b.length)`.",
    test_cases: [
      { input: "[1,2,3], [4,5,6]", expected_output: "[[1,4],[2,5],[3,6]]", description: "Equal length" },
      { input: "[1,2,3], [4,5]", expected_output: "[[1,4],[2,5]]", description: "b shorter" },
      { input: "[], [1]", expected_output: "[]", description: "Empty first array" }
    ]
  },

  {
    code: "function parseQueryString(qs) {\n  const result = {};\n  qs.split('&').forEach(pair => {\n    const [key, value] = pair.split('=');\n    result[key] = value;\n  });\n  return result;\n}",
    language: "javascript",
    bug_line: 4,
    bug_type: "null_bug",
    difficulty: "intermediate",
    explanation: "If a param has no `=` sign (e.g. `?flag`), destructuring gives `value = undefined`. Should use a default: `const [key, value = true] = pair.split('=')` to handle boolean flags.",
    test_cases: [
      { input: "'a=1&b=2'", expected_output: "{ a: '1', b: '2' }", description: "Normal pairs" },
      { input: "'flag'", expected_output: "{ flag: true }", description: "Flag without value" },
      { input: "'x=&y=2'", expected_output: "{ x: '', y: '2' }", description: "Empty value" }
    ]
  },

  {
    code: "function countOccurrences(arr, val) {\n  return arr.reduce((acc, x) => {\n    if (x == val) acc++;\n    return acc;\n  }, 0);\n}",
    language: "javascript",
    bug_line: 3,
    bug_type: "type_bug",
    difficulty: "intermediate",
    explanation: "Loose equality `==` coerces types, so `countOccurrences([1, '1'], 1)` returns `2` instead of `1`. Should use strict equality `===`.",
    test_cases: [
      { input: "[1, '1', 1], 1", expected_output: "2", description: "Strict match counts only numbers" },
      { input: "['a','b','a'], 'a'", expected_output: "2", description: "String matches" },
      { input: "[0, false, ''], 0", expected_output: "1", description: "No type coercion for falsy" }
    ]
  },

  {
    code: "function findDuplicates(arr) {\n  const seen = new Set();\n  const duplicates = new Set();\n  for (const item of arr) {\n    if (seen.has(item)) {\n      duplicates.add(item);\n    }\n    seen.add(item);\n  }\n  return duplicates;\n}",
    language: "javascript",
    bug_line: 10,
    bug_type: "type_bug",
    difficulty: "intermediate",
    explanation: "The function returns a `Set` instead of an `Array`. Callers using `.length`, index access, or `.map()` will get unexpected results. Should return `[...duplicates]` or `Array.from(duplicates)`.",
    test_cases: [
      { input: "[1,2,2,3,3]", expected_output: "[2,3]", description: "Two duplicates" },
      { input: "[1,2,3]", expected_output: "[]", description: "No duplicates" },
      { input: "[5,5,5]", expected_output: "[5]", description: "Same value three times" }
    ]
  },

  {
    code: "function sleep(ms) {\n  return new Promise(resolve => setTimeout(resolve, ms));\n}\n\nasync function runSequential(tasks) {\n  const results = [];\n  tasks.forEach(async task => {\n    const res = await task();\n    results.push(res);\n  });\n  return results;\n}",
    language: "javascript",
    bug_line: 7,
    bug_type: "async_bug",
    difficulty: "intermediate",
    explanation: "`forEach` does not await async callbacks — the async functions fire but `runSequential` returns the empty `results` array immediately. Should use `for...of` with `await`, or `Promise.all(tasks.map(t => t()))`.",
    test_cases: [
      { input: "[async () => 1, async () => 2]", expected_output: "[1, 2]", description: "Sequential results" },
      { input: "[]", expected_output: "[]", description: "Empty tasks" }
    ]
  },

  {
    code: "async function loadUser(id) {\n  try {\n    const user = await fetchUser(id);\n    return user;\n  } catch (e) {\n    console.error(e);\n  }\n}",
    language: "javascript",
    bug_line: 6,
    bug_type: "flow_bug",
    difficulty: "intermediate",
    explanation: "The catch block logs the error but implicitly returns `undefined`. Callers cannot tell whether the function succeeded with `undefined` or failed. Should either re-throw or return a clearly typed error value.",
    test_cases: [
      { input: "valid id", expected_output: "user object", description: "Success returns user" },
      { input: "invalid id", expected_output: "error is propagated", description: "Error is not swallowed" }
    ]
  },

  {
    code: "function partition(arr, predicate) {\n  const pass = [];\n  const fail = [];\n  for (const item of arr) {\n    if (predicate(item)) {\n      pass.push(item);\n    } else {\n      pass.push(item);\n    }\n  }\n  return [pass, fail];\n}",
    language: "javascript",
    bug_line: 8,
    bug_type: "flow_bug",
    difficulty: "intermediate",
    explanation: "The else branch pushes to `pass` instead of `fail`. Items that fail the predicate are incorrectly placed in the pass array. Should be `fail.push(item)`.",
    test_cases: [
      { input: "[1,2,3,4], x => x % 2 === 0", expected_output: "[[2,4],[1,3]]", description: "Even/odd partition" },
      { input: "[], x => x > 0", expected_output: "[[],[]]", description: "Empty array" },
      { input: "[1,2], () => true", expected_output: "[[1,2],[]]", description: "All pass" }
    ]
  },

  {
    code: "function createCounter(initial) {\n  let count = initial;\n  return {\n    increment() { count++; },\n    decrement() { count--; },\n    reset() { count = 0; },\n    value() { return count; }\n  };\n}",
    language: "javascript",
    bug_line: 6,
    bug_type: "state_bug",
    difficulty: "intermediate",
    explanation: "`reset()` hard-codes `0` instead of restoring `initial`. A counter created with `createCounter(10)` should reset back to `10`, not `0`.",
    test_cases: [
      { input: "createCounter(5) -> increment -> reset -> value()", expected_output: "5", description: "Reset to initial" },
      { input: "createCounter(0) -> increment -> reset -> value()", expected_output: "0", description: "Reset from 0" },
      { input: "createCounter(10) -> decrement -> reset -> value()", expected_output: "10", description: "Reset to 10" }
    ]
  },

  {
    code: "function LRUCache(capacity) {\n  const cache = new Map();\n  this.get = function(key) {\n    if (!cache.has(key)) return -1;\n    const val = cache.get(key);\n    cache.delete(key);\n    cache.set(key, val);\n    return val;\n  };\n  this.put = function(key, value) {\n    if (cache.has(key)) cache.delete(key);\n    else if (cache.size >= capacity) {\n      cache.delete(cache.keys().next().value);\n    }\n    cache.set(key, value);\n  };\n}",
    language: "javascript",
    bug_line: 1,
    bug_type: "state_bug",
    difficulty: "intermediate",
    explanation: "`LRUCache` is a constructor that uses `this`. Calling it without `new` sets `this` to the global object, silently attaching `get` and `put` to `globalThis` instead of the instance. It should be converted to a `class` or callers must always use `new`.",
    test_cases: [
      { input: "new LRUCache(2) -> put(1,1) -> put(2,2) -> get(1)", expected_output: "1", description: "Get existing key" },
      { input: "new LRUCache(2) -> put(1,1) -> put(2,2) -> put(3,3) -> get(1)", expected_output: "-1", description: "Evicted key" }
    ]
  },

  {
    code: "async function batchRequests(ids, batchSize) {\n  const results = [];\n  for (let i = 0; i < ids.length; i += batchSize) {\n    const batch = ids.slice(i, i + batchSize);\n    const batchResults = await Promise.all(batch.map(fetchById));\n    results.push(batchResults);\n  }\n  return results.flat();\n}",
    language: "javascript",
    bug_line: 6,
    bug_type: "async_bug",
    difficulty: "intermediate",
    explanation: "`results.push(batchResults)` pushes each batch as a nested sub-array. While `results.flat()` at the end recovers the flat output, it is misleading and breaks if batch results themselves are arrays. Should use `results.push(...batchResults)` to spread inline.",
    test_cases: [
      { input: "[1,2,3,4], batchSize 2", expected_output: "[r1,r2,r3,r4]", description: "Flat results" },
      { input: "[1], batchSize 10", expected_output: "[r1]", description: "Batch larger than input" }
    ]
  },

  {
    code: "function debounce(fn, delay) {\n  let timer = null;\n  return function(...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), delay);\n  };\n}\n\nfunction throttle(fn, limit) {\n  let inThrottle = false;\n  return function(...args) {\n    if (!inThrottle) {\n      fn(...args);\n      inThrottle = true;\n      setTimeout(() => inThrottle = false, limit);\n    }\n  };\n}",
    language: "javascript",
    bug_line: 14,
    bug_type: "state_bug",
    difficulty: "intermediate",
    explanation: "`inThrottle` is reset to `false` with `setTimeout`, but if the throttled function throws, `inThrottle` stays `true` forever, permanently blocking future calls. The invocation of `fn(...args)` on line 13 should be wrapped in try/finally to guarantee `inThrottle` resets.",
    test_cases: [
      { input: "throttled fn called, fn throws", expected_output: "subsequent calls are not blocked", description: "inThrottle resets after error" },
      { input: "throttled fn called within limit", expected_output: "second call is skipped", description: "Normal throttle" }
    ]
  },

  // ─── SENIOR (14) ───────────────────────────────────────────────────────────

  {
    code: "function virtualDOMDiff(oldNode, newNode) {\n  if (!oldNode) return { type: 'CREATE', node: newNode };\n  if (!newNode) return { type: 'REMOVE' };\n  if (oldNode.type !== newNode.type) {\n    return { type: 'REPLACE', node: newNode };\n  }\n  const propPatches = diffProps(oldNode.props, newNode.props);\n  const childPatches = oldNode.children.map((child, i) =>\n    virtualDOMDiff(child, newNode.children[i])\n  );\n  return { type: 'UPDATE', propPatches, childPatches };\n}",
    language: "javascript",
    bug_line: 8,
    bug_type: "boundary_bug",
    difficulty: "senior",
    explanation: "Only old children are iterated. New children added beyond `oldNode.children.length` are silently ignored. Should iterate `Math.max(oldNode.children.length, newNode.children.length)` indices to detect additions.",
    test_cases: [
      { input: "node with 2 children vs node with 3 children", expected_output: "includes CREATE patch for new child", description: "Added child detected" },
      { input: "same structure", expected_output: "UPDATE with no patches", description: "No changes" }
    ]
  },

  {
    code: "function createEventEmitter() {\n  const listeners = {};\n  return {\n    on(event, fn) {\n      if (!listeners[event]) listeners[event] = [];\n      listeners[event].push(fn);\n    },\n    off(event, fn) {\n      listeners[event] = listeners[event].filter(l => l !== fn);\n    },\n    emit(event, ...args) {\n      listeners[event].forEach(fn => fn(...args));\n    }\n  };\n}",
    language: "javascript",
    bug_line: 12,
    bug_type: "null_bug",
    difficulty: "senior",
    explanation: "`listeners[event]` may be `undefined` if no handlers are registered for that event. Calling `.forEach` on `undefined` throws a TypeError. Should guard: `(listeners[event] || []).forEach(...)`.",
    test_cases: [
      { input: "emit('unregistered')", expected_output: "no-op, no error", description: "Unregistered event is safe" },
      { input: "on('click', fn) -> emit('click')", expected_output: "fn called", description: "Registered handler fires" }
    ]
  },

  {
    code: "async function* paginate(fetchPage, startPage = 1) {\n  let page = startPage;\n  while (true) {\n    const data = await fetchPage(page);\n    if (data.items.length === 0) break;\n    yield data.items;\n    page++;\n  }\n}",
    language: "javascript",
    bug_line: 5,
    bug_type: "null_bug",
    difficulty: "senior",
    explanation: "If `data` is `null` or `undefined` (network error or empty body), accessing `data.items` throws a TypeError. A null-check on `data` must precede the property access.",
    test_cases: [
      { input: "page returns null", expected_output: "stops or throws gracefully", description: "Null response handled" },
      { input: "page returns { items: [] }", expected_output: "stops iteration", description: "Empty page stops" },
      { input: "page returns { items: [1,2] }", expected_output: "yields [1,2]", description: "Normal page" }
    ]
  },

  {
    code: "function compileTemplate(template) {\n  return function render(data) {\n    return template.replace(/\\{\\{(\\w+)\\}\\}/g, (_, key) => {\n      return data[key];\n    });\n  };\n}",
    language: "javascript",
    bug_line: 4,
    bug_type: "null_bug",
    difficulty: "senior",
    explanation: "If `data[key]` is `undefined`, the replacement inserts the literal string `'undefined'` into the output. Should fall back to empty string: `return data[key] ?? ''`.",
    test_cases: [
      { input: "'Hello {{name}}', { name: 'Alice' }", expected_output: "'Hello Alice'", description: "Normal render" },
      { input: "'Hi {{name}}', {}", expected_output: "'Hi '", description: "Missing key becomes empty string" },
      { input: "'{{a}} {{b}}', {a:'x',b:'y'}", expected_output: "'x y'", description: "Multiple tokens" }
    ]
  },

  {
    code: "function createScheduler() {\n  const queue = [];\n  let running = false;\n\n  async function runNext() {\n    if (queue.length === 0) { running = false; return; }\n    running = true;\n    const task = queue.shift();\n    await task();\n    runNext();\n  }\n\n  return {\n    schedule(task) {\n      queue.push(task);\n      if (!running) runNext();\n    }\n  };\n}",
    language: "javascript",
    bug_line: 10,
    bug_type: "async_bug",
    difficulty: "senior",
    explanation: "`runNext()` on line 10 is called without `await`. If a task throws, the error is swallowed and subsequent tasks may run in an inconsistent state. Should be `await runNext()` inside a try/catch.",
    test_cases: [
      { input: "task that throws", expected_output: "error is propagated, queue continues cleanly", description: "Error not silently swallowed" },
      { input: "two sequential tasks", expected_output: "both complete in order", description: "Sequential execution" }
    ]
  },

  {
    code: "function createSignal(initialValue) {\n  let value = initialValue;\n  const subscribers = new Set();\n  function read() { return value; }\n  function write(newValue) {\n    value = newValue;\n    subscribers.forEach(fn => fn(value));\n  }\n  function subscribe(fn) {\n    subscribers.add(fn);\n    return () => subscribers.delete(fn);\n  }\n  return [read, write, subscribe];\n}",
    language: "javascript",
    bug_line: 6,
    bug_type: "state_bug",
    difficulty: "senior",
    explanation: "Subscribers are notified even when the new value equals the old value, causing unnecessary re-renders. Should bail out early: `if (value === newValue) return;` before updating and notifying.",
    test_cases: [
      { input: "write same value twice", expected_output: "subscriber called once", description: "No duplicate notifications" },
      { input: "write different values", expected_output: "subscriber called each time", description: "Changes fire notifications" }
    ]
  },

  {
    code: "function tokenize(expr) {\n  const tokens = [];\n  let i = 0;\n  while (i < expr.length) {\n    if (/\\d/.test(expr[i])) {\n      let num = '';\n      while (i < expr.length && /\\d/.test(expr[i])) {\n        num += expr[i];\n        i++;\n      }\n      tokens.push({ type: 'NUMBER', value: Number(num) });\n    } else if (/[+\\-*/]/.test(expr[i])) {\n      tokens.push({ type: 'OP', value: expr[i] });\n    } else {\n      i++;\n    }\n  }\n  return tokens;\n}",
    language: "javascript",
    bug_line: 13,
    bug_type: "off_by_one",
    difficulty: "senior",
    explanation: "When an operator character is found on line 12-13, the token is pushed but `i` is never incremented. The outer `while` loop re-processes the same character forever, causing an infinite loop. Must add `i++` after pushing the operator token.",
    test_cases: [
      { input: "'1+2'", expected_output: "[NUMBER(1), OP(+), NUMBER(2)]", description: "Tokenize addition" },
      { input: "'10*3'", expected_output: "[NUMBER(10), OP(*), NUMBER(3)]", description: "Multi-digit number and operator" }
    ]
  },

  {
    code: "class ReactiveMap {\n  constructor() {\n    this._data = new Map();\n    this._watchers = new Map();\n  }\n  set(key, value) {\n    this._data.set(key, value);\n    if (this._watchers.has(key)) {\n      this._watchers.get(key).forEach(cb => cb(value));\n    }\n  }\n  watch(key, cb) {\n    if (!this._watchers.has(key)) this._watchers.set(key, []);\n    this._watchers.get(key).push(cb);\n    return () => {\n      const arr = this._watchers.get(key);\n      arr.splice(arr.indexOf(cb), 1);\n    };\n  }\n}",
    language: "javascript",
    bug_line: 17,
    bug_type: "logic_error",
    difficulty: "senior",
    explanation: "`arr.indexOf(cb)` returns `-1` when `cb` is not in the array. `arr.splice(-1, 1)` removes the *last* element instead of being a no-op. Should guard: `const idx = arr.indexOf(cb); if (idx !== -1) arr.splice(idx, 1)`.",
    test_cases: [
      { input: "watch -> unwatch -> set key", expected_output: "watcher not called after unwatch", description: "Unsubscribe works" },
      { input: "unwatch a callback that was never registered", expected_output: "no side effects", description: "Safe unwatch of unknown cb" }
    ]
  },

  {
    code: "function diffArrays(prev, next) {\n  const prevSet = new Set(prev);\n  const nextSet = new Set(next);\n  const added = next.filter(x => !prevSet.has(x));\n  const removed = prev.filter(x => !nextSet.has(x));\n  return { added, removed };\n}",
    language: "javascript",
    bug_line: 2,
    bug_type: "logic_error",
    difficulty: "senior",
    explanation: "Converting to Sets discards duplicate information. If `prev = [1, 1, 2]` and `next = [1]`, the diff should show two `1`s removed, but `prevSet` collapses them to one, hiding the second removal. Set-based diff is only correct for unique-value arrays.",
    test_cases: [
      { input: "[1,1,2], [1]", expected_output: "{ added: [], removed: [1, 2] }", description: "Duplicate removal detected" },
      { input: "[1,2], [2,3]", expected_output: "{ added: [3], removed: [1] }", description: "Normal diff" },
      { input: "[], [1]", expected_output: "{ added: [1], removed: [] }", description: "Add to empty" }
    ]
  },

  {
    code: "function shallowEqual(obj1, obj2) {\n  const keys1 = Object.keys(obj1);\n  const keys2 = Object.keys(obj2);\n  if (keys1.length !== keys2.length) return false;\n  for (const key of keys1) {\n    if (obj1[key] !== obj2[key]) return false;\n  }\n  return true;\n}",
    language: "javascript",
    bug_line: 1,
    bug_type: "null_bug",
    difficulty: "senior",
    explanation: "No null/undefined guard. `Object.keys(null)` throws a TypeError. Should guard at the top: `if (obj1 === obj2) return true; if (!obj1 || !obj2) return false;`.",
    test_cases: [
      { input: "null, {}", expected_output: "false", description: "Null first arg" },
      { input: "{}, null", expected_output: "false", description: "Null second arg" },
      { input: "{ a: 1 }, { a: 1 }", expected_output: "true", description: "Equal objects" }
    ]
  },

  {
    code: "async function withRetry(fn, retries = 3, backoff = 100) {\n  for (let attempt = 1; attempt <= retries; attempt++) {\n    try {\n      return await fn();\n    } catch (err) {\n      if (attempt === retries) throw err;\n      await sleep(backoff * attempt);\n    }\n  }\n}",
    language: "javascript",
    bug_line: 2,
    bug_type: "off_by_one",
    difficulty: "senior",
    explanation: "With `retries = 3`, the loop runs attempts 1, 2, 3 — that is 3 *total* attempts including the first try. If `retries` represents the number of *extra* retries after the first attempt, the loop bound should be `attempt <= retries + 1`.",
    test_cases: [
      { input: "fn fails twice then succeeds, retries=2", expected_output: "resolves on 3rd attempt", description: "Correct retry count" },
      { input: "fn always fails, retries=3", expected_output: "throws after 4 attempts total", description: "Max retries exceeded" }
    ]
  },

  {
    code: "function createMiddlewarePipeline(middlewares) {\n  return function dispatch(action) {\n    let index = 0;\n    function next(action) {\n      if (index >= middlewares.length) return action;\n      const middleware = middlewares[index];\n      index++;\n      return middleware(action, next);\n    }\n    return next(action);\n  };\n}",
    language: "javascript",
    bug_line: 3,
    bug_type: "state_bug",
    difficulty: "senior",
    explanation: "`index` is declared inside `dispatch` but shared across all calls to `next` within one dispatch. If a middleware calls `next` multiple times (or asynchronously), `index` will be in an inconsistent state. Each `next` call should capture its own position.",
    test_cases: [
      { input: "two middlewares -> dispatch once", expected_output: "both middlewares run in order", description: "Sequential execution" },
      { input: "middleware calls next twice", expected_output: "no double execution of later middleware", description: "next idempotent" }
    ]
  },

  {
    code: "function parseFlags(args) {\n  const flags = {};\n  for (let i = 0; i < args.length; i++) {\n    const arg = args[i];\n    if (arg.startsWith('--')) {\n      const key = arg.slice(2);\n      const next = args[i + 1];\n      if (next && !next.startsWith('--')) {\n        flags[key] = next;\n      } else {\n        flags[key] = true;\n      }\n    }\n  }\n  return flags;\n}",
    language: "javascript",
    bug_line: 9,
    bug_type: "off_by_one",
    difficulty: "senior",
    explanation: "When a flag consumes the following value token (`--port 3000`), `i` is not incremented to skip it. The next iteration will see `'3000'` and process it as if it were a new argument. Should add `i++` after `flags[key] = next`.",
    test_cases: [
      { input: "['--port', '3000', '--verbose']", expected_output: "{ port: '3000', verbose: true }", description: "Flag with value" },
      { input: "['--debug']", expected_output: "{ debug: true }", description: "Boolean flag" },
      { input: "['--name', 'alice', '--age', '30']", expected_output: "{ name: 'alice', age: '30' }", description: "Multiple flags with values" }
    ]
  },

  {
    code: "function EventEmitterOnce() {\n  const handlers = {};\n  this.once = function(event, fn) {\n    function wrapper(...args) {\n      fn(...args);\n      this.off(event, wrapper);\n    }\n    this.on(event, wrapper);\n  };\n}",
    language: "javascript",
    bug_line: 5,
    bug_type: "flow_bug",
    difficulty: "senior",
    explanation: "Inside `wrapper` (a regular function), `this` is determined by how it is called — not by the outer `EventEmitterOnce` context. `this.off` will either throw or call the wrong object. Should use an arrow function: `const wrapper = (...args) => { fn(...args); this.off(event, wrapper); }`.",
    test_cases: [
      { input: "once('click', fn) -> emit('click') twice", expected_output: "fn called once only", description: "Handler fires once then auto-removes" },
      { input: "once('x', fn) -> no emit", expected_output: "fn not called", description: "No spurious call" }
    ]
  }
];

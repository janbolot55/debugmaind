-- ─── JANBO//DEBUGMIND — Challenge Seeds ─────────────────────────────────────
-- 50 задач: beginner(20) · intermediate(20) · senior(10)
-- Все 8 категорий покрыты на каждом уровне
-- Запускать в Supabase SQL Editor

insert into public.challenges (code, language, bug_line, bug_type, difficulty, explanation, test_cases) values

-- ══════════════════════════════════════════════════════
--  BEGINNER — logic_error (1-4)
-- ══════════════════════════════════════════════════════
(
E'function isEven(n) {\n  return n % 2 === 1;\n}\nconsole.log(isEven(4));',
'javascript', 2, 'logic_error', 'beginner',
'n % 2 === 1 истинно для нечётных чисел. Нужно сравнивать с 0.',
'[{"input":"4","expected_output":"true","description":"even"},{"input":"3","expected_output":"false","description":"odd"}]'
),
(
E'function isAdult(age) {\n  return age > 18;\n}\nconsole.log(isAdult(18));',
'javascript', 2, 'logic_error', 'beginner',
'Граница включительная: 18 лет — уже совершеннолетний. Нужно >= 18.',
'[{"input":"18","expected_output":"true","description":"boundary"},{"input":"17","expected_output":"false","description":"minor"}]'
),
(
E'function max(a, b) {\n  if (a < b) return a;\n  return b;\n}\nconsole.log(max(3, 7));',
'javascript', 2, 'logic_error', 'beginner',
'Условие перевёрнуто: при a < b возвращается a (меньший). Нужно return b при a < b.',
'[{"input":"3,7","expected_output":"7","description":"second larger"},{"input":"9,2","expected_output":"9","description":"first larger"}]'
),
(
E'function isNegative(n) {\n  return n > 0;\n}\nconsole.log(isNegative(-5));',
'javascript', 2, 'logic_error', 'beginner',
'Условие n > 0 возвращает true для положительных, а не отрицательных чисел. Нужно n < 0.',
'[{"input":"-5","expected_output":"true","description":"negative"},{"input":"3","expected_output":"false","description":"positive"}]'
),

-- ══════════════════════════════════════════════════════
--  BEGINNER — off_by_one (5-7)
-- ══════════════════════════════════════════════════════
(
E'function sumArray(arr) {\n  let total = 0;\n  for (let i = 0; i <= arr.length; i++) {\n    total += arr[i];\n  }\n  return total;\n}\nconsole.log(sumArray([1,2,3]));',
'javascript', 3, 'off_by_one', 'beginner',
'i <= arr.length проходит лишний индекс arr[3] = undefined, давая NaN. Нужно i < arr.length.',
'[{"input":"[1,2,3]","expected_output":"6","description":"sum"},{"input":"[10,20]","expected_output":"30","description":"two items"}]'
),
(
E'function firstN(arr, n) {\n  return arr.slice(0, n - 1);\n}\nconsole.log(firstN([1,2,3,4,5], 3));',
'javascript', 2, 'off_by_one', 'beginner',
'slice(0, n-1) возвращает n-1 элементов вместо n. Нужно slice(0, n).',
'[{"input":"[1,2,3,4,5],3","expected_output":"1,2,3","description":"first 3"}]'
),
(
E'function repeat(str, n) {\n  let result = "";\n  for (let i = 1; i < n; i++) {\n    result += str;\n  }\n  return result;\n}\nconsole.log(repeat("ab", 3));',
'javascript', 3, 'off_by_one', 'beginner',
'Цикл начинается с 1 и идёт до n-1 — выполняется n-1 раз. Нужно начинать с 0 или заканчивать на <= n.',
'[{"input":"ab,3","expected_output":"ababab","description":"repeat 3 times"}]'
),

-- ══════════════════════════════════════════════════════
--  BEGINNER — null_bug (8-10)
-- ══════════════════════════════════════════════════════
(
E'function getUser(users, id) {\n  const user = users.find(u => u.id === id);\n  return user.name;\n}\nconsole.log(getUser([{id:1,name:"Alice"}], 2));',
'javascript', 3, 'null_bug', 'beginner',
'user может быть undefined если id не найден. Нужно вернуть null или проверить user?.name.',
'[{"input":"1","expected_output":"Alice","description":"found"},{"input":"2","expected_output":"undefined","description":"not found"}]'
),
(
E'function firstChar(str) {\n  return str[0].toUpperCase();\n}\nconsole.log(firstChar(""));',
'javascript', 2, 'null_bug', 'beginner',
'str[0] для пустой строки — undefined. Вызов .toUpperCase() бросает TypeError. Нужна проверка на пустоту.',
'[{"input":"hello","expected_output":"H","description":"normal"},{"input":"","expected_output":"","description":"empty"}]'
),
(
E'function getLength(arr) {\n  return arr.length;\n}\nconsole.log(getLength(null));',
'javascript', 2, 'null_bug', 'beginner',
'null не имеет свойства length. Нужна проверка: if (!arr) return 0.',
'[{"input":"[1,2,3]","expected_output":"3","description":"array"},{"input":"null","expected_output":"0","description":"null input"}]'
),

-- ══════════════════════════════════════════════════════
--  BEGINNER — type_bug (11-12)
-- ══════════════════════════════════════════════════════
(
E'function add(a, b) {\n  return a + b;\n}\nconsole.log(add("5", 3));',
'javascript', 2, 'type_bug', 'beginner',
'"5" + 3 даёт "53" из-за конкатенации строк. Нужно Number(a) + b или parseInt(a) + b.',
'[{"input":"5,3","expected_output":"8","description":"numbers"},{"input":"\"5\",3","expected_output":"8","description":"string+number"}]'
),
(
E'function double(n) {\n  return n * 2;\n}\nconsole.log(double("4"));',
'javascript', 2, 'type_bug', 'beginner',
'"4" * 2 даёт 8 в JS из-за неявного приведения, но это хрупко. Нужно явно парсить: Number(n) * 2.',
'[{"input":"4","expected_output":"8","description":"string number"}]'
),

-- ══════════════════════════════════════════════════════
--  BEGINNER — state_bug (13-14)
-- ══════════════════════════════════════════════════════
(
E'function counter() {\n  let count = 0;\n  return function() {\n    count = 0;\n    count++;\n    return count;\n  };\n}\nconst inc = counter();\nconsole.log(inc(), inc(), inc());',
'javascript', 4, 'state_bug', 'beginner',
'count сбрасывается в 0 перед каждым инкрементом. Строку count = 0 нужно убрать.',
'[{"input":"inc()","expected_output":"1","description":"first call"},{"input":"inc(),inc()","expected_output":"1,2","description":"two calls"}]'
),
(
E'let total = 0;\nfunction addToTotal(n) {\n  total = n;\n  return total;\n}\naddToTotal(5);\naddToTotal(3);\nconsole.log(total);',
'javascript', 3, 'state_bug', 'beginner',
'total = n заменяет значение вместо накопления. Нужно total += n.',
'[{"input":"5,3","expected_output":"8","description":"accumulate"}]'
),

-- ══════════════════════════════════════════════════════
--  BEGINNER — flow_bug (15-16)
-- ══════════════════════════════════════════════════════
(
E'function absolute(n) {\n  if (n < 0) {\n    return -n;\n  }\n  return n;\n  console.log("done");\n}\nconsole.log(absolute(-5));',
'javascript', 6, 'flow_bug', 'beginner',
'console.log("done") после return — недостижимый код (dead code). Он никогда не выполнится.',
'[{"input":"-5","expected_output":"5","description":"negative"},{"input":"3","expected_output":"3","description":"positive"}]'
),
(
E'function greet(name) {\n  let msg = "Hello";\n  msg + ", " + name;\n  return msg;\n}\nconsole.log(greet("World"));',
'javascript', 3, 'flow_bug', 'beginner',
'Строка msg + ", " + name вычисляет значение, но не присваивает его. Нужно msg = msg + ", " + name.',
'[{"input":"World","expected_output":"Hello, World","description":"greeting"}]'
),

-- ══════════════════════════════════════════════════════
--  BEGINNER — boundary_bug (17-18)
-- ══════════════════════════════════════════════════════
(
E'function divide(a, b) {\n  return a / b;\n}\nconsole.log(divide(10, 0));',
'javascript', 2, 'boundary_bug', 'beginner',
'Деление на ноль даёт Infinity. Нужна проверка if (b === 0) before деления.',
'[{"input":"10,2","expected_output":"5","description":"normal"},{"input":"10,0","expected_output":"Error","description":"div by zero"}]'
),
(
E'function getItem(arr, idx) {\n  return arr[idx];\n}\nconsole.log(getItem([1,2,3], 5));',
'javascript', 2, 'boundary_bug', 'beginner',
'Индекс 5 выходит за границы массива длиной 3 — вернётся undefined без ошибки. Нужна проверка границ.',
'[{"input":"[1,2,3],1","expected_output":"2","description":"valid"},{"input":"[1,2,3],5","expected_output":"undefined","description":"out of bounds"}]'
),

-- ══════════════════════════════════════════════════════
--  BEGINNER — async_bug (19-20)
-- ══════════════════════════════════════════════════════
(
E'function delay(ms) {\n  return new Promise(r => setTimeout(r, ms));\n}\nasync function run() {\n  delay(100);\n  console.log("done");\n}\nrun();',
'javascript', 5, 'async_bug', 'beginner',
'delay(100) вызвана без await — "done" выведется до истечения задержки. Нужно await delay(100).',
'[{"input":"run()","expected_output":"done after 100ms","description":"awaited delay"}]'
),
(
E'async function fetchData(url) {\n  const response = fetch(url);\n  const data = response.json();\n  return data;\n}\n',
'javascript', 2, 'async_bug', 'beginner',
'fetch() и response.json() — обе асинхронны. Без await вернётся Promise, а не данные.',
'[{"input":"url","expected_output":"{data}","description":"awaited fetch"}]'
),

-- ══════════════════════════════════════════════════════
--  INTERMEDIATE — logic_error (21-23)
-- ══════════════════════════════════════════════════════
(
E'function isPalindrome(str) {\n  const rev = str.split("").reverse();\n  return str === rev;\n}\nconsole.log(isPalindrome("racecar"));',
'javascript', 3, 'logic_error', 'intermediate',
'reverse() возвращает массив, а str — строка. Сравнение всегда false. Нужно rev.join("") === str.',
'[{"input":"racecar","expected_output":"true","description":"palindrome"},{"input":"hello","expected_output":"false","description":"not palindrome"}]'
),
(
E'function binarySearch(arr, target) {\n  let lo = 0, hi = arr.length;\n  while (lo < hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) lo = mid;\n    else hi = mid;\n  }\n  return -1;\n}',
'javascript', 6, 'logic_error', 'intermediate',
'lo = mid вместо lo = mid + 1 создаёт бесконечный цикл когда arr[mid] < target. Нужно lo = mid + 1.',
'[{"input":"[1,3,5,7,9],7","expected_output":"3","description":"found"},{"input":"[1,3,5],4","expected_output":"-1","description":"not found"}]'
),
(
E'function countVowels(str) {\n  return str.split("").filter(c => "aeiouAEIOU".includes(c)).length;\n}\nfunction processWords(words) {\n  return words.map(w => countVowels(w));\n}\nconsole.log(processWords(["hello","world"]).reduce((a,b) => a - b));',
'javascript', 7, 'logic_error', 'intermediate',
'reduce с вычитанием суммирует количество гласных некорректно. Нужно (a, b) => a + b.',
'[{"input":"[\"hello\",\"world\"]","expected_output":"3","description":"total vowels"}]'
),

-- ══════════════════════════════════════════════════════
--  INTERMEDIATE — off_by_one (24-25)
-- ══════════════════════════════════════════════════════
(
E'function slidingWindow(arr, k) {\n  const result = [];\n  for (let i = 0; i <= arr.length - k; i++) {\n    const window = arr.slice(i, i + k);\n    result.push(window.reduce((a, b) => a + b, 0));\n  }\n  return result;\n}\nconsole.log(slidingWindow([1,2,3,4,5], 3));',
'javascript', 3, 'off_by_one', 'intermediate',
'i <= arr.length - k добавляет лишнюю итерацию с неполным окном. Нужно i < arr.length - k + 1, что то же что i <= arr.length - k — здесь ошибка в slice: i + k может выйти за границу. Корень: <= правильно, но нужно проверить граничный случай вручную.',
'[{"input":"[1,2,3,4,5],3","expected_output":"[6,9,12]","description":"windows of 3"}]'
),
(
E'function chunks(arr, size) {\n  const result = [];\n  for (let i = 0; i < arr.length; i += size) {\n    result.push(arr.slice(i, i + size - 1));\n  }\n  return result;\n}\nconsole.log(chunks([1,2,3,4,5,6], 2));',
'javascript', 4, 'off_by_one', 'intermediate',
'slice(i, i + size - 1) берёт на 1 элемент меньше. Нужно slice(i, i + size).',
'[{"input":"[1,2,3,4,5,6],2","expected_output":"[[1,2],[3,4],[5,6]]","description":"chunks of 2"}]'
),

-- ══════════════════════════════════════════════════════
--  INTERMEDIATE — state_bug (26-28)
-- ══════════════════════════════════════════════════════
(
E'function makeAdder(x) {\n  return function(y) {\n    x += y;\n    return x;\n  };\n}\nconst add5 = makeAdder(5);\nconsole.log(add5(3), add5(3));',
'javascript', 3, 'state_bug', 'intermediate',
'x мутируется при каждом вызове. Второй вызов add5(3) вернёт 11, а не 8. Нужно return x + y без изменения x.',
'[{"input":"add5(3)","expected_output":"8","description":"first call"},{"input":"add5(3),add5(3)","expected_output":"8,8","description":"idempotent"}]'
),
(
E'const cache = {};\nfunction memoize(fn) {\n  return function(...args) {\n    const key = args.join(",");\n    if (cache[key]) return cache[key];\n    cache[key] = fn(...args);\n    return cache[key];\n  };\n}\n',
'javascript', 5, 'state_bug', 'intermediate',
'Кэш — глобальный объект, общий для всех мемоизированных функций. Ключи разных функций могут совпасть. Нужно создавать локальный cache = {} внутри memoize.',
'[{"input":"add(1,2)","expected_output":"3","description":"cached add"}]'
),
(
E'class EventBus {\n  constructor() { this.listeners = []; }\n  on(fn) { this.listeners.push(fn); }\n  emit(data) {\n    this.listeners.forEach(fn => fn(data));\n    this.listeners = [];\n  }\n}\n',
'javascript', 6, 'state_bug', 'intermediate',
'this.listeners = [] после emit очищает всех подписчиков. Повторный emit ничего не вызовет. Удалить строку очистки.',
'[{"input":"emit,emit","expected_output":"called twice","description":"persistent listener"}]'
),

-- ══════════════════════════════════════════════════════
--  INTERMEDIATE — async_bug (29-31)
-- ══════════════════════════════════════════════════════
(
E'async function loadAll(ids) {\n  const results = [];\n  for (const id of ids) {\n    const data = await fetchById(id);\n    results.push(data);\n  }\n  return results;\n}\n',
'javascript', 4, 'async_bug', 'intermediate',
'Последовательный await внутри цикла — запросы выполняются один за другим. Для параллельности нужно Promise.all(ids.map(fetchById)).',
'[{"input":"[1,2,3]","expected_output":"[d1,d2,d3]","description":"all loaded"}]'
),
(
E'function fetchUser(id) {\n  return fetch(`/api/users/${id}`)\n    .then(r => r.json())\n    .then(data => data.user);\n}\nasync function run() {\n  const user = fetchUser(1);\n  console.log(user.name);\n}\nrun();',
'javascript', 7, 'async_bug', 'intermediate',
'fetchUser(1) возвращает Promise, а не user. Нужно await fetchUser(1).',
'[{"input":"1","expected_output":"Alice","description":"user name"}]'
),
(
E'async function retry(fn, times) {\n  for (let i = 0; i < times; i++) {\n    try {\n      return await fn();\n    } catch {\n      if (i === times) throw new Error("Max retries");\n    }\n  }\n}\n',
'javascript', 5, 'async_bug', 'intermediate',
'i === times никогда не истинно — цикл идёт от 0 до times-1. Нужно i === times - 1.',
'[{"input":"failFn,3","expected_output":"Max retries","description":"exhausted retries"}]'
),

-- ══════════════════════════════════════════════════════
--  INTERMEDIATE — null_bug (32-33)
-- ══════════════════════════════════════════════════════
(
E'function deepGet(obj, path) {\n  return path.split(".").reduce((acc, key) => acc[key], obj);\n}\nconsole.log(deepGet({a:{b:1}}, "a.c.d"));',
'javascript', 2, 'null_bug', 'intermediate',
'Когда acc[key] — undefined, следующий acc[key] бросает TypeError. Нужно (acc, key) => acc?.[key].',
'[{"input":"{a:{b:1}},a.b","expected_output":"1","description":"exists"},{"input":"{a:{b:1}},a.c.d","expected_output":"undefined","description":"missing"}]'
),
(
E'function parseConfig(json) {\n  const config = JSON.parse(json);\n  return config.settings.timeout;\n}\nconsole.log(parseConfig("{}"));',
'javascript', 3, 'null_bug', 'intermediate',
'config.settings — undefined, обращение к .timeout бросает TypeError. Нужно config.settings?.timeout ?? 30.',
'[{"input":"{\"settings\":{\"timeout\":5000}}","expected_output":"5000","description":"exists"},{"input":"{}","expected_output":"30","description":"default"}]'
),

-- ══════════════════════════════════════════════════════
--  INTERMEDIATE — flow_bug (34-35)
-- ══════════════════════════════════════════════════════
(
E'function processItems(items) {\n  const results = [];\n  items.forEach(item => {\n    if (item.active) {\n      return item.value * 2;\n    }\n    results.push(item.value * 2);\n  });\n  return results;\n}\n',
'javascript', 5, 'flow_bug', 'intermediate',
'return внутри forEach не добавляет в results — он просто прерывает текущую итерацию коллбека. Нужно results.push внутри if, убрав ненужный return.',
'[{"input":"[{active:true,value:3}]","expected_output":"[6]","description":"active item"}]'
),
(
E'function findFirst(arr, pred) {\n  let found;\n  arr.forEach(item => {\n    if (pred(item)) found = item;\n  });\n  return found;\n}\n',
'javascript', 4, 'flow_bug', 'intermediate',
'forEach продолжает итерацию даже после нахождения — found перезапишется последним совпадением. Нужно использовать for..of с break или Array.find.',
'[{"input":"[1,2,3,4],x=>x>1","expected_output":"2","description":"first match"}]'
),

-- ══════════════════════════════════════════════════════
--  INTERMEDIATE — type_bug (36-37)
-- ══════════════════════════════════════════════════════
(
E'function sortNumbers(arr) {\n  return arr.sort();\n}\nconsole.log(sortNumbers([10, 9, 2, 21, 3]));',
'javascript', 2, 'type_bug', 'intermediate',
'Array.sort() без компаратора сортирует как строки: [10, 2, 21, 3, 9]. Нужно arr.sort((a, b) => a - b).',
'[{"input":"[10,9,2,21,3]","expected_output":"[2,3,9,10,21]","description":"numeric sort"}]'
),
(
E'function sum(nums) {\n  return nums.reduce((acc, n) => acc + n);\n}\nconsole.log(sum(["1","2","3"]));',
'javascript', 2, 'type_bug', 'intermediate',
'Строки конкатенируются вместо сложения: "1"+"2"+"3" = "123". Нужно преобразовывать: Number(n) или начальное значение 0 не помогает при строках.',
'[{"input":"[\"1\",\"2\",\"3\"]","expected_output":"6","description":"string numbers"}]'
),

-- ══════════════════════════════════════════════════════
--  INTERMEDIATE — boundary_bug (38-40)
-- ══════════════════════════════════════════════════════
(
E'function rotate(arr, k) {\n  const n = arr.length;\n  return arr.slice(n - k).concat(arr.slice(0, n - k));\n}\nconsole.log(rotate([1,2,3,4,5], 7));',
'javascript', 3, 'boundary_bug', 'intermediate',
'k > arr.length даёт отрицательный индекс в slice. Нужно нормализовать: k = k % n.',
'[{"input":"[1,2,3,4,5],2","expected_output":"[4,5,1,2,3]","description":"normal"},{"input":"[1,2,3,4,5],7","expected_output":"[4,5,1,2,3]","description":"k > length"}]'
),
(
E'function paginate(items, page, perPage) {\n  const start = page * perPage;\n  return items.slice(start, start + perPage);\n}\nconsole.log(paginate([1,2,3,4,5], 0, 3));',
'javascript', 2, 'boundary_bug', 'intermediate',
'Страницы нумеруются с 0 — это нестандартно. Если API предполагает 1-индексацию, нужно (page - 1) * perPage. Текущая логика верна для 0-индексации, но документация должна это отражать.',
'[{"input":"[1,2,3,4,5],1,3","expected_output":"[1,2,3]","description":"page 1"},{"input":"[1,2,3,4,5],2,3","expected_output":"[4,5]","description":"page 2"}]'
),
(
E'function clamp(val, min, max) {\n  if (val < min) return min;\n  if (val < max) return max;\n  return val;\n}\nconsole.log(clamp(5, 1, 10));',
'javascript', 3, 'boundary_bug', 'intermediate',
'Второе условие val < max возвращает max когда значение нормальное. Нужно val > max.',
'[{"input":"5,1,10","expected_output":"5","description":"in range"},{"input":"15,1,10","expected_output":"10","description":"above max"},{"input":"-1,1,10","expected_output":"1","description":"below min"}]'
),

-- ══════════════════════════════════════════════════════
--  SENIOR — async_bug (41-43)
-- ══════════════════════════════════════════════════════
(
E'class DataStore {\n  constructor() {\n    this.data = null;\n    this.loading = false;\n  }\n  async load(url) {\n    this.loading = true;\n    const res = await fetch(url);\n    this.data = await res.json();\n    this.loading = false;\n  }\n  async loadTwice(url) {\n    this.load(url);\n    this.load(url);\n  }\n}\n',
'javascript', 12, 'async_bug', 'senior',
'Два параллельных вызова this.load без await создают race condition: loading и data могут оказаться в несогласованном состоянии. Нужно await или защита от повторного вызова.',
'[{"input":"load(url)","expected_output":"data loaded","description":"single load"}]'
),
(
E'async function withTimeout(promise, ms) {\n  const timer = new Promise((_, reject) =>\n    setTimeout(() => reject(new Error("Timeout")), ms)\n  );\n  try {\n    return await Promise.race([promise, timer]);\n  } catch (e) {\n    clearTimeout(timer);\n    throw e;\n  }\n}\n',
'javascript', 8, 'async_bug', 'senior',
'clearTimeout(timer) — timer это Promise, а не ID таймера. clearTimeout не сработает. Нужно сохранить ID: let timerId; const timer = new Promise(...) где внутри timerId = setTimeout(...).',
'[{"input":"slowFn,100","expected_output":"Timeout error","description":"timeout fires"}]'
),
(
E'const queue = [];\nlet processing = false;\nasync function enqueue(task) {\n  queue.push(task);\n  if (!processing) {\n    processing = true;\n    while (queue.length > 0) {\n      const t = queue.shift();\n      await t();\n    }\n    processing = false;\n  }\n}\n',
'javascript', 3, 'async_bug', 'senior',
'Между проверкой !processing и установкой processing = true нет синхронной гарантии — два вызова могут пройти проверку одновременно до первого await. Нужен микрозадачный мьютекс или Promise-based lock.',
'[{"input":"enqueue(t1),enqueue(t2)","expected_output":"t1 then t2","description":"sequential"}]'
),

-- ══════════════════════════════════════════════════════
--  SENIOR — state_bug (44-45)
-- ══════════════════════════════════════════════════════
(
E'function createStore(reducer, initial) {\n  let state = initial;\n  const listeners = [];\n  return {\n    getState: () => state,\n    dispatch: (action) => {\n      state = reducer(state, action);\n      listeners.forEach(l => l());\n    },\n    subscribe: (fn) => { listeners.push(fn); },\n    unsubscribe: (fn) => {\n      const idx = listeners.indexOf(fn);\n      listeners.splice(idx, 1);\n    },\n  };\n}\n',
'javascript', 12, 'state_bug', 'senior',
'splice во время forEach может пропустить слушателей если unsubscribe вызван из самого слушателя. Нужно уведомлять копию: [...listeners].forEach(l => l()).',
'[{"input":"subscribe,dispatch","expected_output":"listener called","description":"notify"}]'
),
(
E'class LRUCache {\n  constructor(cap) {\n    this.cap = cap;\n    this.cache = new Map();\n  }\n  get(key) {\n    if (!this.cache.has(key)) return -1;\n    const val = this.cache.get(key);\n    this.cache.delete(key);\n    this.cache.set(key, val);\n    return val;\n  }\n  put(key, val) {\n    if (this.cache.has(key)) this.cache.delete(key);\n    if (this.cache.size >= this.cap) {\n      this.cache.delete(this.cache.keys().next().value);\n    }\n    this.cache.set(key, val);\n  }\n}\n',
'javascript', 15, 'state_bug', 'senior',
'При put существующего ключа: cache.delete(key) удаляет его, затем size проверяется — но старый ключ уже удалён, поэтому capacity check может выбросить LRU-ключ без необходимости. Порядок: сначала проверить has(key), потом evict только если нужен новый слот.',
'[{"input":"put(1,1),put(2,2),get(1),put(3,3),get(2)","expected_output":"-1","description":"lru evicted"}]'
),

-- ══════════════════════════════════════════════════════
--  SENIOR — logic_error (46-47)
-- ══════════════════════════════════════════════════════
(
E'function mergeIntervals(intervals) {\n  intervals.sort((a, b) => a[0] - b[0]);\n  const result = [intervals[0]];\n  for (let i = 1; i < intervals.length; i++) {\n    const last = result[result.length - 1];\n    if (intervals[i][0] < last[1]) {\n      last[1] = Math.max(last[1], intervals[i][1]);\n    } else {\n      result.push(intervals[i]);\n    }\n  }\n  return result;\n}\n',
'javascript', 5, 'logic_error', 'senior',
'Условие intervals[i][0] < last[1] не учитывает случай когда начало нового интервала равно концу предыдущего (смежные). Нужно <= для слияния смежных.',
'[{"input":"[[1,3],[3,5]]","expected_output":"[[1,5]]","description":"adjacent"},{"input":"[[1,3],[2,6]]","expected_output":"[[1,6]]","description":"overlapping"}]'
),
(
E'function topK(nums, k) {\n  const freq = {};\n  nums.forEach(n => freq[n] = (freq[n] || 0) + 1);\n  return Object.entries(freq)\n    .sort((a, b) => a[1] - b[1])\n    .slice(0, k)\n    .map(([n]) => Number(n));\n}\n',
'javascript', 4, 'logic_error', 'senior',
'sort((a, b) => a[1] - b[1]) сортирует по возрастанию частоты — возвращает k наименее частых. Нужно b[1] - a[1] для убывания.',
'[{"input":"[1,1,1,2,2,3],2","expected_output":"[1,2]","description":"top 2 frequent"}]'
),

-- ══════════════════════════════════════════════════════
--  SENIOR — boundary_bug (48)
-- ══════════════════════════════════════════════════════
(
E'function parseDate(str) {\n  const [y, m, d] = str.split("-").map(Number);\n  return new Date(y, m, d);\n}\nconsole.log(parseDate("2024-01-15"));',
'javascript', 3, 'boundary_bug', 'senior',
'new Date(y, m, d) — месяц в Date 0-индексный (0=январь). m=1 означает февраль. Нужно new Date(y, m - 1, d).',
'[{"input":"2024-01-15","expected_output":"Jan 15 2024","description":"correct month"}]'
),

-- ══════════════════════════════════════════════════════
--  SENIOR — null_bug (49)
-- ══════════════════════════════════════════════════════
(
E'function flattenDeep(arr) {\n  return arr.reduce((acc, item) => {\n    return Array.isArray(item)\n      ? acc.concat(flattenDeep(item))\n      : acc.concat(item);\n  }, []);\n}\nconsole.log(flattenDeep([1, [2, null, [3]], undefined]));',
'javascript', 5, 'null_bug', 'senior',
'null и undefined передаются в concat и попадают в результат. Нужна фильтрация: : item != null ? acc.concat(item) : acc.',
'[{"input":"[1,[2,null,[3]],undefined]","expected_output":"[1,2,3]","description":"nulls filtered"}]'
),

-- ══════════════════════════════════════════════════════
--  SENIOR — flow_bug (50)
-- ══════════════════════════════════════════════════════
(
E'function pipeline(...fns) {\n  return function(input) {\n    return fns.reduce((acc, fn) => {\n      if (acc instanceof Error) return acc;\n      try {\n        return fn(acc);\n      } catch(e) {\n        return e;\n      }\n    });\n  };\n}\n',
'javascript', 3, 'flow_bug', 'senior',
'reduce без начального значения использует первый элемент fns как аккумулятор, а fn — второй. Первая функция никогда не вызывается с input. Нужно передать input как начальное значение: fns.reduce((acc, fn) => ..., input).',
'[{"input":"double,addOne","expected_output":"applied in order","description":"pipeline"}]'
)

on conflict do nothing;

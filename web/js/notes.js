const lessonNotes=(()=>{
const lessons=[
["A variable gives a name to a value. Python uses the value’s type to decide what an operation means.","Text and numbers","units = \"12\"\nprint(units + \"3\")\nprint(int(units) + 3)","123\n15","Adding strings joins them. Converting the first value to an integer makes the second addition numeric.","Check a type","price = 7.5\nprint(type(price).__name__)\nprint(price > 5)","float\nTrue","The price is a decimal number. Comparing it with 5 produces a Boolean."],
["Use arithmetic operators for calculations and comparisons for decisions. Parentheses make the order of operations explicit.","Pack complete boxes","items = 23\nprint(items // 5, items % 5)","4 3","Floor division counts full boxes. The remainder counts loose items.","Combine conditions","score = 78\nsubmitted = True\nprint(score >= 60 and submitted)","True","Both conditions must be true for and to return True here."],
["An if / elif / else chain runs the first matching branch. Indentation determines which lines belong to each branch.","Choose a discount","total = 120\nif total >= 100:\n    print(\"10% off\")\nelif total >= 50:\n    print(\"5% off\")\nelse:\n    print(\"Full price\")","10% off","Both thresholds match, so the order matters. The higher discount comes first.","Handle an empty list","scores = []\nif scores:\n    print(max(scores))\nelse:\n    print(\"No scores yet\")","No scores yet","An empty list is false in a condition. This avoids calling max on an empty sequence."],
["A for loop visits values from an iterable. A while loop checks its condition before each iteration.","Accumulate a total","total = 0\nfor price in [4, 6, 9]:\n    total += price\nprint(total)","19","Initialize once before the loop. Each iteration adds to the running total.","Count down","remaining = 3\nwhile remaining > 0:\n    print(remaining)\n    remaining -= 1","3\n2\n1","Updating remaining allows the loop to stop when it reaches zero."],
["Break a small program into inputs, a calculation and output. Test it with ordinary inputs and boundary cases.","Format a duration","seconds = 125\nminutes, rest = divmod(seconds, 60)\nprint(f\"{minutes}:{rest:02d}\")","2:05","divmod returns the quotient and remainder. The format 02d pads the seconds to two digits.","Split a bill","bill, people = 240, 3\nif people > 0:\n    print(bill / people)","80.0","Checking the number of people first prevents division by zero."],
["Define a function with def. Parameters receive inputs, and return sends a value back to the caller.","Reuse a calculation","def area(width, height):\n    return width * height\n\nprint(area(3, 4) + area(2, 2))","16","Each call returns a number you can use in another expression.","Use a default","def greet(name=\"friend\"):\n    return f\"Hi, {name}!\"\n\nprint(greet())\nprint(greet(\"Sam\"))","Hi, friend!\nHi, Sam!","The default applies when the caller omits the argument."],
["Lists are ordered and mutable. Indexes start at zero, and negative indexes count from the end.","Add and remove items","queue = [\"read\", \"test\"]\nqueue.append(\"review\")\nprint(queue.pop(0))\nprint(queue)","read\n['test', 'review']","append adds one value. pop removes and returns the item at the given position.","Keep the original order","scores = [7, 2, 9]\nprint(sorted(scores))\nprint(scores)","[2, 7, 9]\n[7, 2, 9]","sorted creates a new list. The list method sort changes the existing list in place."],
["Use sequence[start:stop:step]. The start is included, the stop is excluded and omitted bounds use defaults.","Select a window","data = [10, 20, 30, 40, 50]\nprint(data[1:4])\nprint(data[-2:])","[20, 30, 40]\n[40, 50]","The first slice takes indexes 1, 2 and 3. The second starts two positions from the end.","Change the step","letters = list(\"abcdef\")\nprint(letters[::2])\nprint(letters[::-1])","['a', 'c', 'e']\n['f', 'e', 'd', 'c', 'b', 'a']","A step of 2 skips alternate items. A step of −1 walks backward."],
["A comprehension builds a list from an iterable. Read the for clause first, then any filter, then the expression on the left.","Filter and transform","squares = [n*n for n in range(6) if n % 2 == 0]\nprint(squares)","[0, 4, 16]","Only 0, 2 and 4 pass the filter. Squaring them produces the result.","Flatten nested lists","rows = [[1, 2], [3, 4]]\nflat = [n for row in rows for n in row]\nprint(flat)","[1, 2, 3, 4]","The two for clauses follow the same order as nested loops."],
["A tuple stores ordered values whose positions cannot be reassigned. A comma creates a one-item tuple, as in (5,).","Unpack a record","point = (4, 7)\nx, y = point\nprint(x + y)","11","Unpacking assigns the first position to x and the second to y.","Count and locate values","scores = (8, 5, 8, 9)\nprint(scores.count(8))\nprint(scores.index(8))","2\n0","count finds all occurrences. index returns the first matching position and raises ValueError if there is no match."],
["Sets hold unique, hashable values. Use them for membership and comparisons between groups. Use set() for an empty set.","Remove duplicates","tags = [\"ai\", \"data\", \"ai\"]\nprint(sorted(set(tags)))","['ai', 'data']","A set removes duplicates. Sorting makes the displayed order predictable.","Compare groups","a = {1, 2, 3}\nb = {2, 3, 4}\nprint(sorted(a & b))\nprint(sorted(a - b))","[2, 3]\n[1]","Intersection keeps shared values. Difference keeps values found only in the left set."],
["A dictionary maps unique keys to values. Use square brackets for required keys and get for optional ones.","Read a missing key","student = {\"name\": \"Asha\"}\nprint(student.get(\"score\", 0))","0","The default is returned without adding a key to the dictionary.","Count words","counts = {}\nfor word in \"go stop go\".split():\n    counts[word] = counts.get(word, 0) + 1\nprint(counts)","{'go': 2, 'stop': 1}","Each new word starts at zero. Subsequent occurrences reuse the previous count."],
["Strings are immutable. Methods return new strings, so keep the result when you need it.","Clean a label","label = \" Data Science \"\nprint(label.strip().lower().replace(\" \", \"_\"))","data_science","Remove edge spaces, change case and replace the remaining space.","Split and rejoin","words = \"learn   build test\".split()\nprint(\" · \".join(words))","learn · build · test","split treats repeated whitespace as one boundary. join inserts the chosen separator."],
["A lambda is a function defined by a single expression. It works well for short callbacks.","Sort by length","names = [\"Python\", \"AI\", \"Data\"]\nprint(sorted(names, key=lambda s: len(s)))","['AI', 'Data', 'Python']","The key is the length of each string. The output contains the original strings.","Select a field","results = [(\"A\", 72), (\"B\", 95)]\nprint(max(results, key=lambda row: row[1]))","('B', 95)","Compare scores at index 1 and return the whole winning record."],
["map transforms values, filter keeps matching values and reduce combines values into a single result.","Double positive values","values = [-1, 2, 4]\npositive = filter(lambda n: n > 0, values)\nprint(list(map(lambda n: n * 2, positive)))","[4, 8]","list consumes the iterator so you can see its values.","Multiply a sequence","from functools import reduce\nproduct = reduce(lambda a, b: a * b, [2, 3, 4], 1)\nprint(product)","24","The product begins at 1. That initial value also covers an empty list."],
["Use try around operations that may fail. Catch specific exceptions. Use finally for cleanup when leaving the try statement.","Handle invalid text","try:\n    score = int(\"missing\")\nexcept ValueError:\n    print(\"Enter a whole number\")","Enter a whole number","The conversion raises ValueError, so the handler displays a useful message.","Keep valid records","values = []\nfor raw in [\"4\", \"?\", \"6\"]:\n    try:\n        values.append(int(raw))\n    except ValueError:\n        continue\nprint(values)","[4, 6]","Putting try inside the loop allows processing to continue after a bad entry."],
["Use with to close files automatically. JSON loads and dumps work with strings. The load and dump functions work with file objects.","Parse JSON text","import json\ntext = '{\"topics\": [\"loops\", \"sets\"]}'\nrecord = json.loads(text)\nprint(record[\"topics\"][1])","sets","JSON arrays become Python lists. The second element has index 1.","Save and read a record","import json\nfrom tempfile import TemporaryFile\nwith TemporaryFile(mode=\"w+\", encoding=\"utf-8\") as f:\n    json.dump({\"score\": 90}, f)\n    f.seek(0)\n    print(json.load(f)[\"score\"])","90","seek moves the cursor back to the start before reading. The temporary file closes automatically."],
["A class describes objects that share behavior. Each instance can hold its own state. Methods access the current instance through self.","Create an object","class Counter:\n    def __init__(self):\n        self.value = 0\n    def add(self):\n        self.value += 1\n\nc = Counter()\nc.add()\nprint(c.value)","1","The initializer creates the value attribute. Calling add updates that instance.","Override a method","class Report:\n    def title(self):\n        return \"Report\"\n\nclass QuizReport(Report):\n    def title(self):\n        return \"Quiz results\"\n\nprint(QuizReport().title())","Quiz results","The subclass supplies its own implementation of title."],
["A module groups reusable code. Packages organize related modules. Use import to bring names into your program.","Use a module namespace","import math\nprint(math.isqrt(81))","9","The module prefix makes the origin of the integer square root function clear.","Use an alias","from statistics import mean as average\nprint(average([70, 80, 90]))","80","The alias changes the local name used to call mean."],
["An iterable supplies an iterator. Each call to next asks for another value. A generator uses yield to pause and resume.","Consume an iterator","it = iter([\"first\", \"second\"])\nprint(next(it))\nprint(list(it))","first\n['second']","Only the second item remains after next consumes the first.","Generate squares","def squares(limit):\n    for n in range(limit):\n        yield n * n\n\nprint(list(squares(4)))","[0, 1, 4, 9]","Each yield produces one square. list requests values until the generator finishes."],
["A decorator receives a function and returns a replacement. The @ syntax applies it when the function is defined.","Change a return value","def twice(fn):\n    def wrapped(x):\n        return 2 * fn(x)\n    return wrapped\n\n@twice\ndef add_one(x):\n    return x + 1\n\nprint(add_one(3))","8","The original function returns 4. The wrapper doubles that result.","Log a function call","from functools import wraps\n\ndef log(fn):\n    @wraps(fn)\n    def wrapped(*args, **kwargs):\n        print(fn.__name__)\n        return fn(*args, **kwargs)\n    return wrapped\n\n@log\ndef greet():\n    return \"Hi\"\n\nprint(greet())","greet\nHi","wraps copies metadata. The wrapper prints the function name before returning the original result."],
["A virtual environment isolates project dependencies. Create one with python -m venv .venv and use its interpreter to run pip.","Build a Windows install command","from pathlib import PureWindowsPath\npython = PureWindowsPath(\".venv\", \"Scripts\", \"python.exe\")\nprint(python, \"-m pip install requests\")",".venv\\Scripts\\python.exe -m pip install requests","This prints a command that targets the environment directly. Run the command in your terminal to install the package.","Read pinned versions","requirements = [\"requests==2.32.3\", \"click==8.1.7\"]\nfor item in requirements:\n    name, version = item.split(\"==\")\n    print(name, version)","requests 2.32.3\nclick 8.1.7","Each example pin specifies an exact version. Install a requirements file with python -m pip install -r requirements.txt."],
["Start with a clear goal. Separate calculation from display, then test an ordinary input and an edge case.","Build a budget tracker","def balance(budget, expenses):\n    return budget - sum(expenses)\n\nprint(balance(500, [120, 80]))\nprint(balance(500, []))","300\n500","An empty list of expenses leaves the budget unchanged.","Build a quiz summary","def summary(scores):\n    if not scores:\n        return \"No attempts\"\n    return f\"Best: {max(scores)}%\"\n\nprint(summary([60, 90, 80]))\nprint(summary([]))","Best: 90%\nNo attempts","Checking for an empty list first prevents max from raising an exception."]
];
const guides=[
["Variables / Data Types","Names and objects","Assignment binds a name to an object. Reassigning a name changes what it refers to. If two names refer to the same list, appending through either name changes that one shared list. Strings and numbers are immutable, so operations on them produce new values.","Choosing a type","Use int for whole counts, float for measurements, str for text and bool for a yes/no result. Lists keep items in order, dictionaries associate keys with values, and sets remove duplicates. None represents a missing value. Check it with is None when zero is also a valid answer.","input() returns text. Even bool('False') is True because the string is nonempty. Normalize a yes/no answer and compare it explicitly.","If a = [1], b = a and b.append(2), what is a?","[1, 2]. Both names refer to one list. Use b = a.copy() to make an independent outer list."],
["Python Operators","Arithmetic and precedence","Exponentiation (**) binds more tightly than multiplication and division, which bind more tightly than addition. Use parentheses around a calculation you want evaluated first. The / operator performs true division. The // operator rounds the quotient down, and % gives the matching remainder.","Comparisons and logic","Use == to compare values and is to compare object identity. Chain comparisons as 0 <= score <= 100. The operators and and or short-circuit, so the second expression runs only when needed. This makes a check such as items and items[0] safe for an empty list.","Floor division rounds toward negative infinity. For a negative result, it can differ from converting a float with int().","What are -7 // 3 and -7 % 3?","The quotient is -3 and the remainder is 2. Reconstruct the original number with 3 × (-3) + 2 = -7."],
["Conditional Statements","Choosing a branch","Start with if, add elif branches for alternative cases and use else as a fallback. Test the most specific condition first. Use separate if statements when more than one action should run, such as applying a discount and adding free shipping.","Truth values and boundaries","Zero, None and empty containers are false in a condition. Nonempty containers are true, even when their only item is False. For a short choice between two values, use a conditional expression such as 'pass' if score >= 50 else 'retry'.","A missing score and a score of zero may need different treatment. Check score is None before comparing it with a number.","A score of 90 matches both score >= 50 and score >= 80. How do you award the higher grade?","Check the 80 threshold first, then use elif for 50. Test 49, 50, 79 and 80 to verify both boundaries."],
["For / While Loops","Choosing a loop","Use for when a sequence supplies the values. range(start, stop, step) excludes stop and supports negative steps. enumerate(items, start=1) gives a display number and the item together. Use while when a condition controls how many iterations are needed.","Controlling execution","break exits the innermost loop. continue skips the rest of the current iteration. A loop’s else block runs when the loop finishes without a break, which helps distinguish a failed search from a successful one.","In a while loop, a continue before the counter update can repeat the same iteration forever. Update the counter on every path that should advance.","What values does range(7, 0, -2) produce?","7, 5, 3 and 1. The next value would be -1, which is past the excluded stop."],
["Basic Python Programs","Separate the steps","Identify what the user supplies, what type each value should have, and what result the program must produce. Read text with input(), strip unnecessary spaces, convert to the required types, then calculate. Format the result with an f-string at the end.","Test the boundaries","For a bill splitter, check a normal group, a single person, a zero bill and a group size of zero. Decide what zero and negative values mean before writing the calculation. For currency exercises, working in whole cents makes remainders easy to distribute.","Converting input can fail before your calculation runs. Catch ValueError for nonnumeric input and check invalid numeric ranges separately.","How can three people split 1,000 cents exactly?","divmod(1000, 3) gives (333, 1). Give one person 334 cents and the other two 333 cents each."],
["Functions","Inputs and outputs","A parameter is a name in the definition. An argument is a value supplied at the call. Positional arguments follow the parameter order, while keyword arguments name the parameter explicitly. A function that reaches its end without return gives back None.","Scope and defaults","Variables assigned inside a function are usually local. Pass dependencies as parameters so you can test the function in isolation. Default values are evaluated when the function is defined. For a fresh list on each call, default to None and create the list inside the function.","print displays a value but returns None. If another function needs your result, return the value and let the caller decide how to display it.","Why might def collect(item, items=[]) retain values across calls?","Every call that omits items receives the same default list. Use items=None, then create a list when items is None."],
["Lists / List Methods","Adding and removing","append(x) adds one item. extend(xs) adds every item from an iterable. insert(i, x) adds at a position. remove(x) deletes the first matching value, while pop(i) removes and returns an item by position. With no index, pop takes the last item.","Finding and copying","Use in for membership, count for frequency and index for the first matching position. list.copy() and a full slice create shallow copies. Nested mutable objects are still shared. Use sorted(items) to produce a separate sorted list.","A method like append or sort changes the list and returns None. Assigning its result back to the list variable loses your reference to the list.","How do append([2, 3]) and extend([2, 3]) change a list starting at [1]?","append gives [1, [2, 3]], with a list as the second item. extend gives [1, 2, 3], with three numbers."],
["List Slicing","Reading bounds","The start index is included and the stop is excluded. Negative indexes count from the right, so items[-3:] selects up to three final values. Slices clip out-of-range bounds. A single invalid index raises IndexError.","Stepping and replacement","A positive step moves forward, and a negative step moves backward. A step of zero raises ValueError. A normal slice returns a shallow copy. Assigning to a slice replaces part of the original list and can change its length.","With a negative step, the start must be to the right of the stop. Omitting the stop in items[::-1] lets the slice include the first item.","For a = [0, 1, 2, 3, 4, 5], what is a[5:1:-2]?","[5, 3]. Start at index 5 and move left two places. Index 1 is excluded."],
["List Comprehension","Transform or filter","In [expression for item in source if condition], the final if removes unwanted items before the expression runs. To keep every item but choose different output values, put a conditional expression before for, as in [n if n > 0 else 0 for n in nums].","Multiple loops and memory","Read multiple for clauses from left to right, like nested loops. A list comprehension constructs the entire result immediately. For an aggregate such as sum, a generator expression can supply one value at a time without retaining the full intermediate list.","A comprehension that performs several side effects is hard to debug. Use an ordinary loop when each item needs multiple statements or error handling.","How do you keep only nonempty names and convert them to lowercase?","[name.strip().lower() for name in names if name.strip()] removes blank names and cleans the values that remain."],
["Tuples","Creation and access","Commas group values into a tuple. Use () for an empty tuple and (7,) for one element. A tuple supports indexing, slices, membership, count and index. Like lists, tuples can contain values of different types. Use a tuple when positions have stable meanings, such as latitude and longitude.","Unpacking and immutability","Unpack a pair with x, y = point. For variable-length records, first, *middle, last = values collects the middle items into a list. Tuple positions cannot be reassigned. A tuple may contain a mutable list, and that list can still change.","A tuple is usable as a dictionary key only when all its elements are hashable. A tuple containing a list fails this requirement.","What does a, *b, c = (10, 20, 30, 40) assign?","a is 10, b is [20, 30] and c is 40. The starred target receives a list even though the input was a tuple."],
["Sets","Membership and uniqueness","Use a set to check whether a value has appeared before. Values must be hashable. add inserts a single value and update accepts an iterable. discard ignores a missing value, while remove raises KeyError when the value is absent.","Combining groups","Use a | b for either group, a & b for shared members, a - b for members only in a, and a ^ b for members in exactly one group. Use a <= b to check whether every member of a belongs to b.","Converting a list to a set discards duplicate counts and does not preserve a dependable sequence order. Use list(dict.fromkeys(items)) to deduplicate in insertion order.","If required = {'a', 'b', 'c'} and done = {'b'}, which expression finds unfinished work?","required - done gives {'a', 'c'}. Reversing the operands would look for completed items outside the required group."],
["Dictionaries","Keys and lookup","Each key maps to one value. Keys must be hashable, and assigning to an existing key replaces its value. Use key in data to check for a key, data[key] when absence is an error and data.get(key, default) when absence is expected.","Iteration and updates","A loop over a dictionary visits its keys in insertion order. Use values() to read only values and items() to unpack key-value pairs. update merges entries and overwrites matching keys. pop removes a key and returns its value.","get does not insert its fallback. Also, an existing key whose value is None still returns None, even when you provide a default.","How do you group a name under a team without overwriting earlier names?","teams.setdefault(team, []).append(name) inserts an empty list only when the team is missing, then appends to that team’s list."],
["Advanced Strings","Cleaning and searching","strip removes whitespace at the ends. split() with no separator groups consecutive whitespace. split(',') treats each comma as a delimiter and preserves empty fields. Use startswith or endswith for boundary checks, and find for a position or -1 if absent.","Formatting output","An f-string embeds expressions in braces. A format specifier such as .2f shows two decimal places, and 03d pads an integer to three digits. For repeated text assembly, collect pieces in a list and join them with a separator.","strip('abc') removes any of those characters from either edge. For an exact prefix, use removeprefix on Python 3.9 or later.","What does 'a,,b'.split(',') return, and why does it matter?","['a', '', 'b']. The empty element marks a missing field. Removing it could shift the remaining columns."],
["Lambda Functions","An expression as a function","The syntax lambda x, y: x + y creates a callable that returns the expression’s value. Calling it follows the same argument rules as an ordinary function. A lambda body is one expression, so a named function is usually clearer when you need several steps.","Designing a sort key","For records containing a name and a score, key=lambda r: (-r[1], r[0]) sorts higher scores first, then breaks ties alphabetically. Python compares the first part of each key before moving to the next part.","A lambda created inside a loop looks up a captured variable when called. Bind a changing loop value as a default argument when you need its value at creation time.","How would you sort words by the final character, allowing empty strings?","Use sorted(words, key=lambda w: w[-1:]). The slice returns an empty string for an empty word, avoiding an indexing error."],
["Map / Filter / Reduce","Build a pipeline","map applies a callable to each item. filter keeps the original items whose predicate is true. In Python 3 both return lazy iterators, so work happens as you consume them. When a conversion is expensive, filter invalid inputs first.","Reduce to one result","functools.reduce repeatedly combines an accumulator and the next item. Choose an initial value that makes sense for empty input. For a sum use 0, and for multiplication use 1. Prefer built-in sum, min or max when they directly express the operation.","An iterator is consumed as you use it. Calling list on the same map object twice usually gives an empty list the second time.","Why can filter(None, values) be wrong when cleaning numeric readings?","It removes all false values, including valid zeros. Use filter(lambda x: x is not None, values) to remove only missing readings."],
["Exception Handling","Structure the failure path","Place only the operation that may fail inside try. Separate except blocks can handle different problems. An else clause handles the success path. A finally clause runs during normal or exceptional exit, which is useful for cleanup.","Decide who can recover","If the caller can correct invalid input, raise ValueError with a clear message. When translating an exception, raise a new one from the original to keep its cause. If you can only log the failure, a bare raise inside except propagates it.","A broad except can hide programming errors. Catch the specific failures you expect and allow unexpected ones to surface.","A calculation reads int(text) and divides 100 by the result. Which failures need separate messages?","ValueError signals invalid integer text. ZeroDivisionError signals a valid integer that cannot be used as the divisor."],
["File Handling / JSON","Modes and text encoding","Open a text file with an explicit encoding such as UTF-8. Mode r reads, w creates or truncates, a appends and x creates a new file only if it does not exist. Iterating over a file reads one line at a time. A with block closes it even if an exception occurs.","From text to objects","JSON objects normally decode to dictionaries, arrays to lists, true and false to booleans, and null to None. Use json.load(file) for a file object or json.loads(text) for a string. After decoding, verify the expected keys and value types.","Opening a file in w mode clears its existing contents. Appending multiple JSON objects also fails to create a single valid JSON document unless you use a format designed for that purpose.","Which errors distinguish a missing file from invalid JSON?","Opening a missing file for reading raises FileNotFoundError. Parsing malformed JSON raises json.JSONDecodeError."],
["OOP","Objects and state","A class defines attributes and methods. Each call to the class creates an instance, and __init__ initializes its state. self refers to the instance receiving a method call. A class attribute is shared through the class unless an instance shadows it.","Design relationships","Use inheritance when a subclass can stand in for its parent. Override a method to specialize behavior and use super() to reuse the parent implementation. Use composition when an object has a collaborator, such as a Quiz containing Question objects.","A mutable class attribute such as answers = [] can accidentally share answers between students. Create self.answers = [] inside __init__ for independent lists.","Where should the number of questions and a learner’s answers live?","A shared default question count could be a class attribute. Each learner’s answers belong on that learner’s quiz instance."],
["Modules / Packages","Imports and namespaces","A Python file can be a module. A package groups related modules under a common name. import math keeps names under math, while from math import sqrt binds sqrt directly. Absolute imports make the source clear when several packages contain similar names.","What happens on import","Top-level statements run when a module is first loaded in an interpreter. A guard using if __name__ == '__main__' keeps demo code and command-line behavior out of normal imports. Put reusable logic in functions above the guard.","Naming a local file json.py or math.py can shadow the library module you intended to import. Check the imported module’s __file__ when its origin is unclear.","How can you reuse a scoring function without running its demo every time?","Define score in a module, put the demo under the main guard and import score from that module in the application."],
["Iterators / Generators","Iteration protocol","An iterable can supply an iterator through iter(). Calling next() retrieves one value and advances the iterator. An exhausted iterator raises StopIteration unless you supply a default. A for loop handles that termination automatically.","Lazy computation","A function containing yield creates a generator when called. Execution starts when a value is requested and pauses at each yield. Local variables survive between requests. A generator expression is a compact way to stream transformed items into a calculation.","Generators are generally single-use. If two parts of your program need a fresh pass, create another generator or materialize the values when memory permits.","How can you safely read the first matching value when there may be none?","Use next((n for n in values if n > 0), None). It stops at the first positive number or returns None."],
["Decorators","Definition time and call time","Writing @trace above def work is equivalent to assigning work = trace(work) after the definition. The decorator receives the original function once. A wrapper it returns can perform extra work on every later call.","Preserve the interface","Use *args and **kwargs to forward positional and keyword arguments. Return the original result so callers still receive it. functools.wraps preserves metadata such as the original name and documentation. Decorators can also accept configuration by using an outer factory function.","For stacked decorators, the one nearest the function is applied first. The outer wrapper can still be the first code to run when the decorated function is called.","If @a appears above @b on function f, how is f constructed?","The binding becomes f = a(b(f)). The result of b is passed into a."],
["Virtual Environments / Pip","Create and select an environment","From the project folder, run python -m venv .venv. In Windows PowerShell activate it with .\\.venv\\Scripts\\Activate.ps1. In Bash on Linux or macOS use source .venv/bin/activate. Activation changes which interpreter the shell selects. You can also call the environment’s Python executable directly.","Reproduce dependencies","Use python -m pip install package_name to install into the selected interpreter. Check versions with python -m pip list. Save a snapshot with python -m pip freeze > requirements.txt and restore it in another environment with python -m pip install -r requirements.txt.","A notebook or editor can use a different interpreter from your terminal. Check sys.executable inside the running program and compare it with the path printed by python -m pip --version.","Why keep requirements.txt in version control but leave .venv out?","The requirements file describes dependencies. The environment contains platform-specific executables and local paths, so recreate it on each machine."],
["Python Mini Projects","Design a small working version","Describe a single user action, the data it requires and what should happen afterward. For a quiz tracker, store attempts as records with a topic and a score. Keep reading input, computing the result and saving records in separate functions.","Test the whole path","Begin with a normal example and an empty dataset. Then test invalid scores, duplicate attempts and loading previously saved data. If you use JSON, verify that saving and loading preserves the fields and types you depend on.","Keep a history of attempts when the app needs both latest and best results. Overwriting one score destroys the information needed to compute the other.","What tests would you write for scores [80, 100, 60]?","Check that latest is 60, best is 100 and the mean is 80. For an empty list, check that the app displays a useful message without dividing by zero."],
];
function explain(g){
 const [,a,first,b,second,pitfall]=g;
 return `<section class="study-guide"><h3>${escapeHTML(a)}</h3><p>${escapeHTML(first)}</p><h3>${escapeHTML(b)}</h3><p>${escapeHTML(second)}</p>
 <aside class="study-tip"><strong>Watch out</strong><p>${escapeHTML(pitfall)}</p></aside></section>`
}
function check(g){
 return `<section class="study-check"><h3>Check your understanding</h3><p>${escapeHTML(g[6])}</p><details><summary>Show answer</summary><p>${escapeHTML(g[7])}</p></details></section>`
}
function content(p,t,index){
 const lesson=lessons[index],unit=curriculum.find(t);
 const extra=!lesson&&!unit&&phases.flat().find(row=>topicKey(row[0])===topicKey(t.text));
 const guide=guides[index];
 const sessions=(p.chatgptSessions||[]).filter(s=>topicKey(s.topic)===topicKey(t.text)&&s.summary).map(s=>s.summary);
 const notes=[...new Set([t.notes,...sessions].filter(Boolean))];
 const previous=[...(t.firstPrompts||[]),...(t.pastQuestions||[])].slice(0,3);
 const section=(heading,items)=>items.length?'<h3>'+heading+'</h3>'+items.map(x=>'<p class="study-text">'+escapeHTML(x)+'</p>').join(''):'';
 const examples=lesson?[1,5].map(i=>`<article><h3>${escapeHTML(lesson[i])}</h3><pre><code>${escapeHTML(lesson[i+1])}</code></pre><div class="study-output"><small>Output</small><pre>${escapeHTML(lesson[i+2])}</pre></div><p>${escapeHTML(lesson[i+3])}</p></article>`).join(''):(extra?review(extra):'')+section('Practice examples',previous);
 return (unit?study(unit):'')+(lesson?'<p class="study-intro">'+escapeHTML(lesson[0])+'</p>'+explain(guide):'')+section('Saved notes',notes)+examples+(guide?check(guide):'')||'<p>No study notes or examples have been saved for this topic yet.</p>'
}
function show(p,t,index,trigger,onTest){
 const dialog=document.createElement('dialog');
 dialog.className='study-dialog';
 dialog.setAttribute('aria-labelledby','study-title');
 dialog.innerHTML=`<div class="study-head"><div><small>Notes &amp; examples</small><h2 id="study-title">${escapeHTML(t.text)}</h2></div><button type="button" class="secondary" data-dismiss>Close</button></div><div class="study-content">${content(p,t,index)}</div><div class="study-foot"><button type="button" class="primary" data-go-test>${t.done||t.lessonFinished?'View test':'Go to lesson checklist'}</button></div>`;
 document.body.append(dialog);
 let jump=false;
 dialog.addEventListener('close',()=>{dialog.remove();if(jump)onTest();else trigger.focus()},{once:true});
 dialog.querySelector('[data-dismiss]').onclick=()=>dialog.close();
 dialog.querySelector('[data-go-test]').onclick=()=>{jump=true;dialog.close()};
 dialog.showModal()
}
const phases=[
 [
  [
   "NumPy arrays and shapes",
   "An array’s shape tells you how its axes are organized. For tabular data, rows usually represent observations and columns represent features. Choose the axis to reduce based on what each output number should describe.",
   "For [[1, 2], [3, 6]], averaging down the rows gives column means [2, 4]. Averaging across columns gives row means [1.5, 4.5].",
   "What shape remains after averaging a 100 × 4 table over axis 0?",
   "A one-dimensional array of length 4, one value per feature."
  ],
  [
   "Indexing and broadcasting",
   "Broadcasting aligns shapes from the right. Dimensions must match or one dimension must be 1. This lets you apply the same transformation to many rows without manually looping.",
   "Subtracting [1, 2] from [[2, 4], [5, 7]] gives [[1, 2], [4, 5]]. Each row uses the same pair of offsets.",
   "How do you give each of three rows a separate offset in a 3 × 2 array?",
   "Reshape three offsets to (3, 1). The size-one axis expands across both columns."
  ],
  [
   "Pandas tables and selection",
   "A DataFrame associates rows and named columns with an index. Use loc for labels or Boolean masks and iloc for integer positions. Inspect data types before comparing values, especially when numbers arrived as text.",
   "df.loc[df['score'] >= 80, ['name', 'score']] keeps qualifying students and displays two columns. The original index is retained.",
   "Why might df.loc[0] fail even when the table has rows?",
   "The index may not contain label 0. Use df.iloc[0] for the first row by position."
  ],
  [
   "Cleaning missing and duplicate data",
   "First identify what a row represents. Repeated customer IDs may represent valid purchases. For missing fields, distinguish an unknown value from a measured zero and choose a policy that matches the meaning.",
   "A student with no submitted test has a missing score. Replacing that value with zero lowers the average even though no attempt occurred.",
   "When should you calculate an imputation median for a model?",
   "Fit it using the training partition only. Reuse the same value for validation and new data."
  ],
  [
   "Grouping and aggregation",
   "Group records by a meaningful key and summarize each group. Count observations alongside averages so you can tell how much evidence is behind each result. Decide whether you want a typical user or a typical event.",
   "One learner scores 100 once. Another scores 50 three times. Their equally weighted learner average is 75, while the average over four attempts is 62.5.",
   "Which average gives each attempt equal weight?",
   "62.5. Every score contributes once, so the learner with more attempts contributes more observations."
  ],
  [
   "SQL queries and joins",
   "SELECT chooses columns, WHERE filters rows, GROUP BY creates groups and HAVING filters those groups. Before joining, check whether each key appears once or many times on each side.",
   "A left join from two students to three tests for the first student yields four rows. The second student appears once with missing test fields.",
   "Why use COUNT(test_id) instead of COUNT(*) to count tests after this join?",
   "COUNT(test_id) ignores the null test ID for the student with no tests. COUNT(*) counts that student’s placeholder row."
  ],
  [
   "Exploratory analysis and plots",
   "Use distributions to see spread and outliers, scatterplots to study pairs of variables and line charts for ordered time trends. Label axes and units. Investigate unusual values before removing them.",
   "Response times of 1, 1, 2, 2 and 24 seconds have a mean of 6 seconds and a median of 2. A plot makes the slow request visible.",
   "Which statistic better describes a typical request here?",
   "The median. Also report a tail measure or the maximum so the slow case remains visible."
  ],
  [
   "Feature preparation and leakage",
   "Create features using only information available at prediction time. Fit transformations such as scaling and category encoding on training data. A pipeline keeps these steps consistent when serving new examples.",
   "For a feature with training mean 50 and standard deviation 10, the standardized value of 70 is (70 − 50) / 10 = 2.",
   "Why exclude a final course grade when predicting whether a new learner will finish?",
   "The grade becomes available after the outcome. Including it leaks information the deployed model cannot access."
  ]
 ],
 [
  [
   "Learning objectives and baselines",
   "Define the prediction target, the unit of observation and how mistakes will be measured. Supervised learning uses labeled examples. Unsupervised learning looks for structure without supplied targets. Start with a simple baseline.",
   "If nine of ten tickets are routine, predicting routine every time gives 90% accuracy and misses every urgent ticket.",
   "What additional measure exposes this failure?",
   "Recall for urgent tickets is zero. Report it alongside overall accuracy."
  ],
  [
   "Training, validation and testing",
   "Train on one partition, choose settings on validation data and reserve the test set for the final estimate. Keep records from the same person together when the goal is to generalize to new people.",
   "For forecasting monthly sales, use older months for training, the following months for validation and the most recent period for testing.",
   "Why can a random split be misleading for forecasting?",
   "It can let training use future patterns that would have been unavailable when making earlier predictions."
  ],
  [
   "Linear regression",
   "Linear regression models a numeric target as an intercept plus a weighted sum of features. Ordinary least squares chooses coefficients that minimize squared residuals. Examine residuals to find structure the line misses.",
   "For predicted cost = 20 + 3 × hours, four hours gives 32. An actual cost of 35 gives a residual of 3 using actual minus predicted.",
   "What does the intercept mean here?",
   "The predicted cost at zero hours is 20. Interpret it cautiously if zero is outside the observed range."
  ],
  [
   "Logistic regression and thresholds",
   "Binary logistic regression maps a linear score through a sigmoid to estimate a probability. A decision threshold turns that estimate into a label. Choose a threshold on validation data using the costs of missed cases and false alarms.",
   "A probability of 0.42 gives a negative label at 0.5 and a positive label at 0.3. The underlying probability is unchanged.",
   "What generally happens to recall when the threshold is lowered?",
   "Recall cannot decrease on the same scored examples. More negative examples may also be flagged."
  ],
  [
   "Decision trees and ensembles",
   "A tree splits records using feature rules, ending at leaves that provide predictions. Deep trees can memorize noise. Random forests combine varied trees, while boosting builds successive models that address earlier errors.",
   "A tree might split requests by length and then by language. A forest averages many such predictions, reducing the effect of a single unusual split.",
   "Why limit tree depth?",
   "To reduce highly specific rules based on very few samples. Validate the depth because shallow trees can also miss useful patterns."
  ],
  [
   "Evaluation metrics",
   "Precision measures how many predicted positives were correct. Recall measures how many actual positives were found. F1 combines them using a harmonic mean. For numeric predictions, MAE measures average absolute error in the target’s units.",
   "A filter flags 10 messages, 8 correctly. There were 16 relevant messages. Precision is 8/10 = 80%, and recall is 8/16 = 50%.",
   "How many relevant messages were missed?",
   "Eight. Subtract the eight correct detections from the sixteen relevant messages."
  ],
  [
   "Overfitting and regularization",
   "Compare training and validation performance under the same metric. A widening gap can indicate memorization. Regularization discourages excessive complexity, and cross-validation helps estimate sensitivity to a particular split.",
   "A model reaches 99% training accuracy and 72% validation accuracy. A simpler model reaches 91% and 83%. The simpler model is stronger on this validation set.",
   "Can you report 83% as an unbiased final test score?",
   "No. That score helped choose the model. Evaluate the selected model on a separate untouched test set."
  ],
  [
   "Clustering and dimensionality reduction",
   "K-means alternates assigning points to nearby centers and updating centers to group means. PCA represents data along directions of high variance. Both depend on feature scale, and neither guarantees groups with useful real-world meanings.",
   "Clustering customers by spending in thousands and visits in single digits can make spending dominate Euclidean distance. Compare results after appropriate scaling.",
   "Why inspect original features after a two-dimensional PCA plot?",
   "The projection can hide distinctions on discarded axes. Check how much variation was retained and whether the groups remain useful."
  ]
 ],
 [
  [
   "Tensors and batches",
   "A tensor stores values along named conceptual axes such as batch, sequence and feature. Write the expected shape beside each operation. A matrix multiplication contracts matching inner dimensions and preserves the outer ones.",
   "A batch of 32 records with 10 features multiplied by a 10 × 4 weight matrix produces 32 × 4 outputs.",
   "What does one row of the output represent?",
   "Four learned values for one input record. There are still 32 records."
  ],
  [
   "Neurons and activations",
   "A neuron computes a weighted sum plus a bias and usually applies a nonlinear activation. Stacking only affine transformations still produces an affine transformation. Nonlinearities let a network learn more complex relationships.",
   "With inputs [2, 3], weights [1, −2] and bias 1, the sum is −3. ReLU maps it to 0.",
   "What happens if the bias becomes 6?",
   "The sum becomes 2. ReLU passes that positive value through unchanged."
  ],
  [
   "Loss functions",
   "A loss quantifies prediction error for optimization. Mean squared error emphasizes large numeric mistakes. Classification cross-entropy penalizes low probability on the correct class. Check whether the implementation expects raw logits or probabilities.",
   "For binary classification with a positive label, assigning probability 0.9 produces loss −ln(0.9), about 0.105. Assigning 0.1 gives about 2.303.",
   "Why can two models with the same accuracy have different losses?",
   "They can choose the same classes but give the correct classes different probabilities."
  ],
  [
   "Gradients and backpropagation",
   "A gradient describes how a loss changes locally with each parameter. Backpropagation applies the chain rule from the output toward earlier layers. The optimizer uses those gradients to update weights.",
   "If loss is (w − 3)² and w is 1, the derivative is −4. A gradient descent step of size 0.1 moves w to 1.4.",
   "Why did the weight increase?",
   "The update subtracts the gradient times the learning rate. Subtracting a negative quantity increases the weight."
  ],
  [
   "Optimizers and learning rates",
   "Mini-batch training estimates a gradient from a subset of data. Momentum smooths updates over steps. Adam tracks moving averages of gradients and squared gradients. The learning rate still controls the scale of updates.",
   "With 1,000 examples and batch size 100, a complete epoch has 10 batches. Updating once per batch gives 10 parameter updates.",
   "If training loss oscillates sharply, what could you test?",
   "Try a smaller learning rate while holding the other settings fixed. Also check input scales and unusual batches."
  ],
  [
   "Regularization and training curves",
   "Monitor performance on held-out examples throughout training. Early stopping selects a checkpoint before validation performance deteriorates. Dropout randomly masks activations during training and is usually disabled for evaluation.",
   "Validation loss falls from 0.8 to 0.5 to 0.4, then rises to 0.6 as training loss continues falling. Keep the third checkpoint if validation loss is the selection criterion.",
   "Why switch to evaluation mode before validation?",
   "Layers such as dropout behave differently during training. Evaluation mode makes the measurement reflect inference behavior."
  ],
  [
   "Convolutional and recurrent networks",
   "Convolution applies shared filters across positions to detect local patterns. Recurrent networks pass a hidden state from one sequence step to the next. Choose an architecture whose assumptions fit the structure of the input.",
   "A width-three filter with stride one and no padding visits three windows in a five-element sequence. A recurrent layer processes five steps while updating its state.",
   "What does sharing a filter across positions achieve?",
   "The same detector can recognize a local pattern at different locations without learning separate weights for each position."
  ]
 ],
 [
  [
   "Text preparation",
   "Normalize text only when it preserves information needed for the task. Case, punctuation, whitespace and Unicode variants can affect meaning. Keep the original text for comparison and apply the same cleaning rules at training and inference.",
   "Lowercasing helps match 'Book' with 'book', but also collapses 'US' and 'us'. A country-name recognizer may need that distinction.",
   "Should a code assistant remove indentation during cleaning?",
   "No. Indentation carries structure in Python. Keep line breaks and leading spaces."
  ],
  [
   "Tokenization",
   "Tokenizers convert text into units and map them to integer IDs. Subword tokenization can represent unfamiliar words as multiple pieces. Token counts depend on the tokenizer, language and surrounding whitespace.",
   "A hypothetical tokenizer might split 'reusable' into 're' and 'usable'. One word then occupies two positions in the input.",
   "Can a word count tell you exactly how many tokens a document needs?",
   "No. Use the tokenizer associated with the model, including formatting and any special tokens."
  ],
  [
   "Bag of words and TF-IDF",
   "A bag-of-words vector counts terms and discards their order. TF-IDF gives less influence to terms present in many documents. The vocabulary and document frequencies should be fitted on training data.",
   "In a collection of Python tutorials, 'Python' might appear everywhere while 'decorator' appears rarely. A search for decorators benefits from the more distinctive term.",
   "Why can 'dog bites man' and 'man bites dog' look identical?",
   "Their individual word counts match. Word pairs or contextual representations can encode more of the order."
  ],
  [
   "Embeddings and similarity",
   "An embedding maps text into a vector. Cosine similarity compares directions by dividing the dot product by both vector lengths. Use compatible embeddings for queries and documents, and evaluate results on representative examples.",
   "Vectors [1, 0] and [2, 0] have cosine similarity 1. Vectors [1, 0] and [0, 1] have similarity 0.",
   "Does high similarity prove two sentences make the same claim?",
   "No. A sentence and its negation can discuss nearly identical concepts. Verify the actual wording."
  ],
  [
   "Self-attention",
   "Each token produces a query, key and value. Query-key scores determine which positions receive attention. After scaling and masking, softmax gives weights used to combine the values. Different heads can learn different relationships.",
   "If two values are 2 and 10 and their attention weights are 0.75 and 0.25, the combined scalar is 4.",
   "What does a causal mask prevent?",
   "It prevents a position from using future tokens when predicting the next token."
  ],
  [
   "Transformer blocks",
   "A transformer combines attention, position information, feed-forward layers, normalization and residual connections. Attention moves information across positions. The feed-forward network transforms each position’s representation.",
   "In a residual update y = x + F(x), inputs and branch outputs need compatible shapes. If the branch returns zeros, y equals x.",
   "Why provide position information?",
   "The model needs information about token order to distinguish sequences that contain the same tokens in different arrangements."
  ],
  [
   "Encoder and decoder models",
   "Encoders typically build representations using context from both directions. A causal decoder generates tokens using earlier context. Encoder-decoder systems encode a source sequence and generate an output conditioned on it.",
   "A search system can encode questions and passages for retrieval, then give selected passages to a decoder to draft a response.",
   "Which component can be reused across many searches?",
   "Document embeddings can be computed in advance and stored, provided the text and embedding model remain compatible."
  ]
 ],
 [
  [
   "Next-token prediction",
   "An autoregressive language model estimates a distribution over possible next tokens. Training compares predicted distributions with observed continuations. Generation repeatedly selects a token and appends it to the context.",
   "After 'The capital of', several country names are plausible. Adding 'France is' changes the distribution toward a different kind of continuation.",
   "Why might a fluent answer contain a factual error?",
   "A plausible continuation can be unsupported by evidence. Check consequential claims against reliable source material."
  ],
  [
   "Pretraining and instruction tuning",
   "Pretraining teaches broad patterns from large datasets. Instruction tuning uses example requests and desired replies to shape response behavior. Preference-based training can further influence which responses are favored.",
   "A pretrained model might continue a list of questions. Instruction examples teach it to answer each question in a specified format.",
   "Will instruction tuning automatically keep a product catalog current?",
   "No. Use an up-to-date data source and supply the relevant entries at request time."
  ],
  [
   "Prompt design",
   "Define the task, the input boundaries, the expected output and what to do when information is missing. Keep instructions separate from documents being analyzed. Add examples when the desired distinction is hard to describe.",
   "For extracting dates, specify 'Return the delivery date in YYYY-MM-DD format. Return null if only an order date appears.' Test a document containing both dates.",
   "Why include an example with no delivery date?",
   "It checks whether the model follows the missing-value rule instead of guessing or copying an unrelated date."
  ],
  [
   "Context management",
   "A model’s input budget includes instructions, conversation history, tool results and source passages. Plan room for the output. Summarize older material carefully and retain exact details needed for the current decision.",
   "In a hypothetical shared budget of 8,000 tokens, reserving 1,000 for output and 2,000 for instructions and history leaves 5,000 for documents.",
   "What should be retained verbatim in a summary of a coding task?",
   "Keep required function signatures, exact error messages and fixed acceptance criteria when they affect the solution."
  ],
  [
   "Decoding and sampling",
   "Temperature rescales logits before sampling. Lower positive temperatures concentrate probability on higher-scoring tokens. Top-p sampling limits candidates to a high-probability subset. Compare settings on repeated examples using a consistent metric.",
   "If probabilities are 0.6, 0.3 and 0.1, a basic top-p rule with p = 0.8 retains the first two because their combined mass reaches 0.9.",
   "Does lowering temperature verify the answer?",
   "No. It changes how the continuation is selected. A consistently chosen answer can still be incorrect."
  ],
  [
   "Structured outputs",
   "A schema describes allowed fields, types and required values. Validate both structure and meaning before using the result. Decide how to handle refusals, missing fields or invalid data without silently accepting bad records.",
   "A quiz record can require a topic string and integer score. A score of 130 is an integer but is invalid for a percentage, so add a range check.",
   "What rule ensures an answer index belongs to a four-choice question?",
   "Require an integer from 0 through 3 for zero-based indexing, and verify that the question actually has four choices."
  ],
  [
   "Fine-tuning and adapters",
   "Fine-tuning updates parameters using task-specific examples. Adapter approaches can train a smaller set of parameters while leaving much of the original model fixed. Compare with prompting and retrieval before investing in training.",
   "For a stable house writing style, curated input-output pairs may help. For frequently changing inventory counts, querying current records is more appropriate.",
   "Why separate examples by source before evaluating?",
   "Near-duplicate examples from one source can inflate scores if they appear in both training and evaluation."
  ],
  [
   "Evaluating generated answers",
   "Define a rubric for correctness, completeness and evidence. Include typical, difficult and unanswerable cases. Use deterministic checks for measurable requirements and human review for qualities that depend on context.",
   "Two answers may include every required field, but only one cites a passage that actually supports the claim. Score format and evidence separately.",
   "What can a high average score hide?",
   "A small class of severe failures. Break results down by task type and inspect individual failures before release."
  ]
 ],
 [
  [
   "Retrieval-augmented generation",
   "RAG retrieves external material before generation. A retriever identifies candidates, a selection step chooses context, and a model answers using those passages. Evaluate retrieval and generation separately.",
   "A question about a return deadline should retrieve the applicable policy version and include the clause that states the deadline.",
   "How do you diagnose an incorrect answer when the correct clause was absent?",
   "Investigate ingestion, access filters, retrieval and ranking before changing the answer prompt."
  ],
  [
   "Document ingestion and chunking",
   "Split documents at meaningful boundaries and preserve their titles, source locations, dates and permissions. Small chunks can lose context. Large ones can dilute a precise match and consume the input budget.",
   "A table row containing only '30 days' is ambiguous. Include its column heading and section title so the answer can distinguish returns from exchanges.",
   "Why can too much overlap reduce answer quality?",
   "Several near-duplicate chunks can occupy the top results and crowd out other relevant evidence."
  ],
  [
   "Vector indexes",
   "Store each passage with its vector and source metadata. Query with a compatible encoder. Exact search compares all candidates, while approximate indexes trade some recall for lower latency or memory use.",
   "If approximate search finds four of the five neighbors returned by exact search, its overlap with that exact top five is 4/5.",
   "Does matching exact search prove the passages answer the question?",
   "No. Exact search is a reference for vector similarity. Human relevance labels are needed to measure usefulness."
  ],
  [
   "Hybrid search and reranking",
   "Keyword search can preserve precise identifiers, while dense retrieval finds related meanings. Merge candidates and rerank them against the full query. Measure whether reranking improves results enough to justify added latency.",
   "For 'reset error E42', keyword search can locate the exact code while semantic search finds troubleshooting passages that use the word restart.",
   "Why retrieve more passages than you send to the model?",
   "A larger candidate set gives the reranker alternatives. Only the strongest passages need to occupy the final context."
  ],
  [
   "Grounding and references",
   "Ask the model to link claims to evidence and to state when the retrieved material is insufficient. Keep source identifiers attached to each passage and verify that cited passages support the specific claims.",
   "A policy states that returns are accepted within 14 days. It says nothing about shipping costs. Answer the deadline and flag the shipping question as unresolved.",
   "What is wrong with citing that policy for free shipping?",
   "It covers the same topic but does not establish the claim. A valid citation must support the actual statement."
  ],
  [
   "Tool calling and MCP",
   "A model can propose a named action with structured arguments. The application checks permissions, validates inputs, executes permitted operations and returns the result. A proposed call alone does not confirm success. With Model Context Protocol (MCP), a client discovers tools from a server and reads their input schemas. Keep authorization in the application even when the arguments match the schema.",
   "A study assistant requests a list of incomplete topics. The application reads the signed-in learner’s records and returns the matching titles.",
   "When should the assistant say a score was saved?",
   "After the application confirms the write. A pending request or failed operation must be reported accurately."
  ],
  [
   "Agent workflows",
   "An agent can alternate between choosing an action, observing the result and updating a plan. Track the goal, allowed tools, intermediate state and stopping conditions. Use a fixed sequence when the steps are already known.",
   "A study planner reads progress, selects the first eligible lesson, checks for an outstanding test and then proposes the next activity.",
   "How can you prevent an endless retry loop?",
   "Set a step limit, detect repeated failures and stop with a clear explanation when the required state cannot be reached."
  ]
 ],
 [
  [
   "Designing an inference API",
   "Define a small contract for the request, response and errors. Validate input sizes and types before inference. Include a request identifier so a user report can be matched with an operational event. In FastAPI, define a POST /ask route with a typed request model. Reject empty questions before calling the model and return the answer alongside source IDs.",
   "A quiz generator accepts a topic and question count. A request for zero questions should fail validation before invoking the model.",
   "Why use separate responses for invalid input and temporary service failure?",
   "Invalid input needs correction. A temporary failure may be retried without changing the request."
  ],
  [
   "Reproducible environments",
   "Record runtime and dependency versions, model identifiers and configuration. Keep secrets outside source files. An isolated build should reproduce the application using documented inputs and a known start command. Tag a tested Git commit and tie it to the deployed image so you can locate the exact code behind a result.",
   "A development system runs Python 3.12 while the server uses an older interpreter. A clean build using the target runtime exposes incompatible syntax early.",
   "What should a deployment record contain besides the code revision?",
   "Include model and prompt versions, dependency versions and relevant configuration identifiers so results can be reproduced."
  ],
  [
   "Deployment and rollback",
   "Build a versioned artifact, test it in a separate environment and verify the deployed version. A staged rollout limits the number of users affected by an unexpected regression. Keep a known working release available.",
   "A new quiz editor loads successfully but fails to restore old drafts. A migration test with a saved previous-version draft catches the issue.",
   "Why can reverting application code alone fail to restore service?",
   "The release may have changed stored data. Plan backward-compatible reads and a recovery path for data changes."
  ],
  [
   "Latency and cost",
   "Measure retrieval, waiting, generation and post-processing separately. Time to first token describes perceived responsiveness, while total latency measures completion. Track both typical requests and slow cases.",
   "A sequential request spends 0.2 seconds retrieving, 0.3 seconds preparing context and 1.5 seconds generating. Total time is 2 seconds.",
   "Which stage offers the largest potential saving here?",
   "Generation accounts for 75% of the measured time. Test shorter answers or a faster model while checking quality."
  ],
  [
   "Monitoring and feedback",
   "Track request failures, response times and task quality over time. Compare the current release with a baseline. Record the minimum information needed to diagnose failures and avoid retaining personal content unnecessarily.",
   "A new prompt keeps the response format valid but reduces the proportion of answers supported by sources. A format-only dashboard misses the regression.",
   "How could you detect the change earlier?",
   "Run a fixed set of evidence-based questions on each release and inspect a sample of unsupported answers."
  ],
  [
   "Portfolio projects",
   "Choose a concrete user problem and state how you measure success. Document the baseline, data flow, design decisions, limitations and results. Include setup steps and a reproducible demonstration with sample data.",
   "Start with a Python CLI that returns structured flashcards. Then build a document Q&A service that cites sources. Finally add a planner that proposes study sessions and requires confirmation before saving. Compare each release against a fixed set of questions.",
   "What makes a project claim convincing?",
   "Show a repeatable test, the expected and observed behavior, and a limitation. Only report numbers you actually measured."
  ],
  [
   "Interview preparation",
   "Practice explaining one project at three levels: user problem, architecture and implementation detail. Prepare one example of a failure you diagnosed and an alternative design you considered. State assumptions before estimating scale.",
   "For a document assistant, explain how you would distinguish a retrieval failure from a generation error by examining the passages supplied to the model.",
   "How would you answer a question about an untested scaling limit?",
   "State what you measured, identify the likely bottleneck and describe a load test that would establish the real limit."
  ]
 ]
];
function review([title,idea,example,q,answer]){
 return `<div class="study-check"><p>${escapeHTML(idea)}</p>${example?'<strong>Example</strong><p>'+escapeHTML(example)+'</p>':''}<strong>Check your understanding</strong><p>${escapeHTML(q)}</p><details><summary>Show answer</summary><p>${escapeHTML(answer)}</p></details></div>`
}
const supplements={
 "Collections and complexity": [
  "A list scan costs O(n) per lookup. Building a set costs O(n) time and space once, then each membership check averages O(1). For one lookup the conversion may cost more than scanning. For repeated lookups it can save considerable time.",
  "Why keep a list alongside a set?",
  "The list preserves display order and repeated items. The set makes membership checks efficient."
 ],
 "Search, sorting and traversal": [
  "Binary search needs a sorted sequence. On a graph, choose traversal based on the goal. A queue explores neighbors in increasing distance, whereas a stack follows one branch deeply. Mark discovered nodes before adding them to avoid duplicate work.",
  "Will breadth-first search minimize travel time on roads of unequal speed?",
  "No. It minimizes edge count. For nonnegative travel times use a weighted shortest-path algorithm such as Dijkstra’s."
 ],
 "Modular design and automated testing": [
  "Separate input validation, model calls and response formatting. A fake service lets you test rare failures repeatedly and quickly. A contract check with realistic input catches differences between the fake and the real service.",
  "Why can every unit test pass while deployment fails?",
  "Real credentials, response formats and network behavior may differ from the assumptions in a fake."
 ],
 "Async requests, streaming and retries": [
  "Async I/O allows another request to make progress while the current request waits. Limit concurrent calls so a burst cannot consume every connection. A timeout only tells you the caller stopped waiting. The remote operation might still finish.",
  "A booking request times out. Should a retry use a new request ID?",
  "Reuse the operation’s idempotency key or check its status first so one booking cannot become two."
 ],
 "Privacy, safety and governance": [
  "Trace information from collection to deletion. Separate identity from analytics, define who can read each record and apply document access filters before retrieval. Treat both model output and retrieved text as untrusted when they reach another system.",
  "Does a prompt telling the model to respect permissions enforce access control?",
  "No. The application must check permissions before retrieving data or executing a tool."
 ],
 "Inference and open models": [
  "A rough weight-memory estimate is parameter count times bits per weight divided by eight. A seven-billion-parameter model at four bits needs around 3.5 GB for raw weights. Runtime buffers, quantization metadata and cached attention states add to this.",
  "Why can a model load successfully and then run out of memory?",
  "Longer sequences and larger batches require additional working memory during generation."
 ],
 "Vision and document understanding": [
  "Recognition extracts characters, while layout determines which fields belong together. Store location and confidence with each extracted value so a reviewer can inspect uncertain regions. Preserve the original image when permitted to reproduce extraction errors.",
  "Why can perfect text recognition still give the wrong invoice total?",
  "A layout error can associate the total label with a neighboring amount."
 ],
 "Speech and real-time interaction": [
  "Split a voice turn into capture, speech detection, transcription, reasoning and playback. Partial transcripts can change. Delay consequential actions until the final transcript is confirmed. Measure both transcript quality and perceived delay.",
  "How many errors are there if two words are replaced and one is deleted in ten reference words?",
  "Three edits give a word error rate of 30 percent if this is the minimum edit sequence."
 ],
 "Scalable architecture and reliability": [
  "Queues absorb short spikes but cannot fix sustained overload. If 12 jobs arrive per second and workers complete eight, backlog grows by four per second. Monitor the oldest waiting job as well as queue size.",
  "What happens if a worker crashes after saving a result but before acknowledging delivery?",
  "The job may return to the queue. Use a stable operation ID and check for an existing result before repeating work."
 ],
 "Capstone release and portfolio": [
  "A deployable portfolio should make assumptions visible. Record the versions of code, model, prompt and data used to obtain each result. Distinguish a local demonstration from measured production behavior and specify what a reviewer can reproduce.",
  "Why save failure examples with a release?",
  "They reveal boundaries and become regression cases when the implementation changes."
 ],
 "Resume, applications and mock interviews": [
  "A useful project claim connects a user problem to a decision and a measured result. Compare like-for-like workloads, state sample size and explain the contribution you personally made. Keep estimates distinct from observations.",
  "Is a faster response sufficient evidence of a better assistant?",
  "Check answer quality, cost and failure rates under the same conditions before drawing that conclusion."
 ]
};
function library(){
 return `<details class="phase-library"><summary>Study library · Preview later lessons</summary>
 <p>Reading ahead does not unlock tests or change your progress.</p>
 ${curriculum.names.slice(1).map((name,i)=>`<details><summary>${i+2} · ${escapeHTML(name)}</summary>
 ${curriculum.topics.filter(unit=>unit.phase===i+2).map(unit=>`<details><summary>${escapeHTML(unit.name)}</summary>${study(unit)}</details>`).join('')}</details>`).join('')}</details>`
}
function study(unit){
 const reading=unit.refs.map(([a,b])=>phases[a][b]);
 if(!reading.length){
  const [idea,q,a]=supplements[unit.name];
  reading.push(['How it works',idea,null,q,a]);
 }
 return `<section class="study-guide"><h3>Worked example</h3><p>${escapeHTML(unit.example)}</p>
 <h3>Key concepts</h3><dl>${unit.terms.map(([name,idea])=>`<dt><strong>${escapeHTML(name)}</strong></dt><dd>${escapeHTML(idea)}.</dd>`).join('')}</dl>
 ${reading.map(row=>'<h3>'+escapeHTML(row[0])+'</h3>'+review(row)).join('')}
 <aside class="study-tip"><strong>Hands-on practice</strong><p>${escapeHTML(unit.lab)}</p></aside></section>`
}
return {show,content,library};
})();

# Build a Kintsugi app: guide for an AI

Everything needed to write a working `.pz` program without reading the rest of the documentation.
Read sections 1 to 5 before writing code; use the others as reference.

1. [What to build](#1-what-to-build)
2. [The steps](#2-the-steps)
3. [A complete window app](#3-a-complete-window-app)
4. [Check your work without a screen](#4-check-your-work-without-a-screen)
5. [Language: what is not like JavaScript](#5-language-what-is-not-like-javascript)
6. [Functions and methods that exist](#6-functions-and-methods-that-exist)
7. [Several files and directives](#7-several-files-and-directives)
8. [Interfaces: Trama](#8-interfaces-trama)
9. [Modules: browser, accounts and shared data](#9-modules-browser-accounts-and-shared-data)
10. [Plugins](#10-plugins)
11. [Install the app](#11-install-the-app)
12. [From error to fix](#12-from-error-to-fix)

**Ten rules that avoid most failures**

1. Every statement ends with `;`, also the last one before `}`: `{ return a; }`.
2. It looks like JavaScript, but there is no `class`, `this`, `new`, `typeof`, `finally`, `async`, `do/while`, regular
   expressions, `JSON`, `Math`, `Object` or `setTimeout`. Use only what section 6 lists.
3. `!# import "fs"` in **each file** that uses `fs`. The same for `trama` and every other plugin.
4. The state of a window is global variables. Declare them at the top with `var`; change them and the window redraws.
5. Events are `onClick`, `onChange`, `onSubmit`, with that capital letter. An arrow that assigns needs braces:
   `onClick={() => { n += 1; }}`.
6. `<text>` and `<button>` hold only text. For anything else, use a `<row>` or `<column>` with `onClick`.
7. Containers fill the space they have. Add `h-auto` to each row of a list, to cards and to toolbars.
8. Save user data in `~/.local/share/APP/`, never next to the program.
9. `kintsugictl check` does not look inside the markup. Always draw the window too (section 4).
10. What the user reads (texts, messages, names) is in English unless they ask for another language.

## 1. What to build

| The user wants | Build | Start with |
|---|---|---|
| A command or a script for the terminal | A `.pz` program | `kintsugictl init my-app` |
| A window | A `.pz` program with `trama.window` | `kintsugictl init my-app --template window` |
| An app in the browser, or a public web | The same window app; what touches files goes in a module | Section 9 |
| Data shared by several programs, kept between restarts | A daemon module | `init ... --module`, section 9 |
| A task in the background, without a user | A daemon service | Section 9 |
| A 2D game | A `.pz` program with `karakuri` | Section 10 |

If it is not clear, build a window app that works alone, without a module or the daemon.

## 2. The steps

1. Create the project with `kintsugictl init`. It never overwrites files. For something small, one `main.pz` is enough.
2. Put logic without a window in `lib/`, components in `components/`, and state and `trama.window` in `main.pz`.
3. Write the tests of the logic in files that end in `_test.pz`.
4. Run `kintsugictl check` and `kintsugictl test`, and draw the window to a PNG (section 4). Fix and repeat.
5. Tell the user how to run it: `kintsugictl main.pz`. Installing asks for their password: let them do it.

```
my-app/
├── main.pz          entry point: state, App() and trama.window
├── project.pz       name and icon of the installed app, permissions
├── lib/             functions, with their *_test.pz
├── components/      pieces of interface
├── modules/         only if there are modules (section 9)
├── assets/          images that the app opens
└── data/            JSON that comes with the app
```

```sh
kintsugictl main.pz              # compile and run (nothing to build)
kintsugictl main.pz -- a b       # with arguments: args() gives ["a", "b"]
kintsugictl -d main.pz           # with details: why something gave null, where a name comes from
kintsugictl 'main.pz#/notes/3'   # a window, open at a route
kintsugictl check [--strict]     # compile every .pz of the folder without running it
kintsugictl test                 # run every *_test.pz
kintsugictl page.trama --check   # validate a .trama document
```

## 3. A complete window app

A task list that saves, filters and asks before deleting. Copy its structure.

**`my-app/project.pz`**

```js
!# name "My tasks"
```

**`my-app/lib/store.pz`**

```js
// Reads and writes the tasks. There is no window code here, so it can be tested.
!# export load, save, clean
!# import "fs"

function clean(text) { return text.trim().slice(0, 200); }

function load(path) {
    var saved = fs.json(path);                  // null if it is missing or damaged
    return type(saved) == "array" ? saved : [];
}

function save(path, tasks) {
    var folder = path.split("/").slice(0, -1).join("/");
    if (!fs.exists(folder)) { fs.mkdir(folder); }
    return fs.write(path, tasks);               // not a text: it is written as JSON
}
```

**`my-app/lib/store_test.pz`**

```js
!# import "test" in t
!# import "fs"
!# import "./store.pz" in store

t.test("saves and loads", () => {
    var folder = fs.temp_dir("tasks-");
    var path = folder + "/data/tasks.json";
    t.equal(store.load(path).length, 0);
    t.ok(store.save(path, [{text: "a", done: true}]));
    t.equal(store.load(path)[0].text, "a");
    fs.remove_all(folder);
});
t.test("cleans the text", () => { t.equal(store.clean("  hi "), "hi"); });
```

**`my-app/components/ui.pz`**

```js
!# export Tab, Dialog

function Tab({label, active, onClick}) {
    return <button px-4 py-1 w-auto h-auto rounded-full bg-primary={active} bg-surface={!active}
                   onClick={onClick}>{label}</button>;
}

function Dialog({title, onClose, children}) {
    return <column modal fixed anchor-center z-10 w-80 h-auto p-5 gap-4 rounded-xl
                   bg-surface border shadow-xl enter-pop onClose={onClose}>
        <text text-lg font-bold>{title}</text>
        {children}
    </column>;
}
```

**`my-app/main.pz`**

```js
!# app
!# import "trama"
!# import "./lib/store.pz" in store
!# import "./components/ui.pz" in ui

const FILE = env("TASKS_FILE") ?? "~/.local/share/my-tasks/tasks.json";

// The state: global variables. When one changes, App() is called again.
var tasks = store.load(FILE);
var draft = "";
var filter = "all";
var error = "";
var removing = null;                  // the task to confirm, or null

function save() { error = store.save(FILE, tasks) ? "" : "Could not save the tasks"; }
function add() {
    var text = store.clean(draft);
    if (text == "") { return; }
    tasks.push({text: text, done: false});
    draft = "";
    save();
}
function remove() {
    tasks = tasks.filter(t => t != removing);
    removing = null;
    save();
}

function Task({task}) {
    return <row p-3 gap-3 h-auto rounded-lg items-center bg-surface hover:bg-primary/20 transition>
        <input type="checkbox" bind={task.done} onChange={save}/>
        <text w-full text-base text-muted={task.done}>{task.text}</text>
        <button w-auto h-auto px-3 py-1 bg-transparent text-danger onClick={() => { removing = task; }}>Delete</button>
    </row>;
}

function App() {
    var shown = tasks.filter(t => filter == "all" || t.done == (filter == "done"));
    return <ui p-6 gap-4 bg-canvas>
        <text text-2xl font-bold>Tasks ({tasks.length})</text>
        <row gap-2 h-auto items-center>
            <input w-full bind={draft} placeholder="New task" onSubmit={add}/>
            <button w-auto px-4 disabled={draft.trim() == ""} onClick={add}>Add</button>
        </row>
        <row gap-2 h-auto>
            {["all", "open", "done"].map(name =>
                <ui.Tab label={name} active={filter == name} onClick={() => { filter = name; }}/>)}
        </row>
        {error != "" && <text text-base text-danger>{error}</text>}
        <scroll gap-2>
            {shown.map(t => <Task task={t}/>)}
            {shown.length == 0 && <text text-base text-muted>Nothing here.</text>}
        </scroll>
        {removing != null && <ui.Dialog title="Delete this task?" onClose={() => { removing = null; }}>
            <text text-base>{removing.text}</text>
            <row gap-2 h-auto justify-end>
                <button w-auto px-4 bg-canvas onClick={() => { removing = null; }}>Cancel</button>
                <button w-auto px-4 bg-danger onClick={remove}>Delete</button>
            </row>
        </ui.Dialog>}
    </ui>;
}

trama.window(App, {title: "My tasks", width: 480, height: 600});
```

`!# app` only matters when installing. `trama.window` waits until the window is closed: what follows runs after that.

## 4. Check your work without a screen

```sh
kintsugictl check --strict && kintsugictl test
SDL_VIDEODRIVER=dummy TRAMA_FRAMES=30 TRAMA_CAPTURE=/tmp/app.png kintsugictl main.pz
```

- `TRAMA_FRAMES` closes the window after that many frames; `TRAMA_CAPTURE` saves the last one. Open the PNG and look at it.
- **Read the output, not only the exit code.** A window that could not be drawn prints
  `❌ main.pz:12: trama.window: ...` and still exits with 0. Any `❌` is a failure.
- Point the app to a test file (like `TASKS_FILE` above), so that it does not touch the data of the user.
- `trama.validate(App)` gives `{ok}` or `{ok: false, error}`; `error` has the file, the line and the component.

To click and type, add `TRAMA_INPUT=input.txt`. Each line is `FRAME ACTION`; the coordinates come from the PNG:

```
5 move 150 90
6 down 150 90
7 up 150 90
10 type Buy bread
15 key Return
20 wheel 0 -30
```

`rightdown` and `rightup` are the right button, `middledown` and `middleup` the middle one; `Shift+down`, `Ctrl+wheel`... hold a
key. Keys: `Tab`, `Shift+Tab`, `Return`, `Escape`, `Space`, `Ctrl+Z`... `#` starts a comment.

## 5. Language: what is not like JavaScript

**The same:** `var`/`let`/`const`, arrows, closures, `` `hi ${name}` ``, `{a, b}`, `{...o, x: 1}`, `[...a, 1]`,
`f(...args)`, `(a, ...rest)`, `(a, b = 2)`, `var {a, b: x, c = 2} = o;`, `var [a, ...rest] = l;`, `a ? b : c`,
`&&`, `||`, `??`, `?.`, `**`, `if`, `while`, `for`, `break`, `continue`, `try`/`catch`/`throw`.

**Different:**

| Topic | In Kintsugi |
|---|---|
| `;` | Required |
| Equality | `==` never converts (`"1" == 1` is false) and compares arrays and objects by identity. `===` is the same |
| False values | `false`, `null`, `0`, `""`. There is no `undefined`: only `null` |
| Numbers | One type: `7 / 2` is `3.5`. `"5" * 2` is an error: use `number("5")`, which gives `null` if it is not a number |
| Texts | `"n" + 3` is `"n3"`, but **`"a" + null` is `null`**: use `` `a${x}` `` or `x ?? ""`. An array or object needs `to_json(x)` |
| Outside an array | `list[9]` is an error. `list[9] ?? "none"`, `list[9]?.name` and `list.at(-1)` are not |
| Missing field | `o.nothing` is `null`, and so is a field of `null` |
| `null` in an array literal | It is not kept: `[0, null, 2].length` is 2. Use `push(null)` |
| Scope | By function, also with `let`: a `let` inside an `if` changes the variable outside it with that name |
| Globals in a function | Declare them at the top of the file. Assigning an unknown name in a function creates a local one |
| `x++` | Only as a statement: `x++;` |
| `for (x in list)` | Gives the **values** of an array and the **keys** of an object. There is no `for...of` |
| `switch` | Each `case` ends alone; `case 1: case 2:` together share code |
| `await` | In any function and at the top level, without `async` |
| `catch (e)` | `e` has `message`, `file`, `line`, `function`, `trace`. `throw "text"` adds `e.value`; `throw {message, code}` arrives as it is |
| Swap with patterns | `[a, b] = [b, a]` does not exist, nor patterns inside patterns |
| Loose block | `{ ... }` alone does not exist |

```js
var tasks = [{text: "a", done: false}, {text: "b", done: true}];
var open = tasks.filter(t => !t.done).map(t => t.text);
function label({text, size = 12}) { return text + "/" + size; }
for (t in tasks) { console.log(label(t)); }           // values of an array
for (i, t in tasks) { console.log(i, t.text); }       // index and value
for (k, v in {a: 1}) { console.log(k, v); }           // key and value
for i in 3 { console.log(i); }                        // 0, 1, 2
var pair = (a, b) => ({a: a, b: b});                  // an object needs parentheses
try { throw {message: "No network", code: 7}; } catch (e) { console.log(e.message, e.code); }
```

- An error without `catch` is printed as `❌`, the program goes on and ends with exit code 1. A `throw` without `catch`
  ends what is running.
- An event does not see a `try` around `trama.window`: put one inside the event.
- Instead of a class, write a function that returns an object, or functions that receive it.
- Numbers also: `0xff`, `0b101`, `1e3`, `1_000`. Escapes: `\n \t \r \\ \"` and `\e` (terminal colors).

## 6. Functions and methods that exist

If it is not here, do not assume that it exists.

- **Array:** `map filter find findIndex some every forEach reduce join includes indexOf slice concat flat at entries`,
  and these change it: `push pop shift unshift splice sort reverse`. Also `.length` and `a + b` to join two.
- **Text:** `split trim toUpperCase toLowerCase includes startsWith endsWith indexOf slice replace replaceAll repeat
  padStart padEnd`, `.length` and `s[0]`. `replace` changes only the first one.
- **Object:** `keys() values() entries() has(k)` and `without(k, ...)`, a copy without those keys (there is no `delete`).
- **Number:** `toFixed(n)`.
- **`x in y`:** key of an object, value of an array or piece of a text.

**Always available**

| | |
|---|---|
| Values | `type(x)` (`"null" "boolean" "number" "string" "array" "object" "function"`), `number(x)`, `to_json(x)`, `from_json(text)` (`null` if it is not valid) |
| Program | `args()`, `env("HOME")` (`null` if missing), `exit(code)` |
| Time | `time()` (seconds since 1970), `now()` (to measure), `date(t)` → `{year, month, day, hour, minute, second, weekday}` (month 1-12, weekday 0 is Sunday) |
| Wait | `await wait(0.5)` (seconds), `await open_file(path)`, `cancel(waiter)` |
| `math` | `abs floor ceil round min max clamp pow sqrt random sin cos tan atan2 log exp hypot`, `math.pi()`; bits: `bit_and bit_or bit_xor bit_not shift_left shift_right` |
| `console` | `log`, `write` (no line break), `stderr`, `input(prompt, {hidden})` (`null` at the end), `table`, `progress`, `width()`, `tty("stdout")`, `raw(on)`, `key(seconds)` |

**With `!# import`**

| Import | Functions |
|---|---|
| `"fs"` | `read lines json` (`null` if they fail), `write append mkdir copy rename remove remove_all` (`false` if they fail), `exists is_dir info real list temp_dir dir cwd`, `read_bytes write_bytes read_base64 append_base64` |
| `"time" in clock` | `clock.format(t, "DD MMM HH:mm")`, `clock.ago(t)` |
| `"test" in t` | `t.test(name, f)`, `t.equal`, `t.not_equal`, `t.ok(value, message)`, `t.near` |
| `"parallel"` | `await parallel.map(list, f)`, `await parallel.run(f, [args])`: on other cores, with copies of the data |
| `"vm"` | `vm.functions("fs")`: the functions of a module, with arguments and description |

- `fs` never throws: check the result. With `kintsugictl -d` it says why.
- `fs.write(path, value)` writes JSON if the value is not a text. `{mode: 384}` as third argument: only the user reads it.
- `fs.list(dir)` gives `[{name, path, dir, size}]`, without hidden files; `dir` is `true` for a folder.
- Relative paths start at the folder **of the script**, not at the current one (`fs.cwd()`). `~/` is the home folder.

To see the functions of any module or plugin, run a file like this:

**`functions.pz`**

```js
!# import "vm"
!# import "fs"
for (f in vm.functions("fs")) { console.log(f.name, "-", f.description, to_json(f.args)); }
```

## 7. Several files and directives

A directive goes at the start of its line. One that does not exist is an error.

| Directive | What it does |
|---|---|
| `!# import "./lib/util.pz" in util` | Another file with its own names: `util.f()`, `util.x`, `<util.Card/>` |
| `!# import "fs"` | A plugin or a module of the library: a name without `./` or `.pz` |
| `!# export a, f` | What the others see of this file. Without it, everything |
| `!# include "./part.pz"` | Pastes the file here: its names are global |
| `!# charget "./data/config.json" in config` | JSON read when compiling. It must exist and be valid |
| `!# connect "./modules/notes.pz" in notes` | A module (section 9) |
| `!# define NAME value` | A constant when compiling |
| `!# permission state.read "home.*"` | Asks for a permission |
| `!# app`, `!# module` | The kind of program |
| `!# name`, `!# icon`, `!# files`, `!# dev` | Only in `project.pz` (section 11) |

- The variables of an imported file are read from outside, but only its functions change them: `util.x = 1` is an error.
- Do not name a parameter like an import. Circular imports are an error.
- `project.pz` applies to every `.pz` in its folder and below. It only holds directives:
  `name`, `icon`, `files`, `dev`, `connect` and `permission`.

## 8. Interfaces: Trama

The markup is an expression, like JSX, and a function that returns it is a component. There are no hooks: the state is
global variables, and `trama.window(App)` calls `App` again when they change, also if a field of an object changes.

### Markup

- **Values:** `size="24"` is a text, `gap={n * 2}` is code, and an attribute alone is `true`.
- **Styles** are attributes, like Tailwind without `className`: `<row p-4 gap-2 bg-surface>`. With a condition:
  `bg-primary={active}`. To reuse them: `class={card}`, with `var card = "p-4 bg-surface";`.
- **Children:** text, number, element or array. `null`, `true` and `false` draw nothing: `{ok && <text>Done</text>}`.
  An object is an error: write `{task.title}`. `<>...</>` groups without a box.
- **Components** start with a capital letter and get their attributes as an object: `function Card({title, children})`.
- **Spread:** `{...props}`. The last one wins.
- **Comments:** `{/* ... */}` or `<!-- ... -->`.
- **`id`:** give one to each item of a list that moves, enters or leaves with an animation.

### Tags

These are the only ones. There is no `div`, `span`, `p`, `h1`, `select` or `form`.

| Tag | For |
|---|---|
| `ui` | The root |
| `column`, `row`, `grid` (`grid-cols-3`), `scroll` | Boxes. A long list goes in `scroll` |
| `selection` | A `column` where dragging with the right button selects the elements that have `select-data` |
| `text` | Text. **24 px by default**: use `text-base` for normal text |
| `button` | Full width by default: use `w-auto` |
| `input`, `textarea` | Fields, with `bind` |
| `image`, `video` | `src` relative to the script (`.png`, `.jpg`, `.svg`; `.mp4`, `.webm`). `video` needs `width` and `height` |
| `rect`, `separator`, `spacer`, `canvas` | Shapes, lines, empty space, points |
| `outlet` | A `.trama` page inside this one |

### Fields and events

- `bind={name}` with a global, or `bind={form.name}` with a field of an object, also inside a `map`. Never a local variable.
  If the program replaces the objects while typing (`tasks = tasks.map(...)`), give each field its own `id` (`id={task.key}`) or it loses the focus.
- `<input type="...">`: `text`, `password`, `email`, `url`, `tel`, `number`, `integer`, `date` (`2026-01-31`),
  `time` (`18:30`), `color` (`#ff8800`), `checkbox` (`true`/`false`) and `range` (0 to 100).
  `min`, `max` and `step` in `number`, `integer` and `range`; `min` and `max` in `date` and `time`.
- If the variable starts as a number, a number field always keeps a valid number. To allow it empty, start with `""`.
- `checkbox` has no label: put a `<text>` next to it in a `<row h-auto items-center>`.
- `onChange` and `onSubmit` (Enter) bring `e.value` and `e.valid`.
- Any element: `onClick`, `onhover`, `onwheel`, `onmousedown`, `onmouseup`, `onmousemove`. In `<ui>`: `onkey`, with
  `{key, text, ctrl, shift, alt, field}`.
- The mouse ones bring `{x, y, button, ctrl, shift, alt}`; `button` is `"left"`, `"middle"`, `"right"`, or `""` when moving with
  none. Down and up come for the left button only, or for the three if the element also has
  `onmousemove` (then check `e.button`). While dragging, move and up reach the pressed element also outside
  it. `onwheel` brings `{dx, dy, x, y, ctrl, shift, alt}`.
- `<selection onselection={(e) => { picked = e.items; }}>`: on release, `e.items` has the `select-data` of what is selected
  (with `select-data=""`, its `id`). `selected:bg-primary` is how it looks; `onselect` and `onunselect` go to each element.
- `menu={[{label: "Copy", onselect: f}, "-"]}` is the right-click menu of an element.
- An event can use `await` and the window goes on. For something slow:

```js
!# import "http"
var state = {loading: false, rows: [], error: ""};
function refresh() {
    if (state.loading) { return; }
    state.loading = true;
    var r = await http.get("https://example.com/rows.json", {timeout: 10});
    state.loading = false;
    if (r.ok) { state.rows = from_json(r.body) ?? []; state.error = ""; }
    else { state.error = r.error ?? "Error " + r.status; }
}
```

### Utilities

`N` is N × 4 px and `[N]` exact pixels (`p-[18]`). There are no margins (`m-4`), `flex-1`, `w-1/2`, `italic` nor colors like
`red-500`: use `gap`, `spacer`, `w-full` and the colors of the theme.

| Group | Utilities |
|---|---|
| Space | `p-N px- py- pt- pr- pb- pl-`, `gap-N` |
| Size | `w-N h-N size-N`, `w-full h-full`, `w-auto h-auto`, `min-w- max-w- min-h- max-h-`, `max-w-sm` to `max-w-7xl` |
| Place the content | `items-start/center/end`, `justify-start/center/end/between`, `center`, `flex-row`, `flex-col` |
| Color | `bg-C text-C border-C shadow-C placeholder-C`, with opacity: `bg-primary/50`. C: `canvas surface text muted primary secondary accent success warning danger border white black transparent` or `[#ff8800]` |
| Text | `text-xs sm base lg xl 2xl` to `9xl`, `text-[20]`, `text-left/center/right` (with `w-full`), `font-bold`, `font-mono`, `underline`, `select-text` |
| Border and shadow | `border border-N border-0`, `rounded rounded-lg rounded-xl rounded-full`, `shadow-sm` to `shadow-2xl` |
| States | `hover: active: focus: disabled:` before a color, border, opacity, shadow or transform; `focus:ring-N`, `cursor-pointer` |
| Width of the window | `sm: md: lg: xl: 2xl:` before any of them: `flex-col md:flex-row` |
| On top | `absolute` (in its parent), `fixed` (in the window), `top- right- bottom- left- inset-`, `anchor-center`, `z-N`, `clip` |
| Motion | `transition`, `duration-N`, `delay-N`, `ease-out`, `ease-spring`; `opacity-N`, `scale-N`, `rotate-N`, `translate-x-N` |
| Animate | `animate-spin pulse bounce fade-in slide-up zoom-in shake`; `enter-fade/zoom/pop/slide-up/expand`, `exit-fade/zoom/pop`, `layout` (moves with a spring) |
| Drag | `drag` (move it), `resize` with `onresize`; `draggable` with `drag-data` and zones with `ondrop` (`e.data`), `dragging:`, `drop:`; `<selection>` with `select-data` and `selected:` |

An attribute with its name (`padding="8"`) wins over a utility. Use the colors of the theme: the app then follows the light or
dark one of the user.

### Window

`trama.window(App, {title, width, height, ...})`. Other options: `theme` (`"nord"`, `"light"`...), `transparent`, `menu`, `route`,
`onroute`, `onframe`, `max_fps`, `frames`, `capture`, `class`, `font_mono` (a TTF or OTF file for `font-mono`).

- **`onframe: f => { ... }`** is called on each frame with `{time, dt, frame, width, height, focused}`: animations, clocks, checks each
  second. Without `await`. Change a variable only if something changed, because each change redraws.
- **Dialog:** `<column modal fixed anchor-center onClose={close}>`; Escape calls `onClose`.
- **Pages:** use routes. In the browser they are the address.

```js
!# import "trama"
var notes = [{id: "1", title: "First"}, {id: "2", title: "Second"}];
function List() {
    return <column gap-2>
        {notes.map(n => <row p-3 h-auto rounded-lg bg-surface onClick={() => trama.go(["notes", n.id])}>
            <text text-base>{n.title}</text>
        </row>)}
    </column>;
}
function Note({id}) {
    var note = notes.find(n => n.id == id);
    return <column gap-3>
        <button w-auto px-4 onClick={() => trama.back()}>Back</button>
        <text text-xl>{note?.title ?? "That note does not exist"}</text>
    </column>;
}
function App() {
    var page = trama.match("/notes/:id");          // {id: "2"}, or null in another route
    return <ui p-6>{page != null ? <Note id={page.id}/> : <List/>}</ui>;
}
trama.window(App, {title: "Notes", route: "/", width: 480, height: 400});
```

- `trama.go("/notes/3?tab=all")`, or `trama.go(["notes", name], {query, replace})`, which accepts any name.
  `trama.back()`, `trama.forward()`, `trama.route()` → `{path, parts, query, text}`. `onroute: r => { ... }` runs at the start and
  on each change: load the data there.
- Others: `trama.copy(text)` (clipboard), `trama.mouse()` → `{x, y, down, shift}`, `trama.measure(text, {size, font})`,
  `trama.replay("id")` (repeats its animation), `trama.watch("name", (now, before) => { ... })` with a global of `main.pz`,
  `trama.screen(App)` (whole screen, also without a desktop).
- **Code or terminal colors:** `<textarea bind={code} colors={painted}/>` and `<text bind={out} ansi font-mono/>`, with `\e[31m`.
  Also bold (`1`), dim (`2`), italic (`3`), underline (`4`), inverse (`7`) and strike (`9`).

### `.trama` documents

A page without a script. There is no `{expression}`: the state is in `<context>` and the actions are texts.

**`counter.trama`**

```html
<ui p-6 gap-3>
  <context count="0" name=""/>
  <input bind="name" placeholder="Your name"/>
  <text bind="count"/>
  <button w-auto onClick="inc count">Add</button>
</ui>
```

Actions: `set x = 1`, `toggle x`, `inc x`, `dec x`, `render page.trama`, `navigate OUTLET page.trama`, `replay id`; several with `;`.
For anything more, write a `.pz`: `trama.window("app.trama")` opens a page that uses the variables and functions of the program.

## 9. Modules: browser, accounts and shared data

A module is a `.pz` with `!# module`. The app uses it with `!# connect "./notes.pz" in notes` and calls `notes.add("x")`.
There are two kinds, and what the file says decides which:

| | Part of the app | Daemon module |
|---|---|---|
| The file has | `!# permission files.read`, `files.write` or `computer`, or `!# export ... for` | None of that |
| Runs | In a window, inside the program; in the browser, on the server | In the daemon (`kintsugid`) |
| Use it for | Files and secrets of an app that also runs in the browser | Data that several programs share |
| Before using it | Browser: `kintsugictl module allow notes.pz` | `kintsugictl install main.pz` |

Rules for both:

- Export functions that do the whole work. The app cannot change the variables of a module.
- Values travel as JSON: no functions.

Rules of the first kind:

- Call it in an event, in `onroute`, in `onframe` or at the start, without `await`, and **keep the result in a variable**.
  Inside a component, `map` or `filter` it is a compile error.
- A `throw` of the module arrives at the `catch` of the app.

### An app for the browser

**The app runs where the person is; the module, where the data is.** In the browser, `fs`, `process`, `dbus`, `ffi` and
`terminal` do not exist in the app: they go in the module. Anyone can read the code of the app: no secrets there.

**`notes.pz`**

```js
!# module
!# export user, sign_up, log_in, log_out for everyone
!# export all, add for users
!# permission files.write "./data"
!# import "fs"
!# import "accounts"

function user() { return accounts.user(); }              // the name, or null
function sign_up(name, password) { accounts.create(name, password); return accounts.login(name, password); }
function log_in(name, password) { return accounts.login(name, password); }
function log_out() { return accounts.logout(); }

// The file of each person comes from accounts.user(), never from a name sent by the app.
function file() { return "./data/" + accounts.user() + ".json"; }
function all() { return fs.json(file()) ?? []; }
function add(text) {
    if (type(text) != "string" || text.trim() == "" || text.length > 200) { throw "Write from 1 to 200 characters"; }
    var notes = all();
    notes.push(text.trim());
    fs.write(file(), notes);
    return notes;
}
```

**`app.pz`**

```js
!# import "trama"
!# connect "./notes.pz" in notes

var state = {user: null, list: [], name: "", password: "", text: "", error: ""};

function attempt(work) {
    try { state.error = ""; work(); } catch (e) { state.error = e.message; }
}
function load() {
    state.user = notes.user();
    state.list = state.user == null ? [] : notes.all();
}
function log_in() {
    attempt(() => {
        if (!notes.log_in(state.name, state.password)) { throw "Wrong name or password"; }
        state.password = "";
        load();
    });
}
function sign_up() { attempt(() => { notes.sign_up(state.name, state.password); state.password = ""; load(); }); }
function log_out() { attempt(() => { notes.log_out(); load(); }); }
function add() { attempt(() => { state.list = notes.add(state.text); state.text = ""; }); }

function Enter() {
    return <column w-80 h-auto gap-3>
        <input bind={state.name} placeholder="Name" w-full/>
        <input type="password" bind={state.password} placeholder="Password" w-full onSubmit={log_in}/>
        <button w-full onClick={log_in}>Log in</button>
        <button w-full bg-surface onClick={sign_up}>Create an account</button>
    </column>;
}
function Notes() {
    return <column w-80 h-auto gap-3>
        <text text-xl>Notes of {state.user}</text>
        <input bind={state.text} placeholder="Write a note" w-full onSubmit={add}/>
        {state.list.map(n => <text text-base>{n}</text>)}
        <button w-auto bg-surface onClick={log_out}>Log out</button>
    </column>;
}
function App() {
    return <ui p-8 gap-3 center bg-canvas>
        {state.user == null ? <Enter/> : <Notes/>}
        {state.error != "" && <text text-base text-danger>{state.error}</text>}
    </ui>;
}
attempt(load);
trama.window(App, {title: "Notes", width: 480, height: 640});
```

**`site.pz`**

```js
!# export site
var site = {title: "Notes", public: true, pages: {"/": "app.pz"}};
```

```sh
kintsugictl app.pz                        # in a window
kintsugictl module allow notes.pz         # once: the user accepts the folders that it asks for
kintsugictl web app.pz --open             # in the browser, for you
kintsugictl web --site site.pz            # a web site
kintsugictl web app.pz --export folder    # static files, only for an app without modules
```

- `!# export f for everyone` or `for users` (who logged in) says who can call. A public site does not start without it.
- Hiding a button does not protect anything: check the data and the person in the module.
- The variables of a module are shared by all the visitors and are lost when it restarts: save to a file.
- `accounts.create` throws if the name is taken or the password does not have 8 to 200 characters.
- `!# permission computer` gives a module every plugin, without limits, and needs `kintsugictl web --computer`: only for yourself.
- `public: true` needs a proxy with HTTPS in front. All the details: `docs/web.md`.

### The daemon

A module without file permissions keeps its global variables between restarts, and every program sees the same ones:

**`modules/shared.pz`**

```js
!# module
!# export items, add, remove
var items = [];
function add(text) { items.push(text.trim()); return true; }
function remove(i) { items = items.filter((item, j) => j != i); }
```

Each `shared.items` asks the daemon for a copy: keep it in a variable.

A `.pz` without `!# app` or `!# module`, once installed, is a **service**: it starts with the daemon.

**`service.pz`**

```js
!# permission state.write "clock.minute"
!# import "daemon"
while (true) {
    daemon.write("clock.minute", date().minute);
    await wait(60);
}
```

Any program with `!# permission state.read "clock.*"` reads it with `daemon.read("clock.minute")`.

What runs in the daemon has no window, `fs`, `ffi` nor the plugins of section 10, and only the permissions that it declares.
Details: `docs/implementation/vm-demonio.md`.

## 10. Plugins

They are separate: `kintsugictl plugin` lists the installed ones. Import each one with `!# import "NAME"`. Those marked with
`await` do not block the window.

| Plugin | Main use |
|---|---|
| `http` | `await http.get(url, {headers, timeout})`, `http.post(url, to_json(x), {headers})`, `http.request(url, {method, body})`, `http.download(url, path)` → `{ok, status, headers, body, error}`. `http.query({q: "a b"})`. A server: `http.serve({port}, r => { http.respond(r, {body: "hi"}); })` |
| `process` | `await process.run(["git", "status"], {cwd, input, timeout})` → `{ok, code, output, errors, error}`. No shell: each argument is an item |
| `pick` | `await pick.file({title, types: [".png"]})` → `{id, name, size}` or `null`; `pick.files`; `await pick.text(f)`; `await pick.save("a.txt", text)`. Window and browser, there only from an event |
| `dbus` | `await dbus.call({bus, service, path, interface, method, args, signature})`, `dbus.get`, `dbus.set`, `await dbus.notify(title, body)`, `dbus.listen` |
| `terminal` | `terminal.open({command, cols, rows})`, `terminal.screen(t)` for `<text ansi font-mono>`, `terminal.key(t, e)` with the event of `onkey` |
| `learn` | `await learn.train(net, inputs, targets, {epochs})`, with a net of `!# import "neural" in neural`: `neural.create([2, 8, 1])`, `neural.run(net, inputs)` |
| `karakuri` | 2D games (below) |

**`game.pz`**

```js
!# import "trama"
!# import "karakuri"
var x = 200;
function update(dt) {                       // 120 times per second; dt in seconds
    if (karakuri.down("Left")) { x -= 200 * dt; }
    if (karakuri.down("Right")) { x += 200 * dt; }
    x = math.clamp(x, 10, 390);
}
function draw() { karakuri.circle(x, 150, 10, "#ffcc00"); }
function Hud() { return <ui p-4><text text-base>Arrows to move</text></ui>; }
karakuri.window(Hud, {title: "Game", width: 400, height: 300, background: "#101820", update: update, draw: draw});
```

Also: `pressed("Space")`, `mouse()`, `image("a.png")`, `pixels(["xx"], {x: "#ff0000"})`, `sprite(id, x, y, angle, scale)`,
`rect(x, y, w, h, color)`, `line`, `camera(x, y, zoom)`.

If the README of a plugin is not at hand, use `vm.functions` (section 6).

## 11. Install the app

**`installed/project.pz`**

```js
!# name "My tasks"
!# icon "./assets/logo.svg"
!# files "./assets"
!# dev "ask"
```

```sh
kintsugictl install main.pz     # asks for the password; adds it to the applications menu (needs !# app)
kintsugictl run my-tasks        # open it
kintsugictl remove my-tasks     # remove it, and its data in the daemon
```

- `!# files` lists what the app opens **while it runs** (images, `.trama`, data). The code and `!# charget` go in on their own.
- Reinstalling replaces that copy: what the user creates goes in `~/.local/share/APP/`.
- `!# icon` must exist (`.svg` or `.png`), or it is not installed.
- `!# dev "ask"` offers to reinstall when the files of the project changed.
- To update an app, run `install` again, without `remove`.

## 12. From error to fix

| What you see | Fix |
|---|---|
| `Syntax error near 'var'` or near `}` | The `;` of the line before is missing |
| `Syntax error near '+='` in an `onClick` | Braces: `() => { n += 1; }` |
| `the module fs is not imported` | `!# import "fs"` in that file |
| `'x' is not defined` | A typo, a function of JavaScript that does not exist, or a global without `var` at the top |
| `unknown tag`, `unknown attribute or utility` | Only what section 8 lists. `onclick` is `onClick` |
| `<text> only accepts text` | Put the styles on the `<text>`, or use a `<row onClick>` |
| `an object cannot be shown as a child` | Show a field: `{task.title}` |
| `bind needs a global variable or a field of an object` | `bind={x}` with a local variable or a prop: pass the object and use `bind={form.x}` |
| `<input> needs a bind to a declared variable` | Bind a global or a field of an object, not a local variable |
| `index 5 is outside the array` | `list[5] ?? null`, or look at `.length` before |
| `Arithmetic on types` | `number(text)` before calculating |
| `the module "fs" does not exist in the browser` | Move that part to a module (section 9) |
| `asks a module, and that cannot wait while drawing` | Call it in an event or at the start, and keep the result |
| A text is empty without an error | It was joined with `null`: `` `${x}` `` or `x ?? ""` |
| An item of a list fills the window | `h-auto` in that row |
| A button is as wide as the window | `w-auto` |
| The function does not change the global | Declare it at the top of the file with `var` |
| Works with `kintsugictl main.pz` but not installed | `!# files` is missing, or it writes next to the program |

More detail, in Spanish: `docs/lenguaje.md` (language), `docs/proyecto.md` (projects), `docs/web.md` (browser and server),
`docs/vm/` (plugins); in the Trama project, `README.md` and `bindings/kintsugi/README.md`. Real apps to read: kitFiles and
kitSettings, in `~/Desktop/KintsugiProjects/`.

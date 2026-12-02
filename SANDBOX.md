# The bot's sandbox

What LoreGameBot does with a script, as observed on the bot. Plain Node runs scripts the bot refuses, so check yours with `npm run sandbox`, which reproduces all of this (see the [README](README.md#development)).

## Running

- You upload a `.ts` file; the bot compiles it to CommonJS. The top-level `import` lines must be removed before uploading: compiled, they become `require` calls, and the bot fails with `require is not a function`. `npm run sandbox` removes them itself, with a warning for each.
- The grammY names you would import are there already, as globals (see [Globals](#globals)).
- The default export is called once, with a single argument: `api`.
- It must return a grammY `FormattedString`: plain strings are refused.
- When you upload it, the bot runs the script once on trial, with no arguments (`api.args.content` is empty).

## Limits

- **Time:** 5 s of work, then the bot answers `Script timeout (5s)`. A 4,950 ms busy loop passed, a 5,000 ms one did not. There are no timers, so the limit is on work, not on waiting.
- **Size:** a script of at most 3 MB (3,000,000 bytes, as the bot's message gives it), and an upload of at most 10 MB.
- **Result:** Telegram's limit of 4096 characters applies to the result's text.

## Globals

- `globalThis` reads `undefined`; `eval` is not a function; `Function` is not a constructor.
- Absent: `setTimeout` and the other timers, `queueMicrotask`, `fetch`, `URL`, `crypto`, `performance`, `TextEncoder`/`TextDecoder`, `atob`/`btoa`, `structuredClone`.
- Present:
    - the ECMAScript built-ins, complete: `Map` and `Set` (with the new set methods), `BigInt`, the typed arrays (`Float16Array` included), `Reflect`, `Promise`, `Date`, `RegExp`, `JSON` (without `JSON.rawJSON` and `JSON.isRawJSON`);
    - `Intl`, with full ICU;
    - `WebAssembly`;
    - `console`;
    - grammY's parse-mode names, as bare globals: `fmt`, `b`, `i`, `u`, `s`, `code`, `pre`, `spoiler`, `link`, `blockquote`, `expandableBlockquote`, `FormattedString`.
- The engine is Node 24 or later; the time zone is Europe/Rome. `npm run sandbox` gives the script the built-ins of the Node that runs it: use Node 24 or later to match the bot.

### Math

`Math` is a frozen plain object with only `abs`, `ceil`, `floor`, `max`, `min`, `pow`, `random`, `round`, `sqrt`, `E` and `PI`. There is no `imul`, `trunc`, `sign`, `log`, `exp`, `hypot`, nor any trigonometry. Stand-ins:

| Missing           | Use instead                                    |
| ----------------- | ---------------------------------------------- |
| `Math.exp(x)`     | `Math.pow(Math.E, x)`                          |
| powers            | `x ** y`                                       |
| `Math.trunc(n)`   | `n < 0 ? Math.ceil(n) : Math.floor(n)`         |
| `Math.imul(a, b)` | multiply in 16-bit halves (below)              |

```ts
function imul(a: number, b: number): number {
    const aHi = (a >>> 16) & 0xffff
    const aLo = a & 0xffff
    const bHi = (b >>> 16) & 0xffff
    const bLo = b & 0xffff
    return ((aLo * bLo) + (((aHi * bLo + aLo * bHi) << 16) >>> 0)) | 0
}
```

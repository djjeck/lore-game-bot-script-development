// `npm run sandbox`: tests an item's script from the command line, before it is uploaded.
// Usage: npm run sandbox -- [file] [args...] [options]; see --help

import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { parseRomeTime } from './rome-time.mjs'
import { LIMITS, TIME_ZONE, defaultApi, renderEntities, runFileInSandbox } from './sandbox.mjs'

const FACTIONS = ['Bene', 'Male', 'Neutrale']

const HELP = `Usage: npm run sandbox -- [file] [args...] [options]

Runs an item's script as the bot does, with args... as its arguments. The file is
src/script.ts by default.

Options:
  --item "<name>"            the item's name (${defaultApi.item.name})
  --user <username>          the player's username (${defaultApi.user.info.username})
  --faction <faction>        ${FACTIONS.join(', ')} (${defaultApi.user.faction.name})
  --at "<YYYY-MM-DD HH:MM>"  when the script's clock starts, in ${TIME_ZONE} time (now)
  --help                     show this help
  --                         what follows goes to the script, even if it starts with --`

// Only what starts with two dashes is an option: a script may take a -5. parseArgs would
// take it as options too, unless it is marked.
const MARK = '\0'
const mark = (word) => /^-[^-]/.test(word) ? MARK + word : word
const unmark = (word) => word?.replace(MARK, '')

/** The command line as the test's settings; throws an Error on a bad one */
export function parseOptions(argv) {
    const { values, positionals } = parseArgs({
        args: argv.map(mark),
        allowPositionals: true,
        options: {
            item: { type: 'string', default: defaultApi.item.name },
            user: { type: 'string', default: defaultApi.user.info.username },
            faction: { type: 'string', default: defaultApi.user.faction.name },
            at: { type: 'string' },
            help: { type: 'boolean', default: false },
        },
    })
    const [file = 'src/script.ts', ...args] = positionals.map(unmark)
    const username = unmark(values.user)
    const { faction } = values
    if (!FACTIONS.includes(faction)) throw new Error(`--faction is one of ${FACTIONS.join(', ')}, not "${unmark(faction)}"`)
    const { user } = defaultApi
    return {
        file,
        args,
        api: {
            ...defaultApi,
            item: { name: unmark(values.item) },
            user: {
                ...user,
                info: { ...user.info, username, fullName: `${username} [${faction[0]}${user.progression.level}]` },
                faction: { name: faction },
            },
        },
        at: values.at === undefined ? undefined : parseRomeTime(unmark(values.at)),
        help: values.help,
    }
}

function main(argv) {
    let options
    try {
        options = parseOptions(argv)
    } catch (error) {
        console.error(`${error.message}\nSee npm run sandbox -- --help`)
        process.exitCode = 1
        return
    }
    const { file, args, api, at, help } = options
    if (help) {
        console.log(HELP)
        return
    }
    try {
        const { result, warnings } = runFileInSandbox(file, { api, args, now: at })
        for (const warning of warnings) console.warn(`warning: ${warning}`)
        console.log(renderEntities(result.text, result.entities))
        console.log(`\nOK: ${result.text.length}/${LIMITS.textLength} characters, ${result.entities.length} entities`)
    } catch (error) {
        console.error(error.message)
        process.exitCode = 1
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    main(process.argv.slice(2))
}

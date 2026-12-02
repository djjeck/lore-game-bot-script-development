import { describe, it, expect } from 'vitest'
import script from '../script'
import { FormattedString } from '@grammyjs/parse-mode'
import { LoreScriptApi, LoreScriptUserNoCompany } from 'lore-game-bot-script-api'
import { LIMITS, runFileInSandbox } from '../../tools/sandbox.mjs'

const scriptFile = new URL('../script.ts', import.meta.url)

describe('script', () => {
    it('exports a default function', () => {
        expect(script).toBeDefined()
        expect(typeof script).toBe('function')
    })
    
    it('runs with no arguments', async () => {
        const api: LoreScriptApi = new LoreScriptApi({
            name: 'una moneta',
        }, 
        { 
            info: {
                username: 'username123',
                fullName: 'Mario Rossi',
                registeredAt: new Date(),
                bannedUntil: null,
                lastLoreAt: new Date()
            },
            progression: {
                level: 4,
                powerLevel: 10
            },
            faction: {
                name: 'Il Male 👿',
            },
            travel: {
                currentSeasonName: `L'inferno 🔥`,  
            },
            company: {
                name: 'la FRODE sviluppata della galassia',  
            }
        },
        {
            content: []
        })

        const result: FormattedString = await script(api)

        expect(result).toBeInstanceOf(FormattedString)
        expect(result.text).toBeDefined()
        expect(result.entities).toBeDefined()
    })

    it('runs with arguments', async () => {
        const api: LoreScriptApi = new LoreScriptApi({
            name: 'una moneta',
        }, 
        { 
            info: {
                username: 'username123',
                fullName: 'Mario Rossi',
                registeredAt: new Date(),
                bannedUntil: null,
                lastLoreAt: new Date()
            },
            progression: {
                level: 4,
                powerLevel: 10
            },
            faction: {
                name: 'Il Male 👿',
            },
            travel: {
                currentSeasonName: `L'inferno 🔥`,  
            },
            company: {
                name: 'la FRODE sviluppata della galassia',  
            }
        },
        {
            content: ['arg1', 'arg2']
        })

        const result: FormattedString = await script(api)

        expect(result).toBeInstanceOf(FormattedString)
        expect(result.text).toBeDefined()
        expect(result.entities).toBeDefined()
    })

    it('runs with undefined arguments', async () => {
        const api: LoreScriptApi = new LoreScriptApi({
            name: 'una moneta',
        }, 
        { 
            info: {
                username: 'username123',
                fullName: 'Mario Rossi',
                registeredAt: new Date(),
                bannedUntil: null,
                lastLoreAt: new Date()
            },
            progression: {
                level: 4,
                powerLevel: 10
            },
            faction: {
                name: 'Il Male 👿',
            },
            travel: {
                currentSeasonName: `L'inferno 🔥`,  
            },
            company: {
                name: 'la FRODE sviluppata della galassia',  
            }
        },
        {
            content: [undefined, undefined, undefined, undefined, undefined, undefined]
        })

        const result: FormattedString = await script(api)

        expect(result).toBeInstanceOf(FormattedString)
        expect(result.text).toBeDefined()
        expect(result.entities).toBeDefined()
    })

    it('runs for companyless user', async () => {
        const api: LoreScriptApi = new LoreScriptApi({
            name: 'una moneta',
        }, 
        { 
            info: {
                username: 'username123',
                fullName: 'Mario Rossi',
                registeredAt: new Date(),
                bannedUntil: null,
                lastLoreAt: new Date()
            },
            progression: {
                level: 4,
                powerLevel: 10
            },
            faction: {
                name: 'Il Male 👿',
            },
            travel: {
                currentSeasonName: `L'inferno 🔥`,  
            },
            company: new LoreScriptUserNoCompany()
        },
        {
            content: ['arg1', 'arg2']
        })
        
        const result: FormattedString = await script(api)

        expect(result).toBeInstanceOf(FormattedString)
        expect(result.text).toBeDefined()
        expect(result.entities).toBeDefined()
    })

    it('runs for banned user', async () => {
        const api: LoreScriptApi = new LoreScriptApi({
            name: 'una moneta',
        }, 
        { 
            info: {
                username: 'username123',
                fullName: 'Mario Rossi',
                registeredAt: new Date(),
                bannedUntil: new Date(),
                lastLoreAt: new Date()
            },
            progression: {
                level: 4,
                powerLevel: 10
            },
            faction: {
                name: 'Il Male 👿',
            },
            travel: {
                currentSeasonName: `L'inferno 🔥`,  
            },
            company: {
                name: 'la FRODE sviluppata della galassia',  
            }
        },
        {
            content: ['arg1', 'arg2']
        })

        const result: FormattedString = await script(api)

        expect(result).toBeInstanceOf(FormattedString)
        expect(result.text).toBeDefined()
        expect(result.entities).toBeDefined()
    })

    it('runs for user with no lore history', async () => {
        const api: LoreScriptApi = new LoreScriptApi({
            name: 'una moneta',
        }, 
        { 
            info: {
                username: 'username123',
                fullName: 'Mario Rossi',
                registeredAt: new Date(),
                bannedUntil: null,
                lastLoreAt: null
            },
            progression: {
                level: 4,
                powerLevel: 10
            },
            faction: {
                name: 'Il Male 👿',
            },
            travel: {
                currentSeasonName: `L'inferno 🔥`,  
            },
            company: {
                name: 'la FRODE sviluppata della galassia',  
            }
        },
        {
            content: ['arg1', 'arg2']
        })

        const result: FormattedString = await script(api)

        expect(result).toBeInstanceOf(FormattedString)
        expect(result.text).toBeDefined()
        expect(result.entities).toBeDefined()
    })
})

// Plain Node runs scripts the bot refuses: these run the script as the bot does (see SANDBOX.md)
describe("script in the bot's sandbox", () => {
    it('runs with no arguments', () => {
        const { result } = runFileInSandbox(scriptFile)

        expect(result).toBeInstanceOf(FormattedString)
        expect(result.text.length).toBeLessThanOrEqual(LIMITS.textLength)
    })

    it('runs with arguments', () => {
        const { result } = runFileInSandbox(scriptFile, { args: ['arg1', 'arg2'] })

        expect(result).toBeInstanceOf(FormattedString)
        expect(result.text).toContain('arg1, arg2')
        expect(result.text.length).toBeLessThanOrEqual(LIMITS.textLength)
    })
})

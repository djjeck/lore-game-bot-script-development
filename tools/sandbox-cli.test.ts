// The project has no Node types
// @ts-ignore
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
// @ts-ignore
import { spawnSync } from 'node:child_process'
// @ts-ignore
import { tmpdir } from 'node:os'
// @ts-ignore
import { join } from 'node:path'
// @ts-ignore
import { execPath } from 'node:process'
// @ts-ignore
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, it, expect } from 'vitest'
import { parseOptions } from './sandbox-cli.mjs'

describe('parseOptions', () => {
    it('has defaults for everything', () => {
        const { api, ...rest } = parseOptions([])

        expect(rest).toEqual({ file: 'src/script.ts', args: [], at: undefined, help: false })
        expect(api.user.info.fullName).toBe('alice [B5]')
    })

    it('keeps the full name consistent with the user and the faction', () => {
        const { api, at } = parseOptions(['x.ts', '--item', 'un dado', '--user', 'bob', '--faction', 'Neutrale', '--at', '2026-01-15 12:00'])

        expect(api.item.name).toBe('un dado')
        expect(api.user.info).toMatchObject({ username: 'bob', fullName: 'bob [N5]' })
        expect(api.user.faction.name).toBe('Neutrale')
        expect(at).toBe(Date.UTC(2026, 0, 15, 11))
    })

    it('leaves to the script what is no option', () => {
        expect(parseOptions(['x.ts', 'a b', '--user', 'bob', '-5', '-', 'c'])).toMatchObject({ file: 'x.ts', args: ['a b', '-5', '-', 'c'] })
        expect(parseOptions(['x.ts', '--', '--user', '-5'])).toMatchObject({ file: 'x.ts', args: ['--user', '-5'] })
        expect(parseOptions(['--item', '-x-']).api.item.name).toBe('-x-')
    })

    it('refuses bad options', () => {
        expect(() => parseOptions(['--colour'])).toThrow('--colour')
        expect(() => parseOptions(['--faction', 'Caos'])).toThrow('--faction is one of Bene, Male, Neutrale, not "Caos"')
        expect(() => parseOptions(['--at', 'noon'])).toThrow('not a time')
    })
})

describe('npm run sandbox', () => {
    let folder: string
    let script: string
    beforeAll(() => {
        folder = mkdtempSync(join(tmpdir(), 'sandbox-cli-test-'))
        script = join(folder, 'script.ts')
        writeFileSync(script, `export default async function (api: any) {
            const { item, user, args } = api
            if (args.content[0] === 'boom') throw new Error('boom')
            return fmt\`\${b}\${user.info.username}\${b} \${item.name} \${args.content.join('+')}\`
        }`)
    })
    afterAll(() => rmSync(folder, { recursive: true }))

    const run = (args: string[], options = {}) => spawnSync(
        execPath,
        [fileURLToPath(new URL('sandbox-cli.mjs', import.meta.url)), ...args],
        { encoding: 'utf8', ...options },
    )

    it('runs the script with the arguments and the options', () => {
        const { stdout, stderr, status } = run([script, 'uno', '-2', '--user', 'bob', '--item', 'un dado'])

        expect({ stdout, stderr, status }).toEqual({ stdout: '<bold>bob</bold> un dado uno+-2\n\nOK: 18/4096 characters, 1 entities\n', stderr: '', status: 0 })
    })

    it('exits 1 when the bot would refuse the script', () => {
        const { stdout, stderr, status } = run([script, 'boom'])

        expect({ stdout, stderr, status }).toEqual({ stdout: '', stderr: 'The script failed: Error: boom\n', status: 1 })
    })

    it('exits 1 on a bad option', () => {
        const { stderr, status } = run(['--faction', 'Caos'])

        expect(status).toBe(1)
        expect(stderr).toMatch(/^--faction is one of .*\nSee npm run sandbox -- --help\n$/)
    })
})

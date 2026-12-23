import { spawn } from 'node:child_process'

// Runs the Worker locally the way Cloudflare runs it, with room storage kept in dir between restarts.
export function devServer(port, dir, vars = {}) {
  const args = ['dev', '--port', String(port), '--ip', '127.0.0.1', '--persist-to', dir, '--show-interactive-dev-session=false']
  for (const [k, v] of Object.entries(vars)) args.push('--var', `${k}:${v}`)
  let proc
  return {
    async up() {
      proc = spawn('node_modules/.bin/wrangler', args, { detached: true, stdio: ['ignore', 'pipe', process.env.DEBUG ? 'inherit' : 'ignore'] })
      let out = ''
      await new Promise((ok, no) => {
        proc.stdout.on('data', d => { out += d; if (process.env.DEBUG) process.stdout.write(d); if (out.includes('Ready on')) ok() })
        proc.once('exit', c => no(new Error(`wrangler exited ${c}\n${out}`)))
      })
      for (let i = 0; i < 100; i++) {
        try { if ((await fetch(`http://127.0.0.1:${port}/healthz`)).ok) return } catch {}
        await new Promise(r => setTimeout(r, 100))
      }
      throw new Error('worker did not answer')
    },
    async down(signal = 'SIGTERM') {
      const gone = new Promise(r => proc.once('exit', r))
      try { process.kill(-proc.pid, signal) } catch {}
      await gone
    },
    get alive() { return proc?.exitCode === null && proc?.signalCode === null },
  }
}

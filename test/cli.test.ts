import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { tmpdir } from "node:os"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

const entry = fileURLToPath(new URL("../src/skills4me.ts", import.meta.url))

/** Checks that invalid arguments fail with the expected CLI diagnostic. */
function expectRejection(args: string[], message: RegExp) {
  const result = spawnSync(process.execPath, [entry, ...args], {
    cwd: tmpdir(),
    encoding: "utf8",
  })
  assert.equal(result.status, 1, JSON.stringify(args))
  assert.match(result.stderr, message)
}

void test("rejects empty or missing path values instead of treating them as omitted", () => {
  for (const args of [
    ["link", ""],
    ["adopt", "--to", ""],
    ["adopt", "--to="],
  ]) {
    expectRejection(args, /Expected a non-empty path/)
  }
  expectRejection(["adopt", "--to"], /Option '--to' requires a value/u)
})

void test("rejects --skills-dir for link and adopt", () => {
  for (const command of ["link", "adopt"]) {
    expectRejection(
      [command, "--skills-dir", "elsewhere"],
      /Unknown option: --skills-dir/u,
    )
  }
})

void test("rejects agent names that the skills CLI does not use", () => {
  for (const command of ["link", "detect", "adopt"]) {
    expectRejection(
      [command, "--agent", "claude"],
      /Invalid value for '--agent' or '-a': expected one of /u,
    )
  }
})

void test("rejects positionals that commands do not take", () => {
  for (const args of [
    ["link", "checkout", "extra"],
    ["detect", "extra"],
    ["adopt", "extra"],
  ]) {
    expectRejection(args, /Unexpected positional argument: extra/u)
  }
})

void test("rejects arguments after --", () => {
  expectRejection(["link", "--", "extra"], /Unexpected argument "extra"/u)
})

void test("does not take an option value as a command name", () => {
  expectRejection(["--to", "adopt"], /Unknown option: --to/u)
})

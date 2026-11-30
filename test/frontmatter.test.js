"use strict";

// Claude Desktop, claude.ai, and Cowork check a plugin's skills against the
// Agent Skills specification (https://agentskills.io/specification) and refuse
// a plugin whose SKILL.md frontmatter has a field the spec doesn't define.

const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

const skills = path.join(__dirname, "..", "skills");
const SPEC_FIELDS = ["name", "description", "license", "compatibility", "metadata", "allowed-tools"];

for (const folder of fs.readdirSync(skills)) {
  const file = path.join(skills, folder, "SKILL.md");
  if (!fs.existsSync(file)) continue;

  test(`${folder}/SKILL.md frontmatter follows the Agent Skills spec`, () => {
    const block = fs.readFileSync(file, "utf8").match(/^---\n([\s\S]*?)\n---\n/);
    assert.ok(block, "SKILL.md has no frontmatter");
    const frontmatter = block[1];

    for (const [, key] of frontmatter.matchAll(/^([^\s#:][^:]*):/gm)) {
      assert.ok(SPEC_FIELDS.includes(key), `${key} is not an Agent Skills field: move it under metadata or remove it`);
    }

    const name = (frontmatter.match(/^name: (.+)$/m) || [])[1];
    assert.strictEqual(name, folder, "name must match the skill's folder");
    assert.match(name, /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/, "name must be lowercase letters, numbers, and hyphens");
    assert.ok(name.length <= 64, "name must be 64 characters or fewer");

    const description = (frontmatter.match(/^description: (.+)$/m) || [])[1] || "";
    assert.ok(description.length > 0 && description.length <= 1024, "description must be 1 to 1024 characters");
  });
}

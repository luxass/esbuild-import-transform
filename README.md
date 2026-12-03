# esbuild-plugin-import-transform

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]

✨ Transform imports in esbuild

## 📦 Installation

```sh
npm install -D esbuild esbuild-plugin-import-transform
```

## 📚 Usage

Add this to your build file

```js
import { build } from "esbuild";
import importTransform from "esbuild-plugin-import-transform";

const yourConfig = {};

await build({
  ...yourConfig,
  plugins: [
    importTransform({
      "imported-module": "imported-module/dist/index.js",

      // This will transform all imports from "node:path" to "path-browserify"
      // when esbuilds platform is set to "browser"
      "node:path": {
        platform: "browser",
        to: "path-browserify",
      },

      "./locate": {
        text: 'export function locate() { return "found" }',
      },

      // will transform all imports from "./utils" to "./lib/utils2"
      "./utils": "./lib/utils2",
    }),
  ],
});
```

## Development

Use Node.js 24 LTS and the pnpm version pinned in `package.json`.
Run `pnpm install --frozen-lockfile` to install dependencies.

Run `pnpm lint` to check the code. Run `pnpm fmt:check` to check formatting.
Run `pnpm fmt` to fix formatting. Change dependency versions in the named catalogs in `pnpm-workspace.yaml`.
Run `pnpm install` to update the lockfile after a change.

## Releases

A trusted publisher lets a GitHub Actions workflow send a package to npm without an npm token.
Staging holds the package on npm until a maintainer approves it.

Before the first staged release:

1. In GitHub, allow `main` to deploy to the `npm-registry` environment.
2. In GitHub, set up `release-approval` to allow `main` and require a reviewer.
3. On npm, update the GitHub Actions trusted publisher for `esbuild-plugin-import-transform` with these values:

   | Field                | Value                                   |
   | -------------------- | --------------------------------------- |
   | Organization or user | `luxass`                                |
   | Repository           | `esbuild-import-transform`              |
   | Workflow filename    | `release.yaml` (replaces `release.yml`) |
   | Environment          | `npm-registry`                          |

4. Allow the trusted publisher to stage packages on npm.

Set an unpublished version in `package.json` and merge the change to `main`.
Run the Release workflow from `main`. Approve the staged version under Staged Packages on npm.
Then approve the `release-approval` job in GitHub Actions. The workflow creates the tag and GitHub release after npm serves the version.

## 📄 License

Published under [MIT License](./LICENSE).

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/esbuild-plugin-import-transform?style=flat&colorA=18181B&colorB=4169E1
[npm-version-href]: https://npmjs.com/package/esbuild-plugin-import-transform
[npm-downloads-src]: https://img.shields.io/npm/dm/esbuild-plugin-import-transform?style=flat&colorA=18181B&colorB=4169E1
[npm-downloads-href]: https://npmjs.com/package/esbuild-plugin-import-transform

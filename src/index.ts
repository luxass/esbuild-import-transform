import type { Platform, Plugin, PluginBuild } from "esbuild";

/** Replaces an import with source code. */
export interface TextTransform {
  platform?: Platform;
  text: string;
  to?: never;
}

/** Replaces an import path with another path. */
export interface ToTransform {
  platform?: Platform;
  to: string;
  text?: never;
}

/** Use either source code or a replacement path for one import. */
export type ImportTransform = TextTransform | ToTransform;

function transformer({
  build,
  from,
  to,
  text,
}: { build: PluginBuild; from: string } & ImportTransform) {
  // Preserve the syntax accepted by esbuild's filter when it reads the pattern source.
  // oxlint-disable-next-line eslint/require-unicode-regexp
  const filter = new RegExp(`^${from}$`);

  build.onResolve({ filter }, (args) => {
    // Return undefined to leave resolution to esbuild and keep callback returns consistent.
    // oxlint-disable-next-line unicorn/no-useless-undefined
    if (args.resolveDir === "") return undefined;

    if (text !== undefined) {
      return {
        path: args.path,
        namespace: "import-transform",
        pluginData: {
          resolveDir: args.resolveDir,
          name: from,
        },
      };
    }

    return build.resolve(args.path.replace(from, to), {
      kind: args.kind,
      resolveDir: args.resolveDir,
    });
  });

  build.onLoad({ filter, namespace: "import-transform" }, (args) => {
    if (text === undefined) {
      throw new Error("ImportTransformPlugin: `text` is required in onLoad");
    }

    const pluginData: unknown = args.pluginData;
    const resolveDir =
      typeof pluginData === "object" &&
      pluginData !== null &&
      "resolveDir" in pluginData &&
      typeof pluginData.resolveDir === "string"
        ? pluginData.resolveDir
        : undefined;

    return { contents: text, resolveDir };
  });
}

/** Creates an esbuild plugin that applies the given import transforms. */
function ImportTransformPlugin(modules?: Record<string, string | ImportTransform>): Plugin {
  return {
    name: "import-transform",
    setup(build) {
      for (const [mod, transform] of Object.entries(modules ?? {})) {
        if (typeof transform === "object") {
          const { platform, text, to } = transform;
          if (platform && build.initialOptions.platform !== platform) return;

          if (text != null && text !== "") {
            transformer({ build, from: mod, text });
          } else if (to != null && to !== "") {
            transformer({ build, from: mod, to });
          } else {
            throw new Error("ImportTransformPlugin: Either `text` or `to` is required");
          }
        } else if (typeof transform === "string") {
          transformer({
            build,
            from: mod,
            to: transform,
          });
        }
      }
    },
  };
}

export default ImportTransformPlugin;

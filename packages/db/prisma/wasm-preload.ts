import { plugin } from "bun";
import { readFileSync } from "node:fs";

plugin({
  name: "prisma-wasm-module",
  setup(build) {
    build.onLoad({ filter: /\.wasm\?module$/ }, (args) => {
      const cleanPath = args.path.replace(/\?module$/, "");
      const wasmBytes = new Uint8Array(readFileSync(cleanPath));
      const wasmModule = new WebAssembly.Module(wasmBytes);
      return {
        exports: { default: wasmModule },
        loader: "object",
      };
    });
  },
});

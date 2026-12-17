#!/usr/bin/env node
// Moved to tools/vendor/three.mjs on 16 December 2026 (plan row VL: every vendored file in one record,
// tools/vendor/README.md). This name still runs it, so the commands written before keep working:
//   node tools/three/vendor.mjs core <version> | addons <version> [--out <folder>] | --check   (= node tools/vendor/three.mjs ...)
import { main } from '../vendor/three.mjs';
main(process.argv.slice(2));

# three.js r187's add-ons for the studio (generated: never edit)

<!-- vendor.mjs:addons -->
The studio's add-ons on the second copy of three.js (three.js stage 1, plan row TJ; `tools/three/README.md`): the same
14 add-ons as `tools/studio/vendor/` (r128's, and r133's KTX2Loader and WorkerPool), taken from three.js r187's own
`examples/jsm` (`three@0.187.0`, its integrity recorded in `tools/three/README.md`) and each bundled by esbuild@0.25.12 into one plain
script in the shape `tools/studio/build.mjs` pastes: `( function () { ... THREE.X = X; } )();`. Written by
`node tools/three/vendor.mjs addons 0.187.0`, which writes this file too; never edit them here (`vendor.mjs --check` says
whether each is the one recorded below, and runs them all in a vm on `three-r187.min.js`).

What the bundle changes in three.js's text, and nothing else: an `import { ... } from 'three'` reads the same names from
the global `THREE` (`const { ... } = THREE;`); an import from a sibling add-on reads it from `THREE` (a class:
`THREE.<Name>`; SkeletonUtils' and NURBSUtils' functions: `THREE.<Name>.<fn>`, each set as one object, as r128's were),
so it is pasted after that sibling (the Reads column; SkeletonUtils therefore before GLTFLoader); r187's FBX loader's
`unzlibSync` is read from the `fflate` the build passes every part (the studio's own fflate 0.6.9,
`tools/studio/vendor/fflate.min.js`); `import.meta.url` (loaders/KTX2Loader.js: import.meta.url (2): the default transcoder address,
never used, as the studio sets its own path) becomes the page's address. The rest each needs is bundled inside it
(KTX2Loader: ktx-parse, zstddec and the two Display P3 names of `examples/jsm/math/ColorSpaces.js`; GLTFLoader:
`toTrianglesDrawMode` of `examples/jsm/utils/BufferGeometryUtils.js`).

The studio's own changes to three.js's text (`PATCHES` in `tools/three/vendor.mjs`, made before the bundle; each must
find its text exactly once, so a new three.js stops the run until it is carried over), each keeping r128's behaviour:
- `examples/jsm/loaders/FBXLoader.js`: a rotation key half a turn or more from the one before is kept: r187 steps through such a turn (interpolateRotations) but drops the key that ends it, so a take whose last key ends one comes out short (the studio's test figure: 1 s of its 2 s); r128's loader kept it.
- `examples/jsm/loaders/FBXLoader.js`: a Z-up file is not turned by the loader: r187 sets the scene's rotation to a quarter turn about x (over the root node's own); r128's loader turned nothing, and the studio turns such a file itself (CONV.fbxGuess, its up axis read from the file's bytes).

`tools/studio/build.mjs` pastes them into the parts `stories/studio-core187.js` (SkeletonUtils, GLTFLoader, WorkerPool,
KTX2Loader), `stories/studio-convert187.js` (the converter's) and `stories/studio-edit187.js` (TransformControls), which the
studio loads instead of r128's when `THREE.REVISION` is '187'.

| File | From | Bytes | SHA-256 | Reads |
| --- | --- | --- | --- | --- |
| `SkeletonUtils.js` | `examples/jsm/utils/SkeletonUtils.js` | 8,645 | `738b95efd27b948235de9bfc0c353cd0ea4672d29a26850a34c9749e5e9202a8` |  |
| `GLTFLoader.js` | `examples/jsm/loaders/GLTFLoader.js` | 106,469 | `d6a12dd99927b0571799dd5adb6910af03fe0702339cb31e555973aa25ae58e8` | `SkeletonUtils` |
| `WorkerPool.js` | `examples/jsm/utils/WorkerPool.js` | 2,835 | `0d6d7c5286606b7b32c877be5f05ef009e9ce7083724a8d8ab55dfeef476d641` |  |
| `KTX2Loader.js` | `examples/jsm/loaders/KTX2Loader.js` | 76,273 | `0b5148cc6894ffb303343765d962b2e9ca2003e92b957189ed90625175527c9d` | `WorkerPool` |
| `NURBSUtils.js` | `examples/jsm/curves/NURBSUtils.js` | 6,955 | `d31e31a205d9659912bf920fd791d8ae2ee3932207387ab9972c7ff10b75855c` |  |
| `NURBSCurve.js` | `examples/jsm/curves/NURBSCurve.js` | 3,575 | `0dbf221a142e900e3aab67dc85064b12c7b941e94f4657d2cd27add40124694e` | `NURBSUtils` |
| `TGALoader.js` | `examples/jsm/loaders/TGALoader.js` | 11,509 | `67a6afa149d451e99c85c19b5c0561ec93cd6062dc63b24083d724351db819ce` |  |
| `FBXLoader.js` | `examples/jsm/loaders/FBXLoader.js` | 101,475 | `c3cce922249320735ea0a3a42693a5dcd4c531a36c176d0b200495c861cc8d35` | `NURBSCurve` |
| `OBJLoader.js` | `examples/jsm/loaders/OBJLoader.js` | 20,065 | `48d9ba5980ffaa6eacd8bce20954a842a799bc710c8b0afcc43daf5e1cc9e97f` |  |
| `MTLLoader.js` | `examples/jsm/loaders/MTLLoader.js` | 10,165 | `be1d2674b12878225c9f4e356dee711badb59d500995bdf21f1e066e6dbeae65` |  |
| `PLYLoader.js` | `examples/jsm/loaders/PLYLoader.js` | 23,320 | `be933bd1d4a2559a5d2a90c902d6d1980807a21a715a69340946ac04eccb3b39` |  |
| `STLLoader.js` | `examples/jsm/loaders/STLLoader.js` | 8,538 | `24794ff4f40395ba1457b8331dbd957d46b6ecad4b1f1ce17316d5a131da22eb` |  |
| `GLTFExporter.js` | `examples/jsm/exporters/GLTFExporter.js` | 81,575 | `f01e9029bcf8ceb6a37e2d451990a1751c07d52bc55b96271df886cb78e0b2d8` |  |
| `TransformControls.js` | `examples/jsm/controls/TransformControls.js` | 45,373 | `9d71249a61ce6855b5f291e288a45cef6e2d6557de6a29d46676c7e2f4e94db5` |  |

## Licences

### three.js (MIT)

```
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

### ktx-parse

ktx-parse (Don McCurdy), bundled inside `KTX2Loader.js` from three.js's `examples/jsm/libs/ktx-parse.module.js`; its licence as `ktx-parse@1.1.0` on npm has it:

```
The MIT License (MIT)

Copyright (c) 2020 Don McCurdy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### zstddec

zstddec (Don McCurdy; its WebAssembly is Zstandard, under the BSD licence that follows the MIT one), bundled inside `KTX2Loader.js` from three.js's `examples/jsm/libs/zstddec.module.js`; its licence as `zstddec@0.2.0` on npm has it:

```
The MIT License (MIT)

Copyright (c) 2020 Don McCurdy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

***

BSD License

For Zstandard software

Copyright (c) 2016-present, Yann Collet, Facebook, Inc. All rights reserved.

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

 * Redistributions of source code must retain the above copyright notice, this
 list of conditions and the following disclaimer.

 * Redistributions in binary form must reproduce the above copyright notice,
 this list of conditions and the following disclaimer in the documentation
 and/or other materials provided with the distribution.

 * Neither the name Facebook nor the names of its contributors may be used to
 endorse or promote products derived from this software without specific
 prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

### fflate

fflate (Arjun Barrett): not bundled. r187's FBX loader imports fflate's `unzlibSync`; it takes the fflate `tools/studio/build.mjs` passes every part, the studio's own copy (`tools/studio/vendor/fflate.min.js`, 0.6.9); its licence as `fflate@0.6.9` on npm has it:

```
MIT License

Copyright (c) 2020 Arjun Barrett

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

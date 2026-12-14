// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(
      await WebAssembly.compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      AC: Function.prototype.call.bind(DataView.prototype.setInt16),
      AD: x0 => x0.height,
      AE: (x0,x1) => x0.observe(x1),
      AF: x0 => x0.wheelDeltaY,
      AG: x0 => x0.v8BreakIterator,
      AH: x0 => x0.selectionStart,
      AI: x0 => x0.content,
      AJ: (x0,x1) => x0.createObjectURL(x1),
      AK: (x0,x1,x2) => new ImageData(x0,x1,x2),
      AL: x0 => x0.read(),
      AM: (x0,x1) => x0.matchMedia(x1),
      AN: x0 => x0.click(),
      AO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      B: s => printToConsole(s),
      BB: b => !!b,
      BC: Function.prototype.call.bind(DataView.prototype.setUint16),
      BD: x0 => x0.width,
      BE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      BF: x0 => x0.wheelDeltaX,
      BG: () => globalThis.Intl,
      BH: x0 => x0.selectionEnd,
      BI: x0 => x0.document,
      BJ: x0 => x0.URL,
      BK: (x0,x1) => x0.getContext(x1),
      BL: x0 => x0.value,
      BM: x0 => x0.matches,
      BN: x0 => x0.remove(),
      BO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setUint8),
      CD: x0 => x0.screen,
      CE: x0 => new ResizeObserver(x0),
      CF: x0 => x0.key,
      CG: (x0,x1) => x0.segment(x1),
      CH: x0 => x0.selectionDirection,
      CI: (x0,x1) => x0.transferFromImageBitmap(x1),
      CJ: x0 => new Blob(x0),
      CK: (x0,x1) => new OffscreenCanvas(x0,x1),
      CL: x0 => x0.done,
      CM: x0 => globalThis.jsDisconnect(x0),
      CN: (o, a) => o + a,
      CO: (x0,x1) => { x0.onerror = x1 },
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.setInt8),
      DD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      DE: (x0,x1) => x0.getPropertyValue(x1),
      DF: x0 => x0.identifier,
      DG: x0 => x0.index,
      DH: x0 => x0.selectionStart,
      DI: (x0,x1) => x0.getContext(x1),
      DJ: x0 => x0.close(),
      DK: x0 => x0.allocationSize(),
      DL: x0 => x0.cancel(),
      DM: x0 => x0.storagePrefix,
      DN: x0 => x0.children,
      DO: (x0,x1) => { x0.onreading = x1 },
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: Function.prototype.call.bind(DataView.prototype.getInt8),
      ED: x0 => x0.tabIndex,
      EE: x0 => globalThis.parseFloat(x0),
      EF: x0 => x0.touches,
      EG: x0 => x0.next(),
      EH: x0 => x0.selectionEnd,
      EI: (x0,x1) => { x0.height = x1 },
      EJ: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      EK: (x0,x1) => x0.copyTo(x1),
      EL: x0 => x0.body,
      EM: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      EN: x0 => x0.body,
      EO: x0 => x0.z,
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      FD: (x0,x1) => x0.contains(x1),
      FE: (x0,x1) => x0.getComputedStyle(x1),
      FF: x0 => x0.pressure,
      FG: x0 => x0.value,
      FH: x0 => x0.keyCode,
      FI: (x0,x1) => { x0.width = x1 },
      FJ: (x0,x1) => x0.decode(x1),
      FK: (x0,x1) => x0.toDataURL(x1),
      FL: x0 => x0.headers,
      FM: (x0,x1) => x0.unregister(x1),
      FN: (x0,x1) => { x0.download = x1 },
      FO: x0 => x0.y,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.activeElement,
      GE: x0 => x0.documentElement,
      GF: x0 => x0.tiltY,
      GG: x0 => x0.done,
      GH: (x0,x1) => x0.scrollIntoView(x1),
      GI: x0 => x0.height,
      GJ: x0 => x0.displayHeight,
      GK: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      GL: x0 => x0.signal,
      GM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      GN: (x0,x1) => { x0.display = x1 },
      GO: x0 => x0.x,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.parentNode,
      HE: x0 => x0.computedStyleMap(),
      HF: x0 => x0.tiltX,
      HG: (o, m, a) => o[m].apply(o, a),
      HH: x0 => x0.multiViewEnabled,
      HI: x0 => x0.width,
      HJ: x0 => x0.displayWidth,
      HK: x0 => x0.format,
      HL: (x0,x1,x2,x3) => x0.slice(x1,x2,x3),
      HM: x0 => new FinalizationRegistry(x0),
      HN: x0 => x0.style,
      HO: x0 => x0.baseURI,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.tagName,
      IE: (x0,x1) => x0.get(x1),
      IF: x0 => x0.pointerType,
      IG: x0 => x0.iterator,
      IH: (x0,x1) => x0.replaceWith(x1),
      II: x0 => x0.rasterEndMilliseconds,
      IJ: x0 => x0.duration,
      IK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      IL: x0 => x0.type,
      IM: () => globalThis.FinalizationRegistry,
      IN: (x0,x1) => { x0.href = x1 },
      IO: x0 => x0.document,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.target,
      JE: (o, p) => p in o,
      JF: x0 => x0.pointerId,
      JG: () => globalThis.Symbol,
      JH: (x0,x1) => { x0.className = x1 },
      JI: x0 => x0.rasterStartMilliseconds,
      JJ: x0 => x0.image,
      JK: x0 => x0.innerHeight,
      JL: x0 => x0.blob(),
      JM: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      JN: x0 => ({url: x0}),
      JO: (x0,x1) => x0.querySelector(x1),
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientY,
      KE: (x0,x1) => { x0.textContent = x1 },
      KF: x0 => x0.getCoalescedEvents(),
      KG: (x0,x1) => new Intl.Segmenter(x0,x1),
      KH: (x0,x1) => { x0.name = x1 },
      KI: x0 => x0.imageBitmaps,
      KJ: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      KK: x0 => x0.outerHeight,
      KL: (x0,x1,x2) => x0.slice(x1,x2),
      KM: () => globalThis.document,
      KN: (x0,x1,x2) => ({files: x0,title: x1,text: x2}),
      KO: (x0,x1) => x0.removeChild(x1),
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      LD: x0 => x0.clientX,
      LE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LF: (x0,x1) => x0.getModifierState(x1),
      LG: x0 => x0.Segmenter,
      LH: (x0,x1) => { x0.placeholder = x1 },
      LI: x0 => x0.canvasKitMaximumSurfaces,
      LJ: x0 => new window.ImageDecoder(x0),
      LK: x0 => x0.screenLeft,
      LL: x0 => x0.arrayBuffer(),
      LM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LN: (x0,x1) => ({files: x0,text: x1}),
      LO: x0 => x0.firstChild,
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      MD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      ME: x0 => x0.matches,
      MF: s => s.trimLeft(),
      MG: x0 => x0.buffer,
      MH: (x0,x1) => { x0.name = x1 },
      MI: x0 => x0.debugSkipFontRetryDelay,
      MJ: x0 => x0.name,
      MK: x0 => x0.height,
      ML: (x0,x1) => x0.getRandomValues(x1),
      MM: (x0,x1,x2) => x0.addEventListener(x1,x2),
      MN: (x0,x1) => ({files: x0,title: x1}),
      MO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      N: o => String(o),
      NB: x0 => new Uint16Array(x0),
      NC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      ND: x0 => x0.getBoundingClientRect(),
      NE: (x0,x1) => x0.matchMedia(x1),
      NF: s => s.toUpperCase(),
      NG: x0 => x0.wasmMemory,
      NH: (x0,x1) => { x0.placeholder = x1 },
      NI: (x0,x1,x2) => x0.set(x1,x2),
      NJ: x0 => x0.repetitionCount,
      NK: x0 => x0.width,
      NL: () => globalThis.crypto,
      NM: x0 => x0.preventDefault(),
      NN: x0 => ({files: x0}),
      NO: x0 => x0.parentNode,
      O: o => o === undefined,
      OB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      OC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      OD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      OE: x0 => x0.matches,
      OF: x0 => x0.pop(),
      OG: () => globalThis.window._flutter_skwasmInstance,
      OH: (x0,x1) => { x0.action = x1 },
      OI: x0 => x0.fontFallbackBaseUrl,
      OJ: x0 => x0.frameCount,
      OK: x0 => x0.screen,
      OL: l => new DataView(new ArrayBuffer(l)),
      OM: (x0,x1) => x0.item(x1),
      ON: (x0,x1) => ({title: x0,text: x1}),
      OO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      P: (x0,x1) => x0.exec(x1),
      PB: x0 => new Int32Array(x0),
      PC: (x0,x1) => x0.querySelector(x1),
      PD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      PE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      PF: x0 => x0.flags,
      PG: () => new TextDecoder(),
      PH: (x0,x1) => { x0.method = x1 },
      PI: (handle) => clearInterval(handle),
      PJ: x0 => x0.selectedTrack,
      PK: () => globalThis.window,
      PL: x0 => globalThis.URL.createObjectURL(x0),
      PM: x0 => x0.name,
      PN: x0 => ({text: x0}),
      PO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      QC: (x0,x1) => x0.item(x1),
      QD: Date.now,
      QE: f => f.dartFunction,
      QF: (a, s) => a.join(s),
      QG: (d, digits) => d.toFixed(digits),
      QH: (x0,x1) => { x0.noValidate = x1 },
      QI: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      QJ: x0 => x0.completed,
      QK: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      QL: x0 => x0.read(),
      QM: x0 => x0.length,
      QN: () => ({}),
      QO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      R: o => o,
      RB: x0 => new Uint32Array(x0),
      RC: x0 => x0.length,
      RD: (handle) => clearTimeout(handle),
      RE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RF: (x0,x1) => x0.error(x1),
      RG: x0 => x0.maxHeight,
      RH: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      RI: () => Date.now(),
      RJ: x0 => x0.ready,
      RK: () => new FileReader(),
      RL: (x0,x1) => x0.getType(x1),
      RM: x0 => x0.files,
      RN: (x0,x1,x2) => new File(x0,x1,x2),
      RO: x0 => x0.files,
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: x0 => new Float32Array(x0),
      SC: (x0,x1) => x0.querySelectorAll(x1),
      SD: (x0,x1) => x0.closest(x1),
      SE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      SF: () => globalThis.console,
      SG: x0 => x0.maxWidth,
      SH: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      SI: (a, i) => a.splice(i, 1),
      SJ: x0 => x0.tracks,
      SK: (x0,x1) => x0.readAsArrayBuffer(x1),
      SL: x0 => x0.types,
      SM: x0 => x0.clipboardData,
      SN: (x0,x1) => { x0.type = x1 },
      SO: x0 => x0.target,
      T: o => o instanceof RegExp,
      TB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      TC: (x0,x1) => x0.getAttribute(x1),
      TD: x0 => x0.bottom,
      TE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      TF: s => s.trimRight(),
      TG: x0 => x0.minHeight,
      TH: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      TI: (a, l) => a.length = l,
      TJ: () => globalThis.window.ImageDecoder,
      TK: x0 => x0.result,
      TL: x0 => x0.clipboard,
      TM: x0 => x0.assetsDir,
      TN: x0 => x0.message,
      TO: (x0,x1) => { x0.accept = x1 },
      U: (string, times) => string.repeat(times),
      UB: x0 => new Float64Array(x0),
      UC: x0 => x0.remove(),
      UD: x0 => x0.top,
      UE: (o, i) => o[i],
      UF: x0 => x0.blur(),
      UG: x0 => x0.minWidth,
      UH: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      UI: a => a.pop(),
      UJ: x0 => x0.naturalHeight,
      UK: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      UL: x0 => new ClipboardItem(x0),
      UM: x0 => x0.baseURI,
      UN: x0 => x0.name,
      UO: (x0,x1) => { x0.multiple = x1 },
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.appendChild(x1),
      VD: x0 => x0.right,
      VE: o => o.length,
      VF: x0 => x0.button,
      VG: (x0,x1) => x0.removeProperty(x1),
      VH: x0 => x0.history,
      VI: (map, o) => map.get(o),
      VJ: x0 => x0.naturalWidth,
      VK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VL: (x0,x1) => x0.write(x1),
      VM: x0 => x0.routeUrlStrategy,
      VN: x0 => ({frequency: x0}),
      VO: (x0,x1) => { x0.draggable = x1 },
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new ArrayBuffer(x0),
      WC: (x0,x1) => x0.append(x1),
      WD: x0 => x0.left,
      WE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      WF: x0 => x0.innerHeight,
      WG: (x0,x1,x2) => x0.insertBefore(x1,x2),
      WH: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      WI: () => new WeakMap(),
      WJ: o => o.byteLength,
      WK: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      WL: (x0,x1) => x0.getItem(x1),
      WM: x0 => x0.hostElement,
      WN: x0 => new Gyroscope(x0),
      WO: (x0,x1) => { x0.type = x1 },
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      XC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      XD: x0 => x0.clientY,
      XE: x0 => x0.language,
      XF: x0 => x0.innerWidth,
      XG: x0 => x0.parentElement,
      XH: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      XI: x0 => new WeakRef(x0),
      XJ: (a, i) => a.splice(i, 1)[0],
      XK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      XL: x0 => x0.sessionStorage,
      XM: x0 => x0.location,
      XN: x0 => x0.start(),
      XO: x0 => globalThis.URL.revokeObjectURL(x0),
      Y: x0 => x0.unicode,
      YB: (x0,x1,x2) => new DataView(x0,x1,x2),
      YC: x0 => x0.style,
      YD: x0 => x0.clientX,
      YE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      YF: x0 => x0.height,
      YG: (x0,x1) => x0.removeAttribute(x1),
      YH: o => Object.keys(o),
      YI: x0 => x0.deref(),
      YJ: (x0,x1) => x0.append(x1),
      YK: () => new XMLHttpRequest(),
      YL: (a, i, v) => a.splice(i, 0, v),
      YM: (x0,x1) => x0.getModifierState(x1),
      YN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      YO: (x0,x1) => { x0.target = x1 },
      Z: x0 => x0.ignoreCase,
      ZB: (o, p) => o[p],
      ZC: x0 => x0.debugShowSemanticsNodes,
      ZD: x0 => x0.changedTouches,
      ZE: () => globalThis.window.FinalizationRegistry,
      ZF: x0 => x0.width,
      ZG: x0 => x0.id,
      ZH: x0 => x0.state,
      ZI: () => globalThis.WeakRef,
      ZJ: (x0,x1,x2) => x0.insertRule(x1,x2),
      ZK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      ZL: (x0,x1,x2) => x0.setItem(x1,x2),
      ZM: x0 => x0.metaKey,
      ZN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZO: x0 => x0.maxTouchPoints,
      a: x0 => x0.multiline,
      aB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      aC: (x0,x1) => x0.warn(x1),
      aD: x0 => x0.offsetY,
      aE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aF: x0 => x0.clientHeight,
      aG: (x0,x1) => x0.querySelectorAll(x1),
      aH: x0 => x0.state,
      aI: (map, o, v) => map.set(o, v),
      aJ: (x0,x1) => x0.add(x1),
      aK: x0 => x0.send(),
      aL: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      aM: x0 => x0.altKey,
      aN: (x0,x1) => { x0.onerror = x1 },
      aO: x0 => x0.hardwareConcurrency,
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      bC: x0 => x0.console,
      bD: x0 => x0.offsetX,
      bE: x0 => new window.FinalizationRegistry(x0),
      bF: x0 => x0.clientWidth,
      bG: x0 => x0.isConnected,
      bH: (x0,x1) => x0.go(x1),
      bI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      bJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bK: x0 => x0.type,
      bL: x0 => x0.webSocketEndpoint,
      bM: x0 => x0.ctrlKey,
      bN: x0 => x0.error,
      bO: x0 => x0.vendorSub,
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.byteOffset,
      cC: () => globalThis.window,
      cD: x0 => x0.type,
      cE: (x0,x1) => x0.unregister(x1),
      cF: (x0,x1) => { x0.content = x1 },
      cG: x0 => x0.offsetHeight,
      cH: x0 => x0.hash,
      cI: (a, s, e) => a.slice(s, e),
      cJ: x0 => x0.preventDefault(),
      cK: x0 => x0.response,
      cL: () => globalThis.flet,
      cM: x0 => x0.isComposing,
      cN: (x0,x1) => { x0.onreading = x1 },
      cO: x0 => x0.productSub,
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: o => o.buffer,
      dC: (o, c) => o instanceof c,
      dD: x0 => x0.maxTouchPoints,
      dE: (x0,x1) => x0.contains(x1),
      dF: (x0,x1) => { x0.name = x1 },
      dG: x0 => x0.offsetWidth,
      dH: x0 => x0.location,
      dI: x0 => x0.decode(),
      dJ: x0 => x0.createRange(),
      dK: (x0,x1) => { x0.responseType = x1 },
      dL: x0 => x0.protocol,
      dM: x0 => x0.code,
      dN: x0 => x0.z,
      dO: x0 => x0.product,
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: Function.prototype.call.bind(DataView.prototype.getUint8),
      eC: (x0,x1) => x0[x1],
      eD: x0 => x0.platform,
      eE: (s) => +s,
      eF: x0 => x0.head,
      eG: (x0,x1) => { x0.tabIndex = x1 },
      eH: x0 => x0.search,
      eI: (x0,x1) => { x0.src = x1 },
      eJ: (x0,x1) => x0.selectNode(x1),
      eK: x0 => x0.vendor,
      eL: (x0,x1,x2) => x0.close(x1,x2),
      eM: x0 => x0.repeat,
      eN: x0 => x0.y,
      eO: x0 => x0.platform,
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o) => new DataView(b, o),
      fC: x0 => x0.length,
      fD: x0 => x0.body,
      fE: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      fF: (x0,x1) => x0.removeChild(x1),
      fG: x0 => x0.stopPropagation(),
      fH: x0 => x0.pathname,
      fI: (x0,x1) => x0.createElement(x1),
      fJ: x0 => x0.getSelection(),
      fK: x0 => x0.navigator,
      fL: x0 => x0.close(),
      fM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fN: x0 => x0.x,
      fO: x0 => x0.languages,
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: (b, o, l) => new DataView(b, o, l),
      gC: (string, token) => string.split(token),
      gD: () => globalThis.document,
      gE: s => s.trim(),
      gF: x0 => x0.firstChild,
      gG: x0 => x0.value,
      gH: x0 => x0.click(),
      gI: () => globalThis.document,
      gJ: x0 => x0.removeAllRanges(),
      gK: x0 => new Blob(x0),
      gL: (x0,x1) => x0.send(x1),
      gM: x0 => globalThis.Wakelock.toggle(x0),
      gN: x0 => new Accelerometer(x0),
      gO: x0 => x0.language,
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      hC: o => o instanceof Array,
      hD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      hE: x0 => x0.classList,
      hF: x0 => x0.viewConstraints,
      hG: x0 => x0.disabled,
      hH: (x0,x1) => x0.getElementsByClassName(x1),
      hI: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      hJ: (x0,x1) => x0.addRange(x1),
      hK: x0 => ({type: x0}),
      hL: () => new Array(),
      hM: (x0,x1) => x0.appendChild(x1),
      hN: x0 => x0.start(),
      hO: x0 => x0.deviceMemory,
      i: x0 => new Promise(x0),
      iB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      iC: (a, i) => a[i],
      iD: x0 => x0.hasFocus(),
      iE: x0 => x0.preventDefault(),
      iF: x0 => x0.hostElement,
      iG: (x0,x1) => { x0.type = x1 },
      iH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      iI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iJ: () => globalThis.window,
      iK: (x0,x1) => new Blob(x0,x1),
      iL: (x0,x1) => new WebSocket(x0,x1),
      iM: x0 => x0.id,
      iN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iO: x0 => x0.appVersion,
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      jC: a => a.length,
      jD: x0 => x0.relatedTarget,
      jE: x0 => x0.parent,
      jF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jG: (x0,x1) => { x0.min = x1 },
      jH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      jI: (x0,x1,x2) => x0.addEventListener(x1,x2),
      jJ: (x0,x1) => { x0.innerText = x1 },
      jK: x0 => x0.size,
      jL: x0 => x0.reason,
      jM: (x0,x1) => x0.createElement(x1),
      jN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jO: x0 => x0.appName,
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: (t, s) => t.set(s),
      kC: (x0,x1) => x0.test(x1),
      kD: x0 => x0.shiftKey,
      kE: x0 => x0.timeStamp,
      kF: x0 => ({runApp: x0}),
      kG: (x0,x1) => { x0.max = x1 },
      kH: (x0,x1) => x0.dispatchEvent(x1),
      kI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kJ: x0 => x0.offsetY,
      kK: x0 => globalThis.fetch(x0),
      kL: x0 => x0.code,
      kM: (x0,x1) => { x0.id = x1 },
      kN: (x0,x1) => { x0.onerror = x1 },
      kO: x0 => x0.appCodeName,
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      lC: x0 => x0.userAgent,
      lD: (decoder, codeUnits) => decoder.decode(codeUnits),
      lE: (x0,x1) => x0.hasAttribute(x1),
      lF: () => typeof dartUseDateNowForTicks !== "undefined",
      lG: (x0,x1) => { x0.value = x1 },
      lH: (x0,x1) => x0.createEvent(x1),
      lI: x0 => x0.send(),
      lJ: x0 => x0.offsetX,
      lK: x0 => x0.arrayBuffer(),
      lL: (o, t) => typeof o === t,
      lM: (x0,x1) => { x0.src = x1 },
      lN: (x0,x1) => { x0.onreading = x1 },
      lO: x0 => x0.onLine,
      m: o => [o],
      mB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      mC: x0 => x0.navigator,
      mD: () => new TextDecoder("utf-8", {fatal: true}),
      mE: x0 => x0.buttons,
      mF: () => Date.now(),
      mG: (x0,x1) => { x0.disabled = x1 },
      mH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      mI: x0 => x0.status,
      mJ: x0 => x0.button,
      mK: x0 => x0.isActive,
      mL: x0 => x0.data,
      mM: (x0,x1) => { x0.async = x1 },
      mN: x0 => x0.z,
      mO: x0 => x0.level,
      n: (o0, o1) => [o0, o1],
      nB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      nC: Function.prototype.call.bind(String.prototype.toLowerCase),
      nD: () => new TextDecoder("utf-8", {fatal: false}),
      nE: x0 => x0.ctrlKey,
      nF: () => 1000 * performance.now(),
      nG: (x0,x1) => { x0.scrollTop = x1 },
      nH: x0 => x0.readText(),
      nI: x0 => x0.response,
      nJ: x0 => x0.classList,
      nK: x0 => x0.userActivation,
      nL: x0 => x0.readyState,
      nM: (x0,x1) => { x0.charset = x1 },
      nN: x0 => x0.y,
      nO: x0 => x0.getBattery(),
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: Function.prototype.call.bind(DataView.prototype.getUint32),
      oC: Object.is,
      oD: (a, i, v) => a[i] = v,
      oE: x0 => x0.y,
      oF: (x0,x1) => x0.requestAnimationFrame(x1),
      oG: (x0,x1) => { x0.scrollLeft = x1 },
      oH: x0 => x0.clipboard,
      oI: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      oJ: (x0,x1) => { x0.height = x1 },
      oK: x0 => x0.abort(),
      oL: (x0,x1) => { x0.binaryType = x1 },
      oM: (x0,x1) => { x0.type = x1 },
      oN: x0 => x0.x,
      oO: x0 => x0.charging,
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      pC: x0 => x0.vendor,
      pD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      pE: x0 => x0.x,
      pF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      pG: (x0,x1) => { x0.spellcheck = x1 },
      pH: (x0,x1) => x0.writeText(x1),
      pI: (x0,x1) => { x0.responseType = x1 },
      pJ: (x0,x1) => { x0.width = x1 },
      pK: () => new AbortController(),
      pL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      pM: (x0,x1) => x0.querySelector(x1),
      pN: x0 => new Magnetometer(x0),
      pO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: Function.prototype.call.bind(DataView.prototype.getInt32),
      qC: (x0,x1) => x0.createTextNode(x1),
      qD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      qE: x0 => x0.scrollTop,
      qF: x0 => x0.now(),
      qG: (x0,x1) => { x0.disabled = x1 },
      qH: x0 => x0.unlock(),
      qI: () => new XMLHttpRequest(),
      qJ: x0 => x0.style,
      qK: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      qL: (x0,x1,x2) => globalThis.jsConnect(x0,x1,x2),
      qM: x0 => x0.head,
      qN: x0 => x0.start(),
      qO: (x0,x1) => { x0.onchargingchange = x1 },
      r: (o, p) => o[p],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      rC: (x0,x1) => { x0.id = x1 },
      rD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      rE: x0 => x0.offsetTop,
      rF: x0 => x0.performance,
      rG: (x0,x1) => { x0.autocomplete = x1 },
      rH: (x0,x1) => x0.lock(x1),
      rI: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      rJ: x0 => x0.sheet,
      rK: (x0,x1) => globalThis.fetch(x0,x1),
      rL: (x0,x1) => globalThis.jsSend(x0,x1),
      rM: () => globalThis.Wakelock.enabled(),
      rN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rO: x0 => x0.length,
      s: () => globalThis,
      sB: o => o instanceof Uint16Array,
      sC: (x0,x1) => { x0.nonce = x1 },
      sD: x0 => x0.visibilityState,
      sE: x0 => x0.scrollLeft,
      sF: x0 => new Uint8Array(x0),
      sG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      sH: x0 => x0.orientation,
      sI: (x0,x1) => x0.revokeObjectURL(x1),
      sJ: x0 => x0.head,
      sK: (x0,x1) => x0.get(x1),
      sL: x0 => x0.pyodide,
      sM: x0 => x0.userAgent,
      sN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sO: x0 => x0.getReader(),
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: Function.prototype.call.bind(DataView.prototype.getUint16),
      tC: x0 => x0.nonce,
      tD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      tE: x0 => x0.offsetLeft,
      tF: (x0,x1,x2) => x0.slice(x1,x2),
      tG: (x0,x1) => { x0.value = x1 },
      tH: (x0,x1) => x0.querySelector(x1),
      tI: (x0,x1) => { x0.src = x1 },
      tJ: x0 => x0.nextSibling,
      tK: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      tL: (x0,x1) => { x0.pointerEvents = x1 },
      tM: x0 => x0.localStorage,
      tN: (x0,x1) => { x0.onerror = x1 },
      tO: x0 => x0.value,
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: o => o instanceof Int16Array,
      uC: () => globalThis.window.flutterConfiguration,
      uD: x0 => x0.disconnect(),
      uE: x0 => x0.offsetParent,
      uF: (x0,x1) => x0.decode(x1),
      uG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      uH: (x0,x1) => { x0.title = x1 },
      uI: (x0,x1,x2,x3,x4) => globalThis.createImageBitmap(x0,x1,x2,x3,x4),
      uJ: (x0,x1) => x0.debug(x1),
      uK: (x0,x1) => x0.forEach(x1),
      uL: x0 => x0.src,
      uM: (x0,x1) => x0.key(x1),
      uN: (x0,x1) => { x0.onreading = x1 },
      uO: x0 => x0.done,
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: Function.prototype.call.bind(DataView.prototype.getInt16),
      vC: (x0,x1) => x0.attachShadow(x1),
      vD: x0 => new Intl.Locale(x0),
      vE: (o, p, r) => o.replace(p, () => r),
      vF: (x0,x1) => x0.adoptText(x1),
      vG: (x0,x1) => x0.add(x1),
      vH: (x0,x1) => x0.vibrate(x1),
      vI: x0 => x0.naturalHeight,
      vJ: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      vK: x0 => x0.name,
      vL: (o, p) => p in o,
      vM: x0 => x0.length,
      vN: x0 => x0.z,
      vO: x0 => x0.read(),
      w: (l, r) => l === r,
      wB: o => o instanceof Uint8ClampedArray,
      wC: (x0,x1) => x0.createElement(x1),
      wD: x0 => x0.region,
      wE: (o, p, r) => o.replaceAll(p, () => r),
      wF: x0 => x0.first(),
      wG: x0 => x0.data,
      wH: x0 => x0.arrayBuffer(),
      wI: x0 => x0.naturalWidth,
      wJ: x0 => x0.arrayBuffer(),
      wK: x0 => x0.statusText,
      wL: x0 => x0.groups,
      wM: (x0,x1) => x0.removeItem(x1),
      wN: x0 => x0.y,
      wO: x0 => x0.body,
      x: x0 => x0.random(),
      xB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      xC: x0 => x0.scale,
      xD: x0 => x0.script,
      xE: x0 => x0.deltaMode,
      xF: x0 => x0.next(),
      xG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      xH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      xI: x0 => x0.decode(),
      xJ: (x0,x1) => { x0.height = x1 },
      xK: x0 => x0.url,
      xL: (a, l) => a.length = l,
      xM: (x0,x1) => x0.canShare(x1),
      xN: x0 => x0.x,
      xO: x0 => x0.assetBase,
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setInt32),
      yC: x0 => x0.visualViewport,
      yD: x0 => x0.language,
      yE: x0 => x0.deltaY,
      yF: x0 => x0.current(),
      yG: x0 => x0.value,
      yH: x0 => x0.status,
      yI: (x0,x1) => { x0.decoding = x1 },
      yJ: (x0,x1) => { x0.width = x1 },
      yK: x0 => x0.status,
      yL: x0 => x0.input,
      yM: (x0,x1) => x0.share(x1),
      yN: x0 => new LinearAccelerationSensor(x0),
      yO: x0 => x0.loader,
      z: (x0,x1) => x0.prepend(x1),
      zB: Function.prototype.call.bind(DataView.prototype.setUint32),
      zC: x0 => x0.devicePixelRatio,
      zD: x0 => x0.languages,
      zE: x0 => x0.deltaX,
      zF: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      zG: x0 => x0.selectionDirection,
      zH: (x0,x1) => x0.fetch(x1),
      zI: (x0,x1) => { x0.crossOrigin = x1 },
      zJ: x0 => x0.convertToBlob(),
      zK: x0 => x0.getReader(),
      zL: () => globalThis.window.navigator.userAgent,
      zM: x0 => x0.message,
      zN: x0 => x0.start(),
      zO: () => globalThis._flutter,

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      s: [
        "([ \r\n\t]+)|([!-\\[\\]-‧‪-퟿豈-￿][̀-ͯ]*|[\ud800-\udbff][\udc00-\udfff][̀-ͯ]*|\\\\verb\\*([^]).*?\\3|\\\\verb([^*a-zA-Z]).*?\\4|\\\\operatorname\\*|\\\\[a-zA-Z@]+[ \r\n\t]*|\\\\[^\ud800-\udfff])",
      ],
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    const jsStringPolyfill = {
      "charCodeAt": (s, i) => s.charCodeAt(i),
      "compare": (s1, s2) => {
        if (s1 < s2) return -1;
        if (s1 > s2) return 1;
        return 0;
      },
      "concat": (s1, s2) => s1 + s2,
      "equals": (s1, s2) => s1 === s2,
      "fromCharCode": (i) => String.fromCharCode(i),
      "length": (s) => s.length,
      "substring": (s, a, b) => s.substring(a, b),
      "fromCharCodeArray": (a, start, end) => {
        if (end <= start) return '';

        const read = dartInstance.exports.$wasmI16ArrayGet;
        let result = '';
        let index = start;
        const chunkLength = Math.min(end - index, 500);
        let array = new Array(chunkLength);
        while (index < end) {
          const newChunkLength = Math.min(end - index, 500);
          for (let i = 0; i < newChunkLength; i++) {
            array[i] = read(a, index++);
          }
          if (newChunkLength < chunkLength) {
            array = array.slice(0, newChunkLength);
          }
          result += String.fromCharCode(...array);
        }
        return result;
      },
      "intoCharCodeArray": (s, a, start) => {
        if (s === '') return 0;

        const write = dartInstance.exports.$wasmI16ArraySet;
        for (var i = 0; i < s.length; ++i) {
          write(a, start++, s.charCodeAt(i));
        }
        return s.length;
      },
      "test": (s) => typeof s == "string",
    };


    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
      "wasm:js-string": jsStringPolyfill,
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}

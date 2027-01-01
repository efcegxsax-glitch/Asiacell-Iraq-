// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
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
            AB: b => !!b,
      AC: Function.prototype.call.bind(DataView.prototype.setInt16),
      AD: x0 => x0.height,
      AE: x0 => x0.computedStyleMap(),
      AF: x0 => x0.clientX,
      AG: (x0,x1) => x0.adoptText(x1),
      AH: x0 => x0.maxWidth,
      AI: (a, i) => a.splice(i, 1)[0],
      AJ: x0 => x0.statusText,
      AK: x0 => x0.hasChildNodes(),
      AL: (x0,x1) => x0.setRemoteDescription(x1),
      AM: x0 => x0.groups,
      AN: x0 => x0.close(),
      AO: (x0,x1,x2,x3) => x0.createBuffer(x1,x2,x3),
      AP: x0 => x0.click(),
      AQ: (x0,x1) => x0.removeTrack(x1),
      AR: () => ({}),
      AS: x0 => x0.y,
      AT: (x0,x1) => x0.item(x1),
      AU: (x0,x1) => x0.speak(x1),
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint16),
      BD: x0 => x0.width,
      BE: (x0,x1) => x0.get(x1),
      BF: x0 => x0.changedTouches,
      BG: x0 => x0.first(),
      BH: x0 => x0.minHeight,
      BI: (a, i) => a.splice(i, 1),
      BJ: x0 => x0.url,
      BK: () => globalThis.document,
      BL: (x0,x1) => x0.createOffer(x1),
      BM: x0 => globalThis.akSocial(x0),
      BN: (x0,x1,x2) => x0.postMessage(x1,x2),
      BO: (x0,x1,x2) => x0.copyToChannel(x1,x2),
      BP: (o, a) => o + a,
      BQ: (x0,x1) => x0.warn(x1),
      BR: (x0,x1) => x0.applyConstraints(x1),
      BS: x0 => x0.x,
      BT: x0 => x0.length,
      BU: (x0,x1) => { x0.text = x1 },
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setUint8),
      CD: x0 => x0.screen,
      CE: (o, p) => p in o,
      CF: x0 => x0.key,
      CG: x0 => x0.next(),
      CH: x0 => x0.minWidth,
      CI: a => a.pop(),
      CJ: x0 => x0.status,
      CK: () => new MediaStream(),
      CL: x0 => x0.getStats(),
      CM: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      CN: x0 => x0.contentWindow,
      CO: x0 => globalThis.URL.revokeObjectURL(x0),
      CP: x0 => x0.children,
      CQ: () => globalThis.console,
      CR: (x0,x1) => { x0.whiteBalanceMode = x1 },
      CS: x0 => x0.bottomLeft,
      CT: x0 => x0.files,
      CU: () => new SpeechSynthesisUtterance(),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.setInt8),
      DD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      DE: (x0,x1) => { x0.textContent = x1 },
      DF: x0 => x0.identifier,
      DG: x0 => x0.current(),
      DH: (x0,x1) => x0.removeProperty(x1),
      DI: x0 => x0.naturalHeight,
      DJ: x0 => x0.getReader(),
      DK: x0 => x0.getVideoTracks(),
      DL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      DM: o => o.byteLength,
      DN: x0 => x0.firstElementChild,
      DO: (x0,x1,x2) => x0.insertBefore(x1,x2),
      DP: (x0,x1) => { x0.download = x1 },
      DQ: x0 => x0.createAnalyser(),
      DR: x0 => x0.whiteBalanceMode,
      DS: x0 => x0.bottomRight,
      DT: x0 => x0.target,
      DU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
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
      EE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EF: x0 => x0.touches,
      EG: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      EH: (x0,x1) => x0.add(x1),
      EI: x0 => x0.naturalWidth,
      EJ: x0 => x0.read(),
      EK: (x0,x1) => x0.addTrack(x1),
      EL: x0 => x0.type,
      EM: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      EN: (x0,x1) => { x0.allow = x1 },
      EO: x0 => x0.id,
      EP: (x0,x1) => { x0.href = x1 },
      EQ: (x0,x1) => { x0.smoothingTimeConstant = x1 },
      ER: (x0,x1) => { x0.exposureMode = x1 },
      ES: x0 => x0.topRight,
      ET: (x0,x1) => x0.replaceChildren(x1),
      EU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      FD: (x0,x1) => x0.contains(x1),
      FE: x0 => x0.matches,
      FF: x0 => x0.pressure,
      FG: x0 => x0.v8BreakIterator,
      FH: x0 => x0.data,
      FI: (x0,x1) => x0.createElement(x1),
      FJ: x0 => x0.value,
      FK: (x0,x1) => x0.append(x1),
      FL: x0 => x0.sdp,
      FM: x0 => x0.arrayBuffer(),
      FN: (x0,x1) => { x0.height = x1 },
      FO: x0 => x0.offsetHeight,
      FP: x0 => ({url: x0}),
      FQ: (x0,x1) => { x0.fftSize = x1 },
      FR: x0 => x0.exposureMode,
      FS: x0 => x0.topLeft,
      FT: (x0,x1) => { x0.accept = x1 },
      FU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.activeElement,
      GE: (x0,x1) => x0.matchMedia(x1),
      GF: x0 => x0.tiltY,
      GG: () => globalThis.Intl,
      GH: (x0,x1) => x0.removeAttribute(x1),
      GI: (x0,x1) => { x0.pointerEvents = x1 },
      GJ: x0 => x0.done,
      GK: (x0,x1) => { x0.top = x1 },
      GL: x0 => x0.remoteDescription,
      GM: (x0,x1) => x0.transferFromImageBitmap(x1),
      GN: (x0,x1) => { x0.width = x1 },
      GO: x0 => x0.offsetWidth,
      GP: (x0,x1,x2) => ({files: x0,title: x1,text: x2}),
      GQ: (x0,x1) => { x0.onerror = x1 },
      GR: (x0,x1) => { x0.focusMode = x1 },
      GS: x0 => x0.position,
      GT: (x0,x1) => { x0.multiple = x1 },
      GU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.parentNode,
      HE: x0 => x0.matches,
      HF: x0 => x0.tiltX,
      HG: (x0,x1) => x0.segment(x1),
      HH: (x0,x1) => { x0.value = x1 },
      HI: (x0,x1) => { x0.height = x1 },
      HJ: x0 => x0.cancel(),
      HK: (x0,x1) => { x0.left = x1 },
      HL: x0 => x0.localDescription,
      HM: x0 => x0.rasterEndMilliseconds,
      HN: (x0,x1) => { x0.border = x1 },
      HO: x0 => x0.stopPropagation(),
      HP: (x0,x1) => ({files: x0,text: x1}),
      HQ: x0 => x0.message,
      HR: x0 => x0.focusMode,
      HS: x0 => x0.isValid,
      HT: (x0,x1) => { x0.type = x1 },
      HU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.tagName,
      IE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      IF: x0 => x0.pointerType,
      IG: x0 => x0.index,
      IH: (x0,x1) => { x0.value = x1 },
      II: (x0,x1) => { x0.width = x1 },
      IJ: x0 => x0.body,
      IK: (x0,x1) => { x0.position = x1 },
      IL: (x0,x1) => x0.appendChild(x1),
      IM: x0 => x0.rasterStartMilliseconds,
      IN: (x0,x1) => { x0.src = x1 },
      IO: x0 => x0.disabled,
      IP: (x0,x1) => ({files: x0,title: x1}),
      IQ: (x0,x1) => { x0.onstop = x1 },
      IR: x0 => x0.enumerateDevices(),
      IS: (x0,x1,x2,x3) => ({formats: x0,tryHarder: x1,tryRotate: x2,tryInvert: x3}),
      IT: (x0,x1) => x0.getAttribute(x1),
      IU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.target,
      JE: f => f.dartFunction,
      JF: x0 => x0.pointerId,
      JG: x0 => x0.next(),
      JH: x0 => x0.value,
      JI: x0 => x0.style,
      JJ: x0 => x0.headers,
      JK: (x0,x1) => { x0.opacity = x1 },
      JL: x0 => x0.document,
      JM: x0 => x0.imageBitmaps,
      JN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      JO: (x0,x1) => { x0.min = x1 },
      JP: x0 => ({files: x0}),
      JQ: x0 => x0.arrayBuffer(),
      JR: x0 => x0.deviceId,
      JS: (x0,x1,x2) => ({tryHarder: x0,tryRotate: x1,tryInvert: x2}),
      JT: (x0,x1) => x0.debug(x1),
      JU: (x0,x1) => { x0.onboundary = x1 },
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientY,
      KE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KF: x0 => x0.getCoalescedEvents(),
      KG: x0 => x0.value,
      KH: x0 => x0.selectionDirection,
      KI: (x0,x1) => { x0.src = x1 },
      KJ: x0 => x0.signal,
      KK: (x0,x1) => { x0.pointerEvents = x1 },
      KL: (x0,x1,x2) => x0.setAttribute(x1,x2),
      KM: (x0,x1) => { x0.height = x1 },
      KN: x0 => x0.data,
      KO: (x0,x1) => { x0.max = x1 },
      KP: (x0,x1) => ({title: x0,text: x1}),
      KQ: x0 => x0.type,
      KR: x0 => x0.kind,
      KS: () => globalThis.ZXingWASM,
      KT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KU: (x0,x1) => { x0.onerror = x1 },
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      LD: x0 => x0.clientX,
      LE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      LF: s => s.trimLeft(),
      LG: x0 => x0.done,
      LH: x0 => x0.selectionStart,
      LI: () => globalThis.document,
      LJ: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      LK: (x0,x1) => { x0.transform = x1 },
      LL: x0 => x0.message,
      LM: (x0,x1) => { x0.width = x1 },
      LN: x0 => x0.source,
      LO: (x0,x1) => { x0.disabled = x1 },
      LP: x0 => ({text: x0}),
      LQ: x0 => x0.mimeType,
      LR: x0 => x0.facingMode,
      LS: (x0,x1) => { x0.height = x1 },
      LT: x0 => ({createScriptURL: x0}),
      LU: (x0,x1) => { x0.onresume = x1 },
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      MD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      ME: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      MF: s => s.toUpperCase(),
      MG: (o, m, a) => o[m].apply(o, a),
      MH: x0 => x0.selectionEnd,
      MI: x0 => x0.src,
      MJ: (x0,x1) => x0.getRandomValues(x1),
      MK: x0 => x0.style,
      ML: x0 => x0.code,
      MM: x0 => x0.convertToBlob(),
      MN: x0 => x0.size,
      MO: (x0,x1) => { x0.scrollLeft = x1 },
      MP: () => ({}),
      MQ: (x0,x1) => { x0.ondataavailable = x1 },
      MR: x0 => x0.mediaDevices,
      MS: (x0,x1) => { x0.width = x1 },
      MT: (x0,x1,x2) => x0.createPolicy(x1,x2),
      MU: (x0,x1) => { x0.onpause = x1 },
      N: o => String(o),
      NB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      NC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      ND: (x0,x1,x2) => x0.setAttribute(x1,x2),
      NE: (o, i) => o[i],
      NF: x0 => x0.pop(),
      NG: x0 => x0.iterator,
      NH: x0 => x0.value,
      NI: x0 => x0.close(),
      NJ: () => globalThis.crypto,
      NK: x0 => x0.body,
      NL: x0 => x0.error,
      NM: (x0,x1,x2) => new ImageData(x0,x1,x2),
      NN: (o, t) => typeof o === t,
      NO: (x0,x1) => { x0.spellcheck = x1 },
      NP: (x0,x1,x2) => new File(x0,x1,x2),
      NQ: x0 => x0.data,
      NR: () => globalThis.BarcodeDetector.getSupportedFormats(),
      NS: x0 => x0.height,
      NT: (x0,x1) => x0.createScriptURL(x1),
      NU: (x0,x1) => { x0.onend = x1 },
      O: o => o === undefined,
      OB: x0 => new Uint16Array(x0),
      OC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      OD: (x0,x1) => x0.closest(x1),
      OE: o => o.length,
      OF: x0 => x0.flags,
      OG: () => globalThis.Symbol,
      OH: x0 => x0.selectionDirection,
      OI: (o, p, v) => o[p] = v,
      OJ: l => new DataView(new ArrayBuffer(l)),
      OK: (x0,x1) => { x0.display = x1 },
      OL: x0 => x0.videoHeight,
      OM: (x0,x1) => x0.getContext(x1),
      ON: (x0,x1) => x0.replaceTrack(x1),
      OO: (x0,x1) => { x0.disabled = x1 },
      OP: (x0,x1) => { x0.type = x1 },
      OQ: x0 => x0.stream,
      OR: (x0,x1) => x0.call(x1),
      OS: x0 => x0.width,
      OT: (x0,x1) => { x0.nonce = x1 },
      OU: (x0,x1) => { x0.onstart = x1 },
      P: (x0,x1) => x0.exec(x1),
      PB: x0 => new Int32Array(x0),
      PC: (x0,x1) => x0.querySelector(x1),
      PD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      PE: o => {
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
      PF: (a, s) => a.join(s),
      PG: (x0,x1) => new Intl.Segmenter(x0,x1),
      PH: x0 => x0.selectionStart,
      PI: x0 => x0.height,
      PJ: x0 => new WeakRef(x0),
      PK: (x0,x1) => x0.createElement(x1),
      PL: x0 => x0.videoWidth,
      PM: (x0,x1) => new OffscreenCanvas(x0,x1),
      PN: x0 => x0.sender,
      PO: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      PP: (x0,x1) => x0.removeItem(x1),
      PQ: (x0,x1) => { x0.channelCount = x1 },
      PR: x0 => x0.reset,
      PS: x0 => ({willReadFrequently: x0}),
      PT: (x0,x1) => x0.querySelectorAll(x1),
      PU: x0 => x0.localService,
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      QC: (x0,x1) => x0.item(x1),
      QD: (handle) => clearTimeout(handle),
      QE: x0 => x0.language,
      QF: (x0,x1) => x0.error(x1),
      QG: x0 => x0.Segmenter,
      QH: x0 => x0.selectionEnd,
      QI: x0 => x0.width,
      QJ: x0 => x0.deref(),
      QK: (x0,x1) => { x0.autoplay = x1 },
      QL: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      QM: x0 => x0.allocationSize(),
      QN: (x0,x1) => { x0.direction = x1 },
      QO: x0 => x0.canvasKitMaximumSurfaces,
      QP: x0 => x0.localStorage,
      QQ: x0 => globalThis.MediaRecorder.isTypeSupported(x0),
      QR: x0 => x0.stopContinuousDecode,
      QS: (x0,x1,x2) => x0.getContext(x1,x2),
      QT: (x0,x1) => x0.item(x1),
      QU: x0 => x0.voice,
      R: o => o,
      RB: x0 => new Uint32Array(x0),
      RC: x0 => x0.length,
      RD: x0 => x0.maxTouchPoints,
      RE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      RF: () => globalThis.console,
      RG: x0 => x0.buffer,
      RH: (x0,x1) => { x0.name = x1 },
      RI: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      RJ: () => globalThis.WeakRef,
      RK: (x0,x1) => { x0.muted = x1 },
      RL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RM: (x0,x1) => x0.copyTo(x1),
      RN: x0 => x0.getTransceivers(),
      RO: x0 => x0.nextSibling,
      RP: (x0,x1) => x0.getItem(x1),
      RQ: x0 => x0.channelCount,
      RR: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      RS: () => new BarcodeDetector(),
      RT: x0 => x0.nonce,
      RU: x0 => x0.firstChild,
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: x0 => new Float32Array(x0),
      SC: (x0,x1) => x0.querySelectorAll(x1),
      SD: x0 => x0.platform,
      SE: () => globalThis.window.FinalizationRegistry,
      SF: s => s.trimRight(),
      SG: x0 => x0.wasmMemory,
      SH: (x0,x1) => { x0.placeholder = x1 },
      SI: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      SJ: (x0,x1) => { x0.enabled = x1 },
      SK: (x0,x1) => { x0.id = x1 },
      SL: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      SM: (x0,x1) => { x0.height = x1 },
      SN: (x0,x1,x2) => x0.addTransceiver(x1,x2),
      SO: (x0,x1) => x0.debug(x1),
      SP: (x0,x1) => x0.key(x1),
      SQ: x0 => x0.sampleRate,
      SR: (x0,x1,x2,x3) => x0.call(x1,x2,x3),
      SS: x0 => ({formats: x0}),
      ST: x0 => x0.length,
      SU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      T: o => o instanceof RegExp,
      TB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      TC: (x0,x1) => x0.getAttribute(x1),
      TD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      TE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TF: x0 => x0.blur(),
      TG: () => globalThis.window._flutter_skwasmInstance,
      TH: (x0,x1) => { x0.autocomplete = x1 },
      TI: (x0,x1) => x0.createImageBitmap(x1),
      TJ: x0 => x0.getAudioTracks(),
      TK: (x0,x1) => { x0.srcObject = x1 },
      TL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TM: (x0,x1) => { x0.width = x1 },
      TN: x0 => x0.close(),
      TO: x0 => x0.hostElement,
      TP: x0 => x0.length,
      TQ: x0 => ({sampleRate: x0}),
      TR: x0 => x0.text,
      TS: x0 => new BarcodeDetector(x0),
      TT: (x0,x1) => { x0.src = x1 },
      TU: x0 => x0.parentNode,
      U: (string, times) => string.repeat(times),
      UB: x0 => new Float64Array(x0),
      UC: x0 => x0.remove(),
      UD: Date.now,
      UE: x0 => new window.FinalizationRegistry(x0),
      UF: x0 => x0.button,
      UG: () => new TextDecoder(),
      UH: (x0,x1) => { x0.type = x1 },
      UI: x0 => new Blob(x0),
      UJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UK: x0 => x0.stop(),
      UL: (x0,x1) => { x0.controls = x1 },
      UM: (x0,x1) => x0.toDataURL(x1),
      UN: x0 => new EventSource(x0),
      UO: x0 => x0.location,
      UP: (x0,x1,x2) => x0.setItem(x1,x2),
      UQ: x0 => new AudioContext(x0),
      UR: x0 => x0.barcodeFormat,
      US: (x0,x1) => x0.detect(x1),
      UT: x0 => x0.trustedTypes,
      UU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.appendChild(x1),
      VD: (x0,x1) => x0.contains(x1),
      VE: (x0,x1) => x0.unregister(x1),
      VF: (x0,x1) => x0.prepend(x1),
      VG: (map, o, v) => map.set(o, v),
      VH: (x0,x1) => { x0.name = x1 },
      VI: x0 => x0.close(),
      VJ: (x0,x1,x2) => x0.addEventListener(x1,x2),
      VK: x0 => x0.close(),
      VL: (x0,x1,x2) => x0.addTrack(x1,x2),
      VM: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      VN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VO: (x0,x1) => x0.getModifierState(x1),
      VP: x0 => x0.message,
      VQ: x0 => x0.sampleRate,
      VR: x0 => x0.rawBytes,
      VS: x0 => x0.rawValue,
      VT: x0 => x0.trustedTypes,
      VU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new ArrayBuffer(x0),
      WC: (x0,x1) => x0.append(x1),
      WD: (decoder, codeUnits) => decoder.decode(codeUnits),
      WE: x0 => x0.preventDefault(),
      WF: x0 => x0.parentElement,
      WG: (map, o) => map.get(o),
      WH: (x0,x1) => { x0.placeholder = x1 },
      WI: x0 => x0.naturalHeight,
      WJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      WK: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      WL: x0 => x0.track,
      WM: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      WN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      WO: x0 => x0.metaKey,
      WP: x0 => x0.name,
      WQ: x0 => x0.getSettings(),
      WR: x0 => x0.y,
      WS: x0 => x0.format,
      WT: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      WU: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      XC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      XD: () => new TextDecoder("utf-8", {fatal: true}),
      XE: x0 => x0.parent,
      XF: x0 => x0.innerHeight,
      XG: () => new WeakMap(),
      XH: (x0,x1) => { x0.scrollTop = x1 },
      XI: x0 => x0.naturalWidth,
      XJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      XK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      XL: x0 => new RTCPeerConnection(x0),
      XM: (x0,x1) => x0.getContext(x1),
      XN: (x0,x1) => { x0.onerror = x1 },
      XO: x0 => x0.altKey,
      XP: x0 => ({frequency: x0}),
      XQ: x0 => x0.pause(),
      XR: x0 => x0.x,
      XS: x0 => x0.y,
      XT: x0 => { globalThis.onGoogleLibraryLoad = x0 },
      XU: (x0,x1) => { x0.draggable = x1 },
      Y: x0 => x0.unicode,
      YB: (x0,x1,x2) => new DataView(x0,x1,x2),
      YC: x0 => x0.style,
      YD: () => new TextDecoder("utf-8", {fatal: false}),
      YE: x0 => x0.timeStamp,
      YF: x0 => x0.innerWidth,
      YG: x0 => x0.debugSkipFontRetryDelay,
      YH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      YI: (x0,x1) => { x0.src = x1 },
      YJ: x0 => x0.muted,
      YK: x0 => x0.getSelectedCandidatePair(),
      YL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      YM: x0 => x0.format,
      YN: x0 => x0.readyState,
      YO: x0 => x0.ctrlKey,
      YP: x0 => new Accelerometer(x0),
      YQ: x0 => x0.state,
      YR: x0 => x0.resultPoints,
      YS: x0 => x0.x,
      YT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      YU: x0 => x0.extraAssets,
      Z: x0 => x0.ignoreCase,
      ZB: (o, p) => o[p],
      ZC: x0 => x0.debugShowSemanticsNodes,
      ZD: (a, i, v) => a[i] = v,
      ZE: (x0,x1) => x0.hasAttribute(x1),
      ZF: x0 => x0.height,
      ZG: x0 => x0.status,
      ZH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      ZI: x0 => x0.displayHeight,
      ZJ: x0 => x0.enabled,
      ZK: x0 => x0.remote,
      ZL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZM: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      ZN: x0 => x0.id,
      ZO: x0 => x0.isComposing,
      ZP: x0 => x0.start(),
      ZQ: (x0,x1) => x0.getFloatTimeDomainData(x1),
      ZR: x0 => x0.message,
      ZS: x0 => x0.cornerPoints,
      ZT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZU: x0 => x0.fontManifest,
      a: x0 => x0.multiline,
      aB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      aC: (x0,x1) => x0.warn(x1),
      aD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aE: x0 => x0.type,
      aF: x0 => x0.width,
      aG: (a, l) => a.length = l,
      aH: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      aI: x0 => x0.displayWidth,
      aJ: x0 => x0.label,
      aK: x0 => x0.local,
      aL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aM: x0 => x0.data,
      aN: (x0,x1) => { x0.srcdoc = x1 },
      aO: x0 => x0.code,
      aP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aQ: x0 => x0.fftSize,
      aR: x0 => x0.videoElement,
      aS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aT: (x0,x1,x2) => ({enableHighAccuracy: x0,timeout: x1,maximumAge: x2}),
      aU: x0 => x0.assetManifest,
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      bC: x0 => x0.console,
      bD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      bE: (x0,x1) => x0.getModifierState(x1),
      bF: x0 => x0.clientHeight,
      bG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      bH: x0 => x0.keyCode,
      bI: x0 => x0.duration,
      bJ: x0 => x0.kind,
      bK: x0 => x0.decode(),
      bL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bM: x0 => globalThis.URL.createObjectURL(x0),
      bN: (x0,x1) => { x0.referrerPolicy = x1 },
      bO: x0 => x0.repeat,
      bP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bR: x0 => x0.decodeContinuously,
      bS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bT: (x0,x1,x2,x3) => x0.getCurrentPosition(x1,x2,x3),
      bU: x0 => x0.buildConfig,
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.byteOffset,
      cC: () => globalThis.window,
      cD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cE: x0 => x0.buttons,
      cF: x0 => x0.clientWidth,
      cG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cH: (x0,x1) => x0.scrollIntoView(x1),
      cI: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      cJ: x0 => x0.id,
      cK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      cL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cM: x0 => new Blob(x0),
      cN: (x0,x1) => x0.append(x1),
      cO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cP: (x0,x1) => { x0.onerror = x1 },
      cQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cR: (x0,x1) => new ZXing.BrowserMultiFormatReader(x0,x1),
      cS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cT: x0 => x0.message,
      cU: x0 => x0.length,
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: o => o.buffer,
      dC: (o, c) => o instanceof c,
      dD: (s) => +s,
      dE: x0 => x0.ctrlKey,
      dF: x0 => x0.isConnected,
      dG: (x0,x1,x2) => x0.set(x1,x2),
      dH: x0 => x0.multiViewEnabled,
      dI: (x0,x1) => x0.decode(x1),
      dJ: () => new AudioContext(),
      dK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dM: x0 => ({type: x0}),
      dN: (x0,x1,x2) => x0.insertRule(x1,x2),
      dO: x0 => globalThis.Wakelock.toggle(x0),
      dP: x0 => x0.error,
      dQ: (x0,x1) => { x0.onmessage = x1 },
      dR: (x0,x1) => ({width: x0,height: x1}),
      dS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dT: x0 => x0.code,
      dU: x0 => x0.getReader(),
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: Function.prototype.call.bind(DataView.prototype.getUint8),
      eC: (x0,x1) => x0[x1],
      eD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      eE: x0 => x0.getBoundingClientRect(),
      eF: x0 => x0.head,
      eG: x0 => x0.arrayBuffer(),
      eH: (x0,x1) => x0.replaceWith(x1),
      eI: x0 => x0.image,
      eJ: x0 => x0.resume(),
      eK: (x0,x1,x2) => x0.addEventListener(x1,x2),
      eL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eM: (x0,x1) => new Blob(x0,x1),
      eN: (x0,x1) => x0.add(x1),
      eO: (x0,x1) => { x0.async = x1 },
      eP: (x0,x1) => { x0.onreading = x1 },
      eQ: x0 => x0.port,
      eR: (x0,x1,x2) => ({width: x0,height: x1,facingMode: x2}),
      eS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eT: x0 => x0.speed,
      eU: x0 => x0.value,
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o) => new DataView(b, o),
      fC: x0 => x0.length,
      fD: s => s.trim(),
      fE: x0 => x0.y,
      fF: (x0,x1) => { x0.content = x1 },
      fG: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      fH: (x0,x1) => { x0.className = x1 },
      fI: x0 => x0.close(),
      fJ: x0 => x0.createOscillator(),
      fK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fM: () => new FileReader(),
      fN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fO: (x0,x1) => { x0.charset = x1 },
      fP: x0 => x0.z,
      fQ: (x0,x1) => x0.addModule(x1),
      fR: x0 => x0.facingMode,
      fS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fT: x0 => x0.heading,
      fU: x0 => x0.done,
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: (b, o, l) => new DataView(b, o, l),
      gC: (string, token) => string.split(token),
      gD: x0 => x0.classList,
      gE: x0 => x0.x,
      gF: (x0,x1) => { x0.name = x1 },
      gG: (x0,x1) => x0.fetch(x1),
      gH: (x0,x1) => { x0.tabIndex = x1 },
      gI: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      gJ: x0 => x0.createGain(),
      gK: x0 => x0.send(),
      gL: x0 => x0.id,
      gM: (x0,x1) => x0.readAsArrayBuffer(x1),
      gN: x0 => x0.preventDefault(),
      gO: (x0,x1) => { x0.type = x1 },
      gP: x0 => x0.y,
      gQ: x0 => ({parameterData: x0}),
      gR: x0 => x0.height,
      gS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gT: x0 => x0.accuracy,
      gU: x0 => x0.read(),
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      hC: o => o instanceof Array,
      hD: x0 => x0.relatedTarget,
      hE: x0 => x0.top,
      hF: (x0,x1) => x0.removeChild(x1),
      hG: x0 => x0.fontFallbackBaseUrl,
      hH: (x0,x1) => { x0.action = x1 },
      hI: x0 => new window.ImageDecoder(x0),
      hJ: (x0,x1,x2) => x0.setValueAtTime(x1,x2),
      hK: x0 => x0.status,
      hL: x0 => x0.streams,
      hM: x0 => x0.result,
      hN: x0 => x0.createRange(),
      hO: (x0,x1) => x0.querySelector(x1),
      hP: x0 => x0.x,
      hQ: (x0,x1,x2) => new AudioWorkletNode(x0,x1,x2),
      hR: x0 => x0.width,
      hS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hT: x0 => x0.altitudeAccuracy,
      hU: x0 => x0.body,
      i: x0 => new Promise(x0),
      iB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      iC: (a, i) => a[i],
      iD: x0 => x0.hasFocus(),
      iE: x0 => x0.left,
      iF: x0 => x0.firstChild,
      iG: (handle) => clearInterval(handle),
      iH: (x0,x1) => { x0.method = x1 },
      iI: x0 => x0.name,
      iJ: (x0,x1,x2) => x0.linearRampToValueAtTime(x1,x2),
      iK: x0 => x0.response,
      iL: x0 => x0.transceiver,
      iM: () => new XMLHttpRequest(),
      iN: (x0,x1) => x0.selectNode(x1),
      iO: (x0,x1) => { x0.loop = x1 },
      iP: x0 => ({name: x0}),
      iQ: x0 => x0.audioWorklet,
      iR: x0 => x0.attachStreamToVideo,
      iS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iT: x0 => x0.altitude,
      iU: x0 => x0.assetBase,
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      jC: a => a.length,
      jD: x0 => x0.shiftKey,
      jE: x0 => x0.scrollTop,
      jF: x0 => x0.viewConstraints,
      jG: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      jH: (x0,x1) => { x0.noValidate = x1 },
      jI: x0 => x0.repetitionCount,
      jJ: (x0,x1) => x0.connect(x1),
      jK: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      jL: x0 => x0.receiver,
      jM: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      jN: x0 => x0.getSelection(),
      jO: (x0,x1) => { x0.src = x1 },
      jP: (x0,x1) => x0.query(x1),
      jQ: x0 => x0.suspend(),
      jR: () => new Map(),
      jS: (x0,x1) => { x0.preload = x1 },
      jT: x0 => x0.timestamp,
      jU: x0 => x0.loader,
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: (t, s) => t.set(s),
      kC: (x0,x1) => x0.test(x1),
      kD: x0 => x0.body,
      kE: x0 => x0.offsetTop,
      kF: x0 => x0.hostElement,
      kG: () => Date.now(),
      kH: x0 => x0.click(),
      kI: x0 => x0.frameCount,
      kJ: (x0,x1) => x0.start(x1),
      kK: (x0,x1) => { x0.responseType = x1 },
      kL: x0 => x0.track,
      kM: x0 => x0.send(),
      kN: x0 => x0.removeAllRanges(),
      kO: (x0,x1) => x0.start(x1),
      kP: x0 => ({audio: x0}),
      kQ: x0 => x0.getTracks(),
      kR: (x0,x1,x2) => x0.set(x1,x2),
      kS: x0 => x0.src,
      kT: x0 => x0.longitude,
      kU: () => globalThis._flutter,
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      lC: x0 => x0.userAgent,
      lD: x0 => x0.visibilityState,
      lE: x0 => x0.scrollLeft,
      lF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      lH: (x0,x1) => x0.getElementsByClassName(x1),
      lI: x0 => x0.selectedTrack,
      lJ: (x0,x1) => x0.stop(x1),
      lK: () => new XMLHttpRequest(),
      lL: x0 => x0.connectionState,
      lM: x0 => x0.type,
      lN: (x0,x1) => x0.addRange(x1),
      lO: (x0,x1) => x0.end(x1),
      lP: (o,s,v) => o[s] = v,
      lQ: x0 => x0.facingMode,
      lR: (x0,x1) => x0.querySelector(x1),
      lS: (x0,x1) => x0.setSinkId(x1),
      lT: x0 => x0.latitude,
      m: o => [o],
      mB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      mC: x0 => x0.navigator,
      mD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      mE: x0 => x0.offsetLeft,
      mF: x0 => ({runApp: x0}),
      mG: x0 => x0.history,
      mH: (x0,x1) => x0.dispatchEvent(x1),
      mI: x0 => x0.completed,
      mJ: (x0,x1) => x0.vibrate(x1),
      mK: (x0,x1) => ({type: x0,sdp: x1}),
      mL: x0 => x0.userAgent,
      mM: x0 => x0.response,
      mN: () => globalThis.window,
      mO: x0 => x0.length,
      mP: () => Symbol("jsBoxedDartObjectProperty"),
      mQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mT: x0 => x0.coords,
      n: (o0, o1) => [o0, o1],
      nB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      nC: Function.prototype.call.bind(String.prototype.toLowerCase),
      nD: x0 => x0.disconnect(),
      nE: x0 => x0.offsetParent,
      nF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      nG: x0 => x0.search,
      nH: (x0,x1) => x0.createEvent(x1),
      nI: x0 => x0.ready,
      nJ: x0 => x0.navigator,
      nK: (x0,x1) => x0.setLocalDescription(x1),
      nL: x0 => x0.signalingState,
      nM: (x0,x1) => { x0.responseType = x1 },
      nN: (x0,x1) => { x0.innerText = x1 },
      nO: x0 => x0.buffered,
      nP: x0 => x0.state,
      nQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nS: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      nT: x0 => x0.geolocation,
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: Function.prototype.call.bind(DataView.prototype.getUint32),
      oC: Object.is,
      oD: x0 => new Intl.Locale(x0),
      oE: x0 => x0.offsetY,
      oF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      oG: x0 => x0.location,
      oH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      oI: x0 => x0.tracks,
      oJ: () => globalThis.window,
      oK: (o, a) => o === a,
      oL: (x0,x1) => { x0.onicegatheringstatechange = x1 },
      oM: x0 => x0.vendor,
      oN: x0 => x0.offsetY,
      oO: x0 => x0.duration,
      oP: x0 => x0.permissions,
      oQ: (x0,x1) => { x0.onpause = x1 },
      oR: (x0,x1) => x0.removeChild(x1),
      oS: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      oT: x0 => x0.lang,
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      pC: x0 => x0.vendor,
      pD: x0 => x0.region,
      pE: x0 => x0.offsetX,
      pF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      pG: x0 => x0.pathname,
      pH: x0 => x0.readText(),
      pI: () => globalThis.window.ImageDecoder,
      pJ: x0 => x0.destination,
      pK: x0 => x0.getSenders(),
      pL: x0 => x0.iceGatheringState,
      pM: x0 => globalThis.akQrImage(x0),
      pN: x0 => x0.offsetX,
      pO: (x0,x1) => { x0.playsInline = x1 },
      pP: x0 => x0.stop(),
      pQ: (x0,x1) => { x0.onplay = x1 },
      pR: (x0,x1) => { x0.crossOrigin = x1 },
      pS: (x0,x1) => x0.getContext(x1),
      pT: x0 => x0.getVoices(),
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: Function.prototype.call.bind(DataView.prototype.getInt32),
      qC: (x0,x1) => x0.createTextNode(x1),
      qD: x0 => x0.script,
      qE: (o, p, r) => o.replace(p, () => r),
      qF: () => typeof dartUseDateNowForTicks !== "undefined",
      qG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      qH: x0 => x0.clipboard,
      qI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      qJ: x0 => x0.gain,
      qK: x0 => x0.transport,
      qL: x0 => x0.iceConnectionState,
      qM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qN: x0 => x0.button,
      qO: (x0,x1) => { x0.currentTime = x1 },
      qP: x0 => x0.createMediaStreamDestination(),
      qQ: (x0,x1) => { x0.transformOrigin = x1 },
      qR: (x0,x1) => { x0.lang = x1 },
      qS: x0 => x0.height,
      qT: () => globalThis.speechSynthesis,
      r: (o, p) => o[p],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      rC: (x0,x1) => { x0.id = x1 },
      rD: x0 => x0.language,
      rE: (o, p, r) => o.replaceAll(p, () => r),
      rF: () => Date.now(),
      rG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      rH: (x0,x1) => x0.writeText(x1),
      rI: (a, s, e) => a.slice(s, e),
      rJ: (x0,x1) => { x0.value = x1 },
      rK: x0 => x0.iceTransport,
      rL: x0 => x0.usernameFragment,
      rM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rN: x0 => x0.classList,
      rO: x0 => x0.currentTime,
      rP: (x0,x1,x2) => ({mimeType: x0,audioBitsPerSecond: x1,bitsPerSecond: x2}),
      rQ: (x0,x1) => { x0.objectFit = x1 },
      rR: (x0,x1) => { x0.defer = x1 },
      rS: x0 => x0.width,
      rT: (x0,x1) => { x0.pitch = x1 },
      s: () => globalThis,
      sB: o => o instanceof Uint16Array,
      sC: (x0,x1) => { x0.nonce = x1 },
      sD: x0 => x0.languages,
      sE: x0 => x0.deltaMode,
      sF: () => 1000 * performance.now(),
      sG: o => Object.keys(o),
      sH: x0 => x0.unlock(),
      sI: x0 => x0.abort(),
      sJ: x0 => x0.frequency,
      sK: x0 => x0.transport,
      sL: x0 => x0.sdpMLineIndex,
      sM: x0 => x0.head,
      sN: x0 => x0.sheet,
      sO: (x0,x1) => { x0.volume = x1 },
      sP: (x0,x1) => new MediaRecorder(x0,x1),
      sQ: x0 => x0.getSupportedConstraints(),
      sR: x0 => x0.stream,
      sS: (x0,x1) => { x0.src = x1 },
      sT: (x0,x1) => { x0.volume = x1 },
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: Function.prototype.call.bind(DataView.prototype.getUint16),
      tC: x0 => x0.nonce,
      tD: (x0,x1) => x0.observe(x1),
      tE: x0 => x0.deltaY,
      tF: (x0,x1) => x0.requestAnimationFrame(x1),
      tG: x0 => x0.state,
      tH: (x0,x1) => x0.lock(x1),
      tI: () => new AbortController(),
      tJ: (x0,x1) => { x0.type = x1 },
      tK: x0 => x0.sctp,
      tL: x0 => x0.sdpMid,
      tM: (x0,x1) => { x0.onerror = x1 },
      tN: x0 => x0.head,
      tO: (x0,x1) => { x0.playbackRate = x1 },
      tP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tQ: x0 => ({ideal: x0}),
      tR: x0 => x0.paused,
      tS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tT: (x0,x1) => { x0.rate = x1 },
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: o => o instanceof Int16Array,
      uC: () => globalThis.window.flutterConfiguration,
      uD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      uE: x0 => x0.deltaX,
      uF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uG: x0 => x0.hash,
      uH: x0 => x0.orientation,
      uI: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      uJ: x0 => x0.currentTime,
      uK: (x0,x1) => x0.createAnswer(x1),
      uL: x0 => x0.candidate,
      uM: (x0,x1) => { x0.onload = x1 },
      uN: x0 => x0.disconnect(),
      uO: x0 => x0.pause(),
      uP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uQ: (x0,x1,x2) => ({width: x0,height: x1,deviceId: x2}),
      uR: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      uS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uT: (x0,x1) => { x0.voice = x1 },
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: Function.prototype.call.bind(DataView.prototype.getInt16),
      vC: (x0,x1) => x0.attachShadow(x1),
      vD: x0 => new ResizeObserver(x0),
      vE: x0 => x0.wheelDeltaY,
      vF: x0 => x0.now(),
      vG: x0 => x0.state,
      vH: (x0,x1) => x0.querySelector(x1),
      vI: (x0,x1) => globalThis.fetch(x0,x1),
      vJ: x0 => x0.state,
      vK: x0 => x0.type,
      vL: x0 => x0.candidate,
      vM: (x0,x1) => { x0.src = x1 },
      vN: x0 => x0.stop(),
      vO: x0 => x0.play(),
      vP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vQ: x0 => ({video: x0}),
      vR: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      vS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vT: x0 => x0.name,
      w: (l, r) => l === r,
      wB: o => o instanceof Uint8ClampedArray,
      wC: (x0,x1) => x0.createElement(x1),
      wD: (x0,x1) => x0.getPropertyValue(x1),
      wE: x0 => x0.wheelDeltaX,
      wF: x0 => x0.performance,
      wG: (x0,x1) => x0.go(x1),
      wH: (x0,x1) => { x0.title = x1 },
      wI: (x0,x1) => x0.get(x1),
      wJ: (x0,x1) => x0.removeAttribute(x1),
      wK: x0 => x0.sdp,
      wL: (x0,x1) => x0.getUserMedia(x1),
      wM: () => globalThis.akQrImage,
      wN: x0 => x0.createBufferSource(),
      wO: x0 => x0.message,
      wP: (x0,x1) => x0.createMediaStreamSource(x1),
      wQ: (x0,x1) => ({width: x0,height: x1}),
      wR: (x0,x1,x2) => x0.readBarcodes(x1,x2),
      wS: (x0,x1) => { x0.oncancel = x1 },
      wT: (x0,x1) => { x0.lang = x1 },
      x: x0 => x0.random(),
      xB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      xC: x0 => x0.scale,
      xD: x0 => globalThis.parseFloat(x0),
      xE: x0 => x0.bottom,
      xF: x0 => new Uint8Array(x0),
      xG: (x0,x1) => x0.querySelectorAll(x1),
      xH: (x0,x1) => x0.vibrate(x1),
      xI: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      xJ: x0 => x0.load(),
      xK: (x0,x1,x2) => ({candidate: x0,sdpMid: x1,sdpMLineIndex: x2}),
      xL: (x0,x1) => ({video: x0,audio: x1}),
      xM: (a, l) => a.length = l,
      xN: x0 => x0.start(),
      xO: (x0,x1) => x0.canShare(x1),
      xP: (x0,x1) => x0.start(x1),
      xQ: (x0,x1,x2) => ({width: x0,height: x1,facingMode: x2}),
      xR: x0 => x0.text,
      xS: (x0,x1) => { x0.onchange = x1 },
      xT: x0 => x0.pause(),
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setInt32),
      yC: x0 => x0.visualViewport,
      yD: (x0,x1) => x0.getComputedStyle(x1),
      yE: x0 => x0.right,
      yF: (x0,x1,x2) => x0.slice(x1,x2),
      yG: (d, digits) => d.toFixed(digits),
      yH: x0 => x0.content,
      yI: (x0,x1) => x0.forEach(x1),
      yJ: x0 => x0.remove(),
      yK: (x0,x1) => x0.addIceCandidate(x1),
      yL: x0 => x0.mediaDevices,
      yM: (x0,x1,x2) => x0.exponentialRampToValueAtTime(x1,x2),
      yN: (x0,x1) => { x0.loop = x1 },
      yO: (x0,x1) => x0.share(x1),
      yP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      yQ: x0 => x0.deviceId,
      yR: x0 => x0.format,
      yS: x0 => x0.lastModified,
      yT: x0 => x0.cancel(),
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setUint32),
      zC: x0 => x0.devicePixelRatio,
      zD: x0 => x0.documentElement,
      zE: x0 => x0.clientY,
      zF: (x0,x1) => x0.decode(x1),
      zG: x0 => x0.maxHeight,
      zH: x0 => x0.document,
      zI: x0 => x0.name,
      zJ: (x0,x1) => x0.getElementById(x1),
      zK: (x0,x1) => ({type: x0,sdp: x1}),
      zL: (o, p) => p in o,
      zM: x0 => x0.start(),
      zN: (x0,x1) => { x0.buffer = x1 },
      zO: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      zP: (x0,x1) => { x0.onended = x1 },
      zQ: x0 => x0.getCapabilities(),
      zR: x0 => x0.bytes,
      zS: x0 => x0.name,
      zT: x0 => x0.resume(),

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
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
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

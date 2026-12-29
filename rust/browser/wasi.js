// Minimal WASI Preview 1 host for the single-threaded Rust library.
// Only the clock, random bytes, deployment URL and diagnostic log are exposed.
async function instantiateSite(url, base) {
  const utf8 = new TextEncoder();
  const decoder = new TextDecoder();
  const vars = utf8.encode('KOLUVU_PUBLIC_ORIGIN=' + base + '\0');
  let wasm;
  const mem = () => new DataView(wasm.memory.buffer);
  const bytes = (p, n) => new Uint8Array(wasm.memory.buffer, p, n);
  const wasi = {
    environ_sizes_get(count, len) {
      mem().setUint32(count, 1, true);
      mem().setUint32(len, vars.length, true);
      return 0;
    },
    environ_get(ptr, data) {
      mem().setUint32(ptr, data, true);
      bytes(data, vars.length).set(vars);
      return 0;
    },
    random_get(ptr, n) {
      for (let offset = 0; offset < n; offset += 65536)
        crypto.getRandomValues(bytes(ptr + offset, Math.min(65536, n - offset)));
      return 0;
    },
    clock_time_get(id, precision, ptr) {
      const ns = id === 0 ? BigInt(Date.now()) * 1000000n : BigInt(Math.round(performance.now() * 1e6));
      mem().setBigUint64(ptr, ns, true);
      return 0;
    },
    fd_write(fd, iov, n, written) {
      let message = '', count = 0;
      for (let i = 0; i < n; i++, iov += 8) {
        const size = mem().getUint32(iov + 4, true);
        message += decoder.decode(bytes(mem().getUint32(iov, true), size));
        count += size;
      }
      console.warn(message);
      mem().setUint32(written, count, true);
      return 0;
    },
    proc_exit(code) { throw new Error('Koluvu stopped with code ' + code); },
    fd_close: () => 8, fd_seek: () => 8, fd_fdstat_get: () => 8,
    fd_prestat_get: () => 8, fd_prestat_dir_name: () => 8,
    fd_read: () => 8, path_open: () => 76, path_filestat_get: () => 76,
    fd_filestat_get: () => 8, sched_yield: () => 0,
  };
  const response = await fetch(url);
  if (!response.ok) throw new Error('Cannot load the Rust application');
  const imports = { wasi_snapshot_preview1: wasi };
  const loaded = response.headers.get('content-type') === 'application/wasm'
    ? await WebAssembly.instantiateStreaming(response, imports)
    : await WebAssembly.instantiate(await response.arrayBuffer(), imports);
  wasm = loaded.instance.exports;
  wasm._initialize?.();
  return (op, input = new Uint8Array(), raw = false) => {
    if (!(input instanceof Uint8Array)) input = utf8.encode(JSON.stringify(input));
    const ptr = wasm.reserve(input.byteLength);
    bytes(ptr, input.byteLength).set(input);
    const size = wasm.invoke(op);
    if (size === 0) return raw ? new Uint8Array() : null;
    const output = bytes(wasm.output(), size);
    return raw ? output.slice() : JSON.parse(decoder.decode(output));
  };
}

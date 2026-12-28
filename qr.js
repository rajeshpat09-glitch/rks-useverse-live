/* ==========================================================
   RKS UseVerse — Compact Offline QR Code Generator (SVG)
   ISO/IEC 18004 Byte Mode, Error Correction Level L, V1–V4
   Zero external dependencies — works fully offline in PWA
   ========================================================== */
(() => {
  'use strict';

  // GF(256) exp/log tables with primitive polynomial 0x11d
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

  const rsGenerator = (deg) => {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  };

  const rsEncode = (data, ecCount) => {
    const gen = rsGenerator(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  };

  // Level L single-block versions 1–6 (up to 134 bytes!)
  const VERSIONS = [
    null,
    { ver: 1, size: 21, dataCW: 19, ecCW: 7, align: [] },
    { ver: 2, size: 25, dataCW: 34, ecCW: 10, align: [6, 18] },
    { ver: 3, size: 29, dataCW: 55, ecCW: 15, align: [6, 22] },
    { ver: 4, size: 33, dataCW: 80, ecCW: 20, align: [6, 26] },
    { ver: 5, size: 37, dataCW: 108, ecCW: 26, align: [6, 30] },
    { ver: 6, size: 41, dataCW: 136, ecCW: 18, blocks: 2, align: [6, 34] }
  ];

  // 15-bit BCH format info for EC level L (01) and mask 0..7, XORed with 0x5412
  const FORMAT_L = [
    0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976
  ];

  const MASK_FN = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
  ];

  const utf8Bytes = (str) => new TextEncoder().encode(str);

  const pickVersion = (len) => {
    for (let v = 1; v <= 5; v++) {
      // Byte mode: 4 bits mode + 8 bits length + 8*len data bits
      if (len <= VERSIONS[v].dataCW - 2) return VERSIONS[v];
    }
    return null;
  };

  const buildCodewords = (bytes, spec) => {
    const bits = [];
    const pushBits = (val, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, 8);
    for (const b of bytes) pushBits(b, 8);

    const maxBits = spec.dataCW * 8;
    pushBits(0, Math.min(4, maxBits - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      data.push(byte);
    }
    const pads = [0xec, 0x11];
    let p = 0;
    while (data.length < spec.dataCW) {
      data.push(pads[p++ & 1]);
    }
    const dataArr = new Uint8Array(data);
    const ec = rsEncode(dataArr, spec.ecCW);
    const full = new Uint8Array(spec.dataCW + spec.ecCW);
    full.set(dataArr, 0);
    full.set(ec, spec.dataCW);
    return full;
  };

  const makeMatrix = (spec, codewords, maskIdx) => {
    const n = spec.size;
    const mat = Array.from({ length: n }, () => new Int8Array(n)); // 0=empty, 1=white, 2=black
    const fixed = Array.from({ length: n }, () => new Uint8Array(n));

    const setMod = (r, c, dark, isFixed = true) => {
      if (r < 0 || c < 0 || r >= n || c >= n) return;
      mat[r][c] = dark ? 2 : 1;
      if (isFixed) fixed[r][c] = 1;
    };

    // Finder patterns + separators
    const finder = (row, col) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const dark =
            inBox &&
            (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
          setMod(row + r, col + c, dark);
        }
      }
    };
    finder(0, 0);
    finder(0, n - 7);
    finder(n - 7, 0);

    // Alignment patterns (skip corners occupied by finders)
    if (spec.align.length) {
      for (const r0 of spec.align) {
        for (const c0 of spec.align) {
          if (fixed[r0][c0]) continue;
          for (let r = -2; r <= 2; r++) {
            for (let c = -2; c <= 2; c++) {
              const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
              setMod(r0 + r, c0 + c, dark);
            }
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < n - 8; i++) {
      const dark = i % 2 === 0;
      if (!fixed[6][i]) setMod(6, i, dark);
      if (!fixed[i][6]) setMod(i, 6, dark);
    }

    // Dark module
    setMod(4 * spec.ver + 9, 8, true);

    // Reserve format info areas
    for (let i = 0; i < 9; i++) {
      if (!fixed[8][i]) fixed[8][i] = 1;
      if (!fixed[i][8]) fixed[i][8] = 1;
    }
    for (let i = 0; i < 8; i++) {
      fixed[8][n - 1 - i] = 1;
      fixed[n - 1 - i][8] = 1;
    }

    // Place data bits in zig-zag columns
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    const fn = MASK_FN[maskIdx];
    let up = true;
    for (let col = n - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let i = 0; i < n; i++) {
        const r = up ? n - 1 - i : i;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (fixed[r][c]) continue;
          let dark = false;
          if (bitIdx < totalBits) {
            dark = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
          }
          bitIdx++;
          if (fn(r, c)) dark = !dark;
          mat[r][c] = dark ? 2 : 1;
        }
      }
      up = !up;
    }

    // Write format info (ISO/IEC 18004: bit 0 = LSB, bit 14 = MSB)
    const fmt = FORMAT_L[maskIdx];
    for (let i = 0; i < 15; i++) {
      const dark = ((fmt >>> i) & 1) === 1;
      // Vertical strip: top-left (bits 0..6) & bottom-left (bits 7..14? No: bottom-left is 0..6 LSB-at-bottom, top-right is 7..14!)
      if (i < 6) setMod(i, 8, dark);
      else if (i === 6) setMod(7, 8, dark);
      else if (i === 7) setMod(8, 8, dark);
      else if (i === 8) setMod(8, 7, dark);
      else setMod(8, 14 - i, dark);

      // Copy 2 (ISO/IEC 18004 Fig 19): bits 0..7 top-right (8,n-1..8,n-8), bits 8..14 bottom-left (n-7,8..n-1,8)
      if (i < 8) setMod(8, n - 1 - i, dark);
      else setMod(n - 15 + i, 8, dark);
    }

    return mat;
  };

  const penaltyScore = (mat) => {
    const n = mat.length;
    let score = 0;
    // Runs of 5+
    for (let r = 0; r < n; r++) {
      let run = 1;
      for (let c = 1; c < n; c++) {
        if (mat[r][c] === mat[r][c - 1]) run++;
        else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let c = 0; c < n; c++) {
      let run = 1;
      for (let r = 1; r < n; r++) {
        if (mat[r][c] === mat[r - 1][c]) run++;
        else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    // 2x2 blocks
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = mat[r][c];
        if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) score += 3;
      }
    }
    // Balance
    let dark = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (mat[r][c] === 2) dark++;
    const pct = (dark * 100) / (n * n);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  };

  const generateSVG = (text, size = 160) => {
    const raw = String(text || '').trim();
    if (!raw) throw new Error('Enter text or a URL to generate a QR code.');
    const bytes = utf8Bytes(raw);
    const spec = pickVersion(bytes.length);
    if (!spec) throw new Error('Text too long (max 106 characters for offline QR).');

    const codewords = buildCodewords(bytes, spec);
    let bestMat = null;
    let bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const mat = makeMatrix(spec, codewords, m);
      const sc = penaltyScore(mat);
      if (sc < bestScore) {
        bestScore = sc;
        bestMat = mat;
      }
    }

    const n = spec.size;
    const quiet = 4;
    const view = n + quiet * 2;
    let paths = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (bestMat[r][c] === 2) {
          paths += `M${c + quiet},${r + quiet}h1v1h-1z`;
        }
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${view} ${view}" width="${size}" height="${size}" shape-rendering="crispEdges" role="img" aria-label="QR Code">
      <rect width="${view}" height="${view}" fill="#ffffff" rx="1"/>
      <path d="${paths}" fill="#090d24"/>
    </svg>`;
  };

  window.RksQR = { generateSVG };
})();

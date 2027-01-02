(() => {
  // [site] the music, the model and the fonts are files in public/arena (the demo carried them inside itself).
  /**
  * @license
  * Copyright 2010-2025 Three.js Authors
  * SPDX-License-Identifier: MIT
  */
  var dE = 0, Zc = 1, RE = 2;
  var Lc = 1, GA = 2, Mn = 3, vi = 0, Xe = 1, ii = 2, Zn = 0, Cs = 1, wa = 2, bc = 3, jc = 4, UE = 5, is = 100, CE = 101, kE = 102, yE = 103, QE = 104, YE = 200, qE = 201, BE = 202, GE = 203, oA = 204, rA = 205, KE = 206, fE = 207, WE = 208, DE = 209, VE = 210, xE = 211, wE = 212, FE = 213, TE = 214, KA = 0, fA = 1, WA = 2, ks = 3, DA = 4, VA = 5, xA = 6, wA = 7, FA = 0, NE = 1, JE = 2, Ln = 0, ZE = 1, LE = 2, bE = 3, jE = 4, zE = 5, OE = 6, vE = 7, qc = "attached", XE = "detached", zc = 300, Ns = 301, Js = 302, TA = 303, NA = 304, ir = 306, pn = 1e3, ln = 1001, Ua = 1002, je = 1003, JA = 1004;
  var Zs = 1005;
  var ze = 1006, Fa = 1007;
  var tn = 1008;
  var en = 1009, Oc = 1010, vc = 1011, Ta = 1012, ZA = 1013, as = 1014, xi = 1015, Na = 1016, LA = 1017, bA = 1018, Ja = 1020, Xc = 35902, Hc = 35899, Pc = 1021, _c = 1022, qi = 1023, Ca = 1026, Za = 1027, La = 1028, jA = 1029, $c = 1030, zA = 1031;
  var OA = 1033, nr = 33776, sr = 33777, ar = 33778, or = 33779, vA = 35840, XA = 35841, HA = 35842, PA = 35843, _A = 36196, $A = 37492, tl = 37496, el = 37808, il = 37809, nl = 37810, sl = 37811, al = 37812, ol = 37813, rl = 37814, Al = 37815, ll = 37816, cl = 37817, hl = 37818, pl = 37819, El = 37820, ml = 37821, gl = 36492, ul = 36494, Ml = 36495, Sl = 36283, Il = 36284, dl = 36285, Rl = 36286;
  var ys = 2300, Qs = 2301, aA = 2302, Bc = 2400, Gc = 2401, Kc = 2402, HE = 2500;
  var th = 0, rr = 1, ba = 2, PE = 3200, _E = 3201;
  var Ul = 0, $E = 1, bn = "", We = "srgb", Oe = "srgb-linear", Io = "linear", ue = "srgb";
  var Us = 7680;
  var fc = 519, tm = 512, em = 513, im = 514, eh = 515, nm = 516, sm = 517, am = 518, om = 519, AA = 35044;
  var ih = "300 es", Oi = 2e3, Ro = 2001;
  var Dn = class {
    addEventListener(t, e) {
      this._listeners === void 0 && (this._listeners = {});
      let i = this._listeners;
      i[t] === void 0 && (i[t] = []), i[t].indexOf(e) === -1 && i[t].push(e);
    }
    hasEventListener(t, e) {
      let i = this._listeners;
      return i === void 0 ? false : i[t] !== void 0 && i[t].indexOf(e) !== -1;
    }
    removeEventListener(t, e) {
      let i = this._listeners;
      if (i === void 0) return;
      let s = i[t];
      if (s !== void 0) {
        let a = s.indexOf(e);
        a !== -1 && s.splice(a, 1);
      }
    }
    dispatchEvent(t) {
      let e = this._listeners;
      if (e === void 0) return;
      let i = e[t.type];
      if (i !== void 0) {
        t.target = this;
        let s = i.slice(0);
        for (let a = 0, o = s.length; a < o; a++) s[a].call(this, t);
        t.target = null;
      }
    }
  }, _e = ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "0a", "0b", "0c", "0d", "0e", "0f", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "1a", "1b", "1c", "1d", "1e", "1f", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "2a", "2b", "2c", "2d", "2e", "2f", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "3a", "3b", "3c", "3d", "3e", "3f", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "4a", "4b", "4c", "4d", "4e", "4f", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "5a", "5b", "5c", "5d", "5e", "5f", "60", "61", "62", "63", "64", "65", "66", "67", "68", "69", "6a", "6b", "6c", "6d", "6e", "6f", "70", "71", "72", "73", "74", "75", "76", "77", "78", "79", "7a", "7b", "7c", "7d", "7e", "7f", "80", "81", "82", "83", "84", "85", "86", "87", "88", "89", "8a", "8b", "8c", "8d", "8e", "8f", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99", "9a", "9b", "9c", "9d", "9e", "9f", "a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "aa", "ab", "ac", "ad", "ae", "af", "b0", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9", "ba", "bb", "bc", "bd", "be", "bf", "c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "ca", "cb", "cc", "cd", "ce", "cf", "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9", "da", "db", "dc", "dd", "de", "df", "e0", "e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "ea", "eb", "ec", "ed", "ee", "ef", "f0", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "fa", "fb", "fc", "fd", "fe", "ff"], fp = 1234567, go = Math.PI / 180, Ys = 180 / Math.PI;
  function Vi() {
    let n = Math.random() * 4294967295 | 0, t = Math.random() * 4294967295 | 0, e = Math.random() * 4294967295 | 0, i = Math.random() * 4294967295 | 0;
    return (_e[n & 255] + _e[n >> 8 & 255] + _e[n >> 16 & 255] + _e[n >> 24 & 255] + "-" + _e[t & 255] + _e[t >> 8 & 255] + "-" + _e[t >> 16 & 15 | 64] + _e[t >> 24 & 255] + "-" + _e[e & 63 | 128] + _e[e >> 8 & 255] + "-" + _e[e >> 16 & 255] + _e[e >> 24 & 255] + _e[i & 255] + _e[i >> 8 & 255] + _e[i >> 16 & 255] + _e[i >> 24 & 255]).toLowerCase();
  }
  function ie(n, t, e) {
    return Math.max(t, Math.min(e, n));
  }
  function nh(n, t) {
    return (n % t + t) % t;
  }
  function Og(n, t, e, i, s) {
    return i + (n - t) * (s - i) / (e - t);
  }
  function vg(n, t, e) {
    return n !== t ? (e - n) / (t - n) : 0;
  }
  function uo(n, t, e) {
    return (1 - e) * n + e * t;
  }
  function Xg(n, t, e, i) {
    return uo(n, t, 1 - Math.exp(-e * i));
  }
  function Hg(n, t = 1) {
    return t - Math.abs(nh(n, t * 2) - t);
  }
  function Pg(n, t, e) {
    return n <= t ? 0 : n >= e ? 1 : (n = (n - t) / (e - t), n * n * (3 - 2 * n));
  }
  function _g(n, t, e) {
    return n <= t ? 0 : n >= e ? 1 : (n = (n - t) / (e - t), n * n * n * (n * (n * 6 - 15) + 10));
  }
  function $g(n, t) {
    return n + Math.floor(Math.random() * (t - n + 1));
  }
  function tu(n, t) {
    return n + Math.random() * (t - n);
  }
  function eu(n) {
    return n * (0.5 - Math.random());
  }
  function iu(n) {
    n !== void 0 && (fp = n);
    let t = fp += 1831565813;
    return t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  function nu(n) {
    return n * go;
  }
  function su(n) {
    return n * Ys;
  }
  function au(n) {
    return (n & n - 1) === 0 && n !== 0;
  }
  function ou(n) {
    return Math.pow(2, Math.ceil(Math.log(n) / Math.LN2));
  }
  function ru(n) {
    return Math.pow(2, Math.floor(Math.log(n) / Math.LN2));
  }
  function Au(n, t, e, i, s) {
    let a = Math.cos, o = Math.sin, r = a(e / 2), A = o(e / 2), l = a((t + i) / 2), c = o((t + i) / 2), h = a((t - i) / 2), p = o((t - i) / 2), E = a((i - t) / 2), u = o((i - t) / 2);
    switch (s) {
      case "XYX":
        n.set(r * c, A * h, A * p, r * l);
        break;
      case "YZY":
        n.set(A * p, r * c, A * h, r * l);
        break;
      case "ZXZ":
        n.set(A * h, A * p, r * c, r * l);
        break;
      case "XZX":
        n.set(r * c, A * u, A * E, r * l);
        break;
      case "YXY":
        n.set(A * E, r * c, A * u, r * l);
        break;
      case "ZYZ":
        n.set(A * u, A * E, r * c, r * l);
        break;
      default:
        console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: " + s);
    }
  }
  function ji(n, t) {
    switch (t.constructor) {
      case Float32Array:
        return n;
      case Uint32Array:
        return n / 4294967295;
      case Uint16Array:
        return n / 65535;
      case Uint8Array:
        return n / 255;
      case Int32Array:
        return Math.max(n / 2147483647, -1);
      case Int16Array:
        return Math.max(n / 32767, -1);
      case Int8Array:
        return Math.max(n / 127, -1);
      default:
        throw new Error("Invalid component type.");
    }
  }
  function ge(n, t) {
    switch (t.constructor) {
      case Float32Array:
        return n;
      case Uint32Array:
        return Math.round(n * 4294967295);
      case Uint16Array:
        return Math.round(n * 65535);
      case Uint8Array:
        return Math.round(n * 255);
      case Int32Array:
        return Math.round(n * 2147483647);
      case Int16Array:
        return Math.round(n * 32767);
      case Int8Array:
        return Math.round(n * 127);
      default:
        throw new Error("Invalid component type.");
    }
  }
  var jn = { DEG2RAD: go, RAD2DEG: Ys, generateUUID: Vi, clamp: ie, euclideanModulo: nh, mapLinear: Og, inverseLerp: vg, lerp: uo, damp: Xg, pingpong: Hg, smoothstep: Pg, smootherstep: _g, randInt: $g, randFloat: tu, randFloatSpread: eu, seededRandom: iu, degToRad: nu, radToDeg: su, isPowerOfTwo: au, ceilPowerOfTwo: ou, floorPowerOfTwo: ru, setQuaternionFromProperEuler: Au, normalize: ge, denormalize: ji }, ut = class n {
    constructor(t = 0, e = 0) {
      n.prototype.isVector2 = true, this.x = t, this.y = e;
    }
    get width() {
      return this.x;
    }
    set width(t) {
      this.x = t;
    }
    get height() {
      return this.y;
    }
    set height(t) {
      this.y = t;
    }
    set(t, e) {
      return this.x = t, this.y = e, this;
    }
    setScalar(t) {
      return this.x = t, this.y = t, this;
    }
    setX(t) {
      return this.x = t, this;
    }
    setY(t) {
      return this.y = t, this;
    }
    setComponent(t, e) {
      switch (t) {
        case 0:
          this.x = e;
          break;
        case 1:
          this.y = e;
          break;
        default:
          throw new Error("index is out of range: " + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        default:
          throw new Error("index is out of range: " + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y);
    }
    copy(t) {
      return this.x = t.x, this.y = t.y, this;
    }
    add(t) {
      return this.x += t.x, this.y += t.y, this;
    }
    addScalar(t) {
      return this.x += t, this.y += t, this;
    }
    addVectors(t, e) {
      return this.x = t.x + e.x, this.y = t.y + e.y, this;
    }
    addScaledVector(t, e) {
      return this.x += t.x * e, this.y += t.y * e, this;
    }
    sub(t) {
      return this.x -= t.x, this.y -= t.y, this;
    }
    subScalar(t) {
      return this.x -= t, this.y -= t, this;
    }
    subVectors(t, e) {
      return this.x = t.x - e.x, this.y = t.y - e.y, this;
    }
    multiply(t) {
      return this.x *= t.x, this.y *= t.y, this;
    }
    multiplyScalar(t) {
      return this.x *= t, this.y *= t, this;
    }
    divide(t) {
      return this.x /= t.x, this.y /= t.y, this;
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    applyMatrix3(t) {
      let e = this.x, i = this.y, s = t.elements;
      return this.x = s[0] * e + s[3] * i + s[6], this.y = s[1] * e + s[4] * i + s[7], this;
    }
    min(t) {
      return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this;
    }
    max(t) {
      return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this;
    }
    clamp(t, e) {
      return this.x = ie(this.x, t.x, e.x), this.y = ie(this.y, t.y, e.y), this;
    }
    clampScalar(t, e) {
      return this.x = ie(this.x, t, e), this.y = ie(this.y, t, e), this;
    }
    clampLength(t, e) {
      let i = this.length();
      return this.divideScalar(i || 1).multiplyScalar(ie(i, t, e));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this;
    }
    dot(t) {
      return this.x * t.x + this.y * t.y;
    }
    cross(t) {
      return this.x * t.y - this.y * t.x;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    angle() {
      return Math.atan2(-this.y, -this.x) + Math.PI;
    }
    angleTo(t) {
      let e = Math.sqrt(this.lengthSq() * t.lengthSq());
      if (e === 0) return Math.PI / 2;
      let i = this.dot(t) / e;
      return Math.acos(ie(i, -1, 1));
    }
    distanceTo(t) {
      return Math.sqrt(this.distanceToSquared(t));
    }
    distanceToSquared(t) {
      let e = this.x - t.x, i = this.y - t.y;
      return e * e + i * i;
    }
    manhattanDistanceTo(t) {
      return Math.abs(this.x - t.x) + Math.abs(this.y - t.y);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return this.x += (t.x - this.x) * e, this.y += (t.y - this.y) * e, this;
    }
    lerpVectors(t, e, i) {
      return this.x = t.x + (e.x - t.x) * i, this.y = t.y + (e.y - t.y) * i, this;
    }
    equals(t) {
      return t.x === this.x && t.y === this.y;
    }
    fromArray(t, e = 0) {
      return this.x = t[e], this.y = t[e + 1], this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this.x, t[e + 1] = this.y, t;
    }
    fromBufferAttribute(t, e) {
      return this.x = t.getX(e), this.y = t.getY(e), this;
    }
    rotateAround(t, e) {
      let i = Math.cos(e), s = Math.sin(e), a = this.x - t.x, o = this.y - t.y;
      return this.x = a * i - o * s + t.x, this.y = a * s + o * i + t.y, this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y;
    }
  }, Ei = class {
    constructor(t = 0, e = 0, i = 0, s = 1) {
      this.isQuaternion = true, this._x = t, this._y = e, this._z = i, this._w = s;
    }
    static slerpFlat(t, e, i, s, a, o, r) {
      let A = i[s + 0], l = i[s + 1], c = i[s + 2], h = i[s + 3], p = a[o + 0], E = a[o + 1], u = a[o + 2], M = a[o + 3];
      if (r === 0) {
        t[e + 0] = A, t[e + 1] = l, t[e + 2] = c, t[e + 3] = h;
        return;
      }
      if (r === 1) {
        t[e + 0] = p, t[e + 1] = E, t[e + 2] = u, t[e + 3] = M;
        return;
      }
      if (h !== M || A !== p || l !== E || c !== u) {
        let g = 1 - r, m = A * p + l * E + c * u + h * M, d = m >= 0 ? 1 : -1, I = 1 - m * m;
        if (I > Number.EPSILON) {
          let C = Math.sqrt(I), Q = Math.atan2(C, m * d);
          g = Math.sin(g * Q) / C, r = Math.sin(r * Q) / C;
        }
        let S = r * d;
        if (A = A * g + p * S, l = l * g + E * S, c = c * g + u * S, h = h * g + M * S, g === 1 - r) {
          let C = 1 / Math.sqrt(A * A + l * l + c * c + h * h);
          A *= C, l *= C, c *= C, h *= C;
        }
      }
      t[e] = A, t[e + 1] = l, t[e + 2] = c, t[e + 3] = h;
    }
    static multiplyQuaternionsFlat(t, e, i, s, a, o) {
      let r = i[s], A = i[s + 1], l = i[s + 2], c = i[s + 3], h = a[o], p = a[o + 1], E = a[o + 2], u = a[o + 3];
      return t[e] = r * u + c * h + A * E - l * p, t[e + 1] = A * u + c * p + l * h - r * E, t[e + 2] = l * u + c * E + r * p - A * h, t[e + 3] = c * u - r * h - A * p - l * E, t;
    }
    get x() {
      return this._x;
    }
    set x(t) {
      this._x = t, this._onChangeCallback();
    }
    get y() {
      return this._y;
    }
    set y(t) {
      this._y = t, this._onChangeCallback();
    }
    get z() {
      return this._z;
    }
    set z(t) {
      this._z = t, this._onChangeCallback();
    }
    get w() {
      return this._w;
    }
    set w(t) {
      this._w = t, this._onChangeCallback();
    }
    set(t, e, i, s) {
      return this._x = t, this._y = e, this._z = i, this._w = s, this._onChangeCallback(), this;
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._w);
    }
    copy(t) {
      return this._x = t.x, this._y = t.y, this._z = t.z, this._w = t.w, this._onChangeCallback(), this;
    }
    setFromEuler(t, e = true) {
      let i = t._x, s = t._y, a = t._z, o = t._order, r = Math.cos, A = Math.sin, l = r(i / 2), c = r(s / 2), h = r(a / 2), p = A(i / 2), E = A(s / 2), u = A(a / 2);
      switch (o) {
        case "XYZ":
          this._x = p * c * h + l * E * u, this._y = l * E * h - p * c * u, this._z = l * c * u + p * E * h, this._w = l * c * h - p * E * u;
          break;
        case "YXZ":
          this._x = p * c * h + l * E * u, this._y = l * E * h - p * c * u, this._z = l * c * u - p * E * h, this._w = l * c * h + p * E * u;
          break;
        case "ZXY":
          this._x = p * c * h - l * E * u, this._y = l * E * h + p * c * u, this._z = l * c * u + p * E * h, this._w = l * c * h - p * E * u;
          break;
        case "ZYX":
          this._x = p * c * h - l * E * u, this._y = l * E * h + p * c * u, this._z = l * c * u - p * E * h, this._w = l * c * h + p * E * u;
          break;
        case "YZX":
          this._x = p * c * h + l * E * u, this._y = l * E * h + p * c * u, this._z = l * c * u - p * E * h, this._w = l * c * h - p * E * u;
          break;
        case "XZY":
          this._x = p * c * h - l * E * u, this._y = l * E * h - p * c * u, this._z = l * c * u + p * E * h, this._w = l * c * h + p * E * u;
          break;
        default:
          console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: " + o);
      }
      return e === true && this._onChangeCallback(), this;
    }
    setFromAxisAngle(t, e) {
      let i = e / 2, s = Math.sin(i);
      return this._x = t.x * s, this._y = t.y * s, this._z = t.z * s, this._w = Math.cos(i), this._onChangeCallback(), this;
    }
    setFromRotationMatrix(t) {
      let e = t.elements, i = e[0], s = e[4], a = e[8], o = e[1], r = e[5], A = e[9], l = e[2], c = e[6], h = e[10], p = i + r + h;
      if (p > 0) {
        let E = 0.5 / Math.sqrt(p + 1);
        this._w = 0.25 / E, this._x = (c - A) * E, this._y = (a - l) * E, this._z = (o - s) * E;
      } else if (i > r && i > h) {
        let E = 2 * Math.sqrt(1 + i - r - h);
        this._w = (c - A) / E, this._x = 0.25 * E, this._y = (s + o) / E, this._z = (a + l) / E;
      } else if (r > h) {
        let E = 2 * Math.sqrt(1 + r - i - h);
        this._w = (a - l) / E, this._x = (s + o) / E, this._y = 0.25 * E, this._z = (A + c) / E;
      } else {
        let E = 2 * Math.sqrt(1 + h - i - r);
        this._w = (o - s) / E, this._x = (a + l) / E, this._y = (A + c) / E, this._z = 0.25 * E;
      }
      return this._onChangeCallback(), this;
    }
    setFromUnitVectors(t, e) {
      let i = t.dot(e) + 1;
      return i < 1e-8 ? (i = 0, Math.abs(t.x) > Math.abs(t.z) ? (this._x = -t.y, this._y = t.x, this._z = 0, this._w = i) : (this._x = 0, this._y = -t.z, this._z = t.y, this._w = i)) : (this._x = t.y * e.z - t.z * e.y, this._y = t.z * e.x - t.x * e.z, this._z = t.x * e.y - t.y * e.x, this._w = i), this.normalize();
    }
    angleTo(t) {
      return 2 * Math.acos(Math.abs(ie(this.dot(t), -1, 1)));
    }
    rotateTowards(t, e) {
      let i = this.angleTo(t);
      if (i === 0) return this;
      let s = Math.min(1, e / i);
      return this.slerp(t, s), this;
    }
    identity() {
      return this.set(0, 0, 0, 1);
    }
    invert() {
      return this.conjugate();
    }
    conjugate() {
      return this._x *= -1, this._y *= -1, this._z *= -1, this._onChangeCallback(), this;
    }
    dot(t) {
      return this._x * t._x + this._y * t._y + this._z * t._z + this._w * t._w;
    }
    lengthSq() {
      return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
    }
    length() {
      return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
    }
    normalize() {
      let t = this.length();
      return t === 0 ? (this._x = 0, this._y = 0, this._z = 0, this._w = 1) : (t = 1 / t, this._x = this._x * t, this._y = this._y * t, this._z = this._z * t, this._w = this._w * t), this._onChangeCallback(), this;
    }
    multiply(t) {
      return this.multiplyQuaternions(this, t);
    }
    premultiply(t) {
      return this.multiplyQuaternions(t, this);
    }
    multiplyQuaternions(t, e) {
      let i = t._x, s = t._y, a = t._z, o = t._w, r = e._x, A = e._y, l = e._z, c = e._w;
      return this._x = i * c + o * r + s * l - a * A, this._y = s * c + o * A + a * r - i * l, this._z = a * c + o * l + i * A - s * r, this._w = o * c - i * r - s * A - a * l, this._onChangeCallback(), this;
    }
    slerp(t, e) {
      if (e === 0) return this;
      if (e === 1) return this.copy(t);
      let i = this._x, s = this._y, a = this._z, o = this._w, r = o * t._w + i * t._x + s * t._y + a * t._z;
      if (r < 0 ? (this._w = -t._w, this._x = -t._x, this._y = -t._y, this._z = -t._z, r = -r) : this.copy(t), r >= 1) return this._w = o, this._x = i, this._y = s, this._z = a, this;
      let A = 1 - r * r;
      if (A <= Number.EPSILON) {
        let E = 1 - e;
        return this._w = E * o + e * this._w, this._x = E * i + e * this._x, this._y = E * s + e * this._y, this._z = E * a + e * this._z, this.normalize(), this;
      }
      let l = Math.sqrt(A), c = Math.atan2(l, r), h = Math.sin((1 - e) * c) / l, p = Math.sin(e * c) / l;
      return this._w = o * h + this._w * p, this._x = i * h + this._x * p, this._y = s * h + this._y * p, this._z = a * h + this._z * p, this._onChangeCallback(), this;
    }
    slerpQuaternions(t, e, i) {
      return this.copy(t).slerp(e, i);
    }
    random() {
      let t = 2 * Math.PI * Math.random(), e = 2 * Math.PI * Math.random(), i = Math.random(), s = Math.sqrt(1 - i), a = Math.sqrt(i);
      return this.set(s * Math.sin(t), s * Math.cos(t), a * Math.sin(e), a * Math.cos(e));
    }
    equals(t) {
      return t._x === this._x && t._y === this._y && t._z === this._z && t._w === this._w;
    }
    fromArray(t, e = 0) {
      return this._x = t[e], this._y = t[e + 1], this._z = t[e + 2], this._w = t[e + 3], this._onChangeCallback(), this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this._x, t[e + 1] = this._y, t[e + 2] = this._z, t[e + 3] = this._w, t;
    }
    fromBufferAttribute(t, e) {
      return this._x = t.getX(e), this._y = t.getY(e), this._z = t.getZ(e), this._w = t.getW(e), this._onChangeCallback(), this;
    }
    toJSON() {
      return this.toArray();
    }
    _onChange(t) {
      return this._onChangeCallback = t, this;
    }
    _onChangeCallback() {
    }
    *[Symbol.iterator]() {
      yield this._x, yield this._y, yield this._z, yield this._w;
    }
  }, D = class n {
    constructor(t = 0, e = 0, i = 0) {
      n.prototype.isVector3 = true, this.x = t, this.y = e, this.z = i;
    }
    set(t, e, i) {
      return i === void 0 && (i = this.z), this.x = t, this.y = e, this.z = i, this;
    }
    setScalar(t) {
      return this.x = t, this.y = t, this.z = t, this;
    }
    setX(t) {
      return this.x = t, this;
    }
    setY(t) {
      return this.y = t, this;
    }
    setZ(t) {
      return this.z = t, this;
    }
    setComponent(t, e) {
      switch (t) {
        case 0:
          this.x = e;
          break;
        case 1:
          this.y = e;
          break;
        case 2:
          this.z = e;
          break;
        default:
          throw new Error("index is out of range: " + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        default:
          throw new Error("index is out of range: " + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z);
    }
    copy(t) {
      return this.x = t.x, this.y = t.y, this.z = t.z, this;
    }
    add(t) {
      return this.x += t.x, this.y += t.y, this.z += t.z, this;
    }
    addScalar(t) {
      return this.x += t, this.y += t, this.z += t, this;
    }
    addVectors(t, e) {
      return this.x = t.x + e.x, this.y = t.y + e.y, this.z = t.z + e.z, this;
    }
    addScaledVector(t, e) {
      return this.x += t.x * e, this.y += t.y * e, this.z += t.z * e, this;
    }
    sub(t) {
      return this.x -= t.x, this.y -= t.y, this.z -= t.z, this;
    }
    subScalar(t) {
      return this.x -= t, this.y -= t, this.z -= t, this;
    }
    subVectors(t, e) {
      return this.x = t.x - e.x, this.y = t.y - e.y, this.z = t.z - e.z, this;
    }
    multiply(t) {
      return this.x *= t.x, this.y *= t.y, this.z *= t.z, this;
    }
    multiplyScalar(t) {
      return this.x *= t, this.y *= t, this.z *= t, this;
    }
    multiplyVectors(t, e) {
      return this.x = t.x * e.x, this.y = t.y * e.y, this.z = t.z * e.z, this;
    }
    applyEuler(t) {
      return this.applyQuaternion(Wp.setFromEuler(t));
    }
    applyAxisAngle(t, e) {
      return this.applyQuaternion(Wp.setFromAxisAngle(t, e));
    }
    applyMatrix3(t) {
      let e = this.x, i = this.y, s = this.z, a = t.elements;
      return this.x = a[0] * e + a[3] * i + a[6] * s, this.y = a[1] * e + a[4] * i + a[7] * s, this.z = a[2] * e + a[5] * i + a[8] * s, this;
    }
    applyNormalMatrix(t) {
      return this.applyMatrix3(t).normalize();
    }
    applyMatrix4(t) {
      let e = this.x, i = this.y, s = this.z, a = t.elements, o = 1 / (a[3] * e + a[7] * i + a[11] * s + a[15]);
      return this.x = (a[0] * e + a[4] * i + a[8] * s + a[12]) * o, this.y = (a[1] * e + a[5] * i + a[9] * s + a[13]) * o, this.z = (a[2] * e + a[6] * i + a[10] * s + a[14]) * o, this;
    }
    applyQuaternion(t) {
      let e = this.x, i = this.y, s = this.z, a = t.x, o = t.y, r = t.z, A = t.w, l = 2 * (o * s - r * i), c = 2 * (r * e - a * s), h = 2 * (a * i - o * e);
      return this.x = e + A * l + o * h - r * c, this.y = i + A * c + r * l - a * h, this.z = s + A * h + a * c - o * l, this;
    }
    project(t) {
      return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix);
    }
    unproject(t) {
      return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld);
    }
    transformDirection(t) {
      let e = this.x, i = this.y, s = this.z, a = t.elements;
      return this.x = a[0] * e + a[4] * i + a[8] * s, this.y = a[1] * e + a[5] * i + a[9] * s, this.z = a[2] * e + a[6] * i + a[10] * s, this.normalize();
    }
    divide(t) {
      return this.x /= t.x, this.y /= t.y, this.z /= t.z, this;
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    min(t) {
      return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this.z = Math.min(this.z, t.z), this;
    }
    max(t) {
      return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this.z = Math.max(this.z, t.z), this;
    }
    clamp(t, e) {
      return this.x = ie(this.x, t.x, e.x), this.y = ie(this.y, t.y, e.y), this.z = ie(this.z, t.z, e.z), this;
    }
    clampScalar(t, e) {
      return this.x = ie(this.x, t, e), this.y = ie(this.y, t, e), this.z = ie(this.z, t, e), this;
    }
    clampLength(t, e) {
      let i = this.length();
      return this.divideScalar(i || 1).multiplyScalar(ie(i, t, e));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this.z = -this.z, this;
    }
    dot(t) {
      return this.x * t.x + this.y * t.y + this.z * t.z;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return this.x += (t.x - this.x) * e, this.y += (t.y - this.y) * e, this.z += (t.z - this.z) * e, this;
    }
    lerpVectors(t, e, i) {
      return this.x = t.x + (e.x - t.x) * i, this.y = t.y + (e.y - t.y) * i, this.z = t.z + (e.z - t.z) * i, this;
    }
    cross(t) {
      return this.crossVectors(this, t);
    }
    crossVectors(t, e) {
      let i = t.x, s = t.y, a = t.z, o = e.x, r = e.y, A = e.z;
      return this.x = s * A - a * r, this.y = a * o - i * A, this.z = i * r - s * o, this;
    }
    projectOnVector(t) {
      let e = t.lengthSq();
      if (e === 0) return this.set(0, 0, 0);
      let i = t.dot(this) / e;
      return this.copy(t).multiplyScalar(i);
    }
    projectOnPlane(t) {
      return Pl.copy(this).projectOnVector(t), this.sub(Pl);
    }
    reflect(t) {
      return this.sub(Pl.copy(t).multiplyScalar(2 * this.dot(t)));
    }
    angleTo(t) {
      let e = Math.sqrt(this.lengthSq() * t.lengthSq());
      if (e === 0) return Math.PI / 2;
      let i = this.dot(t) / e;
      return Math.acos(ie(i, -1, 1));
    }
    distanceTo(t) {
      return Math.sqrt(this.distanceToSquared(t));
    }
    distanceToSquared(t) {
      let e = this.x - t.x, i = this.y - t.y, s = this.z - t.z;
      return e * e + i * i + s * s;
    }
    manhattanDistanceTo(t) {
      return Math.abs(this.x - t.x) + Math.abs(this.y - t.y) + Math.abs(this.z - t.z);
    }
    setFromSpherical(t) {
      return this.setFromSphericalCoords(t.radius, t.phi, t.theta);
    }
    setFromSphericalCoords(t, e, i) {
      let s = Math.sin(e) * t;
      return this.x = s * Math.sin(i), this.y = Math.cos(e) * t, this.z = s * Math.cos(i), this;
    }
    setFromCylindrical(t) {
      return this.setFromCylindricalCoords(t.radius, t.theta, t.y);
    }
    setFromCylindricalCoords(t, e, i) {
      return this.x = t * Math.sin(e), this.y = i, this.z = t * Math.cos(e), this;
    }
    setFromMatrixPosition(t) {
      let e = t.elements;
      return this.x = e[12], this.y = e[13], this.z = e[14], this;
    }
    setFromMatrixScale(t) {
      let e = this.setFromMatrixColumn(t, 0).length(), i = this.setFromMatrixColumn(t, 1).length(), s = this.setFromMatrixColumn(t, 2).length();
      return this.x = e, this.y = i, this.z = s, this;
    }
    setFromMatrixColumn(t, e) {
      return this.fromArray(t.elements, e * 4);
    }
    setFromMatrix3Column(t, e) {
      return this.fromArray(t.elements, e * 3);
    }
    setFromEuler(t) {
      return this.x = t._x, this.y = t._y, this.z = t._z, this;
    }
    setFromColor(t) {
      return this.x = t.r, this.y = t.g, this.z = t.b, this;
    }
    equals(t) {
      return t.x === this.x && t.y === this.y && t.z === this.z;
    }
    fromArray(t, e = 0) {
      return this.x = t[e], this.y = t[e + 1], this.z = t[e + 2], this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this.x, t[e + 1] = this.y, t[e + 2] = this.z, t;
    }
    fromBufferAttribute(t, e) {
      return this.x = t.getX(e), this.y = t.getY(e), this.z = t.getZ(e), this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
    }
    randomDirection() {
      let t = Math.random() * Math.PI * 2, e = Math.random() * 2 - 1, i = Math.sqrt(1 - e * e);
      return this.x = i * Math.cos(t), this.y = e, this.z = i * Math.sin(t), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y, yield this.z;
    }
  }, Pl = new D(), Wp = new Ei(), $t = class n {
    constructor(t, e, i, s, a, o, r, A, l) {
      n.prototype.isMatrix3 = true, this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1], t !== void 0 && this.set(t, e, i, s, a, o, r, A, l);
    }
    set(t, e, i, s, a, o, r, A, l) {
      let c = this.elements;
      return c[0] = t, c[1] = s, c[2] = r, c[3] = e, c[4] = a, c[5] = A, c[6] = i, c[7] = o, c[8] = l, this;
    }
    identity() {
      return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this;
    }
    copy(t) {
      let e = this.elements, i = t.elements;
      return e[0] = i[0], e[1] = i[1], e[2] = i[2], e[3] = i[3], e[4] = i[4], e[5] = i[5], e[6] = i[6], e[7] = i[7], e[8] = i[8], this;
    }
    extractBasis(t, e, i) {
      return t.setFromMatrix3Column(this, 0), e.setFromMatrix3Column(this, 1), i.setFromMatrix3Column(this, 2), this;
    }
    setFromMatrix4(t) {
      let e = t.elements;
      return this.set(e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]), this;
    }
    multiply(t) {
      return this.multiplyMatrices(this, t);
    }
    premultiply(t) {
      return this.multiplyMatrices(t, this);
    }
    multiplyMatrices(t, e) {
      let i = t.elements, s = e.elements, a = this.elements, o = i[0], r = i[3], A = i[6], l = i[1], c = i[4], h = i[7], p = i[2], E = i[5], u = i[8], M = s[0], g = s[3], m = s[6], d = s[1], I = s[4], S = s[7], C = s[2], Q = s[5], B = s[8];
      return a[0] = o * M + r * d + A * C, a[3] = o * g + r * I + A * Q, a[6] = o * m + r * S + A * B, a[1] = l * M + c * d + h * C, a[4] = l * g + c * I + h * Q, a[7] = l * m + c * S + h * B, a[2] = p * M + E * d + u * C, a[5] = p * g + E * I + u * Q, a[8] = p * m + E * S + u * B, this;
    }
    multiplyScalar(t) {
      let e = this.elements;
      return e[0] *= t, e[3] *= t, e[6] *= t, e[1] *= t, e[4] *= t, e[7] *= t, e[2] *= t, e[5] *= t, e[8] *= t, this;
    }
    determinant() {
      let t = this.elements, e = t[0], i = t[1], s = t[2], a = t[3], o = t[4], r = t[5], A = t[6], l = t[7], c = t[8];
      return e * o * c - e * r * l - i * a * c + i * r * A + s * a * l - s * o * A;
    }
    invert() {
      let t = this.elements, e = t[0], i = t[1], s = t[2], a = t[3], o = t[4], r = t[5], A = t[6], l = t[7], c = t[8], h = c * o - r * l, p = r * A - c * a, E = l * a - o * A, u = e * h + i * p + s * E;
      if (u === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
      let M = 1 / u;
      return t[0] = h * M, t[1] = (s * l - c * i) * M, t[2] = (r * i - s * o) * M, t[3] = p * M, t[4] = (c * e - s * A) * M, t[5] = (s * a - r * e) * M, t[6] = E * M, t[7] = (i * A - l * e) * M, t[8] = (o * e - i * a) * M, this;
    }
    transpose() {
      let t, e = this.elements;
      return t = e[1], e[1] = e[3], e[3] = t, t = e[2], e[2] = e[6], e[6] = t, t = e[5], e[5] = e[7], e[7] = t, this;
    }
    getNormalMatrix(t) {
      return this.setFromMatrix4(t).invert().transpose();
    }
    transposeIntoArray(t) {
      let e = this.elements;
      return t[0] = e[0], t[1] = e[3], t[2] = e[6], t[3] = e[1], t[4] = e[4], t[5] = e[7], t[6] = e[2], t[7] = e[5], t[8] = e[8], this;
    }
    setUvTransform(t, e, i, s, a, o, r) {
      let A = Math.cos(a), l = Math.sin(a);
      return this.set(i * A, i * l, -i * (A * o + l * r) + o + t, -s * l, s * A, -s * (-l * o + A * r) + r + e, 0, 0, 1), this;
    }
    scale(t, e) {
      return this.premultiply(_l.makeScale(t, e)), this;
    }
    rotate(t) {
      return this.premultiply(_l.makeRotation(-t)), this;
    }
    translate(t, e) {
      return this.premultiply(_l.makeTranslation(t, e)), this;
    }
    makeTranslation(t, e) {
      return t.isVector2 ? this.set(1, 0, t.x, 0, 1, t.y, 0, 0, 1) : this.set(1, 0, t, 0, 1, e, 0, 0, 1), this;
    }
    makeRotation(t) {
      let e = Math.cos(t), i = Math.sin(t);
      return this.set(e, -i, 0, i, e, 0, 0, 0, 1), this;
    }
    makeScale(t, e) {
      return this.set(t, 0, 0, 0, e, 0, 0, 0, 1), this;
    }
    equals(t) {
      let e = this.elements, i = t.elements;
      for (let s = 0; s < 9; s++) if (e[s] !== i[s]) return false;
      return true;
    }
    fromArray(t, e = 0) {
      for (let i = 0; i < 9; i++) this.elements[i] = t[i + e];
      return this;
    }
    toArray(t = [], e = 0) {
      let i = this.elements;
      return t[e] = i[0], t[e + 1] = i[1], t[e + 2] = i[2], t[e + 3] = i[3], t[e + 4] = i[4], t[e + 5] = i[5], t[e + 6] = i[6], t[e + 7] = i[7], t[e + 8] = i[8], t;
    }
    clone() {
      return new this.constructor().fromArray(this.elements);
    }
  }, _l = new $t();
  function sh(n) {
    for (let t = n.length - 1; t >= 0; --t) if (n[t] >= 65535) return true;
    return false;
  }
  function ka(n) {
    return document.createElementNS("http://www.w3.org/1999/xhtml", n);
  }
  function rm() {
    let n = ka("canvas");
    return n.style.display = "block", n;
  }
  var Dp = {};
  function ya(n) {
    n in Dp || (Dp[n] = true, console.warn(n));
  }
  function Am(n, t, e) {
    return new Promise(function(i, s) {
      function a() {
        switch (n.clientWaitSync(t, n.SYNC_FLUSH_COMMANDS_BIT, 0)) {
          case n.WAIT_FAILED:
            s();
            break;
          case n.TIMEOUT_EXPIRED:
            setTimeout(a, e);
            break;
          default:
            i();
        }
      }
      setTimeout(a, e);
    });
  }
  var Vp = new $t().set(0.4123908, 0.3575843, 0.1804808, 0.212639, 0.7151687, 0.0721923, 0.0193308, 0.1191948, 0.9505322), xp = new $t().set(3.2409699, -1.5373832, -0.4986108, -0.9692436, 1.8759675, 0.0415551, 0.0556301, -0.203977, 1.0569715);
  function lu() {
    let n = { enabled: true, workingColorSpace: Oe, spaces: {}, convert: function(s, a, o) {
      return this.enabled === false || a === o || !a || !o || (this.spaces[a].transfer === ue && (s.r = Wn(s.r), s.g = Wn(s.g), s.b = Wn(s.b)), this.spaces[a].primaries !== this.spaces[o].primaries && (s.applyMatrix3(this.spaces[a].toXYZ), s.applyMatrix3(this.spaces[o].fromXYZ)), this.spaces[o].transfer === ue && (s.r = Ra(s.r), s.g = Ra(s.g), s.b = Ra(s.b))), s;
    }, workingToColorSpace: function(s, a) {
      return this.convert(s, this.workingColorSpace, a);
    }, colorSpaceToWorking: function(s, a) {
      return this.convert(s, a, this.workingColorSpace);
    }, getPrimaries: function(s) {
      return this.spaces[s].primaries;
    }, getTransfer: function(s) {
      return s === bn ? Io : this.spaces[s].transfer;
    }, getToneMappingMode: function(s) {
      return this.spaces[s].outputColorSpaceConfig.toneMappingMode || "standard";
    }, getLuminanceCoefficients: function(s, a = this.workingColorSpace) {
      return s.fromArray(this.spaces[a].luminanceCoefficients);
    }, define: function(s) {
      Object.assign(this.spaces, s);
    }, _getMatrix: function(s, a, o) {
      return s.copy(this.spaces[a].toXYZ).multiply(this.spaces[o].fromXYZ);
    }, _getDrawingBufferColorSpace: function(s) {
      return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace;
    }, _getUnpackColorSpace: function(s = this.workingColorSpace) {
      return this.spaces[s].workingColorSpaceConfig.unpackColorSpace;
    }, fromWorkingColorSpace: function(s, a) {
      return ya("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."), n.workingToColorSpace(s, a);
    }, toWorkingColorSpace: function(s, a) {
      return ya("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."), n.colorSpaceToWorking(s, a);
    } }, t = [0.64, 0.33, 0.3, 0.6, 0.15, 0.06], e = [0.2126, 0.7152, 0.0722], i = [0.3127, 0.329];
    return n.define({ [Oe]: { primaries: t, whitePoint: i, transfer: Io, toXYZ: Vp, fromXYZ: xp, luminanceCoefficients: e, workingColorSpaceConfig: { unpackColorSpace: We }, outputColorSpaceConfig: { drawingBufferColorSpace: We } }, [We]: { primaries: t, whitePoint: i, transfer: ue, toXYZ: Vp, fromXYZ: xp, luminanceCoefficients: e, outputColorSpaceConfig: { drawingBufferColorSpace: We } } }), n;
  }
  var Ae = lu();
  function Wn(n) {
    return n < 0.04045 ? n * 0.0773993808 : Math.pow(n * 0.9478672986 + 0.0521327014, 2.4);
  }
  function Ra(n) {
    return n < 31308e-7 ? n * 12.92 : 1.055 * Math.pow(n, 0.41666) - 0.055;
  }
  var na, lA = class {
    static getDataURL(t, e = "image/png") {
      if (/^data:/i.test(t.src) || typeof HTMLCanvasElement > "u") return t.src;
      let i;
      if (t instanceof HTMLCanvasElement) i = t;
      else {
        na === void 0 && (na = ka("canvas")), na.width = t.width, na.height = t.height;
        let s = na.getContext("2d");
        t instanceof ImageData ? s.putImageData(t, 0, 0) : s.drawImage(t, 0, 0, t.width, t.height), i = na;
      }
      return i.toDataURL(e);
    }
    static sRGBToLinear(t) {
      if (typeof HTMLImageElement < "u" && t instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && t instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && t instanceof ImageBitmap) {
        let e = ka("canvas");
        e.width = t.width, e.height = t.height;
        let i = e.getContext("2d");
        i.drawImage(t, 0, 0, t.width, t.height);
        let s = i.getImageData(0, 0, t.width, t.height), a = s.data;
        for (let o = 0; o < a.length; o++) a[o] = Wn(a[o] / 255) * 255;
        return i.putImageData(s, 0, 0), e;
      } else if (t.data) {
        let e = t.data.slice(0);
        for (let i = 0; i < e.length; i++) e instanceof Uint8Array || e instanceof Uint8ClampedArray ? e[i] = Math.floor(Wn(e[i] / 255) * 255) : e[i] = Wn(e[i]);
        return { data: e, width: t.width, height: t.height };
      } else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), t;
    }
  }, cu = 0, Qa = class {
    constructor(t = null) {
      this.isSource = true, Object.defineProperty(this, "id", { value: cu++ }), this.uuid = Vi(), this.data = t, this.dataReady = true, this.version = 0;
    }
    getSize(t) {
      let e = this.data;
      return typeof HTMLVideoElement < "u" && e instanceof HTMLVideoElement ? t.set(e.videoWidth, e.videoHeight, 0) : e instanceof VideoFrame ? t.set(e.displayHeight, e.displayWidth, 0) : e !== null ? t.set(e.width, e.height, e.depth || 0) : t.set(0, 0, 0), t;
    }
    set needsUpdate(t) {
      t === true && this.version++;
    }
    toJSON(t) {
      let e = t === void 0 || typeof t == "string";
      if (!e && t.images[this.uuid] !== void 0) return t.images[this.uuid];
      let i = { uuid: this.uuid, url: "" }, s = this.data;
      if (s !== null) {
        let a;
        if (Array.isArray(s)) {
          a = [];
          for (let o = 0, r = s.length; o < r; o++) s[o].isDataTexture ? a.push($l(s[o].image)) : a.push($l(s[o]));
        } else a = $l(s);
        i.url = a;
      }
      return e || (t.images[this.uuid] = i), i;
    }
  };
  function $l(n) {
    return typeof HTMLImageElement < "u" && n instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && n instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && n instanceof ImageBitmap ? lA.getDataURL(n) : n.data ? { data: Array.from(n.data), width: n.width, height: n.height, type: n.data.constructor.name } : (console.warn("THREE.Texture: Unable to serialize Texture."), {});
  }
  var hu = 0, tc = new D(), Ne = class n extends Dn {
    constructor(t = n.DEFAULT_IMAGE, e = n.DEFAULT_MAPPING, i = ln, s = ln, a = ze, o = tn, r = qi, A = en, l = n.DEFAULT_ANISOTROPY, c = bn) {
      super(), this.isTexture = true, Object.defineProperty(this, "id", { value: hu++ }), this.uuid = Vi(), this.name = "", this.source = new Qa(t), this.mipmaps = [], this.mapping = e, this.channel = 0, this.wrapS = i, this.wrapT = s, this.magFilter = a, this.minFilter = o, this.anisotropy = l, this.format = r, this.internalFormat = null, this.type = A, this.offset = new ut(0, 0), this.repeat = new ut(1, 1), this.center = new ut(0, 0), this.rotation = 0, this.matrixAutoUpdate = true, this.matrix = new $t(), this.generateMipmaps = true, this.premultiplyAlpha = false, this.flipY = true, this.unpackAlignment = 4, this.colorSpace = c, this.userData = {}, this.updateRanges = [], this.version = 0, this.onUpdate = null, this.renderTarget = null, this.isRenderTargetTexture = false, this.isArrayTexture = !!(t && t.depth && t.depth > 1), this.pmremVersion = 0;
    }
    get width() {
      return this.source.getSize(tc).x;
    }
    get height() {
      return this.source.getSize(tc).y;
    }
    get depth() {
      return this.source.getSize(tc).z;
    }
    get image() {
      return this.source.data;
    }
    set image(t = null) {
      this.source.data = t;
    }
    updateMatrix() {
      this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
    }
    addUpdateRange(t, e) {
      this.updateRanges.push({ start: t, count: e });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      return this.name = t.name, this.source = t.source, this.mipmaps = t.mipmaps.slice(0), this.mapping = t.mapping, this.channel = t.channel, this.wrapS = t.wrapS, this.wrapT = t.wrapT, this.magFilter = t.magFilter, this.minFilter = t.minFilter, this.anisotropy = t.anisotropy, this.format = t.format, this.internalFormat = t.internalFormat, this.type = t.type, this.offset.copy(t.offset), this.repeat.copy(t.repeat), this.center.copy(t.center), this.rotation = t.rotation, this.matrixAutoUpdate = t.matrixAutoUpdate, this.matrix.copy(t.matrix), this.generateMipmaps = t.generateMipmaps, this.premultiplyAlpha = t.premultiplyAlpha, this.flipY = t.flipY, this.unpackAlignment = t.unpackAlignment, this.colorSpace = t.colorSpace, this.renderTarget = t.renderTarget, this.isRenderTargetTexture = t.isRenderTargetTexture, this.isArrayTexture = t.isArrayTexture, this.userData = JSON.parse(JSON.stringify(t.userData)), this.needsUpdate = true, this;
    }
    setValues(t) {
      for (let e in t) {
        let i = t[e];
        if (i === void 0) {
          console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);
          continue;
        }
        let s = this[e];
        if (s === void 0) {
          console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);
          continue;
        }
        s && i && s.isVector2 && i.isVector2 || s && i && s.isVector3 && i.isVector3 || s && i && s.isMatrix3 && i.isMatrix3 ? s.copy(i) : this[e] = i;
      }
    }
    toJSON(t) {
      let e = t === void 0 || typeof t == "string";
      if (!e && t.textures[this.uuid] !== void 0) return t.textures[this.uuid];
      let i = { metadata: { version: 4.7, type: "Texture", generator: "Texture.toJSON" }, uuid: this.uuid, name: this.name, image: this.source.toJSON(t).uuid, mapping: this.mapping, channel: this.channel, repeat: [this.repeat.x, this.repeat.y], offset: [this.offset.x, this.offset.y], center: [this.center.x, this.center.y], rotation: this.rotation, wrap: [this.wrapS, this.wrapT], format: this.format, internalFormat: this.internalFormat, type: this.type, colorSpace: this.colorSpace, minFilter: this.minFilter, magFilter: this.magFilter, anisotropy: this.anisotropy, flipY: this.flipY, generateMipmaps: this.generateMipmaps, premultiplyAlpha: this.premultiplyAlpha, unpackAlignment: this.unpackAlignment };
      return Object.keys(this.userData).length > 0 && (i.userData = this.userData), e || (t.textures[this.uuid] = i), i;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
    transformUv(t) {
      if (this.mapping !== zc) return t;
      if (t.applyMatrix3(this.matrix), t.x < 0 || t.x > 1) switch (this.wrapS) {
        case pn:
          t.x = t.x - Math.floor(t.x);
          break;
        case ln:
          t.x = t.x < 0 ? 0 : 1;
          break;
        case Ua:
          Math.abs(Math.floor(t.x) % 2) === 1 ? t.x = Math.ceil(t.x) - t.x : t.x = t.x - Math.floor(t.x);
          break;
      }
      if (t.y < 0 || t.y > 1) switch (this.wrapT) {
        case pn:
          t.y = t.y - Math.floor(t.y);
          break;
        case ln:
          t.y = t.y < 0 ? 0 : 1;
          break;
        case Ua:
          Math.abs(Math.floor(t.y) % 2) === 1 ? t.y = Math.ceil(t.y) - t.y : t.y = t.y - Math.floor(t.y);
          break;
      }
      return this.flipY && (t.y = 1 - t.y), t;
    }
    set needsUpdate(t) {
      t === true && (this.version++, this.source.needsUpdate = true);
    }
    set needsPMREMUpdate(t) {
      t === true && this.pmremVersion++;
    }
  };
  Ne.DEFAULT_IMAGE = null;
  Ne.DEFAULT_MAPPING = zc;
  Ne.DEFAULT_ANISOTROPY = 1;
  var pe = class n {
    constructor(t = 0, e = 0, i = 0, s = 1) {
      n.prototype.isVector4 = true, this.x = t, this.y = e, this.z = i, this.w = s;
    }
    get width() {
      return this.z;
    }
    set width(t) {
      this.z = t;
    }
    get height() {
      return this.w;
    }
    set height(t) {
      this.w = t;
    }
    set(t, e, i, s) {
      return this.x = t, this.y = e, this.z = i, this.w = s, this;
    }
    setScalar(t) {
      return this.x = t, this.y = t, this.z = t, this.w = t, this;
    }
    setX(t) {
      return this.x = t, this;
    }
    setY(t) {
      return this.y = t, this;
    }
    setZ(t) {
      return this.z = t, this;
    }
    setW(t) {
      return this.w = t, this;
    }
    setComponent(t, e) {
      switch (t) {
        case 0:
          this.x = e;
          break;
        case 1:
          this.y = e;
          break;
        case 2:
          this.z = e;
          break;
        case 3:
          this.w = e;
          break;
        default:
          throw new Error("index is out of range: " + t);
      }
      return this;
    }
    getComponent(t) {
      switch (t) {
        case 0:
          return this.x;
        case 1:
          return this.y;
        case 2:
          return this.z;
        case 3:
          return this.w;
        default:
          throw new Error("index is out of range: " + t);
      }
    }
    clone() {
      return new this.constructor(this.x, this.y, this.z, this.w);
    }
    copy(t) {
      return this.x = t.x, this.y = t.y, this.z = t.z, this.w = t.w !== void 0 ? t.w : 1, this;
    }
    add(t) {
      return this.x += t.x, this.y += t.y, this.z += t.z, this.w += t.w, this;
    }
    addScalar(t) {
      return this.x += t, this.y += t, this.z += t, this.w += t, this;
    }
    addVectors(t, e) {
      return this.x = t.x + e.x, this.y = t.y + e.y, this.z = t.z + e.z, this.w = t.w + e.w, this;
    }
    addScaledVector(t, e) {
      return this.x += t.x * e, this.y += t.y * e, this.z += t.z * e, this.w += t.w * e, this;
    }
    sub(t) {
      return this.x -= t.x, this.y -= t.y, this.z -= t.z, this.w -= t.w, this;
    }
    subScalar(t) {
      return this.x -= t, this.y -= t, this.z -= t, this.w -= t, this;
    }
    subVectors(t, e) {
      return this.x = t.x - e.x, this.y = t.y - e.y, this.z = t.z - e.z, this.w = t.w - e.w, this;
    }
    multiply(t) {
      return this.x *= t.x, this.y *= t.y, this.z *= t.z, this.w *= t.w, this;
    }
    multiplyScalar(t) {
      return this.x *= t, this.y *= t, this.z *= t, this.w *= t, this;
    }
    applyMatrix4(t) {
      let e = this.x, i = this.y, s = this.z, a = this.w, o = t.elements;
      return this.x = o[0] * e + o[4] * i + o[8] * s + o[12] * a, this.y = o[1] * e + o[5] * i + o[9] * s + o[13] * a, this.z = o[2] * e + o[6] * i + o[10] * s + o[14] * a, this.w = o[3] * e + o[7] * i + o[11] * s + o[15] * a, this;
    }
    divide(t) {
      return this.x /= t.x, this.y /= t.y, this.z /= t.z, this.w /= t.w, this;
    }
    divideScalar(t) {
      return this.multiplyScalar(1 / t);
    }
    setAxisAngleFromQuaternion(t) {
      this.w = 2 * Math.acos(t.w);
      let e = Math.sqrt(1 - t.w * t.w);
      return e < 1e-4 ? (this.x = 1, this.y = 0, this.z = 0) : (this.x = t.x / e, this.y = t.y / e, this.z = t.z / e), this;
    }
    setAxisAngleFromRotationMatrix(t) {
      let e, i, s, a, A = t.elements, l = A[0], c = A[4], h = A[8], p = A[1], E = A[5], u = A[9], M = A[2], g = A[6], m = A[10];
      if (Math.abs(c - p) < 0.01 && Math.abs(h - M) < 0.01 && Math.abs(u - g) < 0.01) {
        if (Math.abs(c + p) < 0.1 && Math.abs(h + M) < 0.1 && Math.abs(u + g) < 0.1 && Math.abs(l + E + m - 3) < 0.1) return this.set(1, 0, 0, 0), this;
        e = Math.PI;
        let I = (l + 1) / 2, S = (E + 1) / 2, C = (m + 1) / 2, Q = (c + p) / 4, B = (h + M) / 4, q = (u + g) / 4;
        return I > S && I > C ? I < 0.01 ? (i = 0, s = 0.707106781, a = 0.707106781) : (i = Math.sqrt(I), s = Q / i, a = B / i) : S > C ? S < 0.01 ? (i = 0.707106781, s = 0, a = 0.707106781) : (s = Math.sqrt(S), i = Q / s, a = q / s) : C < 0.01 ? (i = 0.707106781, s = 0.707106781, a = 0) : (a = Math.sqrt(C), i = B / a, s = q / a), this.set(i, s, a, e), this;
      }
      let d = Math.sqrt((g - u) * (g - u) + (h - M) * (h - M) + (p - c) * (p - c));
      return Math.abs(d) < 1e-3 && (d = 1), this.x = (g - u) / d, this.y = (h - M) / d, this.z = (p - c) / d, this.w = Math.acos((l + E + m - 1) / 2), this;
    }
    setFromMatrixPosition(t) {
      let e = t.elements;
      return this.x = e[12], this.y = e[13], this.z = e[14], this.w = e[15], this;
    }
    min(t) {
      return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this.z = Math.min(this.z, t.z), this.w = Math.min(this.w, t.w), this;
    }
    max(t) {
      return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this.z = Math.max(this.z, t.z), this.w = Math.max(this.w, t.w), this;
    }
    clamp(t, e) {
      return this.x = ie(this.x, t.x, e.x), this.y = ie(this.y, t.y, e.y), this.z = ie(this.z, t.z, e.z), this.w = ie(this.w, t.w, e.w), this;
    }
    clampScalar(t, e) {
      return this.x = ie(this.x, t, e), this.y = ie(this.y, t, e), this.z = ie(this.z, t, e), this.w = ie(this.w, t, e), this;
    }
    clampLength(t, e) {
      let i = this.length();
      return this.divideScalar(i || 1).multiplyScalar(ie(i, t, e));
    }
    floor() {
      return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this.w = Math.floor(this.w), this;
    }
    ceil() {
      return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this.w = Math.ceil(this.w), this;
    }
    round() {
      return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this.w = Math.round(this.w), this;
    }
    roundToZero() {
      return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this.w = Math.trunc(this.w), this;
    }
    negate() {
      return this.x = -this.x, this.y = -this.y, this.z = -this.z, this.w = -this.w, this;
    }
    dot(t) {
      return this.x * t.x + this.y * t.y + this.z * t.z + this.w * t.w;
    }
    lengthSq() {
      return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
    }
    length() {
      return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
    }
    manhattanLength() {
      return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
    }
    normalize() {
      return this.divideScalar(this.length() || 1);
    }
    setLength(t) {
      return this.normalize().multiplyScalar(t);
    }
    lerp(t, e) {
      return this.x += (t.x - this.x) * e, this.y += (t.y - this.y) * e, this.z += (t.z - this.z) * e, this.w += (t.w - this.w) * e, this;
    }
    lerpVectors(t, e, i) {
      return this.x = t.x + (e.x - t.x) * i, this.y = t.y + (e.y - t.y) * i, this.z = t.z + (e.z - t.z) * i, this.w = t.w + (e.w - t.w) * i, this;
    }
    equals(t) {
      return t.x === this.x && t.y === this.y && t.z === this.z && t.w === this.w;
    }
    fromArray(t, e = 0) {
      return this.x = t[e], this.y = t[e + 1], this.z = t[e + 2], this.w = t[e + 3], this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this.x, t[e + 1] = this.y, t[e + 2] = this.z, t[e + 3] = this.w, t;
    }
    fromBufferAttribute(t, e) {
      return this.x = t.getX(e), this.y = t.getY(e), this.z = t.getZ(e), this.w = t.getW(e), this;
    }
    random() {
      return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this.w = Math.random(), this;
    }
    *[Symbol.iterator]() {
      yield this.x, yield this.y, yield this.z, yield this.w;
    }
  }, cA = class extends Dn {
    constructor(t = 1, e = 1, i = {}) {
      super(), i = Object.assign({ generateMipmaps: false, internalFormat: null, minFilter: ze, depthBuffer: true, stencilBuffer: false, resolveDepthBuffer: true, resolveStencilBuffer: true, depthTexture: null, samples: 0, count: 1, depth: 1, multiview: false }, i), this.isRenderTarget = true, this.width = t, this.height = e, this.depth = i.depth, this.scissor = new pe(0, 0, t, e), this.scissorTest = false, this.viewport = new pe(0, 0, t, e);
      let s = { width: t, height: e, depth: i.depth }, a = new Ne(s);
      this.textures = [];
      let o = i.count;
      for (let r = 0; r < o; r++) this.textures[r] = a.clone(), this.textures[r].isRenderTargetTexture = true, this.textures[r].renderTarget = this;
      this._setTextureOptions(i), this.depthBuffer = i.depthBuffer, this.stencilBuffer = i.stencilBuffer, this.resolveDepthBuffer = i.resolveDepthBuffer, this.resolveStencilBuffer = i.resolveStencilBuffer, this._depthTexture = null, this.depthTexture = i.depthTexture, this.samples = i.samples, this.multiview = i.multiview;
    }
    _setTextureOptions(t = {}) {
      let e = { minFilter: ze, generateMipmaps: false, flipY: false, internalFormat: null };
      t.mapping !== void 0 && (e.mapping = t.mapping), t.wrapS !== void 0 && (e.wrapS = t.wrapS), t.wrapT !== void 0 && (e.wrapT = t.wrapT), t.wrapR !== void 0 && (e.wrapR = t.wrapR), t.magFilter !== void 0 && (e.magFilter = t.magFilter), t.minFilter !== void 0 && (e.minFilter = t.minFilter), t.format !== void 0 && (e.format = t.format), t.type !== void 0 && (e.type = t.type), t.anisotropy !== void 0 && (e.anisotropy = t.anisotropy), t.colorSpace !== void 0 && (e.colorSpace = t.colorSpace), t.flipY !== void 0 && (e.flipY = t.flipY), t.generateMipmaps !== void 0 && (e.generateMipmaps = t.generateMipmaps), t.internalFormat !== void 0 && (e.internalFormat = t.internalFormat);
      for (let i = 0; i < this.textures.length; i++) this.textures[i].setValues(e);
    }
    get texture() {
      return this.textures[0];
    }
    set texture(t) {
      this.textures[0] = t;
    }
    set depthTexture(t) {
      this._depthTexture !== null && (this._depthTexture.renderTarget = null), t !== null && (t.renderTarget = this), this._depthTexture = t;
    }
    get depthTexture() {
      return this._depthTexture;
    }
    setSize(t, e, i = 1) {
      if (this.width !== t || this.height !== e || this.depth !== i) {
        this.width = t, this.height = e, this.depth = i;
        for (let s = 0, a = this.textures.length; s < a; s++) this.textures[s].image.width = t, this.textures[s].image.height = e, this.textures[s].image.depth = i, this.textures[s].isArrayTexture = this.textures[s].image.depth > 1;
        this.dispose();
      }
      this.viewport.set(0, 0, t, e), this.scissor.set(0, 0, t, e);
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      this.width = t.width, this.height = t.height, this.depth = t.depth, this.scissor.copy(t.scissor), this.scissorTest = t.scissorTest, this.viewport.copy(t.viewport), this.textures.length = 0;
      for (let e = 0, i = t.textures.length; e < i; e++) {
        this.textures[e] = t.textures[e].clone(), this.textures[e].isRenderTargetTexture = true, this.textures[e].renderTarget = this;
        let s = Object.assign({}, t.textures[e].image);
        this.textures[e].source = new Qa(s);
      }
      return this.depthBuffer = t.depthBuffer, this.stencilBuffer = t.stencilBuffer, this.resolveDepthBuffer = t.resolveDepthBuffer, this.resolveStencilBuffer = t.resolveStencilBuffer, t.depthTexture !== null && (this.depthTexture = t.depthTexture.clone()), this.samples = t.samples, this;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
  }, En = class extends cA {
    constructor(t = 1, e = 1, i = {}) {
      super(t, e, i), this.isWebGLRenderTarget = true;
    }
  }, Uo = class extends Ne {
    constructor(t = null, e = 1, i = 1, s = 1) {
      super(null), this.isDataArrayTexture = true, this.image = { data: t, width: e, height: i, depth: s }, this.magFilter = je, this.minFilter = je, this.wrapR = ln, this.generateMipmaps = false, this.flipY = false, this.unpackAlignment = 1, this.layerUpdates = /* @__PURE__ */ new Set();
    }
    addLayerUpdate(t) {
      this.layerUpdates.add(t);
    }
    clearLayerUpdates() {
      this.layerUpdates.clear();
    }
  };
  var hA = class extends Ne {
    constructor(t = null, e = 1, i = 1, s = 1) {
      super(null), this.isData3DTexture = true, this.image = { data: t, width: e, height: i, depth: s }, this.magFilter = je, this.minFilter = je, this.wrapR = ln, this.generateMipmaps = false, this.flipY = false, this.unpackAlignment = 1;
    }
  };
  var Qi = class {
    constructor(t = new D(1 / 0, 1 / 0, 1 / 0), e = new D(-1 / 0, -1 / 0, -1 / 0)) {
      this.isBox3 = true, this.min = t, this.max = e;
    }
    set(t, e) {
      return this.min.copy(t), this.max.copy(e), this;
    }
    setFromArray(t) {
      this.makeEmpty();
      for (let e = 0, i = t.length; e < i; e += 3) this.expandByPoint(Zi.fromArray(t, e));
      return this;
    }
    setFromBufferAttribute(t) {
      this.makeEmpty();
      for (let e = 0, i = t.count; e < i; e++) this.expandByPoint(Zi.fromBufferAttribute(t, e));
      return this;
    }
    setFromPoints(t) {
      this.makeEmpty();
      for (let e = 0, i = t.length; e < i; e++) this.expandByPoint(t[e]);
      return this;
    }
    setFromCenterAndSize(t, e) {
      let i = Zi.copy(e).multiplyScalar(0.5);
      return this.min.copy(t).sub(i), this.max.copy(t).add(i), this;
    }
    setFromObject(t, e = false) {
      return this.makeEmpty(), this.expandByObject(t, e);
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      return this.min.copy(t.min), this.max.copy(t.max), this;
    }
    makeEmpty() {
      return this.min.x = this.min.y = this.min.z = 1 / 0, this.max.x = this.max.y = this.max.z = -1 / 0, this;
    }
    isEmpty() {
      return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
    }
    getCenter(t) {
      return this.isEmpty() ? t.set(0, 0, 0) : t.addVectors(this.min, this.max).multiplyScalar(0.5);
    }
    getSize(t) {
      return this.isEmpty() ? t.set(0, 0, 0) : t.subVectors(this.max, this.min);
    }
    expandByPoint(t) {
      return this.min.min(t), this.max.max(t), this;
    }
    expandByVector(t) {
      return this.min.sub(t), this.max.add(t), this;
    }
    expandByScalar(t) {
      return this.min.addScalar(-t), this.max.addScalar(t), this;
    }
    expandByObject(t, e = false) {
      t.updateWorldMatrix(false, false);
      let i = t.geometry;
      if (i !== void 0) {
        let a = i.getAttribute("position");
        if (e === true && a !== void 0 && t.isInstancedMesh !== true) for (let o = 0, r = a.count; o < r; o++) t.isMesh === true ? t.getVertexPosition(o, Zi) : Zi.fromBufferAttribute(a, o), Zi.applyMatrix4(t.matrixWorld), this.expandByPoint(Zi);
        else t.boundingBox !== void 0 ? (t.boundingBox === null && t.computeBoundingBox(), Br.copy(t.boundingBox)) : (i.boundingBox === null && i.computeBoundingBox(), Br.copy(i.boundingBox)), Br.applyMatrix4(t.matrixWorld), this.union(Br);
      }
      let s = t.children;
      for (let a = 0, o = s.length; a < o; a++) this.expandByObject(s[a], e);
      return this;
    }
    containsPoint(t) {
      return t.x >= this.min.x && t.x <= this.max.x && t.y >= this.min.y && t.y <= this.max.y && t.z >= this.min.z && t.z <= this.max.z;
    }
    containsBox(t) {
      return this.min.x <= t.min.x && t.max.x <= this.max.x && this.min.y <= t.min.y && t.max.y <= this.max.y && this.min.z <= t.min.z && t.max.z <= this.max.z;
    }
    getParameter(t, e) {
      return e.set((t.x - this.min.x) / (this.max.x - this.min.x), (t.y - this.min.y) / (this.max.y - this.min.y), (t.z - this.min.z) / (this.max.z - this.min.z));
    }
    intersectsBox(t) {
      return t.max.x >= this.min.x && t.min.x <= this.max.x && t.max.y >= this.min.y && t.min.y <= this.max.y && t.max.z >= this.min.z && t.min.z <= this.max.z;
    }
    intersectsSphere(t) {
      return this.clampPoint(t.center, Zi), Zi.distanceToSquared(t.center) <= t.radius * t.radius;
    }
    intersectsPlane(t) {
      let e, i;
      return t.normal.x > 0 ? (e = t.normal.x * this.min.x, i = t.normal.x * this.max.x) : (e = t.normal.x * this.max.x, i = t.normal.x * this.min.x), t.normal.y > 0 ? (e += t.normal.y * this.min.y, i += t.normal.y * this.max.y) : (e += t.normal.y * this.max.y, i += t.normal.y * this.min.y), t.normal.z > 0 ? (e += t.normal.z * this.min.z, i += t.normal.z * this.max.z) : (e += t.normal.z * this.max.z, i += t.normal.z * this.min.z), e <= -t.constant && i >= -t.constant;
    }
    intersectsTriangle(t) {
      if (this.isEmpty()) return false;
      this.getCenter(no), Gr.subVectors(this.max, no), sa.subVectors(t.a, no), aa.subVectors(t.b, no), oa.subVectors(t.c, no), Hn.subVectors(aa, sa), Pn.subVectors(oa, aa), Ss.subVectors(sa, oa);
      let e = [0, -Hn.z, Hn.y, 0, -Pn.z, Pn.y, 0, -Ss.z, Ss.y, Hn.z, 0, -Hn.x, Pn.z, 0, -Pn.x, Ss.z, 0, -Ss.x, -Hn.y, Hn.x, 0, -Pn.y, Pn.x, 0, -Ss.y, Ss.x, 0];
      return !ec(e, sa, aa, oa, Gr) || (e = [1, 0, 0, 0, 1, 0, 0, 0, 1], !ec(e, sa, aa, oa, Gr)) ? false : (Kr.crossVectors(Hn, Pn), e = [Kr.x, Kr.y, Kr.z], ec(e, sa, aa, oa, Gr));
    }
    clampPoint(t, e) {
      return e.copy(t).clamp(this.min, this.max);
    }
    distanceToPoint(t) {
      return this.clampPoint(t, Zi).distanceTo(t);
    }
    getBoundingSphere(t) {
      return this.isEmpty() ? t.makeEmpty() : (this.getCenter(t.center), t.radius = this.getSize(Zi).length() * 0.5), t;
    }
    intersect(t) {
      return this.min.max(t.min), this.max.min(t.max), this.isEmpty() && this.makeEmpty(), this;
    }
    union(t) {
      return this.min.min(t.min), this.max.max(t.max), this;
    }
    applyMatrix4(t) {
      return this.isEmpty() ? this : (Yn[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(t), Yn[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(t), Yn[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(t), Yn[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(t), Yn[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(t), Yn[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(t), Yn[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(t), Yn[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(t), this.setFromPoints(Yn), this);
    }
    translate(t) {
      return this.min.add(t), this.max.add(t), this;
    }
    equals(t) {
      return t.min.equals(this.min) && t.max.equals(this.max);
    }
    toJSON() {
      return { min: this.min.toArray(), max: this.max.toArray() };
    }
    fromJSON(t) {
      return this.min.fromArray(t.min), this.max.fromArray(t.max), this;
    }
  }, Yn = [new D(), new D(), new D(), new D(), new D(), new D(), new D(), new D()], Zi = new D(), Br = new Qi(), sa = new D(), aa = new D(), oa = new D(), Hn = new D(), Pn = new D(), Ss = new D(), no = new D(), Gr = new D(), Kr = new D(), Is = new D();
  function ec(n, t, e, i, s) {
    for (let a = 0, o = n.length - 3; a <= o; a += 3) {
      Is.fromArray(n, a);
      let r = s.x * Math.abs(Is.x) + s.y * Math.abs(Is.y) + s.z * Math.abs(Is.z), A = t.dot(Is), l = e.dot(Is), c = i.dot(Is);
      if (Math.max(-Math.max(A, l, c), Math.min(A, l, c)) > r) return false;
    }
    return true;
  }
  var pu = new Qi(), so = new D(), ic = new D(), mi = class {
    constructor(t = new D(), e = -1) {
      this.isSphere = true, this.center = t, this.radius = e;
    }
    set(t, e) {
      return this.center.copy(t), this.radius = e, this;
    }
    setFromPoints(t, e) {
      let i = this.center;
      e !== void 0 ? i.copy(e) : pu.setFromPoints(t).getCenter(i);
      let s = 0;
      for (let a = 0, o = t.length; a < o; a++) s = Math.max(s, i.distanceToSquared(t[a]));
      return this.radius = Math.sqrt(s), this;
    }
    copy(t) {
      return this.center.copy(t.center), this.radius = t.radius, this;
    }
    isEmpty() {
      return this.radius < 0;
    }
    makeEmpty() {
      return this.center.set(0, 0, 0), this.radius = -1, this;
    }
    containsPoint(t) {
      return t.distanceToSquared(this.center) <= this.radius * this.radius;
    }
    distanceToPoint(t) {
      return t.distanceTo(this.center) - this.radius;
    }
    intersectsSphere(t) {
      let e = this.radius + t.radius;
      return t.center.distanceToSquared(this.center) <= e * e;
    }
    intersectsBox(t) {
      return t.intersectsSphere(this);
    }
    intersectsPlane(t) {
      return Math.abs(t.distanceToPoint(this.center)) <= this.radius;
    }
    clampPoint(t, e) {
      let i = this.center.distanceToSquared(t);
      return e.copy(t), i > this.radius * this.radius && (e.sub(this.center).normalize(), e.multiplyScalar(this.radius).add(this.center)), e;
    }
    getBoundingBox(t) {
      return this.isEmpty() ? (t.makeEmpty(), t) : (t.set(this.center, this.center), t.expandByScalar(this.radius), t);
    }
    applyMatrix4(t) {
      return this.center.applyMatrix4(t), this.radius = this.radius * t.getMaxScaleOnAxis(), this;
    }
    translate(t) {
      return this.center.add(t), this;
    }
    expandByPoint(t) {
      if (this.isEmpty()) return this.center.copy(t), this.radius = 0, this;
      so.subVectors(t, this.center);
      let e = so.lengthSq();
      if (e > this.radius * this.radius) {
        let i = Math.sqrt(e), s = (i - this.radius) * 0.5;
        this.center.addScaledVector(so, s / i), this.radius += s;
      }
      return this;
    }
    union(t) {
      return t.isEmpty() ? this : this.isEmpty() ? (this.copy(t), this) : (this.center.equals(t.center) === true ? this.radius = Math.max(this.radius, t.radius) : (ic.subVectors(t.center, this.center).setLength(t.radius), this.expandByPoint(so.copy(t.center).add(ic)), this.expandByPoint(so.copy(t.center).sub(ic))), this);
    }
    equals(t) {
      return t.center.equals(this.center) && t.radius === this.radius;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    toJSON() {
      return { radius: this.radius, center: this.center.toArray() };
    }
    fromJSON(t) {
      return this.radius = t.radius, this.center.fromArray(t.center), this;
    }
  }, qn = new D(), nc = new D(), fr = new D(), _n = new D(), sc = new D(), Wr = new D(), ac = new D(), qs = class {
    constructor(t = new D(), e = new D(0, 0, -1)) {
      this.origin = t, this.direction = e;
    }
    set(t, e) {
      return this.origin.copy(t), this.direction.copy(e), this;
    }
    copy(t) {
      return this.origin.copy(t.origin), this.direction.copy(t.direction), this;
    }
    at(t, e) {
      return e.copy(this.origin).addScaledVector(this.direction, t);
    }
    lookAt(t) {
      return this.direction.copy(t).sub(this.origin).normalize(), this;
    }
    recast(t) {
      return this.origin.copy(this.at(t, qn)), this;
    }
    closestPointToPoint(t, e) {
      e.subVectors(t, this.origin);
      let i = e.dot(this.direction);
      return i < 0 ? e.copy(this.origin) : e.copy(this.origin).addScaledVector(this.direction, i);
    }
    distanceToPoint(t) {
      return Math.sqrt(this.distanceSqToPoint(t));
    }
    distanceSqToPoint(t) {
      let e = qn.subVectors(t, this.origin).dot(this.direction);
      return e < 0 ? this.origin.distanceToSquared(t) : (qn.copy(this.origin).addScaledVector(this.direction, e), qn.distanceToSquared(t));
    }
    distanceSqToSegment(t, e, i, s) {
      nc.copy(t).add(e).multiplyScalar(0.5), fr.copy(e).sub(t).normalize(), _n.copy(this.origin).sub(nc);
      let a = t.distanceTo(e) * 0.5, o = -this.direction.dot(fr), r = _n.dot(this.direction), A = -_n.dot(fr), l = _n.lengthSq(), c = Math.abs(1 - o * o), h, p, E, u;
      if (c > 0) if (h = o * A - r, p = o * r - A, u = a * c, h >= 0) if (p >= -u) if (p <= u) {
        let M = 1 / c;
        h *= M, p *= M, E = h * (h + o * p + 2 * r) + p * (o * h + p + 2 * A) + l;
      } else p = a, h = Math.max(0, -(o * p + r)), E = -h * h + p * (p + 2 * A) + l;
      else p = -a, h = Math.max(0, -(o * p + r)), E = -h * h + p * (p + 2 * A) + l;
      else p <= -u ? (h = Math.max(0, -(-o * a + r)), p = h > 0 ? -a : Math.min(Math.max(-a, -A), a), E = -h * h + p * (p + 2 * A) + l) : p <= u ? (h = 0, p = Math.min(Math.max(-a, -A), a), E = p * (p + 2 * A) + l) : (h = Math.max(0, -(o * a + r)), p = h > 0 ? a : Math.min(Math.max(-a, -A), a), E = -h * h + p * (p + 2 * A) + l);
      else p = o > 0 ? -a : a, h = Math.max(0, -(o * p + r)), E = -h * h + p * (p + 2 * A) + l;
      return i && i.copy(this.origin).addScaledVector(this.direction, h), s && s.copy(nc).addScaledVector(fr, p), E;
    }
    intersectSphere(t, e) {
      qn.subVectors(t.center, this.origin);
      let i = qn.dot(this.direction), s = qn.dot(qn) - i * i, a = t.radius * t.radius;
      if (s > a) return null;
      let o = Math.sqrt(a - s), r = i - o, A = i + o;
      return A < 0 ? null : r < 0 ? this.at(A, e) : this.at(r, e);
    }
    intersectsSphere(t) {
      return t.radius < 0 ? false : this.distanceSqToPoint(t.center) <= t.radius * t.radius;
    }
    distanceToPlane(t) {
      let e = t.normal.dot(this.direction);
      if (e === 0) return t.distanceToPoint(this.origin) === 0 ? 0 : null;
      let i = -(this.origin.dot(t.normal) + t.constant) / e;
      return i >= 0 ? i : null;
    }
    intersectPlane(t, e) {
      let i = this.distanceToPlane(t);
      return i === null ? null : this.at(i, e);
    }
    intersectsPlane(t) {
      let e = t.distanceToPoint(this.origin);
      return e === 0 || t.normal.dot(this.direction) * e < 0;
    }
    intersectBox(t, e) {
      let i, s, a, o, r, A, l = 1 / this.direction.x, c = 1 / this.direction.y, h = 1 / this.direction.z, p = this.origin;
      return l >= 0 ? (i = (t.min.x - p.x) * l, s = (t.max.x - p.x) * l) : (i = (t.max.x - p.x) * l, s = (t.min.x - p.x) * l), c >= 0 ? (a = (t.min.y - p.y) * c, o = (t.max.y - p.y) * c) : (a = (t.max.y - p.y) * c, o = (t.min.y - p.y) * c), i > o || a > s || ((a > i || isNaN(i)) && (i = a), (o < s || isNaN(s)) && (s = o), h >= 0 ? (r = (t.min.z - p.z) * h, A = (t.max.z - p.z) * h) : (r = (t.max.z - p.z) * h, A = (t.min.z - p.z) * h), i > A || r > s) || ((r > i || i !== i) && (i = r), (A < s || s !== s) && (s = A), s < 0) ? null : this.at(i >= 0 ? i : s, e);
    }
    intersectsBox(t) {
      return this.intersectBox(t, qn) !== null;
    }
    intersectTriangle(t, e, i, s, a) {
      sc.subVectors(e, t), Wr.subVectors(i, t), ac.crossVectors(sc, Wr);
      let o = this.direction.dot(ac), r;
      if (o > 0) {
        if (s) return null;
        r = 1;
      } else if (o < 0) r = -1, o = -o;
      else return null;
      _n.subVectors(this.origin, t);
      let A = r * this.direction.dot(Wr.crossVectors(_n, Wr));
      if (A < 0) return null;
      let l = r * this.direction.dot(sc.cross(_n));
      if (l < 0 || A + l > o) return null;
      let c = -r * _n.dot(ac);
      return c < 0 ? null : this.at(c / o, a);
    }
    applyMatrix4(t) {
      return this.origin.applyMatrix4(t), this.direction.transformDirection(t), this;
    }
    equals(t) {
      return t.origin.equals(this.origin) && t.direction.equals(this.direction);
    }
    clone() {
      return new this.constructor().copy(this);
    }
  }, Ht = class n {
    constructor(t, e, i, s, a, o, r, A, l, c, h, p, E, u, M, g) {
      n.prototype.isMatrix4 = true, this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], t !== void 0 && this.set(t, e, i, s, a, o, r, A, l, c, h, p, E, u, M, g);
    }
    set(t, e, i, s, a, o, r, A, l, c, h, p, E, u, M, g) {
      let m = this.elements;
      return m[0] = t, m[4] = e, m[8] = i, m[12] = s, m[1] = a, m[5] = o, m[9] = r, m[13] = A, m[2] = l, m[6] = c, m[10] = h, m[14] = p, m[3] = E, m[7] = u, m[11] = M, m[15] = g, this;
    }
    identity() {
      return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
    }
    clone() {
      return new n().fromArray(this.elements);
    }
    copy(t) {
      let e = this.elements, i = t.elements;
      return e[0] = i[0], e[1] = i[1], e[2] = i[2], e[3] = i[3], e[4] = i[4], e[5] = i[5], e[6] = i[6], e[7] = i[7], e[8] = i[8], e[9] = i[9], e[10] = i[10], e[11] = i[11], e[12] = i[12], e[13] = i[13], e[14] = i[14], e[15] = i[15], this;
    }
    copyPosition(t) {
      let e = this.elements, i = t.elements;
      return e[12] = i[12], e[13] = i[13], e[14] = i[14], this;
    }
    setFromMatrix3(t) {
      let e = t.elements;
      return this.set(e[0], e[3], e[6], 0, e[1], e[4], e[7], 0, e[2], e[5], e[8], 0, 0, 0, 0, 1), this;
    }
    extractBasis(t, e, i) {
      return t.setFromMatrixColumn(this, 0), e.setFromMatrixColumn(this, 1), i.setFromMatrixColumn(this, 2), this;
    }
    makeBasis(t, e, i) {
      return this.set(t.x, e.x, i.x, 0, t.y, e.y, i.y, 0, t.z, e.z, i.z, 0, 0, 0, 0, 1), this;
    }
    extractRotation(t) {
      let e = this.elements, i = t.elements, s = 1 / ra.setFromMatrixColumn(t, 0).length(), a = 1 / ra.setFromMatrixColumn(t, 1).length(), o = 1 / ra.setFromMatrixColumn(t, 2).length();
      return e[0] = i[0] * s, e[1] = i[1] * s, e[2] = i[2] * s, e[3] = 0, e[4] = i[4] * a, e[5] = i[5] * a, e[6] = i[6] * a, e[7] = 0, e[8] = i[8] * o, e[9] = i[9] * o, e[10] = i[10] * o, e[11] = 0, e[12] = 0, e[13] = 0, e[14] = 0, e[15] = 1, this;
    }
    makeRotationFromEuler(t) {
      let e = this.elements, i = t.x, s = t.y, a = t.z, o = Math.cos(i), r = Math.sin(i), A = Math.cos(s), l = Math.sin(s), c = Math.cos(a), h = Math.sin(a);
      if (t.order === "XYZ") {
        let p = o * c, E = o * h, u = r * c, M = r * h;
        e[0] = A * c, e[4] = -A * h, e[8] = l, e[1] = E + u * l, e[5] = p - M * l, e[9] = -r * A, e[2] = M - p * l, e[6] = u + E * l, e[10] = o * A;
      } else if (t.order === "YXZ") {
        let p = A * c, E = A * h, u = l * c, M = l * h;
        e[0] = p + M * r, e[4] = u * r - E, e[8] = o * l, e[1] = o * h, e[5] = o * c, e[9] = -r, e[2] = E * r - u, e[6] = M + p * r, e[10] = o * A;
      } else if (t.order === "ZXY") {
        let p = A * c, E = A * h, u = l * c, M = l * h;
        e[0] = p - M * r, e[4] = -o * h, e[8] = u + E * r, e[1] = E + u * r, e[5] = o * c, e[9] = M - p * r, e[2] = -o * l, e[6] = r, e[10] = o * A;
      } else if (t.order === "ZYX") {
        let p = o * c, E = o * h, u = r * c, M = r * h;
        e[0] = A * c, e[4] = u * l - E, e[8] = p * l + M, e[1] = A * h, e[5] = M * l + p, e[9] = E * l - u, e[2] = -l, e[6] = r * A, e[10] = o * A;
      } else if (t.order === "YZX") {
        let p = o * A, E = o * l, u = r * A, M = r * l;
        e[0] = A * c, e[4] = M - p * h, e[8] = u * h + E, e[1] = h, e[5] = o * c, e[9] = -r * c, e[2] = -l * c, e[6] = E * h + u, e[10] = p - M * h;
      } else if (t.order === "XZY") {
        let p = o * A, E = o * l, u = r * A, M = r * l;
        e[0] = A * c, e[4] = -h, e[8] = l * c, e[1] = p * h + M, e[5] = o * c, e[9] = E * h - u, e[2] = u * h - E, e[6] = r * c, e[10] = M * h + p;
      }
      return e[3] = 0, e[7] = 0, e[11] = 0, e[12] = 0, e[13] = 0, e[14] = 0, e[15] = 1, this;
    }
    makeRotationFromQuaternion(t) {
      return this.compose(Eu, t, mu);
    }
    lookAt(t, e, i) {
      let s = this.elements;
      return Ci.subVectors(t, e), Ci.lengthSq() === 0 && (Ci.z = 1), Ci.normalize(), $n.crossVectors(i, Ci), $n.lengthSq() === 0 && (Math.abs(i.z) === 1 ? Ci.x += 1e-4 : Ci.z += 1e-4, Ci.normalize(), $n.crossVectors(i, Ci)), $n.normalize(), Dr.crossVectors(Ci, $n), s[0] = $n.x, s[4] = Dr.x, s[8] = Ci.x, s[1] = $n.y, s[5] = Dr.y, s[9] = Ci.y, s[2] = $n.z, s[6] = Dr.z, s[10] = Ci.z, this;
    }
    multiply(t) {
      return this.multiplyMatrices(this, t);
    }
    premultiply(t) {
      return this.multiplyMatrices(t, this);
    }
    multiplyMatrices(t, e) {
      let i = t.elements, s = e.elements, a = this.elements, o = i[0], r = i[4], A = i[8], l = i[12], c = i[1], h = i[5], p = i[9], E = i[13], u = i[2], M = i[6], g = i[10], m = i[14], d = i[3], I = i[7], S = i[11], C = i[15], Q = s[0], B = s[4], q = s[8], U = s[12], R = s[1], k = s[5], y = s[9], V = s[13], w = s[2], T = s[6], N = s[10], W = s[14], b = s[3], X = s[7], J = s[11], _ = s[15];
      return a[0] = o * Q + r * R + A * w + l * b, a[4] = o * B + r * k + A * T + l * X, a[8] = o * q + r * y + A * N + l * J, a[12] = o * U + r * V + A * W + l * _, a[1] = c * Q + h * R + p * w + E * b, a[5] = c * B + h * k + p * T + E * X, a[9] = c * q + h * y + p * N + E * J, a[13] = c * U + h * V + p * W + E * _, a[2] = u * Q + M * R + g * w + m * b, a[6] = u * B + M * k + g * T + m * X, a[10] = u * q + M * y + g * N + m * J, a[14] = u * U + M * V + g * W + m * _, a[3] = d * Q + I * R + S * w + C * b, a[7] = d * B + I * k + S * T + C * X, a[11] = d * q + I * y + S * N + C * J, a[15] = d * U + I * V + S * W + C * _, this;
    }
    multiplyScalar(t) {
      let e = this.elements;
      return e[0] *= t, e[4] *= t, e[8] *= t, e[12] *= t, e[1] *= t, e[5] *= t, e[9] *= t, e[13] *= t, e[2] *= t, e[6] *= t, e[10] *= t, e[14] *= t, e[3] *= t, e[7] *= t, e[11] *= t, e[15] *= t, this;
    }
    determinant() {
      let t = this.elements, e = t[0], i = t[4], s = t[8], a = t[12], o = t[1], r = t[5], A = t[9], l = t[13], c = t[2], h = t[6], p = t[10], E = t[14], u = t[3], M = t[7], g = t[11], m = t[15];
      return u * (+a * A * h - s * l * h - a * r * p + i * l * p + s * r * E - i * A * E) + M * (+e * A * E - e * l * p + a * o * p - s * o * E + s * l * c - a * A * c) + g * (+e * l * h - e * r * E - a * o * h + i * o * E + a * r * c - i * l * c) + m * (-s * r * c - e * A * h + e * r * p + s * o * h - i * o * p + i * A * c);
    }
    transpose() {
      let t = this.elements, e;
      return e = t[1], t[1] = t[4], t[4] = e, e = t[2], t[2] = t[8], t[8] = e, e = t[6], t[6] = t[9], t[9] = e, e = t[3], t[3] = t[12], t[12] = e, e = t[7], t[7] = t[13], t[13] = e, e = t[11], t[11] = t[14], t[14] = e, this;
    }
    setPosition(t, e, i) {
      let s = this.elements;
      return t.isVector3 ? (s[12] = t.x, s[13] = t.y, s[14] = t.z) : (s[12] = t, s[13] = e, s[14] = i), this;
    }
    invert() {
      let t = this.elements, e = t[0], i = t[1], s = t[2], a = t[3], o = t[4], r = t[5], A = t[6], l = t[7], c = t[8], h = t[9], p = t[10], E = t[11], u = t[12], M = t[13], g = t[14], m = t[15], d = h * g * l - M * p * l + M * A * E - r * g * E - h * A * m + r * p * m, I = u * p * l - c * g * l - u * A * E + o * g * E + c * A * m - o * p * m, S = c * M * l - u * h * l + u * r * E - o * M * E - c * r * m + o * h * m, C = u * h * A - c * M * A - u * r * p + o * M * p + c * r * g - o * h * g, Q = e * d + i * I + s * S + a * C;
      if (Q === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      let B = 1 / Q;
      return t[0] = d * B, t[1] = (M * p * a - h * g * a - M * s * E + i * g * E + h * s * m - i * p * m) * B, t[2] = (r * g * a - M * A * a + M * s * l - i * g * l - r * s * m + i * A * m) * B, t[3] = (h * A * a - r * p * a - h * s * l + i * p * l + r * s * E - i * A * E) * B, t[4] = I * B, t[5] = (c * g * a - u * p * a + u * s * E - e * g * E - c * s * m + e * p * m) * B, t[6] = (u * A * a - o * g * a - u * s * l + e * g * l + o * s * m - e * A * m) * B, t[7] = (o * p * a - c * A * a + c * s * l - e * p * l - o * s * E + e * A * E) * B, t[8] = S * B, t[9] = (u * h * a - c * M * a - u * i * E + e * M * E + c * i * m - e * h * m) * B, t[10] = (o * M * a - u * r * a + u * i * l - e * M * l - o * i * m + e * r * m) * B, t[11] = (c * r * a - o * h * a - c * i * l + e * h * l + o * i * E - e * r * E) * B, t[12] = C * B, t[13] = (c * M * s - u * h * s + u * i * p - e * M * p - c * i * g + e * h * g) * B, t[14] = (u * r * s - o * M * s - u * i * A + e * M * A + o * i * g - e * r * g) * B, t[15] = (o * h * s - c * r * s + c * i * A - e * h * A - o * i * p + e * r * p) * B, this;
    }
    scale(t) {
      let e = this.elements, i = t.x, s = t.y, a = t.z;
      return e[0] *= i, e[4] *= s, e[8] *= a, e[1] *= i, e[5] *= s, e[9] *= a, e[2] *= i, e[6] *= s, e[10] *= a, e[3] *= i, e[7] *= s, e[11] *= a, this;
    }
    getMaxScaleOnAxis() {
      let t = this.elements, e = t[0] * t[0] + t[1] * t[1] + t[2] * t[2], i = t[4] * t[4] + t[5] * t[5] + t[6] * t[6], s = t[8] * t[8] + t[9] * t[9] + t[10] * t[10];
      return Math.sqrt(Math.max(e, i, s));
    }
    makeTranslation(t, e, i) {
      return t.isVector3 ? this.set(1, 0, 0, t.x, 0, 1, 0, t.y, 0, 0, 1, t.z, 0, 0, 0, 1) : this.set(1, 0, 0, t, 0, 1, 0, e, 0, 0, 1, i, 0, 0, 0, 1), this;
    }
    makeRotationX(t) {
      let e = Math.cos(t), i = Math.sin(t);
      return this.set(1, 0, 0, 0, 0, e, -i, 0, 0, i, e, 0, 0, 0, 0, 1), this;
    }
    makeRotationY(t) {
      let e = Math.cos(t), i = Math.sin(t);
      return this.set(e, 0, i, 0, 0, 1, 0, 0, -i, 0, e, 0, 0, 0, 0, 1), this;
    }
    makeRotationZ(t) {
      let e = Math.cos(t), i = Math.sin(t);
      return this.set(e, -i, 0, 0, i, e, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
    }
    makeRotationAxis(t, e) {
      let i = Math.cos(e), s = Math.sin(e), a = 1 - i, o = t.x, r = t.y, A = t.z, l = a * o, c = a * r;
      return this.set(l * o + i, l * r - s * A, l * A + s * r, 0, l * r + s * A, c * r + i, c * A - s * o, 0, l * A - s * r, c * A + s * o, a * A * A + i, 0, 0, 0, 0, 1), this;
    }
    makeScale(t, e, i) {
      return this.set(t, 0, 0, 0, 0, e, 0, 0, 0, 0, i, 0, 0, 0, 0, 1), this;
    }
    makeShear(t, e, i, s, a, o) {
      return this.set(1, i, a, 0, t, 1, o, 0, e, s, 1, 0, 0, 0, 0, 1), this;
    }
    compose(t, e, i) {
      let s = this.elements, a = e._x, o = e._y, r = e._z, A = e._w, l = a + a, c = o + o, h = r + r, p = a * l, E = a * c, u = a * h, M = o * c, g = o * h, m = r * h, d = A * l, I = A * c, S = A * h, C = i.x, Q = i.y, B = i.z;
      return s[0] = (1 - (M + m)) * C, s[1] = (E + S) * C, s[2] = (u - I) * C, s[3] = 0, s[4] = (E - S) * Q, s[5] = (1 - (p + m)) * Q, s[6] = (g + d) * Q, s[7] = 0, s[8] = (u + I) * B, s[9] = (g - d) * B, s[10] = (1 - (p + M)) * B, s[11] = 0, s[12] = t.x, s[13] = t.y, s[14] = t.z, s[15] = 1, this;
    }
    decompose(t, e, i) {
      let s = this.elements, a = ra.set(s[0], s[1], s[2]).length(), o = ra.set(s[4], s[5], s[6]).length(), r = ra.set(s[8], s[9], s[10]).length();
      this.determinant() < 0 && (a = -a), t.x = s[12], t.y = s[13], t.z = s[14], Li.copy(this);
      let l = 1 / a, c = 1 / o, h = 1 / r;
      return Li.elements[0] *= l, Li.elements[1] *= l, Li.elements[2] *= l, Li.elements[4] *= c, Li.elements[5] *= c, Li.elements[6] *= c, Li.elements[8] *= h, Li.elements[9] *= h, Li.elements[10] *= h, e.setFromRotationMatrix(Li), i.x = a, i.y = o, i.z = r, this;
    }
    makePerspective(t, e, i, s, a, o, r = Oi, A = false) {
      let l = this.elements, c = 2 * a / (e - t), h = 2 * a / (i - s), p = (e + t) / (e - t), E = (i + s) / (i - s), u, M;
      if (A) u = a / (o - a), M = o * a / (o - a);
      else if (r === Oi) u = -(o + a) / (o - a), M = -2 * o * a / (o - a);
      else if (r === Ro) u = -o / (o - a), M = -o * a / (o - a);
      else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + r);
      return l[0] = c, l[4] = 0, l[8] = p, l[12] = 0, l[1] = 0, l[5] = h, l[9] = E, l[13] = 0, l[2] = 0, l[6] = 0, l[10] = u, l[14] = M, l[3] = 0, l[7] = 0, l[11] = -1, l[15] = 0, this;
    }
    makeOrthographic(t, e, i, s, a, o, r = Oi, A = false) {
      let l = this.elements, c = 2 / (e - t), h = 2 / (i - s), p = -(e + t) / (e - t), E = -(i + s) / (i - s), u, M;
      if (A) u = 1 / (o - a), M = o / (o - a);
      else if (r === Oi) u = -2 / (o - a), M = -(o + a) / (o - a);
      else if (r === Ro) u = -1 / (o - a), M = -a / (o - a);
      else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + r);
      return l[0] = c, l[4] = 0, l[8] = 0, l[12] = p, l[1] = 0, l[5] = h, l[9] = 0, l[13] = E, l[2] = 0, l[6] = 0, l[10] = u, l[14] = M, l[3] = 0, l[7] = 0, l[11] = 0, l[15] = 1, this;
    }
    equals(t) {
      let e = this.elements, i = t.elements;
      for (let s = 0; s < 16; s++) if (e[s] !== i[s]) return false;
      return true;
    }
    fromArray(t, e = 0) {
      for (let i = 0; i < 16; i++) this.elements[i] = t[i + e];
      return this;
    }
    toArray(t = [], e = 0) {
      let i = this.elements;
      return t[e] = i[0], t[e + 1] = i[1], t[e + 2] = i[2], t[e + 3] = i[3], t[e + 4] = i[4], t[e + 5] = i[5], t[e + 6] = i[6], t[e + 7] = i[7], t[e + 8] = i[8], t[e + 9] = i[9], t[e + 10] = i[10], t[e + 11] = i[11], t[e + 12] = i[12], t[e + 13] = i[13], t[e + 14] = i[14], t[e + 15] = i[15], t;
    }
  }, ra = new D(), Li = new Ht(), Eu = new D(0, 0, 0), mu = new D(1, 1, 1), $n = new D(), Dr = new D(), Ci = new D(), wp = new Ht(), Fp = new Ei(), Ai = class n {
    constructor(t = 0, e = 0, i = 0, s = n.DEFAULT_ORDER) {
      this.isEuler = true, this._x = t, this._y = e, this._z = i, this._order = s;
    }
    get x() {
      return this._x;
    }
    set x(t) {
      this._x = t, this._onChangeCallback();
    }
    get y() {
      return this._y;
    }
    set y(t) {
      this._y = t, this._onChangeCallback();
    }
    get z() {
      return this._z;
    }
    set z(t) {
      this._z = t, this._onChangeCallback();
    }
    get order() {
      return this._order;
    }
    set order(t) {
      this._order = t, this._onChangeCallback();
    }
    set(t, e, i, s = this._order) {
      return this._x = t, this._y = e, this._z = i, this._order = s, this._onChangeCallback(), this;
    }
    clone() {
      return new this.constructor(this._x, this._y, this._z, this._order);
    }
    copy(t) {
      return this._x = t._x, this._y = t._y, this._z = t._z, this._order = t._order, this._onChangeCallback(), this;
    }
    setFromRotationMatrix(t, e = this._order, i = true) {
      let s = t.elements, a = s[0], o = s[4], r = s[8], A = s[1], l = s[5], c = s[9], h = s[2], p = s[6], E = s[10];
      switch (e) {
        case "XYZ":
          this._y = Math.asin(ie(r, -1, 1)), Math.abs(r) < 0.9999999 ? (this._x = Math.atan2(-c, E), this._z = Math.atan2(-o, a)) : (this._x = Math.atan2(p, l), this._z = 0);
          break;
        case "YXZ":
          this._x = Math.asin(-ie(c, -1, 1)), Math.abs(c) < 0.9999999 ? (this._y = Math.atan2(r, E), this._z = Math.atan2(A, l)) : (this._y = Math.atan2(-h, a), this._z = 0);
          break;
        case "ZXY":
          this._x = Math.asin(ie(p, -1, 1)), Math.abs(p) < 0.9999999 ? (this._y = Math.atan2(-h, E), this._z = Math.atan2(-o, l)) : (this._y = 0, this._z = Math.atan2(A, a));
          break;
        case "ZYX":
          this._y = Math.asin(-ie(h, -1, 1)), Math.abs(h) < 0.9999999 ? (this._x = Math.atan2(p, E), this._z = Math.atan2(A, a)) : (this._x = 0, this._z = Math.atan2(-o, l));
          break;
        case "YZX":
          this._z = Math.asin(ie(A, -1, 1)), Math.abs(A) < 0.9999999 ? (this._x = Math.atan2(-c, l), this._y = Math.atan2(-h, a)) : (this._x = 0, this._y = Math.atan2(r, E));
          break;
        case "XZY":
          this._z = Math.asin(-ie(o, -1, 1)), Math.abs(o) < 0.9999999 ? (this._x = Math.atan2(p, l), this._y = Math.atan2(r, a)) : (this._x = Math.atan2(-c, E), this._y = 0);
          break;
        default:
          console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: " + e);
      }
      return this._order = e, i === true && this._onChangeCallback(), this;
    }
    setFromQuaternion(t, e, i) {
      return wp.makeRotationFromQuaternion(t), this.setFromRotationMatrix(wp, e, i);
    }
    setFromVector3(t, e = this._order) {
      return this.set(t.x, t.y, t.z, e);
    }
    reorder(t) {
      return Fp.setFromEuler(this), this.setFromQuaternion(Fp, t);
    }
    equals(t) {
      return t._x === this._x && t._y === this._y && t._z === this._z && t._order === this._order;
    }
    fromArray(t) {
      return this._x = t[0], this._y = t[1], this._z = t[2], t[3] !== void 0 && (this._order = t[3]), this._onChangeCallback(), this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this._x, t[e + 1] = this._y, t[e + 2] = this._z, t[e + 3] = this._order, t;
    }
    _onChange(t) {
      return this._onChangeCallback = t, this;
    }
    _onChangeCallback() {
    }
    *[Symbol.iterator]() {
      yield this._x, yield this._y, yield this._z, yield this._order;
    }
  };
  Ai.DEFAULT_ORDER = "XYZ";
  var Co = class {
    constructor() {
      this.mask = 1;
    }
    set(t) {
      this.mask = (1 << t | 0) >>> 0;
    }
    enable(t) {
      this.mask |= 1 << t | 0;
    }
    enableAll() {
      this.mask = -1;
    }
    toggle(t) {
      this.mask ^= 1 << t | 0;
    }
    disable(t) {
      this.mask &= ~(1 << t | 0);
    }
    disableAll() {
      this.mask = 0;
    }
    test(t) {
      return (this.mask & t.mask) !== 0;
    }
    isEnabled(t) {
      return (this.mask & (1 << t | 0)) !== 0;
    }
  }, gu = 0, Tp = new D(), Aa = new Ei(), Bn = new Ht(), Vr = new D(), ao = new D(), uu = new D(), Mu = new Ei(), Np = new D(1, 0, 0), Jp = new D(0, 1, 0), Zp = new D(0, 0, 1), Lp = { type: "added" }, Su = { type: "removed" }, la = { type: "childadded", child: null }, oc = { type: "childremoved", child: null }, Me = class n extends Dn {
    constructor() {
      super(), this.isObject3D = true, Object.defineProperty(this, "id", { value: gu++ }), this.uuid = Vi(), this.name = "", this.type = "Object3D", this.parent = null, this.children = [], this.up = n.DEFAULT_UP.clone();
      let t = new D(), e = new Ai(), i = new Ei(), s = new D(1, 1, 1);
      function a() {
        i.setFromEuler(e, false);
      }
      function o() {
        e.setFromQuaternion(i, void 0, false);
      }
      e._onChange(a), i._onChange(o), Object.defineProperties(this, { position: { configurable: true, enumerable: true, value: t }, rotation: { configurable: true, enumerable: true, value: e }, quaternion: { configurable: true, enumerable: true, value: i }, scale: { configurable: true, enumerable: true, value: s }, modelViewMatrix: { value: new Ht() }, normalMatrix: { value: new $t() } }), this.matrix = new Ht(), this.matrixWorld = new Ht(), this.matrixAutoUpdate = n.DEFAULT_MATRIX_AUTO_UPDATE, this.matrixWorldAutoUpdate = n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = false, this.layers = new Co(), this.visible = true, this.castShadow = false, this.receiveShadow = false, this.frustumCulled = true, this.renderOrder = 0, this.animations = [], this.customDepthMaterial = void 0, this.customDistanceMaterial = void 0, this.userData = {};
    }
    onBeforeShadow() {
    }
    onAfterShadow() {
    }
    onBeforeRender() {
    }
    onAfterRender() {
    }
    applyMatrix4(t) {
      this.matrixAutoUpdate && this.updateMatrix(), this.matrix.premultiply(t), this.matrix.decompose(this.position, this.quaternion, this.scale);
    }
    applyQuaternion(t) {
      return this.quaternion.premultiply(t), this;
    }
    setRotationFromAxisAngle(t, e) {
      this.quaternion.setFromAxisAngle(t, e);
    }
    setRotationFromEuler(t) {
      this.quaternion.setFromEuler(t, true);
    }
    setRotationFromMatrix(t) {
      this.quaternion.setFromRotationMatrix(t);
    }
    setRotationFromQuaternion(t) {
      this.quaternion.copy(t);
    }
    rotateOnAxis(t, e) {
      return Aa.setFromAxisAngle(t, e), this.quaternion.multiply(Aa), this;
    }
    rotateOnWorldAxis(t, e) {
      return Aa.setFromAxisAngle(t, e), this.quaternion.premultiply(Aa), this;
    }
    rotateX(t) {
      return this.rotateOnAxis(Np, t);
    }
    rotateY(t) {
      return this.rotateOnAxis(Jp, t);
    }
    rotateZ(t) {
      return this.rotateOnAxis(Zp, t);
    }
    translateOnAxis(t, e) {
      return Tp.copy(t).applyQuaternion(this.quaternion), this.position.add(Tp.multiplyScalar(e)), this;
    }
    translateX(t) {
      return this.translateOnAxis(Np, t);
    }
    translateY(t) {
      return this.translateOnAxis(Jp, t);
    }
    translateZ(t) {
      return this.translateOnAxis(Zp, t);
    }
    localToWorld(t) {
      return this.updateWorldMatrix(true, false), t.applyMatrix4(this.matrixWorld);
    }
    worldToLocal(t) {
      return this.updateWorldMatrix(true, false), t.applyMatrix4(Bn.copy(this.matrixWorld).invert());
    }
    lookAt(t, e, i) {
      t.isVector3 ? Vr.copy(t) : Vr.set(t, e, i);
      let s = this.parent;
      this.updateWorldMatrix(true, false), ao.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? Bn.lookAt(ao, Vr, this.up) : Bn.lookAt(Vr, ao, this.up), this.quaternion.setFromRotationMatrix(Bn), s && (Bn.extractRotation(s.matrixWorld), Aa.setFromRotationMatrix(Bn), this.quaternion.premultiply(Aa.invert()));
    }
    add(t) {
      if (arguments.length > 1) {
        for (let e = 0; e < arguments.length; e++) this.add(arguments[e]);
        return this;
      }
      return t === this ? (console.error("THREE.Object3D.add: object can't be added as a child of itself.", t), this) : (t && t.isObject3D ? (t.removeFromParent(), t.parent = this, this.children.push(t), t.dispatchEvent(Lp), la.child = t, this.dispatchEvent(la), la.child = null) : console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.", t), this);
    }
    remove(t) {
      if (arguments.length > 1) {
        for (let i = 0; i < arguments.length; i++) this.remove(arguments[i]);
        return this;
      }
      let e = this.children.indexOf(t);
      return e !== -1 && (t.parent = null, this.children.splice(e, 1), t.dispatchEvent(Su), oc.child = t, this.dispatchEvent(oc), oc.child = null), this;
    }
    removeFromParent() {
      let t = this.parent;
      return t !== null && t.remove(this), this;
    }
    clear() {
      return this.remove(...this.children);
    }
    attach(t) {
      return this.updateWorldMatrix(true, false), Bn.copy(this.matrixWorld).invert(), t.parent !== null && (t.parent.updateWorldMatrix(true, false), Bn.multiply(t.parent.matrixWorld)), t.applyMatrix4(Bn), t.removeFromParent(), t.parent = this, this.children.push(t), t.updateWorldMatrix(false, true), t.dispatchEvent(Lp), la.child = t, this.dispatchEvent(la), la.child = null, this;
    }
    getObjectById(t) {
      return this.getObjectByProperty("id", t);
    }
    getObjectByName(t) {
      return this.getObjectByProperty("name", t);
    }
    getObjectByProperty(t, e) {
      if (this[t] === e) return this;
      for (let i = 0, s = this.children.length; i < s; i++) {
        let o = this.children[i].getObjectByProperty(t, e);
        if (o !== void 0) return o;
      }
    }
    getObjectsByProperty(t, e, i = []) {
      this[t] === e && i.push(this);
      let s = this.children;
      for (let a = 0, o = s.length; a < o; a++) s[a].getObjectsByProperty(t, e, i);
      return i;
    }
    getWorldPosition(t) {
      return this.updateWorldMatrix(true, false), t.setFromMatrixPosition(this.matrixWorld);
    }
    getWorldQuaternion(t) {
      return this.updateWorldMatrix(true, false), this.matrixWorld.decompose(ao, t, uu), t;
    }
    getWorldScale(t) {
      return this.updateWorldMatrix(true, false), this.matrixWorld.decompose(ao, Mu, t), t;
    }
    getWorldDirection(t) {
      this.updateWorldMatrix(true, false);
      let e = this.matrixWorld.elements;
      return t.set(e[8], e[9], e[10]).normalize();
    }
    raycast() {
    }
    traverse(t) {
      t(this);
      let e = this.children;
      for (let i = 0, s = e.length; i < s; i++) e[i].traverse(t);
    }
    traverseVisible(t) {
      if (this.visible === false) return;
      t(this);
      let e = this.children;
      for (let i = 0, s = e.length; i < s; i++) e[i].traverseVisible(t);
    }
    traverseAncestors(t) {
      let e = this.parent;
      e !== null && (t(e), e.traverseAncestors(t));
    }
    updateMatrix() {
      this.matrix.compose(this.position, this.quaternion, this.scale), this.matrixWorldNeedsUpdate = true;
    }
    updateMatrixWorld(t) {
      this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || t) && (this.matrixWorldAutoUpdate === true && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = false, t = true);
      let e = this.children;
      for (let i = 0, s = e.length; i < s; i++) e[i].updateMatrixWorld(t);
    }
    updateWorldMatrix(t, e) {
      let i = this.parent;
      if (t === true && i !== null && i.updateWorldMatrix(true, false), this.matrixAutoUpdate && this.updateMatrix(), this.matrixWorldAutoUpdate === true && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), e === true) {
        let s = this.children;
        for (let a = 0, o = s.length; a < o; a++) s[a].updateWorldMatrix(false, true);
      }
    }
    toJSON(t) {
      let e = t === void 0 || typeof t == "string", i = {};
      e && (t = { geometries: {}, materials: {}, textures: {}, images: {}, shapes: {}, skeletons: {}, animations: {}, nodes: {} }, i.metadata = { version: 4.7, type: "Object", generator: "Object3D.toJSON" });
      let s = {};
      s.uuid = this.uuid, s.type = this.type, this.name !== "" && (s.name = this.name), this.castShadow === true && (s.castShadow = true), this.receiveShadow === true && (s.receiveShadow = true), this.visible === false && (s.visible = false), this.frustumCulled === false && (s.frustumCulled = false), this.renderOrder !== 0 && (s.renderOrder = this.renderOrder), Object.keys(this.userData).length > 0 && (s.userData = this.userData), s.layers = this.layers.mask, s.matrix = this.matrix.toArray(), s.up = this.up.toArray(), this.matrixAutoUpdate === false && (s.matrixAutoUpdate = false), this.isInstancedMesh && (s.type = "InstancedMesh", s.count = this.count, s.instanceMatrix = this.instanceMatrix.toJSON(), this.instanceColor !== null && (s.instanceColor = this.instanceColor.toJSON())), this.isBatchedMesh && (s.type = "BatchedMesh", s.perObjectFrustumCulled = this.perObjectFrustumCulled, s.sortObjects = this.sortObjects, s.drawRanges = this._drawRanges, s.reservedRanges = this._reservedRanges, s.geometryInfo = this._geometryInfo.map((r) => ({ ...r, boundingBox: r.boundingBox ? r.boundingBox.toJSON() : void 0, boundingSphere: r.boundingSphere ? r.boundingSphere.toJSON() : void 0 })), s.instanceInfo = this._instanceInfo.map((r) => ({ ...r })), s.availableInstanceIds = this._availableInstanceIds.slice(), s.availableGeometryIds = this._availableGeometryIds.slice(), s.nextIndexStart = this._nextIndexStart, s.nextVertexStart = this._nextVertexStart, s.geometryCount = this._geometryCount, s.maxInstanceCount = this._maxInstanceCount, s.maxVertexCount = this._maxVertexCount, s.maxIndexCount = this._maxIndexCount, s.geometryInitialized = this._geometryInitialized, s.matricesTexture = this._matricesTexture.toJSON(t), s.indirectTexture = this._indirectTexture.toJSON(t), this._colorsTexture !== null && (s.colorsTexture = this._colorsTexture.toJSON(t)), this.boundingSphere !== null && (s.boundingSphere = this.boundingSphere.toJSON()), this.boundingBox !== null && (s.boundingBox = this.boundingBox.toJSON()));
      function a(r, A) {
        return r[A.uuid] === void 0 && (r[A.uuid] = A.toJSON(t)), A.uuid;
      }
      if (this.isScene) this.background && (this.background.isColor ? s.background = this.background.toJSON() : this.background.isTexture && (s.background = this.background.toJSON(t).uuid)), this.environment && this.environment.isTexture && this.environment.isRenderTargetTexture !== true && (s.environment = this.environment.toJSON(t).uuid);
      else if (this.isMesh || this.isLine || this.isPoints) {
        s.geometry = a(t.geometries, this.geometry);
        let r = this.geometry.parameters;
        if (r !== void 0 && r.shapes !== void 0) {
          let A = r.shapes;
          if (Array.isArray(A)) for (let l = 0, c = A.length; l < c; l++) {
            let h = A[l];
            a(t.shapes, h);
          }
          else a(t.shapes, A);
        }
      }
      if (this.isSkinnedMesh && (s.bindMode = this.bindMode, s.bindMatrix = this.bindMatrix.toArray(), this.skeleton !== void 0 && (a(t.skeletons, this.skeleton), s.skeleton = this.skeleton.uuid)), this.material !== void 0) if (Array.isArray(this.material)) {
        let r = [];
        for (let A = 0, l = this.material.length; A < l; A++) r.push(a(t.materials, this.material[A]));
        s.material = r;
      } else s.material = a(t.materials, this.material);
      if (this.children.length > 0) {
        s.children = [];
        for (let r = 0; r < this.children.length; r++) s.children.push(this.children[r].toJSON(t).object);
      }
      if (this.animations.length > 0) {
        s.animations = [];
        for (let r = 0; r < this.animations.length; r++) {
          let A = this.animations[r];
          s.animations.push(a(t.animations, A));
        }
      }
      if (e) {
        let r = o(t.geometries), A = o(t.materials), l = o(t.textures), c = o(t.images), h = o(t.shapes), p = o(t.skeletons), E = o(t.animations), u = o(t.nodes);
        r.length > 0 && (i.geometries = r), A.length > 0 && (i.materials = A), l.length > 0 && (i.textures = l), c.length > 0 && (i.images = c), h.length > 0 && (i.shapes = h), p.length > 0 && (i.skeletons = p), E.length > 0 && (i.animations = E), u.length > 0 && (i.nodes = u);
      }
      return i.object = s, i;
      function o(r) {
        let A = [];
        for (let l in r) {
          let c = r[l];
          delete c.metadata, A.push(c);
        }
        return A;
      }
    }
    clone(t) {
      return new this.constructor().copy(this, t);
    }
    copy(t, e = true) {
      if (this.name = t.name, this.up.copy(t.up), this.position.copy(t.position), this.rotation.order = t.rotation.order, this.quaternion.copy(t.quaternion), this.scale.copy(t.scale), this.matrix.copy(t.matrix), this.matrixWorld.copy(t.matrixWorld), this.matrixAutoUpdate = t.matrixAutoUpdate, this.matrixWorldAutoUpdate = t.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = t.matrixWorldNeedsUpdate, this.layers.mask = t.layers.mask, this.visible = t.visible, this.castShadow = t.castShadow, this.receiveShadow = t.receiveShadow, this.frustumCulled = t.frustumCulled, this.renderOrder = t.renderOrder, this.animations = t.animations.slice(), this.userData = JSON.parse(JSON.stringify(t.userData)), e === true) for (let i = 0; i < t.children.length; i++) {
        let s = t.children[i];
        this.add(s.clone());
      }
      return this;
    }
  };
  Me.DEFAULT_UP = new D(0, 1, 0);
  Me.DEFAULT_MATRIX_AUTO_UPDATE = true;
  Me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = true;
  var bi = new D(), Gn = new D(), rc = new D(), Kn = new D(), ca = new D(), ha = new D(), bp = new D(), Ac = new D(), lc = new D(), cc = new D(), hc = new pe(), pc = new pe(), Ec = new pe(), zi = class n {
    constructor(t = new D(), e = new D(), i = new D()) {
      this.a = t, this.b = e, this.c = i;
    }
    static getNormal(t, e, i, s) {
      s.subVectors(i, e), bi.subVectors(t, e), s.cross(bi);
      let a = s.lengthSq();
      return a > 0 ? s.multiplyScalar(1 / Math.sqrt(a)) : s.set(0, 0, 0);
    }
    static getBarycoord(t, e, i, s, a) {
      bi.subVectors(s, e), Gn.subVectors(i, e), rc.subVectors(t, e);
      let o = bi.dot(bi), r = bi.dot(Gn), A = bi.dot(rc), l = Gn.dot(Gn), c = Gn.dot(rc), h = o * l - r * r;
      if (h === 0) return a.set(0, 0, 0), null;
      let p = 1 / h, E = (l * A - r * c) * p, u = (o * c - r * A) * p;
      return a.set(1 - E - u, u, E);
    }
    static containsPoint(t, e, i, s) {
      return this.getBarycoord(t, e, i, s, Kn) === null ? false : Kn.x >= 0 && Kn.y >= 0 && Kn.x + Kn.y <= 1;
    }
    static getInterpolation(t, e, i, s, a, o, r, A) {
      return this.getBarycoord(t, e, i, s, Kn) === null ? (A.x = 0, A.y = 0, "z" in A && (A.z = 0), "w" in A && (A.w = 0), null) : (A.setScalar(0), A.addScaledVector(a, Kn.x), A.addScaledVector(o, Kn.y), A.addScaledVector(r, Kn.z), A);
    }
    static getInterpolatedAttribute(t, e, i, s, a, o) {
      return hc.setScalar(0), pc.setScalar(0), Ec.setScalar(0), hc.fromBufferAttribute(t, e), pc.fromBufferAttribute(t, i), Ec.fromBufferAttribute(t, s), o.setScalar(0), o.addScaledVector(hc, a.x), o.addScaledVector(pc, a.y), o.addScaledVector(Ec, a.z), o;
    }
    static isFrontFacing(t, e, i, s) {
      return bi.subVectors(i, e), Gn.subVectors(t, e), bi.cross(Gn).dot(s) < 0;
    }
    set(t, e, i) {
      return this.a.copy(t), this.b.copy(e), this.c.copy(i), this;
    }
    setFromPointsAndIndices(t, e, i, s) {
      return this.a.copy(t[e]), this.b.copy(t[i]), this.c.copy(t[s]), this;
    }
    setFromAttributeAndIndices(t, e, i, s) {
      return this.a.fromBufferAttribute(t, e), this.b.fromBufferAttribute(t, i), this.c.fromBufferAttribute(t, s), this;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      return this.a.copy(t.a), this.b.copy(t.b), this.c.copy(t.c), this;
    }
    getArea() {
      return bi.subVectors(this.c, this.b), Gn.subVectors(this.a, this.b), bi.cross(Gn).length() * 0.5;
    }
    getMidpoint(t) {
      return t.addVectors(this.a, this.b).add(this.c).multiplyScalar(1 / 3);
    }
    getNormal(t) {
      return n.getNormal(this.a, this.b, this.c, t);
    }
    getPlane(t) {
      return t.setFromCoplanarPoints(this.a, this.b, this.c);
    }
    getBarycoord(t, e) {
      return n.getBarycoord(t, this.a, this.b, this.c, e);
    }
    getInterpolation(t, e, i, s, a) {
      return n.getInterpolation(t, this.a, this.b, this.c, e, i, s, a);
    }
    containsPoint(t) {
      return n.containsPoint(t, this.a, this.b, this.c);
    }
    isFrontFacing(t) {
      return n.isFrontFacing(this.a, this.b, this.c, t);
    }
    intersectsBox(t) {
      return t.intersectsTriangle(this);
    }
    closestPointToPoint(t, e) {
      let i = this.a, s = this.b, a = this.c, o, r;
      ca.subVectors(s, i), ha.subVectors(a, i), Ac.subVectors(t, i);
      let A = ca.dot(Ac), l = ha.dot(Ac);
      if (A <= 0 && l <= 0) return e.copy(i);
      lc.subVectors(t, s);
      let c = ca.dot(lc), h = ha.dot(lc);
      if (c >= 0 && h <= c) return e.copy(s);
      let p = A * h - c * l;
      if (p <= 0 && A >= 0 && c <= 0) return o = A / (A - c), e.copy(i).addScaledVector(ca, o);
      cc.subVectors(t, a);
      let E = ca.dot(cc), u = ha.dot(cc);
      if (u >= 0 && E <= u) return e.copy(a);
      let M = E * l - A * u;
      if (M <= 0 && l >= 0 && u <= 0) return r = l / (l - u), e.copy(i).addScaledVector(ha, r);
      let g = c * u - E * h;
      if (g <= 0 && h - c >= 0 && E - u >= 0) return bp.subVectors(a, s), r = (h - c) / (h - c + (E - u)), e.copy(s).addScaledVector(bp, r);
      let m = 1 / (g + M + p);
      return o = M * m, r = p * m, e.copy(i).addScaledVector(ca, o).addScaledVector(ha, r);
    }
    equals(t) {
      return t.a.equals(this.a) && t.b.equals(this.b) && t.c.equals(this.c);
    }
  }, lm = { aliceblue: 15792383, antiquewhite: 16444375, aqua: 65535, aquamarine: 8388564, azure: 15794175, beige: 16119260, bisque: 16770244, black: 0, blanchedalmond: 16772045, blue: 255, blueviolet: 9055202, brown: 10824234, burlywood: 14596231, cadetblue: 6266528, chartreuse: 8388352, chocolate: 13789470, coral: 16744272, cornflowerblue: 6591981, cornsilk: 16775388, crimson: 14423100, cyan: 65535, darkblue: 139, darkcyan: 35723, darkgoldenrod: 12092939, darkgray: 11119017, darkgreen: 25600, darkgrey: 11119017, darkkhaki: 12433259, darkmagenta: 9109643, darkolivegreen: 5597999, darkorange: 16747520, darkorchid: 10040012, darkred: 9109504, darksalmon: 15308410, darkseagreen: 9419919, darkslateblue: 4734347, darkslategray: 3100495, darkslategrey: 3100495, darkturquoise: 52945, darkviolet: 9699539, deeppink: 16716947, deepskyblue: 49151, dimgray: 6908265, dimgrey: 6908265, dodgerblue: 2003199, firebrick: 11674146, floralwhite: 16775920, forestgreen: 2263842, fuchsia: 16711935, gainsboro: 14474460, ghostwhite: 16316671, gold: 16766720, goldenrod: 14329120, gray: 8421504, green: 32768, greenyellow: 11403055, grey: 8421504, honeydew: 15794160, hotpink: 16738740, indianred: 13458524, indigo: 4915330, ivory: 16777200, khaki: 15787660, lavender: 15132410, lavenderblush: 16773365, lawngreen: 8190976, lemonchiffon: 16775885, lightblue: 11393254, lightcoral: 15761536, lightcyan: 14745599, lightgoldenrodyellow: 16448210, lightgray: 13882323, lightgreen: 9498256, lightgrey: 13882323, lightpink: 16758465, lightsalmon: 16752762, lightseagreen: 2142890, lightskyblue: 8900346, lightslategray: 7833753, lightslategrey: 7833753, lightsteelblue: 11584734, lightyellow: 16777184, lime: 65280, limegreen: 3329330, linen: 16445670, magenta: 16711935, maroon: 8388608, mediumaquamarine: 6737322, mediumblue: 205, mediumorchid: 12211667, mediumpurple: 9662683, mediumseagreen: 3978097, mediumslateblue: 8087790, mediumspringgreen: 64154, mediumturquoise: 4772300, mediumvioletred: 13047173, midnightblue: 1644912, mintcream: 16121850, mistyrose: 16770273, moccasin: 16770229, navajowhite: 16768685, navy: 128, oldlace: 16643558, olive: 8421376, olivedrab: 7048739, orange: 16753920, orangered: 16729344, orchid: 14315734, palegoldenrod: 15657130, palegreen: 10025880, paleturquoise: 11529966, palevioletred: 14381203, papayawhip: 16773077, peachpuff: 16767673, peru: 13468991, pink: 16761035, plum: 14524637, powderblue: 11591910, purple: 8388736, rebeccapurple: 6697881, red: 16711680, rosybrown: 12357519, royalblue: 4286945, saddlebrown: 9127187, salmon: 16416882, sandybrown: 16032864, seagreen: 3050327, seashell: 16774638, sienna: 10506797, silver: 12632256, skyblue: 8900331, slateblue: 6970061, slategray: 7372944, slategrey: 7372944, snow: 16775930, springgreen: 65407, steelblue: 4620980, tan: 13808780, teal: 32896, thistle: 14204888, tomato: 16737095, turquoise: 4251856, violet: 15631086, wheat: 16113331, white: 16777215, whitesmoke: 16119285, yellow: 16776960, yellowgreen: 10145074 }, ts = { h: 0, s: 0, l: 0 }, xr = { h: 0, s: 0, l: 0 };
  function mc(n, t, e) {
    return e < 0 && (e += 1), e > 1 && (e -= 1), e < 1 / 6 ? n + (t - n) * 6 * e : e < 1 / 2 ? t : e < 2 / 3 ? n + (t - n) * 6 * (2 / 3 - e) : n;
  }
  var Gt = class {
    constructor(t, e, i) {
      return this.isColor = true, this.r = 1, this.g = 1, this.b = 1, this.set(t, e, i);
    }
    set(t, e, i) {
      if (e === void 0 && i === void 0) {
        let s = t;
        s && s.isColor ? this.copy(s) : typeof s == "number" ? this.setHex(s) : typeof s == "string" && this.setStyle(s);
      } else this.setRGB(t, e, i);
      return this;
    }
    setScalar(t) {
      return this.r = t, this.g = t, this.b = t, this;
    }
    setHex(t, e = We) {
      return t = Math.floor(t), this.r = (t >> 16 & 255) / 255, this.g = (t >> 8 & 255) / 255, this.b = (t & 255) / 255, Ae.colorSpaceToWorking(this, e), this;
    }
    setRGB(t, e, i, s = Ae.workingColorSpace) {
      return this.r = t, this.g = e, this.b = i, Ae.colorSpaceToWorking(this, s), this;
    }
    setHSL(t, e, i, s = Ae.workingColorSpace) {
      if (t = nh(t, 1), e = ie(e, 0, 1), i = ie(i, 0, 1), e === 0) this.r = this.g = this.b = i;
      else {
        let a = i <= 0.5 ? i * (1 + e) : i + e - i * e, o = 2 * i - a;
        this.r = mc(o, a, t + 1 / 3), this.g = mc(o, a, t), this.b = mc(o, a, t - 1 / 3);
      }
      return Ae.colorSpaceToWorking(this, s), this;
    }
    setStyle(t, e = We) {
      function i(a) {
        a !== void 0 && parseFloat(a) < 1 && console.warn("THREE.Color: Alpha component of " + t + " will be ignored.");
      }
      let s;
      if (s = /^(\w+)\(([^\)]*)\)/.exec(t)) {
        let a, o = s[1], r = s[2];
        switch (o) {
          case "rgb":
          case "rgba":
            if (a = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r)) return i(a[4]), this.setRGB(Math.min(255, parseInt(a[1], 10)) / 255, Math.min(255, parseInt(a[2], 10)) / 255, Math.min(255, parseInt(a[3], 10)) / 255, e);
            if (a = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r)) return i(a[4]), this.setRGB(Math.min(100, parseInt(a[1], 10)) / 100, Math.min(100, parseInt(a[2], 10)) / 100, Math.min(100, parseInt(a[3], 10)) / 100, e);
            break;
          case "hsl":
          case "hsla":
            if (a = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r)) return i(a[4]), this.setHSL(parseFloat(a[1]) / 360, parseFloat(a[2]) / 100, parseFloat(a[3]) / 100, e);
            break;
          default:
            console.warn("THREE.Color: Unknown color model " + t);
        }
      } else if (s = /^\#([A-Fa-f\d]+)$/.exec(t)) {
        let a = s[1], o = a.length;
        if (o === 3) return this.setRGB(parseInt(a.charAt(0), 16) / 15, parseInt(a.charAt(1), 16) / 15, parseInt(a.charAt(2), 16) / 15, e);
        if (o === 6) return this.setHex(parseInt(a, 16), e);
        console.warn("THREE.Color: Invalid hex color " + t);
      } else if (t && t.length > 0) return this.setColorName(t, e);
      return this;
    }
    setColorName(t, e = We) {
      let i = lm[t.toLowerCase()];
      return i !== void 0 ? this.setHex(i, e) : console.warn("THREE.Color: Unknown color " + t), this;
    }
    clone() {
      return new this.constructor(this.r, this.g, this.b);
    }
    copy(t) {
      return this.r = t.r, this.g = t.g, this.b = t.b, this;
    }
    copySRGBToLinear(t) {
      return this.r = Wn(t.r), this.g = Wn(t.g), this.b = Wn(t.b), this;
    }
    copyLinearToSRGB(t) {
      return this.r = Ra(t.r), this.g = Ra(t.g), this.b = Ra(t.b), this;
    }
    convertSRGBToLinear() {
      return this.copySRGBToLinear(this), this;
    }
    convertLinearToSRGB() {
      return this.copyLinearToSRGB(this), this;
    }
    getHex(t = We) {
      return Ae.workingToColorSpace($e.copy(this), t), Math.round(ie($e.r * 255, 0, 255)) * 65536 + Math.round(ie($e.g * 255, 0, 255)) * 256 + Math.round(ie($e.b * 255, 0, 255));
    }
    getHexString(t = We) {
      return ("000000" + this.getHex(t).toString(16)).slice(-6);
    }
    getHSL(t, e = Ae.workingColorSpace) {
      Ae.workingToColorSpace($e.copy(this), e);
      let i = $e.r, s = $e.g, a = $e.b, o = Math.max(i, s, a), r = Math.min(i, s, a), A, l, c = (r + o) / 2;
      if (r === o) A = 0, l = 0;
      else {
        let h = o - r;
        switch (l = c <= 0.5 ? h / (o + r) : h / (2 - o - r), o) {
          case i:
            A = (s - a) / h + (s < a ? 6 : 0);
            break;
          case s:
            A = (a - i) / h + 2;
            break;
          case a:
            A = (i - s) / h + 4;
            break;
        }
        A /= 6;
      }
      return t.h = A, t.s = l, t.l = c, t;
    }
    getRGB(t, e = Ae.workingColorSpace) {
      return Ae.workingToColorSpace($e.copy(this), e), t.r = $e.r, t.g = $e.g, t.b = $e.b, t;
    }
    getStyle(t = We) {
      Ae.workingToColorSpace($e.copy(this), t);
      let e = $e.r, i = $e.g, s = $e.b;
      return t !== We ? `color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})` : `rgb(${Math.round(e * 255)},${Math.round(i * 255)},${Math.round(s * 255)})`;
    }
    offsetHSL(t, e, i) {
      return this.getHSL(ts), this.setHSL(ts.h + t, ts.s + e, ts.l + i);
    }
    add(t) {
      return this.r += t.r, this.g += t.g, this.b += t.b, this;
    }
    addColors(t, e) {
      return this.r = t.r + e.r, this.g = t.g + e.g, this.b = t.b + e.b, this;
    }
    addScalar(t) {
      return this.r += t, this.g += t, this.b += t, this;
    }
    sub(t) {
      return this.r = Math.max(0, this.r - t.r), this.g = Math.max(0, this.g - t.g), this.b = Math.max(0, this.b - t.b), this;
    }
    multiply(t) {
      return this.r *= t.r, this.g *= t.g, this.b *= t.b, this;
    }
    multiplyScalar(t) {
      return this.r *= t, this.g *= t, this.b *= t, this;
    }
    lerp(t, e) {
      return this.r += (t.r - this.r) * e, this.g += (t.g - this.g) * e, this.b += (t.b - this.b) * e, this;
    }
    lerpColors(t, e, i) {
      return this.r = t.r + (e.r - t.r) * i, this.g = t.g + (e.g - t.g) * i, this.b = t.b + (e.b - t.b) * i, this;
    }
    lerpHSL(t, e) {
      this.getHSL(ts), t.getHSL(xr);
      let i = uo(ts.h, xr.h, e), s = uo(ts.s, xr.s, e), a = uo(ts.l, xr.l, e);
      return this.setHSL(i, s, a), this;
    }
    setFromVector3(t) {
      return this.r = t.x, this.g = t.y, this.b = t.z, this;
    }
    applyMatrix3(t) {
      let e = this.r, i = this.g, s = this.b, a = t.elements;
      return this.r = a[0] * e + a[3] * i + a[6] * s, this.g = a[1] * e + a[4] * i + a[7] * s, this.b = a[2] * e + a[5] * i + a[8] * s, this;
    }
    equals(t) {
      return t.r === this.r && t.g === this.g && t.b === this.b;
    }
    fromArray(t, e = 0) {
      return this.r = t[e], this.g = t[e + 1], this.b = t[e + 2], this;
    }
    toArray(t = [], e = 0) {
      return t[e] = this.r, t[e + 1] = this.g, t[e + 2] = this.b, t;
    }
    fromBufferAttribute(t, e) {
      return this.r = t.getX(e), this.g = t.getY(e), this.b = t.getZ(e), this;
    }
    toJSON() {
      return this.getHex();
    }
    *[Symbol.iterator]() {
      yield this.r, yield this.g, yield this.b;
    }
  }, $e = new Gt();
  Gt.NAMES = lm;
  var Iu = 0, ti = class extends Dn {
    constructor() {
      super(), this.isMaterial = true, Object.defineProperty(this, "id", { value: Iu++ }), this.uuid = Vi(), this.name = "", this.type = "Material", this.blending = Cs, this.side = vi, this.vertexColors = false, this.opacity = 1, this.transparent = false, this.alphaHash = false, this.blendSrc = oA, this.blendDst = rA, this.blendEquation = is, this.blendSrcAlpha = null, this.blendDstAlpha = null, this.blendEquationAlpha = null, this.blendColor = new Gt(0, 0, 0), this.blendAlpha = 0, this.depthFunc = ks, this.depthTest = true, this.depthWrite = true, this.stencilWriteMask = 255, this.stencilFunc = fc, this.stencilRef = 0, this.stencilFuncMask = 255, this.stencilFail = Us, this.stencilZFail = Us, this.stencilZPass = Us, this.stencilWrite = false, this.clippingPlanes = null, this.clipIntersection = false, this.clipShadows = false, this.shadowSide = null, this.colorWrite = true, this.precision = null, this.polygonOffset = false, this.polygonOffsetFactor = 0, this.polygonOffsetUnits = 0, this.dithering = false, this.alphaToCoverage = false, this.premultipliedAlpha = false, this.forceSinglePass = false, this.allowOverride = true, this.visible = true, this.toneMapped = true, this.userData = {}, this.version = 0, this._alphaTest = 0;
    }
    get alphaTest() {
      return this._alphaTest;
    }
    set alphaTest(t) {
      this._alphaTest > 0 != t > 0 && this.version++, this._alphaTest = t;
    }
    onBeforeRender() {
    }
    onBeforeCompile() {
    }
    customProgramCacheKey() {
      return this.onBeforeCompile.toString();
    }
    setValues(t) {
      if (t !== void 0) for (let e in t) {
        let i = t[e];
        if (i === void 0) {
          console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);
          continue;
        }
        let s = this[e];
        if (s === void 0) {
          console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);
          continue;
        }
        s && s.isColor ? s.set(i) : s && s.isVector3 && i && i.isVector3 ? s.copy(i) : this[e] = i;
      }
    }
    toJSON(t) {
      let e = t === void 0 || typeof t == "string";
      e && (t = { textures: {}, images: {} });
      let i = { metadata: { version: 4.7, type: "Material", generator: "Material.toJSON" } };
      i.uuid = this.uuid, i.type = this.type, this.name !== "" && (i.name = this.name), this.color && this.color.isColor && (i.color = this.color.getHex()), this.roughness !== void 0 && (i.roughness = this.roughness), this.metalness !== void 0 && (i.metalness = this.metalness), this.sheen !== void 0 && (i.sheen = this.sheen), this.sheenColor && this.sheenColor.isColor && (i.sheenColor = this.sheenColor.getHex()), this.sheenRoughness !== void 0 && (i.sheenRoughness = this.sheenRoughness), this.emissive && this.emissive.isColor && (i.emissive = this.emissive.getHex()), this.emissiveIntensity !== void 0 && this.emissiveIntensity !== 1 && (i.emissiveIntensity = this.emissiveIntensity), this.specular && this.specular.isColor && (i.specular = this.specular.getHex()), this.specularIntensity !== void 0 && (i.specularIntensity = this.specularIntensity), this.specularColor && this.specularColor.isColor && (i.specularColor = this.specularColor.getHex()), this.shininess !== void 0 && (i.shininess = this.shininess), this.clearcoat !== void 0 && (i.clearcoat = this.clearcoat), this.clearcoatRoughness !== void 0 && (i.clearcoatRoughness = this.clearcoatRoughness), this.clearcoatMap && this.clearcoatMap.isTexture && (i.clearcoatMap = this.clearcoatMap.toJSON(t).uuid), this.clearcoatRoughnessMap && this.clearcoatRoughnessMap.isTexture && (i.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(t).uuid), this.clearcoatNormalMap && this.clearcoatNormalMap.isTexture && (i.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(t).uuid, i.clearcoatNormalScale = this.clearcoatNormalScale.toArray()), this.sheenColorMap && this.sheenColorMap.isTexture && (i.sheenColorMap = this.sheenColorMap.toJSON(t).uuid), this.sheenRoughnessMap && this.sheenRoughnessMap.isTexture && (i.sheenRoughnessMap = this.sheenRoughnessMap.toJSON(t).uuid), this.dispersion !== void 0 && (i.dispersion = this.dispersion), this.iridescence !== void 0 && (i.iridescence = this.iridescence), this.iridescenceIOR !== void 0 && (i.iridescenceIOR = this.iridescenceIOR), this.iridescenceThicknessRange !== void 0 && (i.iridescenceThicknessRange = this.iridescenceThicknessRange), this.iridescenceMap && this.iridescenceMap.isTexture && (i.iridescenceMap = this.iridescenceMap.toJSON(t).uuid), this.iridescenceThicknessMap && this.iridescenceThicknessMap.isTexture && (i.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(t).uuid), this.anisotropy !== void 0 && (i.anisotropy = this.anisotropy), this.anisotropyRotation !== void 0 && (i.anisotropyRotation = this.anisotropyRotation), this.anisotropyMap && this.anisotropyMap.isTexture && (i.anisotropyMap = this.anisotropyMap.toJSON(t).uuid), this.map && this.map.isTexture && (i.map = this.map.toJSON(t).uuid), this.matcap && this.matcap.isTexture && (i.matcap = this.matcap.toJSON(t).uuid), this.alphaMap && this.alphaMap.isTexture && (i.alphaMap = this.alphaMap.toJSON(t).uuid), this.lightMap && this.lightMap.isTexture && (i.lightMap = this.lightMap.toJSON(t).uuid, i.lightMapIntensity = this.lightMapIntensity), this.aoMap && this.aoMap.isTexture && (i.aoMap = this.aoMap.toJSON(t).uuid, i.aoMapIntensity = this.aoMapIntensity), this.bumpMap && this.bumpMap.isTexture && (i.bumpMap = this.bumpMap.toJSON(t).uuid, i.bumpScale = this.bumpScale), this.normalMap && this.normalMap.isTexture && (i.normalMap = this.normalMap.toJSON(t).uuid, i.normalMapType = this.normalMapType, i.normalScale = this.normalScale.toArray()), this.displacementMap && this.displacementMap.isTexture && (i.displacementMap = this.displacementMap.toJSON(t).uuid, i.displacementScale = this.displacementScale, i.displacementBias = this.displacementBias), this.roughnessMap && this.roughnessMap.isTexture && (i.roughnessMap = this.roughnessMap.toJSON(t).uuid), this.metalnessMap && this.metalnessMap.isTexture && (i.metalnessMap = this.metalnessMap.toJSON(t).uuid), this.emissiveMap && this.emissiveMap.isTexture && (i.emissiveMap = this.emissiveMap.toJSON(t).uuid), this.specularMap && this.specularMap.isTexture && (i.specularMap = this.specularMap.toJSON(t).uuid), this.specularIntensityMap && this.specularIntensityMap.isTexture && (i.specularIntensityMap = this.specularIntensityMap.toJSON(t).uuid), this.specularColorMap && this.specularColorMap.isTexture && (i.specularColorMap = this.specularColorMap.toJSON(t).uuid), this.envMap && this.envMap.isTexture && (i.envMap = this.envMap.toJSON(t).uuid, this.combine !== void 0 && (i.combine = this.combine)), this.envMapRotation !== void 0 && (i.envMapRotation = this.envMapRotation.toArray()), this.envMapIntensity !== void 0 && (i.envMapIntensity = this.envMapIntensity), this.reflectivity !== void 0 && (i.reflectivity = this.reflectivity), this.refractionRatio !== void 0 && (i.refractionRatio = this.refractionRatio), this.gradientMap && this.gradientMap.isTexture && (i.gradientMap = this.gradientMap.toJSON(t).uuid), this.transmission !== void 0 && (i.transmission = this.transmission), this.transmissionMap && this.transmissionMap.isTexture && (i.transmissionMap = this.transmissionMap.toJSON(t).uuid), this.thickness !== void 0 && (i.thickness = this.thickness), this.thicknessMap && this.thicknessMap.isTexture && (i.thicknessMap = this.thicknessMap.toJSON(t).uuid), this.attenuationDistance !== void 0 && this.attenuationDistance !== 1 / 0 && (i.attenuationDistance = this.attenuationDistance), this.attenuationColor !== void 0 && (i.attenuationColor = this.attenuationColor.getHex()), this.size !== void 0 && (i.size = this.size), this.shadowSide !== null && (i.shadowSide = this.shadowSide), this.sizeAttenuation !== void 0 && (i.sizeAttenuation = this.sizeAttenuation), this.blending !== Cs && (i.blending = this.blending), this.side !== vi && (i.side = this.side), this.vertexColors === true && (i.vertexColors = true), this.opacity < 1 && (i.opacity = this.opacity), this.transparent === true && (i.transparent = true), this.blendSrc !== oA && (i.blendSrc = this.blendSrc), this.blendDst !== rA && (i.blendDst = this.blendDst), this.blendEquation !== is && (i.blendEquation = this.blendEquation), this.blendSrcAlpha !== null && (i.blendSrcAlpha = this.blendSrcAlpha), this.blendDstAlpha !== null && (i.blendDstAlpha = this.blendDstAlpha), this.blendEquationAlpha !== null && (i.blendEquationAlpha = this.blendEquationAlpha), this.blendColor && this.blendColor.isColor && (i.blendColor = this.blendColor.getHex()), this.blendAlpha !== 0 && (i.blendAlpha = this.blendAlpha), this.depthFunc !== ks && (i.depthFunc = this.depthFunc), this.depthTest === false && (i.depthTest = this.depthTest), this.depthWrite === false && (i.depthWrite = this.depthWrite), this.colorWrite === false && (i.colorWrite = this.colorWrite), this.stencilWriteMask !== 255 && (i.stencilWriteMask = this.stencilWriteMask), this.stencilFunc !== fc && (i.stencilFunc = this.stencilFunc), this.stencilRef !== 0 && (i.stencilRef = this.stencilRef), this.stencilFuncMask !== 255 && (i.stencilFuncMask = this.stencilFuncMask), this.stencilFail !== Us && (i.stencilFail = this.stencilFail), this.stencilZFail !== Us && (i.stencilZFail = this.stencilZFail), this.stencilZPass !== Us && (i.stencilZPass = this.stencilZPass), this.stencilWrite === true && (i.stencilWrite = this.stencilWrite), this.rotation !== void 0 && this.rotation !== 0 && (i.rotation = this.rotation), this.polygonOffset === true && (i.polygonOffset = true), this.polygonOffsetFactor !== 0 && (i.polygonOffsetFactor = this.polygonOffsetFactor), this.polygonOffsetUnits !== 0 && (i.polygonOffsetUnits = this.polygonOffsetUnits), this.linewidth !== void 0 && this.linewidth !== 1 && (i.linewidth = this.linewidth), this.dashSize !== void 0 && (i.dashSize = this.dashSize), this.gapSize !== void 0 && (i.gapSize = this.gapSize), this.scale !== void 0 && (i.scale = this.scale), this.dithering === true && (i.dithering = true), this.alphaTest > 0 && (i.alphaTest = this.alphaTest), this.alphaHash === true && (i.alphaHash = true), this.alphaToCoverage === true && (i.alphaToCoverage = true), this.premultipliedAlpha === true && (i.premultipliedAlpha = true), this.forceSinglePass === true && (i.forceSinglePass = true), this.wireframe === true && (i.wireframe = true), this.wireframeLinewidth > 1 && (i.wireframeLinewidth = this.wireframeLinewidth), this.wireframeLinecap !== "round" && (i.wireframeLinecap = this.wireframeLinecap), this.wireframeLinejoin !== "round" && (i.wireframeLinejoin = this.wireframeLinejoin), this.flatShading === true && (i.flatShading = true), this.visible === false && (i.visible = false), this.toneMapped === false && (i.toneMapped = false), this.fog === false && (i.fog = false), Object.keys(this.userData).length > 0 && (i.userData = this.userData);
      function s(a) {
        let o = [];
        for (let r in a) {
          let A = a[r];
          delete A.metadata, o.push(A);
        }
        return o;
      }
      if (e) {
        let a = s(t.textures), o = s(t.images);
        a.length > 0 && (i.textures = a), o.length > 0 && (i.images = o);
      }
      return i;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      this.name = t.name, this.blending = t.blending, this.side = t.side, this.vertexColors = t.vertexColors, this.opacity = t.opacity, this.transparent = t.transparent, this.blendSrc = t.blendSrc, this.blendDst = t.blendDst, this.blendEquation = t.blendEquation, this.blendSrcAlpha = t.blendSrcAlpha, this.blendDstAlpha = t.blendDstAlpha, this.blendEquationAlpha = t.blendEquationAlpha, this.blendColor.copy(t.blendColor), this.blendAlpha = t.blendAlpha, this.depthFunc = t.depthFunc, this.depthTest = t.depthTest, this.depthWrite = t.depthWrite, this.stencilWriteMask = t.stencilWriteMask, this.stencilFunc = t.stencilFunc, this.stencilRef = t.stencilRef, this.stencilFuncMask = t.stencilFuncMask, this.stencilFail = t.stencilFail, this.stencilZFail = t.stencilZFail, this.stencilZPass = t.stencilZPass, this.stencilWrite = t.stencilWrite;
      let e = t.clippingPlanes, i = null;
      if (e !== null) {
        let s = e.length;
        i = new Array(s);
        for (let a = 0; a !== s; ++a) i[a] = e[a].clone();
      }
      return this.clippingPlanes = i, this.clipIntersection = t.clipIntersection, this.clipShadows = t.clipShadows, this.shadowSide = t.shadowSide, this.colorWrite = t.colorWrite, this.precision = t.precision, this.polygonOffset = t.polygonOffset, this.polygonOffsetFactor = t.polygonOffsetFactor, this.polygonOffsetUnits = t.polygonOffsetUnits, this.dithering = t.dithering, this.alphaTest = t.alphaTest, this.alphaHash = t.alphaHash, this.alphaToCoverage = t.alphaToCoverage, this.premultipliedAlpha = t.premultipliedAlpha, this.forceSinglePass = t.forceSinglePass, this.visible = t.visible, this.toneMapped = t.toneMapped, this.userData = JSON.parse(JSON.stringify(t.userData)), this;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
    set needsUpdate(t) {
      t === true && this.version++;
    }
  }, Ve = class extends ti {
    constructor(t) {
      super(), this.isMeshBasicMaterial = true, this.type = "MeshBasicMaterial", this.color = new Gt(16777215), this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new Ai(), this.combine = FA, this.reflectivity = 1, this.refractionRatio = 0.98, this.wireframe = false, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.fog = true, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.color.copy(t.color), this.map = t.map, this.lightMap = t.lightMap, this.lightMapIntensity = t.lightMapIntensity, this.aoMap = t.aoMap, this.aoMapIntensity = t.aoMapIntensity, this.specularMap = t.specularMap, this.alphaMap = t.alphaMap, this.envMap = t.envMap, this.envMapRotation.copy(t.envMapRotation), this.combine = t.combine, this.reflectivity = t.reflectivity, this.refractionRatio = t.refractionRatio, this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, this.wireframeLinecap = t.wireframeLinecap, this.wireframeLinejoin = t.wireframeLinejoin, this.fog = t.fog, this;
    }
  };
  var Te = new D(), wr = new ut(), du = 0, Fe = class {
    constructor(t, e, i = false) {
      if (Array.isArray(t)) throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");
      this.isBufferAttribute = true, Object.defineProperty(this, "id", { value: du++ }), this.name = "", this.array = t, this.itemSize = e, this.count = t !== void 0 ? t.length / e : 0, this.normalized = i, this.usage = AA, this.updateRanges = [], this.gpuType = xi, this.version = 0;
    }
    onUploadCallback() {
    }
    set needsUpdate(t) {
      t === true && this.version++;
    }
    setUsage(t) {
      return this.usage = t, this;
    }
    addUpdateRange(t, e) {
      this.updateRanges.push({ start: t, count: e });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    copy(t) {
      return this.name = t.name, this.array = new t.array.constructor(t.array), this.itemSize = t.itemSize, this.count = t.count, this.normalized = t.normalized, this.usage = t.usage, this.gpuType = t.gpuType, this;
    }
    copyAt(t, e, i) {
      t *= this.itemSize, i *= e.itemSize;
      for (let s = 0, a = this.itemSize; s < a; s++) this.array[t + s] = e.array[i + s];
      return this;
    }
    copyArray(t) {
      return this.array.set(t), this;
    }
    applyMatrix3(t) {
      if (this.itemSize === 2) for (let e = 0, i = this.count; e < i; e++) wr.fromBufferAttribute(this, e), wr.applyMatrix3(t), this.setXY(e, wr.x, wr.y);
      else if (this.itemSize === 3) for (let e = 0, i = this.count; e < i; e++) Te.fromBufferAttribute(this, e), Te.applyMatrix3(t), this.setXYZ(e, Te.x, Te.y, Te.z);
      return this;
    }
    applyMatrix4(t) {
      for (let e = 0, i = this.count; e < i; e++) Te.fromBufferAttribute(this, e), Te.applyMatrix4(t), this.setXYZ(e, Te.x, Te.y, Te.z);
      return this;
    }
    applyNormalMatrix(t) {
      for (let e = 0, i = this.count; e < i; e++) Te.fromBufferAttribute(this, e), Te.applyNormalMatrix(t), this.setXYZ(e, Te.x, Te.y, Te.z);
      return this;
    }
    transformDirection(t) {
      for (let e = 0, i = this.count; e < i; e++) Te.fromBufferAttribute(this, e), Te.transformDirection(t), this.setXYZ(e, Te.x, Te.y, Te.z);
      return this;
    }
    set(t, e = 0) {
      return this.array.set(t, e), this;
    }
    getComponent(t, e) {
      let i = this.array[t * this.itemSize + e];
      return this.normalized && (i = ji(i, this.array)), i;
    }
    setComponent(t, e, i) {
      return this.normalized && (i = ge(i, this.array)), this.array[t * this.itemSize + e] = i, this;
    }
    getX(t) {
      let e = this.array[t * this.itemSize];
      return this.normalized && (e = ji(e, this.array)), e;
    }
    setX(t, e) {
      return this.normalized && (e = ge(e, this.array)), this.array[t * this.itemSize] = e, this;
    }
    getY(t) {
      let e = this.array[t * this.itemSize + 1];
      return this.normalized && (e = ji(e, this.array)), e;
    }
    setY(t, e) {
      return this.normalized && (e = ge(e, this.array)), this.array[t * this.itemSize + 1] = e, this;
    }
    getZ(t) {
      let e = this.array[t * this.itemSize + 2];
      return this.normalized && (e = ji(e, this.array)), e;
    }
    setZ(t, e) {
      return this.normalized && (e = ge(e, this.array)), this.array[t * this.itemSize + 2] = e, this;
    }
    getW(t) {
      let e = this.array[t * this.itemSize + 3];
      return this.normalized && (e = ji(e, this.array)), e;
    }
    setW(t, e) {
      return this.normalized && (e = ge(e, this.array)), this.array[t * this.itemSize + 3] = e, this;
    }
    setXY(t, e, i) {
      return t *= this.itemSize, this.normalized && (e = ge(e, this.array), i = ge(i, this.array)), this.array[t + 0] = e, this.array[t + 1] = i, this;
    }
    setXYZ(t, e, i, s) {
      return t *= this.itemSize, this.normalized && (e = ge(e, this.array), i = ge(i, this.array), s = ge(s, this.array)), this.array[t + 0] = e, this.array[t + 1] = i, this.array[t + 2] = s, this;
    }
    setXYZW(t, e, i, s, a) {
      return t *= this.itemSize, this.normalized && (e = ge(e, this.array), i = ge(i, this.array), s = ge(s, this.array), a = ge(a, this.array)), this.array[t + 0] = e, this.array[t + 1] = i, this.array[t + 2] = s, this.array[t + 3] = a, this;
    }
    onUpload(t) {
      return this.onUploadCallback = t, this;
    }
    clone() {
      return new this.constructor(this.array, this.itemSize).copy(this);
    }
    toJSON() {
      let t = { itemSize: this.itemSize, type: this.array.constructor.name, array: Array.from(this.array), normalized: this.normalized };
      return this.name !== "" && (t.name = this.name), this.usage !== AA && (t.usage = this.usage), t;
    }
  };
  var ko = class extends Fe {
    constructor(t, e, i) {
      super(new Uint16Array(t), e, i);
    }
  };
  var yo = class extends Fe {
    constructor(t, e, i) {
      super(new Uint32Array(t), e, i);
    }
  };
  var le = class extends Fe {
    constructor(t, e, i) {
      super(new Float32Array(t), e, i);
    }
  }, Ru = 0, Di = new Ht(), gc = new Me(), pa = new D(), ki = new Qi(), oo = new Qi(), be = new D(), ye = class n extends Dn {
    constructor() {
      super(), this.isBufferGeometry = true, Object.defineProperty(this, "id", { value: Ru++ }), this.uuid = Vi(), this.name = "", this.type = "BufferGeometry", this.index = null, this.indirect = null, this.attributes = {}, this.morphAttributes = {}, this.morphTargetsRelative = false, this.groups = [], this.boundingBox = null, this.boundingSphere = null, this.drawRange = { start: 0, count: 1 / 0 }, this.userData = {};
    }
    getIndex() {
      return this.index;
    }
    setIndex(t) {
      return Array.isArray(t) ? this.index = new (sh(t) ? yo : ko)(t, 1) : this.index = t, this;
    }
    setIndirect(t) {
      return this.indirect = t, this;
    }
    getIndirect() {
      return this.indirect;
    }
    getAttribute(t) {
      return this.attributes[t];
    }
    setAttribute(t, e) {
      return this.attributes[t] = e, this;
    }
    deleteAttribute(t) {
      return delete this.attributes[t], this;
    }
    hasAttribute(t) {
      return this.attributes[t] !== void 0;
    }
    addGroup(t, e, i = 0) {
      this.groups.push({ start: t, count: e, materialIndex: i });
    }
    clearGroups() {
      this.groups = [];
    }
    setDrawRange(t, e) {
      this.drawRange.start = t, this.drawRange.count = e;
    }
    applyMatrix4(t) {
      let e = this.attributes.position;
      e !== void 0 && (e.applyMatrix4(t), e.needsUpdate = true);
      let i = this.attributes.normal;
      if (i !== void 0) {
        let a = new $t().getNormalMatrix(t);
        i.applyNormalMatrix(a), i.needsUpdate = true;
      }
      let s = this.attributes.tangent;
      return s !== void 0 && (s.transformDirection(t), s.needsUpdate = true), this.boundingBox !== null && this.computeBoundingBox(), this.boundingSphere !== null && this.computeBoundingSphere(), this;
    }
    applyQuaternion(t) {
      return Di.makeRotationFromQuaternion(t), this.applyMatrix4(Di), this;
    }
    rotateX(t) {
      return Di.makeRotationX(t), this.applyMatrix4(Di), this;
    }
    rotateY(t) {
      return Di.makeRotationY(t), this.applyMatrix4(Di), this;
    }
    rotateZ(t) {
      return Di.makeRotationZ(t), this.applyMatrix4(Di), this;
    }
    translate(t, e, i) {
      return Di.makeTranslation(t, e, i), this.applyMatrix4(Di), this;
    }
    scale(t, e, i) {
      return Di.makeScale(t, e, i), this.applyMatrix4(Di), this;
    }
    lookAt(t) {
      return gc.lookAt(t), gc.updateMatrix(), this.applyMatrix4(gc.matrix), this;
    }
    center() {
      return this.computeBoundingBox(), this.boundingBox.getCenter(pa).negate(), this.translate(pa.x, pa.y, pa.z), this;
    }
    setFromPoints(t) {
      let e = this.getAttribute("position");
      if (e === void 0) {
        let i = [];
        for (let s = 0, a = t.length; s < a; s++) {
          let o = t[s];
          i.push(o.x, o.y, o.z || 0);
        }
        this.setAttribute("position", new le(i, 3));
      } else {
        let i = Math.min(t.length, e.count);
        for (let s = 0; s < i; s++) {
          let a = t[s];
          e.setXYZ(s, a.x, a.y, a.z || 0);
        }
        t.length > e.count && console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."), e.needsUpdate = true;
      }
      return this;
    }
    computeBoundingBox() {
      this.boundingBox === null && (this.boundingBox = new Qi());
      let t = this.attributes.position, e = this.morphAttributes.position;
      if (t && t.isGLBufferAttribute) {
        console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.", this), this.boundingBox.set(new D(-1 / 0, -1 / 0, -1 / 0), new D(1 / 0, 1 / 0, 1 / 0));
        return;
      }
      if (t !== void 0) {
        if (this.boundingBox.setFromBufferAttribute(t), e) for (let i = 0, s = e.length; i < s; i++) {
          let a = e[i];
          ki.setFromBufferAttribute(a), this.morphTargetsRelative ? (be.addVectors(this.boundingBox.min, ki.min), this.boundingBox.expandByPoint(be), be.addVectors(this.boundingBox.max, ki.max), this.boundingBox.expandByPoint(be)) : (this.boundingBox.expandByPoint(ki.min), this.boundingBox.expandByPoint(ki.max));
        }
      } else this.boundingBox.makeEmpty();
      (isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) && console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.', this);
    }
    computeBoundingSphere() {
      this.boundingSphere === null && (this.boundingSphere = new mi());
      let t = this.attributes.position, e = this.morphAttributes.position;
      if (t && t.isGLBufferAttribute) {
        console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.", this), this.boundingSphere.set(new D(), 1 / 0);
        return;
      }
      if (t) {
        let i = this.boundingSphere.center;
        if (ki.setFromBufferAttribute(t), e) for (let a = 0, o = e.length; a < o; a++) {
          let r = e[a];
          oo.setFromBufferAttribute(r), this.morphTargetsRelative ? (be.addVectors(ki.min, oo.min), ki.expandByPoint(be), be.addVectors(ki.max, oo.max), ki.expandByPoint(be)) : (ki.expandByPoint(oo.min), ki.expandByPoint(oo.max));
        }
        ki.getCenter(i);
        let s = 0;
        for (let a = 0, o = t.count; a < o; a++) be.fromBufferAttribute(t, a), s = Math.max(s, i.distanceToSquared(be));
        if (e) for (let a = 0, o = e.length; a < o; a++) {
          let r = e[a], A = this.morphTargetsRelative;
          for (let l = 0, c = r.count; l < c; l++) be.fromBufferAttribute(r, l), A && (pa.fromBufferAttribute(t, l), be.add(pa)), s = Math.max(s, i.distanceToSquared(be));
        }
        this.boundingSphere.radius = Math.sqrt(s), isNaN(this.boundingSphere.radius) && console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.', this);
      }
    }
    computeTangents() {
      let t = this.index, e = this.attributes;
      if (t === null || e.position === void 0 || e.normal === void 0 || e.uv === void 0) {
        console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");
        return;
      }
      let i = e.position, s = e.normal, a = e.uv;
      this.hasAttribute("tangent") === false && this.setAttribute("tangent", new Fe(new Float32Array(4 * i.count), 4));
      let o = this.getAttribute("tangent"), r = [], A = [];
      for (let q = 0; q < i.count; q++) r[q] = new D(), A[q] = new D();
      let l = new D(), c = new D(), h = new D(), p = new ut(), E = new ut(), u = new ut(), M = new D(), g = new D();
      function m(q, U, R) {
        l.fromBufferAttribute(i, q), c.fromBufferAttribute(i, U), h.fromBufferAttribute(i, R), p.fromBufferAttribute(a, q), E.fromBufferAttribute(a, U), u.fromBufferAttribute(a, R), c.sub(l), h.sub(l), E.sub(p), u.sub(p);
        let k = 1 / (E.x * u.y - u.x * E.y);
        isFinite(k) && (M.copy(c).multiplyScalar(u.y).addScaledVector(h, -E.y).multiplyScalar(k), g.copy(h).multiplyScalar(E.x).addScaledVector(c, -u.x).multiplyScalar(k), r[q].add(M), r[U].add(M), r[R].add(M), A[q].add(g), A[U].add(g), A[R].add(g));
      }
      let d = this.groups;
      d.length === 0 && (d = [{ start: 0, count: t.count }]);
      for (let q = 0, U = d.length; q < U; ++q) {
        let R = d[q], k = R.start, y = R.count;
        for (let V = k, w = k + y; V < w; V += 3) m(t.getX(V + 0), t.getX(V + 1), t.getX(V + 2));
      }
      let I = new D(), S = new D(), C = new D(), Q = new D();
      function B(q) {
        C.fromBufferAttribute(s, q), Q.copy(C);
        let U = r[q];
        I.copy(U), I.sub(C.multiplyScalar(C.dot(U))).normalize(), S.crossVectors(Q, U);
        let k = S.dot(A[q]) < 0 ? -1 : 1;
        o.setXYZW(q, I.x, I.y, I.z, k);
      }
      for (let q = 0, U = d.length; q < U; ++q) {
        let R = d[q], k = R.start, y = R.count;
        for (let V = k, w = k + y; V < w; V += 3) B(t.getX(V + 0)), B(t.getX(V + 1)), B(t.getX(V + 2));
      }
    }
    computeVertexNormals() {
      let t = this.index, e = this.getAttribute("position");
      if (e !== void 0) {
        let i = this.getAttribute("normal");
        if (i === void 0) i = new Fe(new Float32Array(e.count * 3), 3), this.setAttribute("normal", i);
        else for (let p = 0, E = i.count; p < E; p++) i.setXYZ(p, 0, 0, 0);
        let s = new D(), a = new D(), o = new D(), r = new D(), A = new D(), l = new D(), c = new D(), h = new D();
        if (t) for (let p = 0, E = t.count; p < E; p += 3) {
          let u = t.getX(p + 0), M = t.getX(p + 1), g = t.getX(p + 2);
          s.fromBufferAttribute(e, u), a.fromBufferAttribute(e, M), o.fromBufferAttribute(e, g), c.subVectors(o, a), h.subVectors(s, a), c.cross(h), r.fromBufferAttribute(i, u), A.fromBufferAttribute(i, M), l.fromBufferAttribute(i, g), r.add(c), A.add(c), l.add(c), i.setXYZ(u, r.x, r.y, r.z), i.setXYZ(M, A.x, A.y, A.z), i.setXYZ(g, l.x, l.y, l.z);
        }
        else for (let p = 0, E = e.count; p < E; p += 3) s.fromBufferAttribute(e, p + 0), a.fromBufferAttribute(e, p + 1), o.fromBufferAttribute(e, p + 2), c.subVectors(o, a), h.subVectors(s, a), c.cross(h), i.setXYZ(p + 0, c.x, c.y, c.z), i.setXYZ(p + 1, c.x, c.y, c.z), i.setXYZ(p + 2, c.x, c.y, c.z);
        this.normalizeNormals(), i.needsUpdate = true;
      }
    }
    normalizeNormals() {
      let t = this.attributes.normal;
      for (let e = 0, i = t.count; e < i; e++) be.fromBufferAttribute(t, e), be.normalize(), t.setXYZ(e, be.x, be.y, be.z);
    }
    toNonIndexed() {
      function t(r, A) {
        let l = r.array, c = r.itemSize, h = r.normalized, p = new l.constructor(A.length * c), E = 0, u = 0;
        for (let M = 0, g = A.length; M < g; M++) {
          r.isInterleavedBufferAttribute ? E = A[M] * r.data.stride + r.offset : E = A[M] * c;
          for (let m = 0; m < c; m++) p[u++] = l[E++];
        }
        return new Fe(p, c, h);
      }
      if (this.index === null) return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."), this;
      let e = new n(), i = this.index.array, s = this.attributes;
      for (let r in s) {
        let A = s[r], l = t(A, i);
        e.setAttribute(r, l);
      }
      let a = this.morphAttributes;
      for (let r in a) {
        let A = [], l = a[r];
        for (let c = 0, h = l.length; c < h; c++) {
          let p = l[c], E = t(p, i);
          A.push(E);
        }
        e.morphAttributes[r] = A;
      }
      e.morphTargetsRelative = this.morphTargetsRelative;
      let o = this.groups;
      for (let r = 0, A = o.length; r < A; r++) {
        let l = o[r];
        e.addGroup(l.start, l.count, l.materialIndex);
      }
      return e;
    }
    toJSON() {
      let t = { metadata: { version: 4.7, type: "BufferGeometry", generator: "BufferGeometry.toJSON" } };
      if (t.uuid = this.uuid, t.type = this.type, this.name !== "" && (t.name = this.name), Object.keys(this.userData).length > 0 && (t.userData = this.userData), this.parameters !== void 0) {
        let A = this.parameters;
        for (let l in A) A[l] !== void 0 && (t[l] = A[l]);
        return t;
      }
      t.data = { attributes: {} };
      let e = this.index;
      e !== null && (t.data.index = { type: e.array.constructor.name, array: Array.prototype.slice.call(e.array) });
      let i = this.attributes;
      for (let A in i) {
        let l = i[A];
        t.data.attributes[A] = l.toJSON(t.data);
      }
      let s = {}, a = false;
      for (let A in this.morphAttributes) {
        let l = this.morphAttributes[A], c = [];
        for (let h = 0, p = l.length; h < p; h++) {
          let E = l[h];
          c.push(E.toJSON(t.data));
        }
        c.length > 0 && (s[A] = c, a = true);
      }
      a && (t.data.morphAttributes = s, t.data.morphTargetsRelative = this.morphTargetsRelative);
      let o = this.groups;
      o.length > 0 && (t.data.groups = JSON.parse(JSON.stringify(o)));
      let r = this.boundingSphere;
      return r !== null && (t.data.boundingSphere = r.toJSON()), t;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      this.index = null, this.attributes = {}, this.morphAttributes = {}, this.groups = [], this.boundingBox = null, this.boundingSphere = null;
      let e = {};
      this.name = t.name;
      let i = t.index;
      i !== null && this.setIndex(i.clone());
      let s = t.attributes;
      for (let l in s) {
        let c = s[l];
        this.setAttribute(l, c.clone(e));
      }
      let a = t.morphAttributes;
      for (let l in a) {
        let c = [], h = a[l];
        for (let p = 0, E = h.length; p < E; p++) c.push(h[p].clone(e));
        this.morphAttributes[l] = c;
      }
      this.morphTargetsRelative = t.morphTargetsRelative;
      let o = t.groups;
      for (let l = 0, c = o.length; l < c; l++) {
        let h = o[l];
        this.addGroup(h.start, h.count, h.materialIndex);
      }
      let r = t.boundingBox;
      r !== null && (this.boundingBox = r.clone());
      let A = t.boundingSphere;
      return A !== null && (this.boundingSphere = A.clone()), this.drawRange.start = t.drawRange.start, this.drawRange.count = t.drawRange.count, this.userData = t.userData, this;
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" });
    }
  }, jp = new Ht(), ds = new qs(), Fr = new mi(), zp = new D(), Tr = new D(), Nr = new D(), Jr = new D(), uc = new D(), Zr = new D(), Op = new D(), Lr = new D(), Se = class extends Me {
    constructor(t = new ye(), e = new Ve()) {
      super(), this.isMesh = true, this.type = "Mesh", this.geometry = t, this.material = e, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.count = 1, this.updateMorphTargets();
    }
    copy(t, e) {
      return super.copy(t, e), t.morphTargetInfluences !== void 0 && (this.morphTargetInfluences = t.morphTargetInfluences.slice()), t.morphTargetDictionary !== void 0 && (this.morphTargetDictionary = Object.assign({}, t.morphTargetDictionary)), this.material = Array.isArray(t.material) ? t.material.slice() : t.material, this.geometry = t.geometry, this;
    }
    updateMorphTargets() {
      let e = this.geometry.morphAttributes, i = Object.keys(e);
      if (i.length > 0) {
        let s = e[i[0]];
        if (s !== void 0) {
          this.morphTargetInfluences = [], this.morphTargetDictionary = {};
          for (let a = 0, o = s.length; a < o; a++) {
            let r = s[a].name || String(a);
            this.morphTargetInfluences.push(0), this.morphTargetDictionary[r] = a;
          }
        }
      }
    }
    getVertexPosition(t, e) {
      let i = this.geometry, s = i.attributes.position, a = i.morphAttributes.position, o = i.morphTargetsRelative;
      e.fromBufferAttribute(s, t);
      let r = this.morphTargetInfluences;
      if (a && r) {
        Zr.set(0, 0, 0);
        for (let A = 0, l = a.length; A < l; A++) {
          let c = r[A], h = a[A];
          c !== 0 && (uc.fromBufferAttribute(h, t), o ? Zr.addScaledVector(uc, c) : Zr.addScaledVector(uc.sub(e), c));
        }
        e.add(Zr);
      }
      return e;
    }
    raycast(t, e) {
      let i = this.geometry, s = this.material, a = this.matrixWorld;
      s !== void 0 && (i.boundingSphere === null && i.computeBoundingSphere(), Fr.copy(i.boundingSphere), Fr.applyMatrix4(a), ds.copy(t.ray).recast(t.near), !(Fr.containsPoint(ds.origin) === false && (ds.intersectSphere(Fr, zp) === null || ds.origin.distanceToSquared(zp) > (t.far - t.near) ** 2)) && (jp.copy(a).invert(), ds.copy(t.ray).applyMatrix4(jp), !(i.boundingBox !== null && ds.intersectsBox(i.boundingBox) === false) && this._computeIntersections(t, e, ds)));
    }
    _computeIntersections(t, e, i) {
      let s, a = this.geometry, o = this.material, r = a.index, A = a.attributes.position, l = a.attributes.uv, c = a.attributes.uv1, h = a.attributes.normal, p = a.groups, E = a.drawRange;
      if (r !== null) if (Array.isArray(o)) for (let u = 0, M = p.length; u < M; u++) {
        let g = p[u], m = o[g.materialIndex], d = Math.max(g.start, E.start), I = Math.min(r.count, Math.min(g.start + g.count, E.start + E.count));
        for (let S = d, C = I; S < C; S += 3) {
          let Q = r.getX(S), B = r.getX(S + 1), q = r.getX(S + 2);
          s = br(this, m, t, i, l, c, h, Q, B, q), s && (s.faceIndex = Math.floor(S / 3), s.face.materialIndex = g.materialIndex, e.push(s));
        }
      }
      else {
        let u = Math.max(0, E.start), M = Math.min(r.count, E.start + E.count);
        for (let g = u, m = M; g < m; g += 3) {
          let d = r.getX(g), I = r.getX(g + 1), S = r.getX(g + 2);
          s = br(this, o, t, i, l, c, h, d, I, S), s && (s.faceIndex = Math.floor(g / 3), e.push(s));
        }
      }
      else if (A !== void 0) if (Array.isArray(o)) for (let u = 0, M = p.length; u < M; u++) {
        let g = p[u], m = o[g.materialIndex], d = Math.max(g.start, E.start), I = Math.min(A.count, Math.min(g.start + g.count, E.start + E.count));
        for (let S = d, C = I; S < C; S += 3) {
          let Q = S, B = S + 1, q = S + 2;
          s = br(this, m, t, i, l, c, h, Q, B, q), s && (s.faceIndex = Math.floor(S / 3), s.face.materialIndex = g.materialIndex, e.push(s));
        }
      }
      else {
        let u = Math.max(0, E.start), M = Math.min(A.count, E.start + E.count);
        for (let g = u, m = M; g < m; g += 3) {
          let d = g, I = g + 1, S = g + 2;
          s = br(this, o, t, i, l, c, h, d, I, S), s && (s.faceIndex = Math.floor(g / 3), e.push(s));
        }
      }
    }
  };
  function Uu(n, t, e, i, s, a, o, r) {
    let A;
    if (t.side === Xe ? A = i.intersectTriangle(o, a, s, true, r) : A = i.intersectTriangle(s, a, o, t.side === vi, r), A === null) return null;
    Lr.copy(r), Lr.applyMatrix4(n.matrixWorld);
    let l = e.ray.origin.distanceTo(Lr);
    return l < e.near || l > e.far ? null : { distance: l, point: Lr.clone(), object: n };
  }
  function br(n, t, e, i, s, a, o, r, A, l) {
    n.getVertexPosition(r, Tr), n.getVertexPosition(A, Nr), n.getVertexPosition(l, Jr);
    let c = Uu(n, t, e, i, Tr, Nr, Jr, Op);
    if (c) {
      let h = new D();
      zi.getBarycoord(Op, Tr, Nr, Jr, h), s && (c.uv = zi.getInterpolatedAttribute(s, r, A, l, h, new ut())), a && (c.uv1 = zi.getInterpolatedAttribute(a, r, A, l, h, new ut())), o && (c.normal = zi.getInterpolatedAttribute(o, r, A, l, h, new D()), c.normal.dot(i.direction) > 0 && c.normal.multiplyScalar(-1));
      let p = { a: r, b: A, c: l, normal: new D(), materialIndex: 0 };
      zi.getNormal(Tr, Nr, Jr, p.normal), c.face = p, c.barycoord = h;
    }
    return c;
  }
  var ei = class n extends ye {
    constructor(t = 1, e = 1, i = 1, s = 1, a = 1, o = 1) {
      super(), this.type = "BoxGeometry", this.parameters = { width: t, height: e, depth: i, widthSegments: s, heightSegments: a, depthSegments: o };
      let r = this;
      s = Math.floor(s), a = Math.floor(a), o = Math.floor(o);
      let A = [], l = [], c = [], h = [], p = 0, E = 0;
      u("z", "y", "x", -1, -1, i, e, t, o, a, 0), u("z", "y", "x", 1, -1, i, e, -t, o, a, 1), u("x", "z", "y", 1, 1, t, i, e, s, o, 2), u("x", "z", "y", 1, -1, t, i, -e, s, o, 3), u("x", "y", "z", 1, -1, t, e, i, s, a, 4), u("x", "y", "z", -1, -1, t, e, -i, s, a, 5), this.setIndex(A), this.setAttribute("position", new le(l, 3)), this.setAttribute("normal", new le(c, 3)), this.setAttribute("uv", new le(h, 2));
      function u(M, g, m, d, I, S, C, Q, B, q, U) {
        let R = S / B, k = C / q, y = S / 2, V = C / 2, w = Q / 2, T = B + 1, N = q + 1, W = 0, b = 0, X = new D();
        for (let J = 0; J < N; J++) {
          let _ = J * k - V;
          for (let H = 0; H < T; H++) {
            let Rt = H * R - y;
            X[M] = Rt * d, X[g] = _ * I, X[m] = w, l.push(X.x, X.y, X.z), X[M] = 0, X[g] = 0, X[m] = Q > 0 ? 1 : -1, c.push(X.x, X.y, X.z), h.push(H / B), h.push(1 - J / q), W += 1;
          }
        }
        for (let J = 0; J < q; J++) for (let _ = 0; _ < B; _++) {
          let H = p + _ + T * J, Rt = p + _ + T * (J + 1), ct = p + (_ + 1) + T * (J + 1), mt = p + (_ + 1) + T * J;
          A.push(H, Rt, mt), A.push(Rt, ct, mt), b += 6;
        }
        r.addGroup(E, b, U), E += b, p += W;
      }
    }
    copy(t) {
      return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
    }
    static fromJSON(t) {
      return new n(t.width, t.height, t.depth, t.widthSegments, t.heightSegments, t.depthSegments);
    }
  };
  function Ls(n) {
    let t = {};
    for (let e in n) {
      t[e] = {};
      for (let i in n[e]) {
        let s = n[e][i];
        s && (s.isColor || s.isMatrix3 || s.isMatrix4 || s.isVector2 || s.isVector3 || s.isVector4 || s.isTexture || s.isQuaternion) ? s.isRenderTargetTexture ? (console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."), t[e][i] = null) : t[e][i] = s.clone() : Array.isArray(s) ? t[e][i] = s.slice() : t[e][i] = s;
      }
    }
    return t;
  }
  function ni(n) {
    let t = {};
    for (let e = 0; e < n.length; e++) {
      let i = Ls(n[e]);
      for (let s in i) t[s] = i[s];
    }
    return t;
  }
  function Cu(n) {
    let t = [];
    for (let e = 0; e < n.length; e++) t.push(n[e].clone());
    return t;
  }
  function ah(n) {
    let t = n.getRenderTarget();
    return t === null ? n.outputColorSpace : t.isXRRenderTarget === true ? t.texture.colorSpace : Ae.workingColorSpace;
  }
  var cm = { clone: Ls, merge: ni }, ku = `void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`, yu = `void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`, gi = class extends ti {
    constructor(t) {
      super(), this.isShaderMaterial = true, this.type = "ShaderMaterial", this.defines = {}, this.uniforms = {}, this.uniformsGroups = [], this.vertexShader = ku, this.fragmentShader = yu, this.linewidth = 1, this.wireframe = false, this.wireframeLinewidth = 1, this.fog = false, this.lights = false, this.clipping = false, this.forceSinglePass = true, this.extensions = { clipCullDistance: false, multiDraw: false }, this.defaultAttributeValues = { color: [1, 1, 1], uv: [0, 0], uv1: [0, 0] }, this.index0AttributeName = void 0, this.uniformsNeedUpdate = false, this.glslVersion = null, t !== void 0 && this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.fragmentShader = t.fragmentShader, this.vertexShader = t.vertexShader, this.uniforms = Ls(t.uniforms), this.uniformsGroups = Cu(t.uniformsGroups), this.defines = Object.assign({}, t.defines), this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, this.fog = t.fog, this.lights = t.lights, this.clipping = t.clipping, this.extensions = Object.assign({}, t.extensions), this.glslVersion = t.glslVersion, this;
    }
    toJSON(t) {
      let e = super.toJSON(t);
      e.glslVersion = this.glslVersion, e.uniforms = {};
      for (let s in this.uniforms) {
        let o = this.uniforms[s].value;
        o && o.isTexture ? e.uniforms[s] = { type: "t", value: o.toJSON(t).uuid } : o && o.isColor ? e.uniforms[s] = { type: "c", value: o.getHex() } : o && o.isVector2 ? e.uniforms[s] = { type: "v2", value: o.toArray() } : o && o.isVector3 ? e.uniforms[s] = { type: "v3", value: o.toArray() } : o && o.isVector4 ? e.uniforms[s] = { type: "v4", value: o.toArray() } : o && o.isMatrix3 ? e.uniforms[s] = { type: "m3", value: o.toArray() } : o && o.isMatrix4 ? e.uniforms[s] = { type: "m4", value: o.toArray() } : e.uniforms[s] = { value: o };
      }
      Object.keys(this.defines).length > 0 && (e.defines = this.defines), e.vertexShader = this.vertexShader, e.fragmentShader = this.fragmentShader, e.lights = this.lights, e.clipping = this.clipping;
      let i = {};
      for (let s in this.extensions) this.extensions[s] === true && (i[s] = true);
      return Object.keys(i).length > 0 && (e.extensions = i), e;
    }
  }, Qo = class extends Me {
    constructor() {
      super(), this.isCamera = true, this.type = "Camera", this.matrixWorldInverse = new Ht(), this.projectionMatrix = new Ht(), this.projectionMatrixInverse = new Ht(), this.coordinateSystem = Oi, this._reversedDepth = false;
    }
    get reversedDepth() {
      return this._reversedDepth;
    }
    copy(t, e) {
      return super.copy(t, e), this.matrixWorldInverse.copy(t.matrixWorldInverse), this.projectionMatrix.copy(t.projectionMatrix), this.projectionMatrixInverse.copy(t.projectionMatrixInverse), this.coordinateSystem = t.coordinateSystem, this;
    }
    getWorldDirection(t) {
      return super.getWorldDirection(t).negate();
    }
    updateMatrixWorld(t) {
      super.updateMatrixWorld(t), this.matrixWorldInverse.copy(this.matrixWorld).invert();
    }
    updateWorldMatrix(t, e) {
      super.updateWorldMatrix(t, e), this.matrixWorldInverse.copy(this.matrixWorld).invert();
    }
    clone() {
      return new this.constructor().copy(this);
    }
  }, es = new D(), vp = new ut(), Xp = new ut(), we = class extends Qo {
    constructor(t = 50, e = 1, i = 0.1, s = 2e3) {
      super(), this.isPerspectiveCamera = true, this.type = "PerspectiveCamera", this.fov = t, this.zoom = 1, this.near = i, this.far = s, this.focus = 10, this.aspect = e, this.view = null, this.filmGauge = 35, this.filmOffset = 0, this.updateProjectionMatrix();
    }
    copy(t, e) {
      return super.copy(t, e), this.fov = t.fov, this.zoom = t.zoom, this.near = t.near, this.far = t.far, this.focus = t.focus, this.aspect = t.aspect, this.view = t.view === null ? null : Object.assign({}, t.view), this.filmGauge = t.filmGauge, this.filmOffset = t.filmOffset, this;
    }
    setFocalLength(t) {
      let e = 0.5 * this.getFilmHeight() / t;
      this.fov = Ys * 2 * Math.atan(e), this.updateProjectionMatrix();
    }
    getFocalLength() {
      let t = Math.tan(go * 0.5 * this.fov);
      return 0.5 * this.getFilmHeight() / t;
    }
    getEffectiveFOV() {
      return Ys * 2 * Math.atan(Math.tan(go * 0.5 * this.fov) / this.zoom);
    }
    getFilmWidth() {
      return this.filmGauge * Math.min(this.aspect, 1);
    }
    getFilmHeight() {
      return this.filmGauge / Math.max(this.aspect, 1);
    }
    getViewBounds(t, e, i) {
      es.set(-1, -1, 0.5).applyMatrix4(this.projectionMatrixInverse), e.set(es.x, es.y).multiplyScalar(-t / es.z), es.set(1, 1, 0.5).applyMatrix4(this.projectionMatrixInverse), i.set(es.x, es.y).multiplyScalar(-t / es.z);
    }
    getViewSize(t, e) {
      return this.getViewBounds(t, vp, Xp), e.subVectors(Xp, vp);
    }
    setViewOffset(t, e, i, s, a, o) {
      this.aspect = t / e, this.view === null && (this.view = { enabled: true, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: 0, width: 1, height: 1 }), this.view.enabled = true, this.view.fullWidth = t, this.view.fullHeight = e, this.view.offsetX = i, this.view.offsetY = s, this.view.width = a, this.view.height = o, this.updateProjectionMatrix();
    }
    clearViewOffset() {
      this.view !== null && (this.view.enabled = false), this.updateProjectionMatrix();
    }
    updateProjectionMatrix() {
      let t = this.near, e = t * Math.tan(go * 0.5 * this.fov) / this.zoom, i = 2 * e, s = this.aspect * i, a = -0.5 * s, o = this.view;
      if (this.view !== null && this.view.enabled) {
        let A = o.fullWidth, l = o.fullHeight;
        a += o.offsetX * s / A, e -= o.offsetY * i / l, s *= o.width / A, i *= o.height / l;
      }
      let r = this.filmOffset;
      r !== 0 && (a += t * r / this.getFilmWidth()), this.projectionMatrix.makePerspective(a, a + s, e, e - i, t, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return e.object.fov = this.fov, e.object.zoom = this.zoom, e.object.near = this.near, e.object.far = this.far, e.object.focus = this.focus, e.object.aspect = this.aspect, this.view !== null && (e.object.view = Object.assign({}, this.view)), e.object.filmGauge = this.filmGauge, e.object.filmOffset = this.filmOffset, e;
    }
  }, Ea = -90, ma = 1, pA = class extends Me {
    constructor(t, e, i) {
      super(), this.type = "CubeCamera", this.renderTarget = i, this.coordinateSystem = null, this.activeMipmapLevel = 0;
      let s = new we(Ea, ma, t, e);
      s.layers = this.layers, this.add(s);
      let a = new we(Ea, ma, t, e);
      a.layers = this.layers, this.add(a);
      let o = new we(Ea, ma, t, e);
      o.layers = this.layers, this.add(o);
      let r = new we(Ea, ma, t, e);
      r.layers = this.layers, this.add(r);
      let A = new we(Ea, ma, t, e);
      A.layers = this.layers, this.add(A);
      let l = new we(Ea, ma, t, e);
      l.layers = this.layers, this.add(l);
    }
    updateCoordinateSystem() {
      let t = this.coordinateSystem, e = this.children.concat(), [i, s, a, o, r, A] = e;
      for (let l of e) this.remove(l);
      if (t === Oi) i.up.set(0, 1, 0), i.lookAt(1, 0, 0), s.up.set(0, 1, 0), s.lookAt(-1, 0, 0), a.up.set(0, 0, -1), a.lookAt(0, 1, 0), o.up.set(0, 0, 1), o.lookAt(0, -1, 0), r.up.set(0, 1, 0), r.lookAt(0, 0, 1), A.up.set(0, 1, 0), A.lookAt(0, 0, -1);
      else if (t === Ro) i.up.set(0, -1, 0), i.lookAt(-1, 0, 0), s.up.set(0, -1, 0), s.lookAt(1, 0, 0), a.up.set(0, 0, 1), a.lookAt(0, 1, 0), o.up.set(0, 0, -1), o.lookAt(0, -1, 0), r.up.set(0, -1, 0), r.lookAt(0, 0, 1), A.up.set(0, -1, 0), A.lookAt(0, 0, -1);
      else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: " + t);
      for (let l of e) this.add(l), l.updateMatrixWorld();
    }
    update(t, e) {
      this.parent === null && this.updateMatrixWorld();
      let { renderTarget: i, activeMipmapLevel: s } = this;
      this.coordinateSystem !== t.coordinateSystem && (this.coordinateSystem = t.coordinateSystem, this.updateCoordinateSystem());
      let [a, o, r, A, l, c] = this.children, h = t.getRenderTarget(), p = t.getActiveCubeFace(), E = t.getActiveMipmapLevel(), u = t.xr.enabled;
      t.xr.enabled = false;
      let M = i.texture.generateMipmaps;
      i.texture.generateMipmaps = false, t.setRenderTarget(i, 0, s), t.render(e, a), t.setRenderTarget(i, 1, s), t.render(e, o), t.setRenderTarget(i, 2, s), t.render(e, r), t.setRenderTarget(i, 3, s), t.render(e, A), t.setRenderTarget(i, 4, s), t.render(e, l), i.texture.generateMipmaps = M, t.setRenderTarget(i, 5, s), t.render(e, c), t.setRenderTarget(h, p, E), t.xr.enabled = u, i.texture.needsPMREMUpdate = true;
    }
  }, Yo = class extends Ne {
    constructor(t = [], e = Ns, i, s, a, o, r, A, l, c) {
      super(t, e, i, s, a, o, r, A, l, c), this.isCubeTexture = true, this.flipY = false;
    }
    get images() {
      return this.image;
    }
    set images(t) {
      this.image = t;
    }
  }, EA = class extends En {
    constructor(t = 1, e = {}) {
      super(t, t, e), this.isWebGLCubeRenderTarget = true;
      let i = { width: t, height: t, depth: 1 }, s = [i, i, i, i, i, i];
      this.texture = new Yo(s), this._setTextureOptions(e), this.texture.isRenderTargetTexture = true;
    }
    fromEquirectangularTexture(t, e) {
      this.texture.type = e.type, this.texture.colorSpace = e.colorSpace, this.texture.generateMipmaps = e.generateMipmaps, this.texture.minFilter = e.minFilter, this.texture.magFilter = e.magFilter;
      let i = { uniforms: { tEquirect: { value: null } }, vertexShader: `

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`, fragmentShader: `

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			` }, s = new ei(5, 5, 5), a = new gi({ name: "CubemapFromEquirect", uniforms: Ls(i.uniforms), vertexShader: i.vertexShader, fragmentShader: i.fragmentShader, side: Xe, blending: Zn });
      a.uniforms.tEquirect.value = e;
      let o = new Se(s, a), r = e.minFilter;
      return e.minFilter === tn && (e.minFilter = ze), new pA(1, 10, this).update(t, o), e.minFilter = r, o.geometry.dispose(), o.material.dispose(), this;
    }
    clear(t, e = true, i = true, s = true) {
      let a = t.getRenderTarget();
      for (let o = 0; o < 6; o++) t.setRenderTarget(this, o), t.clear(e, i, s);
      t.setRenderTarget(a);
    }
  }, ke = class extends Me {
    constructor() {
      super(), this.isGroup = true, this.type = "Group";
    }
  }, Qu = { type: "move" }, Ya = class {
    constructor() {
      this._targetRay = null, this._grip = null, this._hand = null;
    }
    getHandSpace() {
      return this._hand === null && (this._hand = new ke(), this._hand.matrixAutoUpdate = false, this._hand.visible = false, this._hand.joints = {}, this._hand.inputState = { pinching: false }), this._hand;
    }
    getTargetRaySpace() {
      return this._targetRay === null && (this._targetRay = new ke(), this._targetRay.matrixAutoUpdate = false, this._targetRay.visible = false, this._targetRay.hasLinearVelocity = false, this._targetRay.linearVelocity = new D(), this._targetRay.hasAngularVelocity = false, this._targetRay.angularVelocity = new D()), this._targetRay;
    }
    getGripSpace() {
      return this._grip === null && (this._grip = new ke(), this._grip.matrixAutoUpdate = false, this._grip.visible = false, this._grip.hasLinearVelocity = false, this._grip.linearVelocity = new D(), this._grip.hasAngularVelocity = false, this._grip.angularVelocity = new D()), this._grip;
    }
    dispatchEvent(t) {
      return this._targetRay !== null && this._targetRay.dispatchEvent(t), this._grip !== null && this._grip.dispatchEvent(t), this._hand !== null && this._hand.dispatchEvent(t), this;
    }
    connect(t) {
      if (t && t.hand) {
        let e = this._hand;
        if (e) for (let i of t.hand.values()) this._getHandJoint(e, i);
      }
      return this.dispatchEvent({ type: "connected", data: t }), this;
    }
    disconnect(t) {
      return this.dispatchEvent({ type: "disconnected", data: t }), this._targetRay !== null && (this._targetRay.visible = false), this._grip !== null && (this._grip.visible = false), this._hand !== null && (this._hand.visible = false), this;
    }
    update(t, e, i) {
      let s = null, a = null, o = null, r = this._targetRay, A = this._grip, l = this._hand;
      if (t && e.session.visibilityState !== "visible-blurred") {
        if (l && t.hand) {
          o = true;
          for (let M of t.hand.values()) {
            let g = e.getJointPose(M, i), m = this._getHandJoint(l, M);
            g !== null && (m.matrix.fromArray(g.transform.matrix), m.matrix.decompose(m.position, m.rotation, m.scale), m.matrixWorldNeedsUpdate = true, m.jointRadius = g.radius), m.visible = g !== null;
          }
          let c = l.joints["index-finger-tip"], h = l.joints["thumb-tip"], p = c.position.distanceTo(h.position), E = 0.02, u = 5e-3;
          l.inputState.pinching && p > E + u ? (l.inputState.pinching = false, this.dispatchEvent({ type: "pinchend", handedness: t.handedness, target: this })) : !l.inputState.pinching && p <= E - u && (l.inputState.pinching = true, this.dispatchEvent({ type: "pinchstart", handedness: t.handedness, target: this }));
        } else A !== null && t.gripSpace && (a = e.getPose(t.gripSpace, i), a !== null && (A.matrix.fromArray(a.transform.matrix), A.matrix.decompose(A.position, A.rotation, A.scale), A.matrixWorldNeedsUpdate = true, a.linearVelocity ? (A.hasLinearVelocity = true, A.linearVelocity.copy(a.linearVelocity)) : A.hasLinearVelocity = false, a.angularVelocity ? (A.hasAngularVelocity = true, A.angularVelocity.copy(a.angularVelocity)) : A.hasAngularVelocity = false));
        r !== null && (s = e.getPose(t.targetRaySpace, i), s === null && a !== null && (s = a), s !== null && (r.matrix.fromArray(s.transform.matrix), r.matrix.decompose(r.position, r.rotation, r.scale), r.matrixWorldNeedsUpdate = true, s.linearVelocity ? (r.hasLinearVelocity = true, r.linearVelocity.copy(s.linearVelocity)) : r.hasLinearVelocity = false, s.angularVelocity ? (r.hasAngularVelocity = true, r.angularVelocity.copy(s.angularVelocity)) : r.hasAngularVelocity = false, this.dispatchEvent(Qu)));
      }
      return r !== null && (r.visible = s !== null), A !== null && (A.visible = a !== null), l !== null && (l.visible = o !== null), this;
    }
    _getHandJoint(t, e) {
      if (t.joints[e.jointName] === void 0) {
        let i = new ke();
        i.matrixAutoUpdate = false, i.visible = false, t.joints[e.jointName] = i, t.add(i);
      }
      return t.joints[e.jointName];
    }
  };
  var Bs = class n {
    constructor(t, e = 1, i = 1e3) {
      this.isFog = true, this.name = "", this.color = new Gt(t), this.near = e, this.far = i;
    }
    clone() {
      return new n(this.color, this.near, this.far);
    }
    toJSON() {
      return { type: "Fog", name: this.name, color: this.color.getHex(), near: this.near, far: this.far };
    }
  }, Gs = class extends Me {
    constructor() {
      super(), this.isScene = true, this.type = "Scene", this.background = null, this.environment = null, this.fog = null, this.backgroundBlurriness = 0, this.backgroundIntensity = 1, this.backgroundRotation = new Ai(), this.environmentIntensity = 1, this.environmentRotation = new Ai(), this.overrideMaterial = null, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
    }
    copy(t, e) {
      return super.copy(t, e), t.background !== null && (this.background = t.background.clone()), t.environment !== null && (this.environment = t.environment.clone()), t.fog !== null && (this.fog = t.fog.clone()), this.backgroundBlurriness = t.backgroundBlurriness, this.backgroundIntensity = t.backgroundIntensity, this.backgroundRotation.copy(t.backgroundRotation), this.environmentIntensity = t.environmentIntensity, this.environmentRotation.copy(t.environmentRotation), t.overrideMaterial !== null && (this.overrideMaterial = t.overrideMaterial.clone()), this.matrixAutoUpdate = t.matrixAutoUpdate, this;
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return this.fog !== null && (e.object.fog = this.fog.toJSON()), this.backgroundBlurriness > 0 && (e.object.backgroundBlurriness = this.backgroundBlurriness), this.backgroundIntensity !== 1 && (e.object.backgroundIntensity = this.backgroundIntensity), e.object.backgroundRotation = this.backgroundRotation.toArray(), this.environmentIntensity !== 1 && (e.object.environmentIntensity = this.environmentIntensity), e.object.environmentRotation = this.environmentRotation.toArray(), e;
    }
  }, Ks = class {
    constructor(t, e) {
      this.isInterleavedBuffer = true, this.array = t, this.stride = e, this.count = t !== void 0 ? t.length / e : 0, this.usage = AA, this.updateRanges = [], this.version = 0, this.uuid = Vi();
    }
    onUploadCallback() {
    }
    set needsUpdate(t) {
      t === true && this.version++;
    }
    setUsage(t) {
      return this.usage = t, this;
    }
    addUpdateRange(t, e) {
      this.updateRanges.push({ start: t, count: e });
    }
    clearUpdateRanges() {
      this.updateRanges.length = 0;
    }
    copy(t) {
      return this.array = new t.array.constructor(t.array), this.count = t.count, this.stride = t.stride, this.usage = t.usage, this;
    }
    copyAt(t, e, i) {
      t *= this.stride, i *= e.stride;
      for (let s = 0, a = this.stride; s < a; s++) this.array[t + s] = e.array[i + s];
      return this;
    }
    set(t, e = 0) {
      return this.array.set(t, e), this;
    }
    clone(t) {
      t.arrayBuffers === void 0 && (t.arrayBuffers = {}), this.array.buffer._uuid === void 0 && (this.array.buffer._uuid = Vi()), t.arrayBuffers[this.array.buffer._uuid] === void 0 && (t.arrayBuffers[this.array.buffer._uuid] = this.array.slice(0).buffer);
      let e = new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]), i = new this.constructor(e, this.stride);
      return i.setUsage(this.usage), i;
    }
    onUpload(t) {
      return this.onUploadCallback = t, this;
    }
    toJSON(t) {
      return t.arrayBuffers === void 0 && (t.arrayBuffers = {}), this.array.buffer._uuid === void 0 && (this.array.buffer._uuid = Vi()), t.arrayBuffers[this.array.buffer._uuid] === void 0 && (t.arrayBuffers[this.array.buffer._uuid] = Array.from(new Uint32Array(this.array.buffer))), { uuid: this.uuid, buffer: this.array.buffer._uuid, type: this.array.constructor.name, stride: this.stride };
    }
  }, ri = new D(), ns = class n {
    constructor(t, e, i, s = false) {
      this.isInterleavedBufferAttribute = true, this.name = "", this.data = t, this.itemSize = e, this.offset = i, this.normalized = s;
    }
    get count() {
      return this.data.count;
    }
    get array() {
      return this.data.array;
    }
    set needsUpdate(t) {
      this.data.needsUpdate = t;
    }
    applyMatrix4(t) {
      for (let e = 0, i = this.data.count; e < i; e++) ri.fromBufferAttribute(this, e), ri.applyMatrix4(t), this.setXYZ(e, ri.x, ri.y, ri.z);
      return this;
    }
    applyNormalMatrix(t) {
      for (let e = 0, i = this.count; e < i; e++) ri.fromBufferAttribute(this, e), ri.applyNormalMatrix(t), this.setXYZ(e, ri.x, ri.y, ri.z);
      return this;
    }
    transformDirection(t) {
      for (let e = 0, i = this.count; e < i; e++) ri.fromBufferAttribute(this, e), ri.transformDirection(t), this.setXYZ(e, ri.x, ri.y, ri.z);
      return this;
    }
    getComponent(t, e) {
      let i = this.array[t * this.data.stride + this.offset + e];
      return this.normalized && (i = ji(i, this.array)), i;
    }
    setComponent(t, e, i) {
      return this.normalized && (i = ge(i, this.array)), this.data.array[t * this.data.stride + this.offset + e] = i, this;
    }
    setX(t, e) {
      return this.normalized && (e = ge(e, this.array)), this.data.array[t * this.data.stride + this.offset] = e, this;
    }
    setY(t, e) {
      return this.normalized && (e = ge(e, this.array)), this.data.array[t * this.data.stride + this.offset + 1] = e, this;
    }
    setZ(t, e) {
      return this.normalized && (e = ge(e, this.array)), this.data.array[t * this.data.stride + this.offset + 2] = e, this;
    }
    setW(t, e) {
      return this.normalized && (e = ge(e, this.array)), this.data.array[t * this.data.stride + this.offset + 3] = e, this;
    }
    getX(t) {
      let e = this.data.array[t * this.data.stride + this.offset];
      return this.normalized && (e = ji(e, this.array)), e;
    }
    getY(t) {
      let e = this.data.array[t * this.data.stride + this.offset + 1];
      return this.normalized && (e = ji(e, this.array)), e;
    }
    getZ(t) {
      let e = this.data.array[t * this.data.stride + this.offset + 2];
      return this.normalized && (e = ji(e, this.array)), e;
    }
    getW(t) {
      let e = this.data.array[t * this.data.stride + this.offset + 3];
      return this.normalized && (e = ji(e, this.array)), e;
    }
    setXY(t, e, i) {
      return t = t * this.data.stride + this.offset, this.normalized && (e = ge(e, this.array), i = ge(i, this.array)), this.data.array[t + 0] = e, this.data.array[t + 1] = i, this;
    }
    setXYZ(t, e, i, s) {
      return t = t * this.data.stride + this.offset, this.normalized && (e = ge(e, this.array), i = ge(i, this.array), s = ge(s, this.array)), this.data.array[t + 0] = e, this.data.array[t + 1] = i, this.data.array[t + 2] = s, this;
    }
    setXYZW(t, e, i, s, a) {
      return t = t * this.data.stride + this.offset, this.normalized && (e = ge(e, this.array), i = ge(i, this.array), s = ge(s, this.array), a = ge(a, this.array)), this.data.array[t + 0] = e, this.data.array[t + 1] = i, this.data.array[t + 2] = s, this.data.array[t + 3] = a, this;
    }
    clone(t) {
      if (t === void 0) {
        console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");
        let e = [];
        for (let i = 0; i < this.count; i++) {
          let s = i * this.data.stride + this.offset;
          for (let a = 0; a < this.itemSize; a++) e.push(this.data.array[s + a]);
        }
        return new Fe(new this.array.constructor(e), this.itemSize, this.normalized);
      } else return t.interleavedBuffers === void 0 && (t.interleavedBuffers = {}), t.interleavedBuffers[this.data.uuid] === void 0 && (t.interleavedBuffers[this.data.uuid] = this.data.clone(t)), new n(t.interleavedBuffers[this.data.uuid], this.itemSize, this.offset, this.normalized);
    }
    toJSON(t) {
      if (t === void 0) {
        console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");
        let e = [];
        for (let i = 0; i < this.count; i++) {
          let s = i * this.data.stride + this.offset;
          for (let a = 0; a < this.itemSize; a++) e.push(this.data.array[s + a]);
        }
        return { itemSize: this.itemSize, type: this.array.constructor.name, array: e, normalized: this.normalized };
      } else return t.interleavedBuffers === void 0 && (t.interleavedBuffers = {}), t.interleavedBuffers[this.data.uuid] === void 0 && (t.interleavedBuffers[this.data.uuid] = this.data.toJSON(t)), { isInterleavedBufferAttribute: true, itemSize: this.itemSize, data: this.data.uuid, offset: this.offset, normalized: this.normalized };
    }
  }, qa = class extends ti {
    constructor(t) {
      super(), this.isSpriteMaterial = true, this.type = "SpriteMaterial", this.color = new Gt(16777215), this.map = null, this.alphaMap = null, this.rotation = 0, this.sizeAttenuation = true, this.transparent = true, this.fog = true, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.color.copy(t.color), this.map = t.map, this.alphaMap = t.alphaMap, this.rotation = t.rotation, this.sizeAttenuation = t.sizeAttenuation, this.fog = t.fog, this;
    }
  }, ga, ro = new D(), ua = new D(), Ma = new D(), Sa = new ut(), Ao = new ut(), hm = new Ht(), jr = new D(), lo = new D(), zr = new D(), Hp = new ut(), Mc = new ut(), Pp = new ut(), qo = class extends Me {
    constructor(t = new qa()) {
      if (super(), this.isSprite = true, this.type = "Sprite", ga === void 0) {
        ga = new ye();
        let e = new Float32Array([-0.5, -0.5, 0, 0, 0, 0.5, -0.5, 0, 1, 0, 0.5, 0.5, 0, 1, 1, -0.5, 0.5, 0, 0, 1]), i = new Ks(e, 5);
        ga.setIndex([0, 1, 2, 0, 2, 3]), ga.setAttribute("position", new ns(i, 3, 0, false)), ga.setAttribute("uv", new ns(i, 2, 3, false));
      }
      this.geometry = ga, this.material = t, this.center = new ut(0.5, 0.5), this.count = 1;
    }
    raycast(t, e) {
      t.camera === null && console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'), ua.setFromMatrixScale(this.matrixWorld), hm.copy(t.camera.matrixWorld), this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse, this.matrixWorld), Ma.setFromMatrixPosition(this.modelViewMatrix), t.camera.isPerspectiveCamera && this.material.sizeAttenuation === false && ua.multiplyScalar(-Ma.z);
      let i = this.material.rotation, s, a;
      i !== 0 && (a = Math.cos(i), s = Math.sin(i));
      let o = this.center;
      Or(jr.set(-0.5, -0.5, 0), Ma, o, ua, s, a), Or(lo.set(0.5, -0.5, 0), Ma, o, ua, s, a), Or(zr.set(0.5, 0.5, 0), Ma, o, ua, s, a), Hp.set(0, 0), Mc.set(1, 0), Pp.set(1, 1);
      let r = t.ray.intersectTriangle(jr, lo, zr, false, ro);
      if (r === null && (Or(lo.set(-0.5, 0.5, 0), Ma, o, ua, s, a), Mc.set(0, 1), r = t.ray.intersectTriangle(jr, zr, lo, false, ro), r === null)) return;
      let A = t.ray.origin.distanceTo(ro);
      A < t.near || A > t.far || e.push({ distance: A, point: ro.clone(), uv: zi.getInterpolation(ro, jr, lo, zr, Hp, Mc, Pp, new ut()), face: null, object: this });
    }
    copy(t, e) {
      return super.copy(t, e), t.center !== void 0 && this.center.copy(t.center), this.material = t.material, this;
    }
  };
  function Or(n, t, e, i, s, a) {
    Sa.subVectors(n, e).addScalar(0.5).multiply(i), s !== void 0 ? (Ao.x = a * Sa.x - s * Sa.y, Ao.y = s * Sa.x + a * Sa.y) : Ao.copy(Sa), n.copy(t), n.x += Ao.x, n.y += Ao.y, n.applyMatrix4(hm);
  }
  var _p = new D(), $p = new pe(), tE = new pe(), Yu = new D(), eE = new Ht(), vr = new D(), Sc = new mi(), iE = new Ht(), Ic = new qs(), Bo = class extends Se {
    constructor(t, e) {
      super(t, e), this.isSkinnedMesh = true, this.type = "SkinnedMesh", this.bindMode = qc, this.bindMatrix = new Ht(), this.bindMatrixInverse = new Ht(), this.boundingBox = null, this.boundingSphere = null;
    }
    computeBoundingBox() {
      let t = this.geometry;
      this.boundingBox === null && (this.boundingBox = new Qi()), this.boundingBox.makeEmpty();
      let e = t.getAttribute("position");
      for (let i = 0; i < e.count; i++) this.getVertexPosition(i, vr), this.boundingBox.expandByPoint(vr);
    }
    computeBoundingSphere() {
      let t = this.geometry;
      this.boundingSphere === null && (this.boundingSphere = new mi()), this.boundingSphere.makeEmpty();
      let e = t.getAttribute("position");
      for (let i = 0; i < e.count; i++) this.getVertexPosition(i, vr), this.boundingSphere.expandByPoint(vr);
    }
    copy(t, e) {
      return super.copy(t, e), this.bindMode = t.bindMode, this.bindMatrix.copy(t.bindMatrix), this.bindMatrixInverse.copy(t.bindMatrixInverse), this.skeleton = t.skeleton, t.boundingBox !== null && (this.boundingBox = t.boundingBox.clone()), t.boundingSphere !== null && (this.boundingSphere = t.boundingSphere.clone()), this;
    }
    raycast(t, e) {
      let i = this.material, s = this.matrixWorld;
      i !== void 0 && (this.boundingSphere === null && this.computeBoundingSphere(), Sc.copy(this.boundingSphere), Sc.applyMatrix4(s), t.ray.intersectsSphere(Sc) !== false && (iE.copy(s).invert(), Ic.copy(t.ray).applyMatrix4(iE), !(this.boundingBox !== null && Ic.intersectsBox(this.boundingBox) === false) && this._computeIntersections(t, e, Ic)));
    }
    getVertexPosition(t, e) {
      return super.getVertexPosition(t, e), this.applyBoneTransform(t, e), e;
    }
    bind(t, e) {
      this.skeleton = t, e === void 0 && (this.updateMatrixWorld(true), this.skeleton.calculateInverses(), e = this.matrixWorld), this.bindMatrix.copy(e), this.bindMatrixInverse.copy(e).invert();
    }
    pose() {
      this.skeleton.pose();
    }
    normalizeSkinWeights() {
      let t = new pe(), e = this.geometry.attributes.skinWeight;
      for (let i = 0, s = e.count; i < s; i++) {
        t.fromBufferAttribute(e, i);
        let a = 1 / t.manhattanLength();
        a !== 1 / 0 ? t.multiplyScalar(a) : t.set(1, 0, 0, 0), e.setXYZW(i, t.x, t.y, t.z, t.w);
      }
    }
    updateMatrixWorld(t) {
      super.updateMatrixWorld(t), this.bindMode === qc ? this.bindMatrixInverse.copy(this.matrixWorld).invert() : this.bindMode === XE ? this.bindMatrixInverse.copy(this.bindMatrix).invert() : console.warn("THREE.SkinnedMesh: Unrecognized bindMode: " + this.bindMode);
    }
    applyBoneTransform(t, e) {
      let i = this.skeleton, s = this.geometry;
      $p.fromBufferAttribute(s.attributes.skinIndex, t), tE.fromBufferAttribute(s.attributes.skinWeight, t), _p.copy(e).applyMatrix4(this.bindMatrix), e.set(0, 0, 0);
      for (let a = 0; a < 4; a++) {
        let o = tE.getComponent(a);
        if (o !== 0) {
          let r = $p.getComponent(a);
          eE.multiplyMatrices(i.bones[r].matrixWorld, i.boneInverses[r]), e.addScaledVector(Yu.copy(_p).applyMatrix4(eE), o);
        }
      }
      return e.applyMatrix4(this.bindMatrixInverse);
    }
  }, Ba = class extends Me {
    constructor() {
      super(), this.isBone = true, this.type = "Bone";
    }
  }, fs = class extends Ne {
    constructor(t = null, e = 1, i = 1, s, a, o, r, A, l = je, c = je, h, p) {
      super(null, o, r, A, l, c, s, a, h, p), this.isDataTexture = true, this.image = { data: t, width: e, height: i }, this.generateMipmaps = false, this.flipY = false, this.unpackAlignment = 1;
    }
  }, nE = new Ht(), qu = new Ht(), Go = class n {
    constructor(t = [], e = []) {
      this.uuid = Vi(), this.bones = t.slice(0), this.boneInverses = e, this.boneMatrices = null, this.boneTexture = null, this.init();
    }
    init() {
      let t = this.bones, e = this.boneInverses;
      if (this.boneMatrices = new Float32Array(t.length * 16), e.length === 0) this.calculateInverses();
      else if (t.length !== e.length) {
        console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."), this.boneInverses = [];
        for (let i = 0, s = this.bones.length; i < s; i++) this.boneInverses.push(new Ht());
      }
    }
    calculateInverses() {
      this.boneInverses.length = 0;
      for (let t = 0, e = this.bones.length; t < e; t++) {
        let i = new Ht();
        this.bones[t] && i.copy(this.bones[t].matrixWorld).invert(), this.boneInverses.push(i);
      }
    }
    pose() {
      for (let t = 0, e = this.bones.length; t < e; t++) {
        let i = this.bones[t];
        i && i.matrixWorld.copy(this.boneInverses[t]).invert();
      }
      for (let t = 0, e = this.bones.length; t < e; t++) {
        let i = this.bones[t];
        i && (i.parent && i.parent.isBone ? (i.matrix.copy(i.parent.matrixWorld).invert(), i.matrix.multiply(i.matrixWorld)) : i.matrix.copy(i.matrixWorld), i.matrix.decompose(i.position, i.quaternion, i.scale));
      }
    }
    update() {
      let t = this.bones, e = this.boneInverses, i = this.boneMatrices, s = this.boneTexture;
      for (let a = 0, o = t.length; a < o; a++) {
        let r = t[a] ? t[a].matrixWorld : qu;
        nE.multiplyMatrices(r, e[a]), nE.toArray(i, a * 16);
      }
      s !== null && (s.needsUpdate = true);
    }
    clone() {
      return new n(this.bones, this.boneInverses);
    }
    computeBoneTexture() {
      let t = Math.sqrt(this.bones.length * 4);
      t = Math.ceil(t / 4) * 4, t = Math.max(t, 4);
      let e = new Float32Array(t * t * 4);
      e.set(this.boneMatrices);
      let i = new fs(e, t, t, qi, xi);
      return i.needsUpdate = true, this.boneMatrices = e, this.boneTexture = i, this;
    }
    getBoneByName(t) {
      for (let e = 0, i = this.bones.length; e < i; e++) {
        let s = this.bones[e];
        if (s.name === t) return s;
      }
    }
    dispose() {
      this.boneTexture !== null && (this.boneTexture.dispose(), this.boneTexture = null);
    }
    fromJSON(t, e) {
      this.uuid = t.uuid;
      for (let i = 0, s = t.bones.length; i < s; i++) {
        let a = t.bones[i], o = e[a];
        o === void 0 && (console.warn("THREE.Skeleton: No bone found with UUID:", a), o = new Ba()), this.bones.push(o), this.boneInverses.push(new Ht().fromArray(t.boneInverses[i]));
      }
      return this.init(), this;
    }
    toJSON() {
      let t = { metadata: { version: 4.7, type: "Skeleton", generator: "Skeleton.toJSON" }, bones: [], boneInverses: [] };
      t.uuid = this.uuid;
      let e = this.bones, i = this.boneInverses;
      for (let s = 0, a = e.length; s < a; s++) {
        let o = e[s];
        t.bones.push(o.uuid);
        let r = i[s];
        t.boneInverses.push(r.toArray());
      }
      return t;
    }
  }, ss = class extends Fe {
    constructor(t, e, i, s = 1) {
      super(t, e, i), this.isInstancedBufferAttribute = true, this.meshPerAttribute = s;
    }
    copy(t) {
      return super.copy(t), this.meshPerAttribute = t.meshPerAttribute, this;
    }
    toJSON() {
      let t = super.toJSON();
      return t.meshPerAttribute = this.meshPerAttribute, t.isInstancedBufferAttribute = true, t;
    }
  }, Ia = new Ht(), sE = new Ht(), Xr = [], aE = new Qi(), Bu = new Ht(), co = new Se(), ho = new mi(), Xi = class extends Se {
    constructor(t, e, i) {
      super(t, e), this.isInstancedMesh = true, this.instanceMatrix = new ss(new Float32Array(i * 16), 16), this.instanceColor = null, this.morphTexture = null, this.count = i, this.boundingBox = null, this.boundingSphere = null;
      for (let s = 0; s < i; s++) this.setMatrixAt(s, Bu);
    }
    computeBoundingBox() {
      let t = this.geometry, e = this.count;
      this.boundingBox === null && (this.boundingBox = new Qi()), t.boundingBox === null && t.computeBoundingBox(), this.boundingBox.makeEmpty();
      for (let i = 0; i < e; i++) this.getMatrixAt(i, Ia), aE.copy(t.boundingBox).applyMatrix4(Ia), this.boundingBox.union(aE);
    }
    computeBoundingSphere() {
      let t = this.geometry, e = this.count;
      this.boundingSphere === null && (this.boundingSphere = new mi()), t.boundingSphere === null && t.computeBoundingSphere(), this.boundingSphere.makeEmpty();
      for (let i = 0; i < e; i++) this.getMatrixAt(i, Ia), ho.copy(t.boundingSphere).applyMatrix4(Ia), this.boundingSphere.union(ho);
    }
    copy(t, e) {
      return super.copy(t, e), this.instanceMatrix.copy(t.instanceMatrix), t.morphTexture !== null && (this.morphTexture = t.morphTexture.clone()), t.instanceColor !== null && (this.instanceColor = t.instanceColor.clone()), this.count = t.count, t.boundingBox !== null && (this.boundingBox = t.boundingBox.clone()), t.boundingSphere !== null && (this.boundingSphere = t.boundingSphere.clone()), this;
    }
    getColorAt(t, e) {
      e.fromArray(this.instanceColor.array, t * 3);
    }
    getMatrixAt(t, e) {
      e.fromArray(this.instanceMatrix.array, t * 16);
    }
    getMorphAt(t, e) {
      let i = e.morphTargetInfluences, s = this.morphTexture.source.data.data, a = i.length + 1, o = t * a + 1;
      for (let r = 0; r < i.length; r++) i[r] = s[o + r];
    }
    raycast(t, e) {
      let i = this.matrixWorld, s = this.count;
      if (co.geometry = this.geometry, co.material = this.material, co.material !== void 0 && (this.boundingSphere === null && this.computeBoundingSphere(), ho.copy(this.boundingSphere), ho.applyMatrix4(i), t.ray.intersectsSphere(ho) !== false)) for (let a = 0; a < s; a++) {
        this.getMatrixAt(a, Ia), sE.multiplyMatrices(i, Ia), co.matrixWorld = sE, co.raycast(t, Xr);
        for (let o = 0, r = Xr.length; o < r; o++) {
          let A = Xr[o];
          A.instanceId = a, A.object = this, e.push(A);
        }
        Xr.length = 0;
      }
    }
    setColorAt(t, e) {
      this.instanceColor === null && (this.instanceColor = new ss(new Float32Array(this.instanceMatrix.count * 3).fill(1), 3)), e.toArray(this.instanceColor.array, t * 3);
    }
    setMatrixAt(t, e) {
      e.toArray(this.instanceMatrix.array, t * 16);
    }
    setMorphAt(t, e) {
      let i = e.morphTargetInfluences, s = i.length + 1;
      this.morphTexture === null && (this.morphTexture = new fs(new Float32Array(s * this.count), s, this.count, La, xi));
      let a = this.morphTexture.source.data.data, o = 0;
      for (let l = 0; l < i.length; l++) o += i[l];
      let r = this.geometry.morphTargetsRelative ? 1 : 1 - o, A = s * t;
      a[A] = r, a.set(i, A + 1);
    }
    updateMorphTargets() {
    }
    dispose() {
      this.dispatchEvent({ type: "dispose" }), this.morphTexture !== null && (this.morphTexture.dispose(), this.morphTexture = null);
    }
  }, dc = new D(), Gu = new D(), Ku = new $t(), An = class {
    constructor(t = new D(1, 0, 0), e = 0) {
      this.isPlane = true, this.normal = t, this.constant = e;
    }
    set(t, e) {
      return this.normal.copy(t), this.constant = e, this;
    }
    setComponents(t, e, i, s) {
      return this.normal.set(t, e, i), this.constant = s, this;
    }
    setFromNormalAndCoplanarPoint(t, e) {
      return this.normal.copy(t), this.constant = -e.dot(this.normal), this;
    }
    setFromCoplanarPoints(t, e, i) {
      let s = dc.subVectors(i, e).cross(Gu.subVectors(t, e)).normalize();
      return this.setFromNormalAndCoplanarPoint(s, t), this;
    }
    copy(t) {
      return this.normal.copy(t.normal), this.constant = t.constant, this;
    }
    normalize() {
      let t = 1 / this.normal.length();
      return this.normal.multiplyScalar(t), this.constant *= t, this;
    }
    negate() {
      return this.constant *= -1, this.normal.negate(), this;
    }
    distanceToPoint(t) {
      return this.normal.dot(t) + this.constant;
    }
    distanceToSphere(t) {
      return this.distanceToPoint(t.center) - t.radius;
    }
    projectPoint(t, e) {
      return e.copy(t).addScaledVector(this.normal, -this.distanceToPoint(t));
    }
    intersectLine(t, e) {
      let i = t.delta(dc), s = this.normal.dot(i);
      if (s === 0) return this.distanceToPoint(t.start) === 0 ? e.copy(t.start) : null;
      let a = -(t.start.dot(this.normal) + this.constant) / s;
      return a < 0 || a > 1 ? null : e.copy(t.start).addScaledVector(i, a);
    }
    intersectsLine(t) {
      let e = this.distanceToPoint(t.start), i = this.distanceToPoint(t.end);
      return e < 0 && i > 0 || i < 0 && e > 0;
    }
    intersectsBox(t) {
      return t.intersectsPlane(this);
    }
    intersectsSphere(t) {
      return t.intersectsPlane(this);
    }
    coplanarPoint(t) {
      return t.copy(this.normal).multiplyScalar(-this.constant);
    }
    applyMatrix4(t, e) {
      let i = e || Ku.getNormalMatrix(t), s = this.coplanarPoint(dc).applyMatrix4(t), a = this.normal.applyMatrix3(i).normalize();
      return this.constant = -s.dot(a), this;
    }
    translate(t) {
      return this.constant -= t.dot(this.normal), this;
    }
    equals(t) {
      return t.normal.equals(this.normal) && t.constant === this.constant;
    }
    clone() {
      return new this.constructor().copy(this);
    }
  }, Rs = new mi(), fu = new ut(0.5, 0.5), Hr = new D(), Ga = class {
    constructor(t = new An(), e = new An(), i = new An(), s = new An(), a = new An(), o = new An()) {
      this.planes = [t, e, i, s, a, o];
    }
    set(t, e, i, s, a, o) {
      let r = this.planes;
      return r[0].copy(t), r[1].copy(e), r[2].copy(i), r[3].copy(s), r[4].copy(a), r[5].copy(o), this;
    }
    copy(t) {
      let e = this.planes;
      for (let i = 0; i < 6; i++) e[i].copy(t.planes[i]);
      return this;
    }
    setFromProjectionMatrix(t, e = Oi, i = false) {
      let s = this.planes, a = t.elements, o = a[0], r = a[1], A = a[2], l = a[3], c = a[4], h = a[5], p = a[6], E = a[7], u = a[8], M = a[9], g = a[10], m = a[11], d = a[12], I = a[13], S = a[14], C = a[15];
      if (s[0].setComponents(l - o, E - c, m - u, C - d).normalize(), s[1].setComponents(l + o, E + c, m + u, C + d).normalize(), s[2].setComponents(l + r, E + h, m + M, C + I).normalize(), s[3].setComponents(l - r, E - h, m - M, C - I).normalize(), i) s[4].setComponents(A, p, g, S).normalize(), s[5].setComponents(l - A, E - p, m - g, C - S).normalize();
      else if (s[4].setComponents(l - A, E - p, m - g, C - S).normalize(), e === Oi) s[5].setComponents(l + A, E + p, m + g, C + S).normalize();
      else if (e === Ro) s[5].setComponents(A, p, g, S).normalize();
      else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: " + e);
      return this;
    }
    intersectsObject(t) {
      if (t.boundingSphere !== void 0) t.boundingSphere === null && t.computeBoundingSphere(), Rs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);
      else {
        let e = t.geometry;
        e.boundingSphere === null && e.computeBoundingSphere(), Rs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld);
      }
      return this.intersectsSphere(Rs);
    }
    intersectsSprite(t) {
      Rs.center.set(0, 0, 0);
      let e = fu.distanceTo(t.center);
      return Rs.radius = 0.7071067811865476 + e, Rs.applyMatrix4(t.matrixWorld), this.intersectsSphere(Rs);
    }
    intersectsSphere(t) {
      let e = this.planes, i = t.center, s = -t.radius;
      for (let a = 0; a < 6; a++) if (e[a].distanceToPoint(i) < s) return false;
      return true;
    }
    intersectsBox(t) {
      let e = this.planes;
      for (let i = 0; i < 6; i++) {
        let s = e[i];
        if (Hr.x = s.normal.x > 0 ? t.max.x : t.min.x, Hr.y = s.normal.y > 0 ? t.max.y : t.min.y, Hr.z = s.normal.z > 0 ? t.max.z : t.min.z, s.distanceToPoint(Hr) < 0) return false;
      }
      return true;
    }
    containsPoint(t) {
      let e = this.planes;
      for (let i = 0; i < 6; i++) if (e[i].distanceToPoint(t) < 0) return false;
      return true;
    }
    clone() {
      return new this.constructor().copy(this);
    }
  };
  var Ka = class extends ti {
    constructor(t) {
      super(), this.isLineBasicMaterial = true, this.type = "LineBasicMaterial", this.color = new Gt(16777215), this.map = null, this.linewidth = 1, this.linecap = "round", this.linejoin = "round", this.fog = true, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.color.copy(t.color), this.map = t.map, this.linewidth = t.linewidth, this.linecap = t.linecap, this.linejoin = t.linejoin, this.fog = t.fog, this;
    }
  }, mA = new D(), gA = new D(), oE = new Ht(), po = new qs(), Pr = new mi(), Rc = new D(), rE = new D(), Ws = class extends Me {
    constructor(t = new ye(), e = new Ka()) {
      super(), this.isLine = true, this.type = "Line", this.geometry = t, this.material = e, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.updateMorphTargets();
    }
    copy(t, e) {
      return super.copy(t, e), this.material = Array.isArray(t.material) ? t.material.slice() : t.material, this.geometry = t.geometry, this;
    }
    computeLineDistances() {
      let t = this.geometry;
      if (t.index === null) {
        let e = t.attributes.position, i = [0];
        for (let s = 1, a = e.count; s < a; s++) mA.fromBufferAttribute(e, s - 1), gA.fromBufferAttribute(e, s), i[s] = i[s - 1], i[s] += mA.distanceTo(gA);
        t.setAttribute("lineDistance", new le(i, 1));
      } else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");
      return this;
    }
    raycast(t, e) {
      let i = this.geometry, s = this.matrixWorld, a = t.params.Line.threshold, o = i.drawRange;
      if (i.boundingSphere === null && i.computeBoundingSphere(), Pr.copy(i.boundingSphere), Pr.applyMatrix4(s), Pr.radius += a, t.ray.intersectsSphere(Pr) === false) return;
      oE.copy(s).invert(), po.copy(t.ray).applyMatrix4(oE);
      let r = a / ((this.scale.x + this.scale.y + this.scale.z) / 3), A = r * r, l = this.isLineSegments ? 2 : 1, c = i.index, p = i.attributes.position;
      if (c !== null) {
        let E = Math.max(0, o.start), u = Math.min(c.count, o.start + o.count);
        for (let M = E, g = u - 1; M < g; M += l) {
          let m = c.getX(M), d = c.getX(M + 1), I = _r(this, t, po, A, m, d, M);
          I && e.push(I);
        }
        if (this.isLineLoop) {
          let M = c.getX(u - 1), g = c.getX(E), m = _r(this, t, po, A, M, g, u - 1);
          m && e.push(m);
        }
      } else {
        let E = Math.max(0, o.start), u = Math.min(p.count, o.start + o.count);
        for (let M = E, g = u - 1; M < g; M += l) {
          let m = _r(this, t, po, A, M, M + 1, M);
          m && e.push(m);
        }
        if (this.isLineLoop) {
          let M = _r(this, t, po, A, u - 1, E, u - 1);
          M && e.push(M);
        }
      }
    }
    updateMorphTargets() {
      let e = this.geometry.morphAttributes, i = Object.keys(e);
      if (i.length > 0) {
        let s = e[i[0]];
        if (s !== void 0) {
          this.morphTargetInfluences = [], this.morphTargetDictionary = {};
          for (let a = 0, o = s.length; a < o; a++) {
            let r = s[a].name || String(a);
            this.morphTargetInfluences.push(0), this.morphTargetDictionary[r] = a;
          }
        }
      }
    }
  };
  function _r(n, t, e, i, s, a, o) {
    let r = n.geometry.attributes.position;
    if (mA.fromBufferAttribute(r, s), gA.fromBufferAttribute(r, a), e.distanceSqToSegment(mA, gA, Rc, rE) > i) return;
    Rc.applyMatrix4(n.matrixWorld);
    let l = t.ray.origin.distanceTo(Rc);
    if (!(l < t.near || l > t.far)) return { distance: l, point: rE.clone().applyMatrix4(n.matrixWorld), index: o, face: null, faceIndex: null, barycoord: null, object: n };
  }
  var AE = new D(), lE = new D(), Ko = class extends Ws {
    constructor(t, e) {
      super(t, e), this.isLineSegments = true, this.type = "LineSegments";
    }
    computeLineDistances() {
      let t = this.geometry;
      if (t.index === null) {
        let e = t.attributes.position, i = [];
        for (let s = 0, a = e.count; s < a; s += 2) AE.fromBufferAttribute(e, s), lE.fromBufferAttribute(e, s + 1), i[s] = s === 0 ? 0 : i[s - 1], i[s + 1] = i[s] + AE.distanceTo(lE);
        t.setAttribute("lineDistance", new le(i, 1));
      } else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");
      return this;
    }
  }, fo = class extends Ws {
    constructor(t, e) {
      super(t, e), this.isLineLoop = true, this.type = "LineLoop";
    }
  }, fa = class extends ti {
    constructor(t) {
      super(), this.isPointsMaterial = true, this.type = "PointsMaterial", this.color = new Gt(16777215), this.map = null, this.alphaMap = null, this.size = 1, this.sizeAttenuation = true, this.fog = true, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.color.copy(t.color), this.map = t.map, this.alphaMap = t.alphaMap, this.size = t.size, this.sizeAttenuation = t.sizeAttenuation, this.fog = t.fog, this;
    }
  }, cE = new Ht(), Wc = new qs(), $r = new mi(), tA = new D(), Wo = class extends Me {
    constructor(t = new ye(), e = new fa()) {
      super(), this.isPoints = true, this.type = "Points", this.geometry = t, this.material = e, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.updateMorphTargets();
    }
    copy(t, e) {
      return super.copy(t, e), this.material = Array.isArray(t.material) ? t.material.slice() : t.material, this.geometry = t.geometry, this;
    }
    raycast(t, e) {
      let i = this.geometry, s = this.matrixWorld, a = t.params.Points.threshold, o = i.drawRange;
      if (i.boundingSphere === null && i.computeBoundingSphere(), $r.copy(i.boundingSphere), $r.applyMatrix4(s), $r.radius += a, t.ray.intersectsSphere($r) === false) return;
      cE.copy(s).invert(), Wc.copy(t.ray).applyMatrix4(cE);
      let r = a / ((this.scale.x + this.scale.y + this.scale.z) / 3), A = r * r, l = i.index, h = i.attributes.position;
      if (l !== null) {
        let p = Math.max(0, o.start), E = Math.min(l.count, o.start + o.count);
        for (let u = p, M = E; u < M; u++) {
          let g = l.getX(u);
          tA.fromBufferAttribute(h, g), hE(tA, g, A, s, t, e, this);
        }
      } else {
        let p = Math.max(0, o.start), E = Math.min(h.count, o.start + o.count);
        for (let u = p, M = E; u < M; u++) tA.fromBufferAttribute(h, u), hE(tA, u, A, s, t, e, this);
      }
    }
    updateMorphTargets() {
      let e = this.geometry.morphAttributes, i = Object.keys(e);
      if (i.length > 0) {
        let s = e[i[0]];
        if (s !== void 0) {
          this.morphTargetInfluences = [], this.morphTargetDictionary = {};
          for (let a = 0, o = s.length; a < o; a++) {
            let r = s[a].name || String(a);
            this.morphTargetInfluences.push(0), this.morphTargetDictionary[r] = a;
          }
        }
      }
    }
  };
  function hE(n, t, e, i, s, a, o) {
    let r = Wc.distanceSqToPoint(n);
    if (r < e) {
      let A = new D();
      Wc.closestPointToPoint(n, A), A.applyMatrix4(i);
      let l = s.ray.origin.distanceTo(A);
      if (l < s.near || l > s.far) return;
      a.push({ distance: l, distanceToRay: Math.sqrt(r), point: A, index: t, face: null, faceIndex: null, barycoord: null, object: o });
    }
  }
  var Vn = class extends Ne {
    constructor(t, e, i, s, a, o, r, A, l) {
      super(t, e, i, s, a, o, r, A, l), this.isCanvasTexture = true, this.needsUpdate = true;
    }
  }, Do = class extends Ne {
    constructor(t, e, i = as, s, a, o, r = je, A = je, l, c = Ca, h = 1) {
      if (c !== Ca && c !== Za) throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");
      let p = { width: t, height: e, depth: h };
      super(p, s, a, o, r, A, c, i, l), this.isDepthTexture = true, this.flipY = false, this.generateMipmaps = false, this.compareFunction = null;
    }
    copy(t) {
      return super.copy(t), this.source = new Qa(Object.assign({}, t.image)), this.compareFunction = t.compareFunction, this;
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return this.compareFunction !== null && (e.compareFunction = this.compareFunction), e;
    }
  }, Vo = class extends Ne {
    constructor(t = null) {
      super(), this.sourceTexture = t, this.isExternalTexture = true;
    }
    copy(t) {
      return super.copy(t), this.sourceTexture = t.sourceTexture, this;
    }
  };
  var ui = class n extends ye {
    constructor(t = 1, e = 1, i = 1, s = 32, a = 1, o = false, r = 0, A = Math.PI * 2) {
      super(), this.type = "CylinderGeometry", this.parameters = { radiusTop: t, radiusBottom: e, height: i, radialSegments: s, heightSegments: a, openEnded: o, thetaStart: r, thetaLength: A };
      let l = this;
      s = Math.floor(s), a = Math.floor(a);
      let c = [], h = [], p = [], E = [], u = 0, M = [], g = i / 2, m = 0;
      d(), o === false && (t > 0 && I(true), e > 0 && I(false)), this.setIndex(c), this.setAttribute("position", new le(h, 3)), this.setAttribute("normal", new le(p, 3)), this.setAttribute("uv", new le(E, 2));
      function d() {
        let S = new D(), C = new D(), Q = 0, B = (e - t) / i;
        for (let q = 0; q <= a; q++) {
          let U = [], R = q / a, k = R * (e - t) + t;
          for (let y = 0; y <= s; y++) {
            let V = y / s, w = V * A + r, T = Math.sin(w), N = Math.cos(w);
            C.x = k * T, C.y = -R * i + g, C.z = k * N, h.push(C.x, C.y, C.z), S.set(T, B, N).normalize(), p.push(S.x, S.y, S.z), E.push(V, 1 - R), U.push(u++);
          }
          M.push(U);
        }
        for (let q = 0; q < s; q++) for (let U = 0; U < a; U++) {
          let R = M[U][q], k = M[U + 1][q], y = M[U + 1][q + 1], V = M[U][q + 1];
          (t > 0 || U !== 0) && (c.push(R, k, V), Q += 3), (e > 0 || U !== a - 1) && (c.push(k, y, V), Q += 3);
        }
        l.addGroup(m, Q, 0), m += Q;
      }
      function I(S) {
        let C = u, Q = new ut(), B = new D(), q = 0, U = S === true ? t : e, R = S === true ? 1 : -1;
        for (let y = 1; y <= s; y++) h.push(0, g * R, 0), p.push(0, R, 0), E.push(0.5, 0.5), u++;
        let k = u;
        for (let y = 0; y <= s; y++) {
          let w = y / s * A + r, T = Math.cos(w), N = Math.sin(w);
          B.x = U * N, B.y = g * R, B.z = U * T, h.push(B.x, B.y, B.z), p.push(0, R, 0), Q.x = T * 0.5 + 0.5, Q.y = N * 0.5 * R + 0.5, E.push(Q.x, Q.y), u++;
        }
        for (let y = 0; y < s; y++) {
          let V = C + y, w = k + y;
          S === true ? c.push(w, w + 1, V) : c.push(w + 1, w, V), q += 3;
        }
        l.addGroup(m, q, S === true ? 1 : 2), m += q;
      }
    }
    copy(t) {
      return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
    }
    static fromJSON(t) {
      return new n(t.radiusTop, t.radiusBottom, t.height, t.radialSegments, t.heightSegments, t.openEnded, t.thetaStart, t.thetaLength);
    }
  }, xo = class n extends ui {
    constructor(t = 1, e = 1, i = 32, s = 1, a = false, o = 0, r = Math.PI * 2) {
      super(0, t, e, i, s, a, o, r), this.type = "ConeGeometry", this.parameters = { radius: t, height: e, radialSegments: i, heightSegments: s, openEnded: a, thetaStart: o, thetaLength: r };
    }
    static fromJSON(t) {
      return new n(t.radius, t.height, t.radialSegments, t.heightSegments, t.openEnded, t.thetaStart, t.thetaLength);
    }
  }, wo = class n extends ye {
    constructor(t = [], e = [], i = 1, s = 0) {
      super(), this.type = "PolyhedronGeometry", this.parameters = { vertices: t, indices: e, radius: i, detail: s };
      let a = [], o = [];
      r(s), l(i), c(), this.setAttribute("position", new le(a, 3)), this.setAttribute("normal", new le(a.slice(), 3)), this.setAttribute("uv", new le(o, 2)), s === 0 ? this.computeVertexNormals() : this.normalizeNormals();
      function r(d) {
        let I = new D(), S = new D(), C = new D();
        for (let Q = 0; Q < e.length; Q += 3) E(e[Q + 0], I), E(e[Q + 1], S), E(e[Q + 2], C), A(I, S, C, d);
      }
      function A(d, I, S, C) {
        let Q = C + 1, B = [];
        for (let q = 0; q <= Q; q++) {
          B[q] = [];
          let U = d.clone().lerp(S, q / Q), R = I.clone().lerp(S, q / Q), k = Q - q;
          for (let y = 0; y <= k; y++) y === 0 && q === Q ? B[q][y] = U : B[q][y] = U.clone().lerp(R, y / k);
        }
        for (let q = 0; q < Q; q++) for (let U = 0; U < 2 * (Q - q) - 1; U++) {
          let R = Math.floor(U / 2);
          U % 2 === 0 ? (p(B[q][R + 1]), p(B[q + 1][R]), p(B[q][R])) : (p(B[q][R + 1]), p(B[q + 1][R + 1]), p(B[q + 1][R]));
        }
      }
      function l(d) {
        let I = new D();
        for (let S = 0; S < a.length; S += 3) I.x = a[S + 0], I.y = a[S + 1], I.z = a[S + 2], I.normalize().multiplyScalar(d), a[S + 0] = I.x, a[S + 1] = I.y, a[S + 2] = I.z;
      }
      function c() {
        let d = new D();
        for (let I = 0; I < a.length; I += 3) {
          d.x = a[I + 0], d.y = a[I + 1], d.z = a[I + 2];
          let S = g(d) / 2 / Math.PI + 0.5, C = m(d) / Math.PI + 0.5;
          o.push(S, 1 - C);
        }
        u(), h();
      }
      function h() {
        for (let d = 0; d < o.length; d += 6) {
          let I = o[d + 0], S = o[d + 2], C = o[d + 4], Q = Math.max(I, S, C), B = Math.min(I, S, C);
          Q > 0.9 && B < 0.1 && (I < 0.2 && (o[d + 0] += 1), S < 0.2 && (o[d + 2] += 1), C < 0.2 && (o[d + 4] += 1));
        }
      }
      function p(d) {
        a.push(d.x, d.y, d.z);
      }
      function E(d, I) {
        let S = d * 3;
        I.x = t[S + 0], I.y = t[S + 1], I.z = t[S + 2];
      }
      function u() {
        let d = new D(), I = new D(), S = new D(), C = new D(), Q = new ut(), B = new ut(), q = new ut();
        for (let U = 0, R = 0; U < a.length; U += 9, R += 6) {
          d.set(a[U + 0], a[U + 1], a[U + 2]), I.set(a[U + 3], a[U + 4], a[U + 5]), S.set(a[U + 6], a[U + 7], a[U + 8]), Q.set(o[R + 0], o[R + 1]), B.set(o[R + 2], o[R + 3]), q.set(o[R + 4], o[R + 5]), C.copy(d).add(I).add(S).divideScalar(3);
          let k = g(C);
          M(Q, R + 0, d, k), M(B, R + 2, I, k), M(q, R + 4, S, k);
        }
      }
      function M(d, I, S, C) {
        C < 0 && d.x === 1 && (o[I] = d.x - 1), S.x === 0 && S.z === 0 && (o[I] = C / 2 / Math.PI + 0.5);
      }
      function g(d) {
        return Math.atan2(d.z, -d.x);
      }
      function m(d) {
        return Math.atan2(-d.y, Math.sqrt(d.x * d.x + d.z * d.z));
      }
    }
    copy(t) {
      return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
    }
    static fromJSON(t) {
      return new n(t.vertices, t.indices, t.radius, t.details);
    }
  }, Fo = class n extends wo {
    constructor(t = 1, e = 0) {
      let i = (1 + Math.sqrt(5)) / 2, s = 1 / i, a = [-1, -1, -1, -1, -1, 1, -1, 1, -1, -1, 1, 1, 1, -1, -1, 1, -1, 1, 1, 1, -1, 1, 1, 1, 0, -s, -i, 0, -s, i, 0, s, -i, 0, s, i, -s, -i, 0, -s, i, 0, s, -i, 0, s, i, 0, -i, 0, -s, i, 0, -s, -i, 0, s, i, 0, s], o = [3, 11, 7, 3, 7, 15, 3, 15, 13, 7, 19, 17, 7, 17, 6, 7, 6, 15, 17, 4, 8, 17, 8, 10, 17, 10, 6, 8, 0, 16, 8, 16, 2, 8, 2, 10, 0, 12, 1, 0, 1, 18, 0, 18, 16, 6, 10, 2, 6, 2, 13, 6, 13, 15, 2, 16, 18, 2, 18, 3, 2, 3, 13, 18, 1, 9, 18, 9, 11, 18, 11, 3, 4, 14, 12, 4, 12, 0, 4, 0, 8, 11, 9, 5, 11, 5, 19, 11, 19, 7, 19, 5, 14, 19, 14, 4, 19, 4, 17, 1, 12, 14, 1, 14, 5, 1, 5, 9];
      super(a, o, t, e), this.type = "DodecahedronGeometry", this.parameters = { radius: t, detail: e };
    }
    static fromJSON(t) {
      return new n(t.radius, t.detail);
    }
  };
  var Yi = class {
    constructor() {
      this.type = "Curve", this.arcLengthDivisions = 200, this.needsUpdate = false, this.cacheArcLengths = null;
    }
    getPoint() {
      console.warn("THREE.Curve: .getPoint() not implemented.");
    }
    getPointAt(t, e) {
      let i = this.getUtoTmapping(t);
      return this.getPoint(i, e);
    }
    getPoints(t = 5) {
      let e = [];
      for (let i = 0; i <= t; i++) e.push(this.getPoint(i / t));
      return e;
    }
    getSpacedPoints(t = 5) {
      let e = [];
      for (let i = 0; i <= t; i++) e.push(this.getPointAt(i / t));
      return e;
    }
    getLength() {
      let t = this.getLengths();
      return t[t.length - 1];
    }
    getLengths(t = this.arcLengthDivisions) {
      if (this.cacheArcLengths && this.cacheArcLengths.length === t + 1 && !this.needsUpdate) return this.cacheArcLengths;
      this.needsUpdate = false;
      let e = [], i, s = this.getPoint(0), a = 0;
      e.push(0);
      for (let o = 1; o <= t; o++) i = this.getPoint(o / t), a += i.distanceTo(s), e.push(a), s = i;
      return this.cacheArcLengths = e, e;
    }
    updateArcLengths() {
      this.needsUpdate = true, this.getLengths();
    }
    getUtoTmapping(t, e = null) {
      let i = this.getLengths(), s = 0, a = i.length, o;
      e ? o = e : o = t * i[a - 1];
      let r = 0, A = a - 1, l;
      for (; r <= A; ) if (s = Math.floor(r + (A - r) / 2), l = i[s] - o, l < 0) r = s + 1;
      else if (l > 0) A = s - 1;
      else {
        A = s;
        break;
      }
      if (s = A, i[s] === o) return s / (a - 1);
      let c = i[s], p = i[s + 1] - c, E = (o - c) / p;
      return (s + E) / (a - 1);
    }
    getTangent(t, e) {
      let s = t - 1e-4, a = t + 1e-4;
      s < 0 && (s = 0), a > 1 && (a = 1);
      let o = this.getPoint(s), r = this.getPoint(a), A = e || (o.isVector2 ? new ut() : new D());
      return A.copy(r).sub(o).normalize(), A;
    }
    getTangentAt(t, e) {
      let i = this.getUtoTmapping(t);
      return this.getTangent(i, e);
    }
    computeFrenetFrames(t, e = false) {
      let i = new D(), s = [], a = [], o = [], r = new D(), A = new Ht();
      for (let E = 0; E <= t; E++) {
        let u = E / t;
        s[E] = this.getTangentAt(u, new D());
      }
      a[0] = new D(), o[0] = new D();
      let l = Number.MAX_VALUE, c = Math.abs(s[0].x), h = Math.abs(s[0].y), p = Math.abs(s[0].z);
      c <= l && (l = c, i.set(1, 0, 0)), h <= l && (l = h, i.set(0, 1, 0)), p <= l && i.set(0, 0, 1), r.crossVectors(s[0], i).normalize(), a[0].crossVectors(s[0], r), o[0].crossVectors(s[0], a[0]);
      for (let E = 1; E <= t; E++) {
        if (a[E] = a[E - 1].clone(), o[E] = o[E - 1].clone(), r.crossVectors(s[E - 1], s[E]), r.length() > Number.EPSILON) {
          r.normalize();
          let u = Math.acos(ie(s[E - 1].dot(s[E]), -1, 1));
          a[E].applyMatrix4(A.makeRotationAxis(r, u));
        }
        o[E].crossVectors(s[E], a[E]);
      }
      if (e === true) {
        let E = Math.acos(ie(a[0].dot(a[t]), -1, 1));
        E /= t, s[0].dot(r.crossVectors(a[0], a[t])) > 0 && (E = -E);
        for (let u = 1; u <= t; u++) a[u].applyMatrix4(A.makeRotationAxis(s[u], E * u)), o[u].crossVectors(s[u], a[u]);
      }
      return { tangents: s, normals: a, binormals: o };
    }
    clone() {
      return new this.constructor().copy(this);
    }
    copy(t) {
      return this.arcLengthDivisions = t.arcLengthDivisions, this;
    }
    toJSON() {
      let t = { metadata: { version: 4.7, type: "Curve", generator: "Curve.toJSON" } };
      return t.arcLengthDivisions = this.arcLengthDivisions, t.type = this.type, t;
    }
    fromJSON(t) {
      return this.arcLengthDivisions = t.arcLengthDivisions, this;
    }
  }, Wa = class extends Yi {
    constructor(t = 0, e = 0, i = 1, s = 1, a = 0, o = Math.PI * 2, r = false, A = 0) {
      super(), this.isEllipseCurve = true, this.type = "EllipseCurve", this.aX = t, this.aY = e, this.xRadius = i, this.yRadius = s, this.aStartAngle = a, this.aEndAngle = o, this.aClockwise = r, this.aRotation = A;
    }
    getPoint(t, e = new ut()) {
      let i = e, s = Math.PI * 2, a = this.aEndAngle - this.aStartAngle, o = Math.abs(a) < Number.EPSILON;
      for (; a < 0; ) a += s;
      for (; a > s; ) a -= s;
      a < Number.EPSILON && (o ? a = 0 : a = s), this.aClockwise === true && !o && (a === s ? a = -s : a = a - s);
      let r = this.aStartAngle + t * a, A = this.aX + this.xRadius * Math.cos(r), l = this.aY + this.yRadius * Math.sin(r);
      if (this.aRotation !== 0) {
        let c = Math.cos(this.aRotation), h = Math.sin(this.aRotation), p = A - this.aX, E = l - this.aY;
        A = p * c - E * h + this.aX, l = p * h + E * c + this.aY;
      }
      return i.set(A, l);
    }
    copy(t) {
      return super.copy(t), this.aX = t.aX, this.aY = t.aY, this.xRadius = t.xRadius, this.yRadius = t.yRadius, this.aStartAngle = t.aStartAngle, this.aEndAngle = t.aEndAngle, this.aClockwise = t.aClockwise, this.aRotation = t.aRotation, this;
    }
    toJSON() {
      let t = super.toJSON();
      return t.aX = this.aX, t.aY = this.aY, t.xRadius = this.xRadius, t.yRadius = this.yRadius, t.aStartAngle = this.aStartAngle, t.aEndAngle = this.aEndAngle, t.aClockwise = this.aClockwise, t.aRotation = this.aRotation, t;
    }
    fromJSON(t) {
      return super.fromJSON(t), this.aX = t.aX, this.aY = t.aY, this.xRadius = t.xRadius, this.yRadius = t.yRadius, this.aStartAngle = t.aStartAngle, this.aEndAngle = t.aEndAngle, this.aClockwise = t.aClockwise, this.aRotation = t.aRotation, this;
    }
  }, uA = class extends Wa {
    constructor(t, e, i, s, a, o) {
      super(t, e, i, i, s, a, o), this.isArcCurve = true, this.type = "ArcCurve";
    }
  };
  function oh() {
    let n = 0, t = 0, e = 0, i = 0;
    function s(a, o, r, A) {
      n = a, t = r, e = -3 * a + 3 * o - 2 * r - A, i = 2 * a - 2 * o + r + A;
    }
    return { initCatmullRom: function(a, o, r, A, l) {
      s(o, r, l * (r - a), l * (A - o));
    }, initNonuniformCatmullRom: function(a, o, r, A, l, c, h) {
      let p = (o - a) / l - (r - a) / (l + c) + (r - o) / c, E = (r - o) / c - (A - o) / (c + h) + (A - r) / h;
      p *= c, E *= c, s(o, r, p, E);
    }, calc: function(a) {
      let o = a * a, r = o * a;
      return n + t * a + e * o + i * r;
    } };
  }
  var eA = new D(), Uc = new oh(), Cc = new oh(), kc = new oh(), Da = class extends Yi {
    constructor(t = [], e = false, i = "centripetal", s = 0.5) {
      super(), this.isCatmullRomCurve3 = true, this.type = "CatmullRomCurve3", this.points = t, this.closed = e, this.curveType = i, this.tension = s;
    }
    getPoint(t, e = new D()) {
      let i = e, s = this.points, a = s.length, o = (a - (this.closed ? 0 : 1)) * t, r = Math.floor(o), A = o - r;
      this.closed ? r += r > 0 ? 0 : (Math.floor(Math.abs(r) / a) + 1) * a : A === 0 && r === a - 1 && (r = a - 2, A = 1);
      let l, c;
      this.closed || r > 0 ? l = s[(r - 1) % a] : (eA.subVectors(s[0], s[1]).add(s[0]), l = eA);
      let h = s[r % a], p = s[(r + 1) % a];
      if (this.closed || r + 2 < a ? c = s[(r + 2) % a] : (eA.subVectors(s[a - 1], s[a - 2]).add(s[a - 1]), c = eA), this.curveType === "centripetal" || this.curveType === "chordal") {
        let E = this.curveType === "chordal" ? 0.5 : 0.25, u = Math.pow(l.distanceToSquared(h), E), M = Math.pow(h.distanceToSquared(p), E), g = Math.pow(p.distanceToSquared(c), E);
        M < 1e-4 && (M = 1), u < 1e-4 && (u = M), g < 1e-4 && (g = M), Uc.initNonuniformCatmullRom(l.x, h.x, p.x, c.x, u, M, g), Cc.initNonuniformCatmullRom(l.y, h.y, p.y, c.y, u, M, g), kc.initNonuniformCatmullRom(l.z, h.z, p.z, c.z, u, M, g);
      } else this.curveType === "catmullrom" && (Uc.initCatmullRom(l.x, h.x, p.x, c.x, this.tension), Cc.initCatmullRom(l.y, h.y, p.y, c.y, this.tension), kc.initCatmullRom(l.z, h.z, p.z, c.z, this.tension));
      return i.set(Uc.calc(A), Cc.calc(A), kc.calc(A)), i;
    }
    copy(t) {
      super.copy(t), this.points = [];
      for (let e = 0, i = t.points.length; e < i; e++) {
        let s = t.points[e];
        this.points.push(s.clone());
      }
      return this.closed = t.closed, this.curveType = t.curveType, this.tension = t.tension, this;
    }
    toJSON() {
      let t = super.toJSON();
      t.points = [];
      for (let e = 0, i = this.points.length; e < i; e++) {
        let s = this.points[e];
        t.points.push(s.toArray());
      }
      return t.closed = this.closed, t.curveType = this.curveType, t.tension = this.tension, t;
    }
    fromJSON(t) {
      super.fromJSON(t), this.points = [];
      for (let e = 0, i = t.points.length; e < i; e++) {
        let s = t.points[e];
        this.points.push(new D().fromArray(s));
      }
      return this.closed = t.closed, this.curveType = t.curveType, this.tension = t.tension, this;
    }
  };
  function pE(n, t, e, i, s) {
    let a = (i - t) * 0.5, o = (s - e) * 0.5, r = n * n, A = n * r;
    return (2 * e - 2 * i + a + o) * A + (-3 * e + 3 * i - 2 * a - o) * r + a * n + e;
  }
  function Wu(n, t) {
    let e = 1 - n;
    return e * e * t;
  }
  function Du(n, t) {
    return 2 * (1 - n) * n * t;
  }
  function Vu(n, t) {
    return n * n * t;
  }
  function Mo(n, t, e, i) {
    return Wu(n, t) + Du(n, e) + Vu(n, i);
  }
  function xu(n, t) {
    let e = 1 - n;
    return e * e * e * t;
  }
  function wu(n, t) {
    let e = 1 - n;
    return 3 * e * e * n * t;
  }
  function Fu(n, t) {
    return 3 * (1 - n) * n * n * t;
  }
  function Tu(n, t) {
    return n * n * n * t;
  }
  function So(n, t, e, i, s) {
    return xu(n, t) + wu(n, e) + Fu(n, i) + Tu(n, s);
  }
  var To = class extends Yi {
    constructor(t = new ut(), e = new ut(), i = new ut(), s = new ut()) {
      super(), this.isCubicBezierCurve = true, this.type = "CubicBezierCurve", this.v0 = t, this.v1 = e, this.v2 = i, this.v3 = s;
    }
    getPoint(t, e = new ut()) {
      let i = e, s = this.v0, a = this.v1, o = this.v2, r = this.v3;
      return i.set(So(t, s.x, a.x, o.x, r.x), So(t, s.y, a.y, o.y, r.y)), i;
    }
    copy(t) {
      return super.copy(t), this.v0.copy(t.v0), this.v1.copy(t.v1), this.v2.copy(t.v2), this.v3.copy(t.v3), this;
    }
    toJSON() {
      let t = super.toJSON();
      return t.v0 = this.v0.toArray(), t.v1 = this.v1.toArray(), t.v2 = this.v2.toArray(), t.v3 = this.v3.toArray(), t;
    }
    fromJSON(t) {
      return super.fromJSON(t), this.v0.fromArray(t.v0), this.v1.fromArray(t.v1), this.v2.fromArray(t.v2), this.v3.fromArray(t.v3), this;
    }
  }, MA = class extends Yi {
    constructor(t = new D(), e = new D(), i = new D(), s = new D()) {
      super(), this.isCubicBezierCurve3 = true, this.type = "CubicBezierCurve3", this.v0 = t, this.v1 = e, this.v2 = i, this.v3 = s;
    }
    getPoint(t, e = new D()) {
      let i = e, s = this.v0, a = this.v1, o = this.v2, r = this.v3;
      return i.set(So(t, s.x, a.x, o.x, r.x), So(t, s.y, a.y, o.y, r.y), So(t, s.z, a.z, o.z, r.z)), i;
    }
    copy(t) {
      return super.copy(t), this.v0.copy(t.v0), this.v1.copy(t.v1), this.v2.copy(t.v2), this.v3.copy(t.v3), this;
    }
    toJSON() {
      let t = super.toJSON();
      return t.v0 = this.v0.toArray(), t.v1 = this.v1.toArray(), t.v2 = this.v2.toArray(), t.v3 = this.v3.toArray(), t;
    }
    fromJSON(t) {
      return super.fromJSON(t), this.v0.fromArray(t.v0), this.v1.fromArray(t.v1), this.v2.fromArray(t.v2), this.v3.fromArray(t.v3), this;
    }
  }, No = class extends Yi {
    constructor(t = new ut(), e = new ut()) {
      super(), this.isLineCurve = true, this.type = "LineCurve", this.v1 = t, this.v2 = e;
    }
    getPoint(t, e = new ut()) {
      let i = e;
      return t === 1 ? i.copy(this.v2) : (i.copy(this.v2).sub(this.v1), i.multiplyScalar(t).add(this.v1)), i;
    }
    getPointAt(t, e) {
      return this.getPoint(t, e);
    }
    getTangent(t, e = new ut()) {
      return e.subVectors(this.v2, this.v1).normalize();
    }
    getTangentAt(t, e) {
      return this.getTangent(t, e);
    }
    copy(t) {
      return super.copy(t), this.v1.copy(t.v1), this.v2.copy(t.v2), this;
    }
    toJSON() {
      let t = super.toJSON();
      return t.v1 = this.v1.toArray(), t.v2 = this.v2.toArray(), t;
    }
    fromJSON(t) {
      return super.fromJSON(t), this.v1.fromArray(t.v1), this.v2.fromArray(t.v2), this;
    }
  }, SA = class extends Yi {
    constructor(t = new D(), e = new D()) {
      super(), this.isLineCurve3 = true, this.type = "LineCurve3", this.v1 = t, this.v2 = e;
    }
    getPoint(t, e = new D()) {
      let i = e;
      return t === 1 ? i.copy(this.v2) : (i.copy(this.v2).sub(this.v1), i.multiplyScalar(t).add(this.v1)), i;
    }
    getPointAt(t, e) {
      return this.getPoint(t, e);
    }
    getTangent(t, e = new D()) {
      return e.subVectors(this.v2, this.v1).normalize();
    }
    getTangentAt(t, e) {
      return this.getTangent(t, e);
    }
    copy(t) {
      return super.copy(t), this.v1.copy(t.v1), this.v2.copy(t.v2), this;
    }
    toJSON() {
      let t = super.toJSON();
      return t.v1 = this.v1.toArray(), t.v2 = this.v2.toArray(), t;
    }
    fromJSON(t) {
      return super.fromJSON(t), this.v1.fromArray(t.v1), this.v2.fromArray(t.v2), this;
    }
  }, Jo = class extends Yi {
    constructor(t = new ut(), e = new ut(), i = new ut()) {
      super(), this.isQuadraticBezierCurve = true, this.type = "QuadraticBezierCurve", this.v0 = t, this.v1 = e, this.v2 = i;
    }
    getPoint(t, e = new ut()) {
      let i = e, s = this.v0, a = this.v1, o = this.v2;
      return i.set(Mo(t, s.x, a.x, o.x), Mo(t, s.y, a.y, o.y)), i;
    }
    copy(t) {
      return super.copy(t), this.v0.copy(t.v0), this.v1.copy(t.v1), this.v2.copy(t.v2), this;
    }
    toJSON() {
      let t = super.toJSON();
      return t.v0 = this.v0.toArray(), t.v1 = this.v1.toArray(), t.v2 = this.v2.toArray(), t;
    }
    fromJSON(t) {
      return super.fromJSON(t), this.v0.fromArray(t.v0), this.v1.fromArray(t.v1), this.v2.fromArray(t.v2), this;
    }
  }, Zo = class extends Yi {
    constructor(t = new D(), e = new D(), i = new D()) {
      super(), this.isQuadraticBezierCurve3 = true, this.type = "QuadraticBezierCurve3", this.v0 = t, this.v1 = e, this.v2 = i;
    }
    getPoint(t, e = new D()) {
      let i = e, s = this.v0, a = this.v1, o = this.v2;
      return i.set(Mo(t, s.x, a.x, o.x), Mo(t, s.y, a.y, o.y), Mo(t, s.z, a.z, o.z)), i;
    }
    copy(t) {
      return super.copy(t), this.v0.copy(t.v0), this.v1.copy(t.v1), this.v2.copy(t.v2), this;
    }
    toJSON() {
      let t = super.toJSON();
      return t.v0 = this.v0.toArray(), t.v1 = this.v1.toArray(), t.v2 = this.v2.toArray(), t;
    }
    fromJSON(t) {
      return super.fromJSON(t), this.v0.fromArray(t.v0), this.v1.fromArray(t.v1), this.v2.fromArray(t.v2), this;
    }
  }, Lo = class extends Yi {
    constructor(t = []) {
      super(), this.isSplineCurve = true, this.type = "SplineCurve", this.points = t;
    }
    getPoint(t, e = new ut()) {
      let i = e, s = this.points, a = (s.length - 1) * t, o = Math.floor(a), r = a - o, A = s[o === 0 ? o : o - 1], l = s[o], c = s[o > s.length - 2 ? s.length - 1 : o + 1], h = s[o > s.length - 3 ? s.length - 1 : o + 2];
      return i.set(pE(r, A.x, l.x, c.x, h.x), pE(r, A.y, l.y, c.y, h.y)), i;
    }
    copy(t) {
      super.copy(t), this.points = [];
      for (let e = 0, i = t.points.length; e < i; e++) {
        let s = t.points[e];
        this.points.push(s.clone());
      }
      return this;
    }
    toJSON() {
      let t = super.toJSON();
      t.points = [];
      for (let e = 0, i = this.points.length; e < i; e++) {
        let s = this.points[e];
        t.points.push(s.toArray());
      }
      return t;
    }
    fromJSON(t) {
      super.fromJSON(t), this.points = [];
      for (let e = 0, i = t.points.length; e < i; e++) {
        let s = t.points[e];
        this.points.push(new ut().fromArray(s));
      }
      return this;
    }
  }, IA = Object.freeze({ __proto__: null, ArcCurve: uA, CatmullRomCurve3: Da, CubicBezierCurve: To, CubicBezierCurve3: MA, EllipseCurve: Wa, LineCurve: No, LineCurve3: SA, QuadraticBezierCurve: Jo, QuadraticBezierCurve3: Zo, SplineCurve: Lo }), dA = class extends Yi {
    constructor() {
      super(), this.type = "CurvePath", this.curves = [], this.autoClose = false;
    }
    add(t) {
      this.curves.push(t);
    }
    closePath() {
      let t = this.curves[0].getPoint(0), e = this.curves[this.curves.length - 1].getPoint(1);
      if (!t.equals(e)) {
        let i = t.isVector2 === true ? "LineCurve" : "LineCurve3";
        this.curves.push(new IA[i](e, t));
      }
      return this;
    }
    getPoint(t, e) {
      let i = t * this.getLength(), s = this.getCurveLengths(), a = 0;
      for (; a < s.length; ) {
        if (s[a] >= i) {
          let o = s[a] - i, r = this.curves[a], A = r.getLength(), l = A === 0 ? 0 : 1 - o / A;
          return r.getPointAt(l, e);
        }
        a++;
      }
      return null;
    }
    getLength() {
      let t = this.getCurveLengths();
      return t[t.length - 1];
    }
    updateArcLengths() {
      this.needsUpdate = true, this.cacheLengths = null, this.getCurveLengths();
    }
    getCurveLengths() {
      if (this.cacheLengths && this.cacheLengths.length === this.curves.length) return this.cacheLengths;
      let t = [], e = 0;
      for (let i = 0, s = this.curves.length; i < s; i++) e += this.curves[i].getLength(), t.push(e);
      return this.cacheLengths = t, t;
    }
    getSpacedPoints(t = 40) {
      let e = [];
      for (let i = 0; i <= t; i++) e.push(this.getPoint(i / t));
      return this.autoClose && e.push(e[0]), e;
    }
    getPoints(t = 12) {
      let e = [], i;
      for (let s = 0, a = this.curves; s < a.length; s++) {
        let o = a[s], r = o.isEllipseCurve ? t * 2 : o.isLineCurve || o.isLineCurve3 ? 1 : o.isSplineCurve ? t * o.points.length : t, A = o.getPoints(r);
        for (let l = 0; l < A.length; l++) {
          let c = A[l];
          i && i.equals(c) || (e.push(c), i = c);
        }
      }
      return this.autoClose && e.length > 1 && !e[e.length - 1].equals(e[0]) && e.push(e[0]), e;
    }
    copy(t) {
      super.copy(t), this.curves = [];
      for (let e = 0, i = t.curves.length; e < i; e++) {
        let s = t.curves[e];
        this.curves.push(s.clone());
      }
      return this.autoClose = t.autoClose, this;
    }
    toJSON() {
      let t = super.toJSON();
      t.autoClose = this.autoClose, t.curves = [];
      for (let e = 0, i = this.curves.length; e < i; e++) {
        let s = this.curves[e];
        t.curves.push(s.toJSON());
      }
      return t;
    }
    fromJSON(t) {
      super.fromJSON(t), this.autoClose = t.autoClose, this.curves = [];
      for (let e = 0, i = t.curves.length; e < i; e++) {
        let s = t.curves[e];
        this.curves.push(new IA[s.type]().fromJSON(s));
      }
      return this;
    }
  }, Va = class extends dA {
    constructor(t) {
      super(), this.type = "Path", this.currentPoint = new ut(), t && this.setFromPoints(t);
    }
    setFromPoints(t) {
      this.moveTo(t[0].x, t[0].y);
      for (let e = 1, i = t.length; e < i; e++) this.lineTo(t[e].x, t[e].y);
      return this;
    }
    moveTo(t, e) {
      return this.currentPoint.set(t, e), this;
    }
    lineTo(t, e) {
      let i = new No(this.currentPoint.clone(), new ut(t, e));
      return this.curves.push(i), this.currentPoint.set(t, e), this;
    }
    quadraticCurveTo(t, e, i, s) {
      let a = new Jo(this.currentPoint.clone(), new ut(t, e), new ut(i, s));
      return this.curves.push(a), this.currentPoint.set(i, s), this;
    }
    bezierCurveTo(t, e, i, s, a, o) {
      let r = new To(this.currentPoint.clone(), new ut(t, e), new ut(i, s), new ut(a, o));
      return this.curves.push(r), this.currentPoint.set(a, o), this;
    }
    splineThru(t) {
      let e = [this.currentPoint.clone()].concat(t), i = new Lo(e);
      return this.curves.push(i), this.currentPoint.copy(t[t.length - 1]), this;
    }
    arc(t, e, i, s, a, o) {
      let r = this.currentPoint.x, A = this.currentPoint.y;
      return this.absarc(t + r, e + A, i, s, a, o), this;
    }
    absarc(t, e, i, s, a, o) {
      return this.absellipse(t, e, i, i, s, a, o), this;
    }
    ellipse(t, e, i, s, a, o, r, A) {
      let l = this.currentPoint.x, c = this.currentPoint.y;
      return this.absellipse(t + l, e + c, i, s, a, o, r, A), this;
    }
    absellipse(t, e, i, s, a, o, r, A) {
      let l = new Wa(t, e, i, s, a, o, r, A);
      if (this.curves.length > 0) {
        let h = l.getPoint(0);
        h.equals(this.currentPoint) || this.lineTo(h.x, h.y);
      }
      this.curves.push(l);
      let c = l.getPoint(1);
      return this.currentPoint.copy(c), this;
    }
    copy(t) {
      return super.copy(t), this.currentPoint.copy(t.currentPoint), this;
    }
    toJSON() {
      let t = super.toJSON();
      return t.currentPoint = this.currentPoint.toArray(), t;
    }
    fromJSON(t) {
      return super.fromJSON(t), this.currentPoint.fromArray(t.currentPoint), this;
    }
  }, yi = class extends Va {
    constructor(t) {
      super(t), this.uuid = Vi(), this.type = "Shape", this.holes = [];
    }
    getPointsHoles(t) {
      let e = [];
      for (let i = 0, s = this.holes.length; i < s; i++) e[i] = this.holes[i].getPoints(t);
      return e;
    }
    extractPoints(t) {
      return { shape: this.getPoints(t), holes: this.getPointsHoles(t) };
    }
    copy(t) {
      super.copy(t), this.holes = [];
      for (let e = 0, i = t.holes.length; e < i; e++) {
        let s = t.holes[e];
        this.holes.push(s.clone());
      }
      return this;
    }
    toJSON() {
      let t = super.toJSON();
      t.uuid = this.uuid, t.holes = [];
      for (let e = 0, i = this.holes.length; e < i; e++) {
        let s = this.holes[e];
        t.holes.push(s.toJSON());
      }
      return t;
    }
    fromJSON(t) {
      super.fromJSON(t), this.uuid = t.uuid, this.holes = [];
      for (let e = 0, i = t.holes.length; e < i; e++) {
        let s = t.holes[e];
        this.holes.push(new Va().fromJSON(s));
      }
      return this;
    }
  };
  function Nu(n, t, e = 2) {
    let i = t && t.length, s = i ? t[0] * e : n.length, a = pm(n, 0, s, e, true), o = [];
    if (!a || a.next === a.prev) return o;
    let r, A, l;
    if (i && (a = ju(n, t, a, e)), n.length > 80 * e) {
      r = 1 / 0, A = 1 / 0;
      let c = -1 / 0, h = -1 / 0;
      for (let p = e; p < s; p += e) {
        let E = n[p], u = n[p + 1];
        E < r && (r = E), u < A && (A = u), E > c && (c = E), u > h && (h = u);
      }
      l = Math.max(c - r, h - A), l = l !== 0 ? 32767 / l : 0;
    }
    return bo(a, o, e, r, A, l, 0), o;
  }
  function pm(n, t, e, i, s) {
    let a;
    if (s === iM(n, t, e, i) > 0) for (let o = t; o < e; o += i) a = EE(o / i | 0, n[o], n[o + 1], a);
    else for (let o = e - i; o >= t; o -= i) a = EE(o / i | 0, n[o], n[o + 1], a);
    return a && xa(a, a.next) && (zo(a), a = a.next), a;
  }
  function Ds(n, t) {
    if (!n) return n;
    t || (t = n);
    let e = n, i;
    do
      if (i = false, !e.steiner && (xa(e, e.next) || De(e.prev, e, e.next) === 0)) {
        if (zo(e), e = t = e.prev, e === e.next) break;
        i = true;
      } else e = e.next;
    while (i || e !== t);
    return t;
  }
  function bo(n, t, e, i, s, a, o) {
    if (!n) return;
    !o && a && Hu(n, i, s, a);
    let r = n;
    for (; n.prev !== n.next; ) {
      let A = n.prev, l = n.next;
      if (a ? Zu(n, i, s, a) : Ju(n)) {
        t.push(A.i, n.i, l.i), zo(n), n = l.next, r = l.next;
        continue;
      }
      if (n = l, n === r) {
        o ? o === 1 ? (n = Lu(Ds(n), t), bo(n, t, e, i, s, a, 2)) : o === 2 && bu(n, t, e, i, s, a) : bo(Ds(n), t, e, i, s, a, 1);
        break;
      }
    }
  }
  function Ju(n) {
    let t = n.prev, e = n, i = n.next;
    if (De(t, e, i) >= 0) return false;
    let s = t.x, a = e.x, o = i.x, r = t.y, A = e.y, l = i.y, c = Math.min(s, a, o), h = Math.min(r, A, l), p = Math.max(s, a, o), E = Math.max(r, A, l), u = i.next;
    for (; u !== t; ) {
      if (u.x >= c && u.x <= p && u.y >= h && u.y <= E && mo(s, r, a, A, o, l, u.x, u.y) && De(u.prev, u, u.next) >= 0) return false;
      u = u.next;
    }
    return true;
  }
  function Zu(n, t, e, i) {
    let s = n.prev, a = n, o = n.next;
    if (De(s, a, o) >= 0) return false;
    let r = s.x, A = a.x, l = o.x, c = s.y, h = a.y, p = o.y, E = Math.min(r, A, l), u = Math.min(c, h, p), M = Math.max(r, A, l), g = Math.max(c, h, p), m = Dc(E, u, t, e, i), d = Dc(M, g, t, e, i), I = n.prevZ, S = n.nextZ;
    for (; I && I.z >= m && S && S.z <= d; ) {
      if (I.x >= E && I.x <= M && I.y >= u && I.y <= g && I !== s && I !== o && mo(r, c, A, h, l, p, I.x, I.y) && De(I.prev, I, I.next) >= 0 || (I = I.prevZ, S.x >= E && S.x <= M && S.y >= u && S.y <= g && S !== s && S !== o && mo(r, c, A, h, l, p, S.x, S.y) && De(S.prev, S, S.next) >= 0)) return false;
      S = S.nextZ;
    }
    for (; I && I.z >= m; ) {
      if (I.x >= E && I.x <= M && I.y >= u && I.y <= g && I !== s && I !== o && mo(r, c, A, h, l, p, I.x, I.y) && De(I.prev, I, I.next) >= 0) return false;
      I = I.prevZ;
    }
    for (; S && S.z <= d; ) {
      if (S.x >= E && S.x <= M && S.y >= u && S.y <= g && S !== s && S !== o && mo(r, c, A, h, l, p, S.x, S.y) && De(S.prev, S, S.next) >= 0) return false;
      S = S.nextZ;
    }
    return true;
  }
  function Lu(n, t) {
    let e = n;
    do {
      let i = e.prev, s = e.next.next;
      !xa(i, s) && mm(i, e, e.next, s) && jo(i, s) && jo(s, i) && (t.push(i.i, e.i, s.i), zo(e), zo(e.next), e = n = s), e = e.next;
    } while (e !== n);
    return Ds(e);
  }
  function bu(n, t, e, i, s, a) {
    let o = n;
    do {
      let r = o.next.next;
      for (; r !== o.prev; ) {
        if (o.i !== r.i && $u(o, r)) {
          let A = gm(o, r);
          o = Ds(o, o.next), A = Ds(A, A.next), bo(o, t, e, i, s, a, 0), bo(A, t, e, i, s, a, 0);
          return;
        }
        r = r.next;
      }
      o = o.next;
    } while (o !== n);
  }
  function ju(n, t, e, i) {
    let s = [];
    for (let a = 0, o = t.length; a < o; a++) {
      let r = t[a] * i, A = a < o - 1 ? t[a + 1] * i : n.length, l = pm(n, r, A, i, false);
      l === l.next && (l.steiner = true), s.push(_u(l));
    }
    s.sort(zu);
    for (let a = 0; a < s.length; a++) e = Ou(s[a], e);
    return e;
  }
  function zu(n, t) {
    let e = n.x - t.x;
    if (e === 0 && (e = n.y - t.y, e === 0)) {
      let i = (n.next.y - n.y) / (n.next.x - n.x), s = (t.next.y - t.y) / (t.next.x - t.x);
      e = i - s;
    }
    return e;
  }
  function Ou(n, t) {
    let e = vu(n, t);
    if (!e) return t;
    let i = gm(e, n);
    return Ds(i, i.next), Ds(e, e.next);
  }
  function vu(n, t) {
    let e = t, i = n.x, s = n.y, a = -1 / 0, o;
    if (xa(n, e)) return e;
    do {
      if (xa(n, e.next)) return e.next;
      if (s <= e.y && s >= e.next.y && e.next.y !== e.y) {
        let h = e.x + (s - e.y) * (e.next.x - e.x) / (e.next.y - e.y);
        if (h <= i && h > a && (a = h, o = e.x < e.next.x ? e : e.next, h === i)) return o;
      }
      e = e.next;
    } while (e !== t);
    if (!o) return null;
    let r = o, A = o.x, l = o.y, c = 1 / 0;
    e = o;
    do {
      if (i >= e.x && e.x >= A && i !== e.x && Em(s < l ? i : a, s, A, l, s < l ? a : i, s, e.x, e.y)) {
        let h = Math.abs(s - e.y) / (i - e.x);
        jo(e, n) && (h < c || h === c && (e.x > o.x || e.x === o.x && Xu(o, e))) && (o = e, c = h);
      }
      e = e.next;
    } while (e !== r);
    return o;
  }
  function Xu(n, t) {
    return De(n.prev, n, t.prev) < 0 && De(t.next, n, n.next) < 0;
  }
  function Hu(n, t, e, i) {
    let s = n;
    do
      s.z === 0 && (s.z = Dc(s.x, s.y, t, e, i)), s.prevZ = s.prev, s.nextZ = s.next, s = s.next;
    while (s !== n);
    s.prevZ.nextZ = null, s.prevZ = null, Pu(s);
  }
  function Pu(n) {
    let t, e = 1;
    do {
      let i = n, s;
      n = null;
      let a = null;
      for (t = 0; i; ) {
        t++;
        let o = i, r = 0;
        for (let l = 0; l < e && (r++, o = o.nextZ, !!o); l++) ;
        let A = e;
        for (; r > 0 || A > 0 && o; ) r !== 0 && (A === 0 || !o || i.z <= o.z) ? (s = i, i = i.nextZ, r--) : (s = o, o = o.nextZ, A--), a ? a.nextZ = s : n = s, s.prevZ = a, a = s;
        i = o;
      }
      a.nextZ = null, e *= 2;
    } while (t > 1);
    return n;
  }
  function Dc(n, t, e, i, s) {
    return n = (n - e) * s | 0, t = (t - i) * s | 0, n = (n | n << 8) & 16711935, n = (n | n << 4) & 252645135, n = (n | n << 2) & 858993459, n = (n | n << 1) & 1431655765, t = (t | t << 8) & 16711935, t = (t | t << 4) & 252645135, t = (t | t << 2) & 858993459, t = (t | t << 1) & 1431655765, n | t << 1;
  }
  function _u(n) {
    let t = n, e = n;
    do
      (t.x < e.x || t.x === e.x && t.y < e.y) && (e = t), t = t.next;
    while (t !== n);
    return e;
  }
  function Em(n, t, e, i, s, a, o, r) {
    return (s - o) * (t - r) >= (n - o) * (a - r) && (n - o) * (i - r) >= (e - o) * (t - r) && (e - o) * (a - r) >= (s - o) * (i - r);
  }
  function mo(n, t, e, i, s, a, o, r) {
    return !(n === o && t === r) && Em(n, t, e, i, s, a, o, r);
  }
  function $u(n, t) {
    return n.next.i !== t.i && n.prev.i !== t.i && !tM(n, t) && (jo(n, t) && jo(t, n) && eM(n, t) && (De(n.prev, n, t.prev) || De(n, t.prev, t)) || xa(n, t) && De(n.prev, n, n.next) > 0 && De(t.prev, t, t.next) > 0);
  }
  function De(n, t, e) {
    return (t.y - n.y) * (e.x - t.x) - (t.x - n.x) * (e.y - t.y);
  }
  function xa(n, t) {
    return n.x === t.x && n.y === t.y;
  }
  function mm(n, t, e, i) {
    let s = nA(De(n, t, e)), a = nA(De(n, t, i)), o = nA(De(e, i, n)), r = nA(De(e, i, t));
    return !!(s !== a && o !== r || s === 0 && iA(n, e, t) || a === 0 && iA(n, i, t) || o === 0 && iA(e, n, i) || r === 0 && iA(e, t, i));
  }
  function iA(n, t, e) {
    return t.x <= Math.max(n.x, e.x) && t.x >= Math.min(n.x, e.x) && t.y <= Math.max(n.y, e.y) && t.y >= Math.min(n.y, e.y);
  }
  function nA(n) {
    return n > 0 ? 1 : n < 0 ? -1 : 0;
  }
  function tM(n, t) {
    let e = n;
    do {
      if (e.i !== n.i && e.next.i !== n.i && e.i !== t.i && e.next.i !== t.i && mm(e, e.next, n, t)) return true;
      e = e.next;
    } while (e !== n);
    return false;
  }
  function jo(n, t) {
    return De(n.prev, n, n.next) < 0 ? De(n, t, n.next) >= 0 && De(n, n.prev, t) >= 0 : De(n, t, n.prev) < 0 || De(n, n.next, t) < 0;
  }
  function eM(n, t) {
    let e = n, i = false, s = (n.x + t.x) / 2, a = (n.y + t.y) / 2;
    do
      e.y > a != e.next.y > a && e.next.y !== e.y && s < (e.next.x - e.x) * (a - e.y) / (e.next.y - e.y) + e.x && (i = !i), e = e.next;
    while (e !== n);
    return i;
  }
  function gm(n, t) {
    let e = Vc(n.i, n.x, n.y), i = Vc(t.i, t.x, t.y), s = n.next, a = t.prev;
    return n.next = t, t.prev = n, e.next = s, s.prev = e, i.next = e, e.prev = i, a.next = i, i.prev = a, i;
  }
  function EE(n, t, e, i) {
    let s = Vc(n, t, e);
    return i ? (s.next = i.next, s.prev = i, i.next.prev = s, i.next = s) : (s.prev = s, s.next = s), s;
  }
  function zo(n) {
    n.next.prev = n.prev, n.prev.next = n.next, n.prevZ && (n.prevZ.nextZ = n.nextZ), n.nextZ && (n.nextZ.prevZ = n.prevZ);
  }
  function Vc(n, t, e) {
    return { i: n, x: t, y: e, prev: null, next: null, z: 0, prevZ: null, nextZ: null, steiner: false };
  }
  function iM(n, t, e, i) {
    let s = 0;
    for (let a = t, o = e - i; a < e; a += i) s += (n[o] - n[a]) * (n[a + 1] + n[o + 1]), o = a;
    return s;
  }
  var xc = class {
    static triangulate(t, e, i = 2) {
      return Nu(t, e, i);
    }
  }, cn = class n {
    static area(t) {
      let e = t.length, i = 0;
      for (let s = e - 1, a = 0; a < e; s = a++) i += t[s].x * t[a].y - t[a].x * t[s].y;
      return i * 0.5;
    }
    static isClockWise(t) {
      return n.area(t) < 0;
    }
    static triangulateShape(t, e) {
      let i = [], s = [], a = [];
      mE(t), gE(i, t);
      let o = t.length;
      e.forEach(mE);
      for (let A = 0; A < e.length; A++) s.push(o), o += e[A].length, gE(i, e[A]);
      let r = xc.triangulate(i, s);
      for (let A = 0; A < r.length; A += 3) a.push(r.slice(A, A + 3));
      return a;
    }
  };
  function mE(n) {
    let t = n.length;
    t > 2 && n[t - 1].equals(n[0]) && n.pop();
  }
  function gE(n, t) {
    for (let e = 0; e < t.length; e++) n.push(t[e].x), n.push(t[e].y);
  }
  var Hi = class n extends ye {
    constructor(t = new yi([new ut(0.5, 0.5), new ut(-0.5, 0.5), new ut(-0.5, -0.5), new ut(0.5, -0.5)]), e = {}) {
      super(), this.type = "ExtrudeGeometry", this.parameters = { shapes: t, options: e }, t = Array.isArray(t) ? t : [t];
      let i = this, s = [], a = [];
      for (let r = 0, A = t.length; r < A; r++) {
        let l = t[r];
        o(l);
      }
      this.setAttribute("position", new le(s, 3)), this.setAttribute("uv", new le(a, 2)), this.computeVertexNormals();
      function o(r) {
        let A = [], l = e.curveSegments !== void 0 ? e.curveSegments : 12, c = e.steps !== void 0 ? e.steps : 1, h = e.depth !== void 0 ? e.depth : 1, p = e.bevelEnabled !== void 0 ? e.bevelEnabled : true, E = e.bevelThickness !== void 0 ? e.bevelThickness : 0.2, u = e.bevelSize !== void 0 ? e.bevelSize : E - 0.1, M = e.bevelOffset !== void 0 ? e.bevelOffset : 0, g = e.bevelSegments !== void 0 ? e.bevelSegments : 3, m = e.extrudePath, d = e.UVGenerator !== void 0 ? e.UVGenerator : nM, I, S = false, C, Q, B, q;
        m && (I = m.getSpacedPoints(c), S = true, p = false, C = m.computeFrenetFrames(c, false), Q = new D(), B = new D(), q = new D()), p || (g = 0, E = 0, u = 0, M = 0);
        let U = r.extractPoints(l), R = U.shape, k = U.holes;
        if (!cn.isClockWise(R)) {
          R = R.reverse();
          for (let tt = 0, st = k.length; tt < st; tt++) {
            let x = k[tt];
            cn.isClockWise(x) && (k[tt] = x.reverse());
          }
        }
        function V(tt) {
          let x = 10000000000000001e-36, L = tt[0];
          for (let ot = 1; ot <= tt.length; ot++) {
            let rt = ot % tt.length, ht = tt[rt], Vt = ht.x - L.x, Kt = ht.y - L.y, K = Vt * Vt + Kt * Kt, Y = Math.max(Math.abs(ht.x), Math.abs(ht.y), Math.abs(L.x), Math.abs(L.y)), z = x * Y * Y;
            if (K <= z) {
              tt.splice(rt, 1), ot--;
              continue;
            }
            L = ht;
          }
        }
        V(R), k.forEach(V);
        let w = k.length, T = R;
        for (let tt = 0; tt < w; tt++) {
          let st = k[tt];
          R = R.concat(st);
        }
        function N(tt, st, x) {
          return st || console.error("THREE.ExtrudeGeometry: vec does not exist"), tt.clone().addScaledVector(st, x);
        }
        let W = R.length;
        function b(tt, st, x) {
          let L, ot, rt, ht = tt.x - st.x, Vt = tt.y - st.y, Kt = x.x - tt.x, K = x.y - tt.y, Y = ht * ht + Vt * Vt, z = ht * K - Vt * Kt;
          if (Math.abs(z) > Number.EPSILON) {
            let $ = Math.sqrt(Y), Et = Math.sqrt(Kt * Kt + K * K), at = st.x - Vt / $, Wt = st.y + ht / $, Ut = x.x - K / Et, wt = x.y + Kt / Et, Ft = ((Ut - at) * K - (wt - Wt) * Kt) / (ht * K - Vt * Kt);
            L = at + ht * Ft - tt.x, ot = Wt + Vt * Ft - tt.y;
            let Mt = L * L + ot * ot;
            if (Mt <= 2) return new ut(L, ot);
            rt = Math.sqrt(Mt / 2);
          } else {
            let $ = false;
            ht > Number.EPSILON ? Kt > Number.EPSILON && ($ = true) : ht < -Number.EPSILON ? Kt < -Number.EPSILON && ($ = true) : Math.sign(Vt) === Math.sign(K) && ($ = true), $ ? (L = -Vt, ot = ht, rt = Math.sqrt(Y)) : (L = ht, ot = Vt, rt = Math.sqrt(Y / 2));
          }
          return new ut(L / rt, ot / rt);
        }
        let X = [];
        for (let tt = 0, st = T.length, x = st - 1, L = tt + 1; tt < st; tt++, x++, L++) x === st && (x = 0), L === st && (L = 0), X[tt] = b(T[tt], T[x], T[L]);
        let J = [], _, H = X.concat();
        for (let tt = 0, st = w; tt < st; tt++) {
          let x = k[tt];
          _ = [];
          for (let L = 0, ot = x.length, rt = ot - 1, ht = L + 1; L < ot; L++, rt++, ht++) rt === ot && (rt = 0), ht === ot && (ht = 0), _[L] = b(x[L], x[rt], x[ht]);
          J.push(_), H = H.concat(_);
        }
        let Rt;
        if (g === 0) Rt = cn.triangulateShape(T, k);
        else {
          let tt = [], st = [];
          for (let x = 0; x < g; x++) {
            let L = x / g, ot = E * Math.cos(L * Math.PI / 2), rt = u * Math.sin(L * Math.PI / 2) + M;
            for (let ht = 0, Vt = T.length; ht < Vt; ht++) {
              let Kt = N(T[ht], X[ht], rt);
              v(Kt.x, Kt.y, -ot), L === 0 && tt.push(Kt);
            }
            for (let ht = 0, Vt = w; ht < Vt; ht++) {
              let Kt = k[ht];
              _ = J[ht];
              let K = [];
              for (let Y = 0, z = Kt.length; Y < z; Y++) {
                let $ = N(Kt[Y], _[Y], rt);
                v($.x, $.y, -ot), L === 0 && K.push($);
              }
              L === 0 && st.push(K);
            }
          }
          Rt = cn.triangulateShape(tt, st);
        }
        let ct = Rt.length, mt = u + M;
        for (let tt = 0; tt < W; tt++) {
          let st = p ? N(R[tt], H[tt], mt) : R[tt];
          S ? (B.copy(C.normals[0]).multiplyScalar(st.x), Q.copy(C.binormals[0]).multiplyScalar(st.y), q.copy(I[0]).add(B).add(Q), v(q.x, q.y, q.z)) : v(st.x, st.y, 0);
        }
        for (let tt = 1; tt <= c; tt++) for (let st = 0; st < W; st++) {
          let x = p ? N(R[st], H[st], mt) : R[st];
          S ? (B.copy(C.normals[tt]).multiplyScalar(x.x), Q.copy(C.binormals[tt]).multiplyScalar(x.y), q.copy(I[tt]).add(B).add(Q), v(q.x, q.y, q.z)) : v(x.x, x.y, h / c * tt);
        }
        for (let tt = g - 1; tt >= 0; tt--) {
          let st = tt / g, x = E * Math.cos(st * Math.PI / 2), L = u * Math.sin(st * Math.PI / 2) + M;
          for (let ot = 0, rt = T.length; ot < rt; ot++) {
            let ht = N(T[ot], X[ot], L);
            v(ht.x, ht.y, h + x);
          }
          for (let ot = 0, rt = k.length; ot < rt; ot++) {
            let ht = k[ot];
            _ = J[ot];
            for (let Vt = 0, Kt = ht.length; Vt < Kt; Vt++) {
              let K = N(ht[Vt], _[Vt], L);
              S ? v(K.x, K.y + I[c - 1].y, I[c - 1].x + x) : v(K.x, K.y, h + x);
            }
          }
        }
        O(), lt();
        function O() {
          let tt = s.length / 3;
          if (p) {
            let st = 0, x = W * st;
            for (let L = 0; L < ct; L++) {
              let ot = Rt[L];
              P(ot[2] + x, ot[1] + x, ot[0] + x);
            }
            st = c + g * 2, x = W * st;
            for (let L = 0; L < ct; L++) {
              let ot = Rt[L];
              P(ot[0] + x, ot[1] + x, ot[2] + x);
            }
          } else {
            for (let st = 0; st < ct; st++) {
              let x = Rt[st];
              P(x[2], x[1], x[0]);
            }
            for (let st = 0; st < ct; st++) {
              let x = Rt[st];
              P(x[0] + W * c, x[1] + W * c, x[2] + W * c);
            }
          }
          i.addGroup(tt, s.length / 3 - tt, 0);
        }
        function lt() {
          let tt = s.length / 3, st = 0;
          Ct(T, st), st += T.length;
          for (let x = 0, L = k.length; x < L; x++) {
            let ot = k[x];
            Ct(ot, st), st += ot.length;
          }
          i.addGroup(tt, s.length / 3 - tt, 1);
        }
        function Ct(tt, st) {
          let x = tt.length;
          for (; --x >= 0; ) {
            let L = x, ot = x - 1;
            ot < 0 && (ot = tt.length - 1);
            for (let rt = 0, ht = c + g * 2; rt < ht; rt++) {
              let Vt = W * rt, Kt = W * (rt + 1), K = st + L + Vt, Y = st + ot + Vt, z = st + ot + Kt, $ = st + L + Kt;
              gt(K, Y, z, $);
            }
          }
        }
        function v(tt, st, x) {
          A.push(tt), A.push(st), A.push(x);
        }
        function P(tt, st, x) {
          yt(tt), yt(st), yt(x);
          let L = s.length / 3, ot = d.generateTopUV(i, s, L - 3, L - 2, L - 1);
          f(ot[0]), f(ot[1]), f(ot[2]);
        }
        function gt(tt, st, x, L) {
          yt(tt), yt(st), yt(L), yt(st), yt(x), yt(L);
          let ot = s.length / 3, rt = d.generateSideWallUV(i, s, ot - 6, ot - 3, ot - 2, ot - 1);
          f(rt[0]), f(rt[1]), f(rt[3]), f(rt[1]), f(rt[2]), f(rt[3]);
        }
        function yt(tt) {
          s.push(A[tt * 3 + 0]), s.push(A[tt * 3 + 1]), s.push(A[tt * 3 + 2]);
        }
        function f(tt) {
          a.push(tt.x), a.push(tt.y);
        }
      }
    }
    copy(t) {
      return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
    }
    toJSON() {
      let t = super.toJSON(), e = this.parameters.shapes, i = this.parameters.options;
      return sM(e, i, t);
    }
    static fromJSON(t, e) {
      let i = [];
      for (let a = 0, o = t.shapes.length; a < o; a++) {
        let r = e[t.shapes[a]];
        i.push(r);
      }
      let s = t.options.extrudePath;
      return s !== void 0 && (t.options.extrudePath = new IA[s.type]().fromJSON(s)), new n(i, t.options);
    }
  }, nM = { generateTopUV: function(n, t, e, i, s) {
    let a = t[e * 3], o = t[e * 3 + 1], r = t[i * 3], A = t[i * 3 + 1], l = t[s * 3], c = t[s * 3 + 1];
    return [new ut(a, o), new ut(r, A), new ut(l, c)];
  }, generateSideWallUV: function(n, t, e, i, s, a) {
    let o = t[e * 3], r = t[e * 3 + 1], A = t[e * 3 + 2], l = t[i * 3], c = t[i * 3 + 1], h = t[i * 3 + 2], p = t[s * 3], E = t[s * 3 + 1], u = t[s * 3 + 2], M = t[a * 3], g = t[a * 3 + 1], m = t[a * 3 + 2];
    return Math.abs(r - c) < Math.abs(o - l) ? [new ut(o, 1 - A), new ut(l, 1 - h), new ut(p, 1 - u), new ut(M, 1 - m)] : [new ut(r, 1 - A), new ut(c, 1 - h), new ut(E, 1 - u), new ut(g, 1 - m)];
  } };
  function sM(n, t, e) {
    if (e.shapes = [], Array.isArray(n)) for (let i = 0, s = n.length; i < s; i++) {
      let a = n[i];
      e.shapes.push(a.uuid);
    }
    else e.shapes.push(n.uuid);
    return e.options = Object.assign({}, t), t.extrudePath !== void 0 && (e.options.extrudePath = t.extrudePath.toJSON()), e;
  }
  var xn = class n extends wo {
    constructor(t = 1, e = 0) {
      let i = [1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1], s = [0, 2, 4, 0, 4, 3, 0, 3, 5, 0, 5, 2, 1, 2, 5, 1, 5, 3, 1, 3, 4, 1, 4, 2];
      super(i, s, t, e), this.type = "OctahedronGeometry", this.parameters = { radius: t, detail: e };
    }
    static fromJSON(t) {
      return new n(t.radius, t.detail);
    }
  }, wn = class n extends ye {
    constructor(t = 1, e = 1, i = 1, s = 1) {
      super(), this.type = "PlaneGeometry", this.parameters = { width: t, height: e, widthSegments: i, heightSegments: s };
      let a = t / 2, o = e / 2, r = Math.floor(i), A = Math.floor(s), l = r + 1, c = A + 1, h = t / r, p = e / A, E = [], u = [], M = [], g = [];
      for (let m = 0; m < c; m++) {
        let d = m * p - o;
        for (let I = 0; I < l; I++) {
          let S = I * h - a;
          u.push(S, -d, 0), M.push(0, 0, 1), g.push(I / r), g.push(1 - m / A);
        }
      }
      for (let m = 0; m < A; m++) for (let d = 0; d < r; d++) {
        let I = d + l * m, S = d + l * (m + 1), C = d + 1 + l * (m + 1), Q = d + 1 + l * m;
        E.push(I, S, Q), E.push(S, C, Q);
      }
      this.setIndex(E), this.setAttribute("position", new le(u, 3)), this.setAttribute("normal", new le(M, 3)), this.setAttribute("uv", new le(g, 2));
    }
    copy(t) {
      return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
    }
    static fromJSON(t) {
      return new n(t.width, t.height, t.widthSegments, t.heightSegments);
    }
  };
  var li = class n extends ye {
    constructor(t = 1, e = 32, i = 16, s = 0, a = Math.PI * 2, o = 0, r = Math.PI) {
      super(), this.type = "SphereGeometry", this.parameters = { radius: t, widthSegments: e, heightSegments: i, phiStart: s, phiLength: a, thetaStart: o, thetaLength: r }, e = Math.max(3, Math.floor(e)), i = Math.max(2, Math.floor(i));
      let A = Math.min(o + r, Math.PI), l = 0, c = [], h = new D(), p = new D(), E = [], u = [], M = [], g = [];
      for (let m = 0; m <= i; m++) {
        let d = [], I = m / i, S = 0;
        m === 0 && o === 0 ? S = 0.5 / e : m === i && A === Math.PI && (S = -0.5 / e);
        for (let C = 0; C <= e; C++) {
          let Q = C / e;
          h.x = -t * Math.cos(s + Q * a) * Math.sin(o + I * r), h.y = t * Math.cos(o + I * r), h.z = t * Math.sin(s + Q * a) * Math.sin(o + I * r), u.push(h.x, h.y, h.z), p.copy(h).normalize(), M.push(p.x, p.y, p.z), g.push(Q + S, 1 - I), d.push(l++);
        }
        c.push(d);
      }
      for (let m = 0; m < i; m++) for (let d = 0; d < e; d++) {
        let I = c[m][d + 1], S = c[m][d], C = c[m + 1][d], Q = c[m + 1][d + 1];
        (m !== 0 || o > 0) && E.push(I, S, Q), (m !== i - 1 || A < Math.PI) && E.push(S, C, Q);
      }
      this.setIndex(E), this.setAttribute("position", new le(u, 3)), this.setAttribute("normal", new le(M, 3)), this.setAttribute("uv", new le(g, 2));
    }
    copy(t) {
      return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
    }
    static fromJSON(t) {
      return new n(t.radius, t.widthSegments, t.heightSegments, t.phiStart, t.phiLength, t.thetaStart, t.thetaLength);
    }
  };
  var ve = class n extends ye {
    constructor(t = 1, e = 0.4, i = 12, s = 48, a = Math.PI * 2) {
      super(), this.type = "TorusGeometry", this.parameters = { radius: t, tube: e, radialSegments: i, tubularSegments: s, arc: a }, i = Math.floor(i), s = Math.floor(s);
      let o = [], r = [], A = [], l = [], c = new D(), h = new D(), p = new D();
      for (let E = 0; E <= i; E++) for (let u = 0; u <= s; u++) {
        let M = u / s * a, g = E / i * Math.PI * 2;
        h.x = (t + e * Math.cos(g)) * Math.cos(M), h.y = (t + e * Math.cos(g)) * Math.sin(M), h.z = e * Math.sin(g), r.push(h.x, h.y, h.z), c.x = t * Math.cos(M), c.y = t * Math.sin(M), p.subVectors(h, c).normalize(), A.push(p.x, p.y, p.z), l.push(u / s), l.push(E / i);
      }
      for (let E = 1; E <= i; E++) for (let u = 1; u <= s; u++) {
        let M = (s + 1) * E + u - 1, g = (s + 1) * (E - 1) + u - 1, m = (s + 1) * (E - 1) + u, d = (s + 1) * E + u;
        o.push(M, g, d), o.push(g, m, d);
      }
      this.setIndex(o), this.setAttribute("position", new le(r, 3)), this.setAttribute("normal", new le(A, 3)), this.setAttribute("uv", new le(l, 2));
    }
    copy(t) {
      return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
    }
    static fromJSON(t) {
      return new n(t.radius, t.tube, t.radialSegments, t.tubularSegments, t.arc);
    }
  };
  var Oo = class n extends ye {
    constructor(t = new Zo(new D(-1, -1, 0), new D(-1, 1, 0), new D(1, 1, 0)), e = 64, i = 1, s = 8, a = false) {
      super(), this.type = "TubeGeometry", this.parameters = { path: t, tubularSegments: e, radius: i, radialSegments: s, closed: a };
      let o = t.computeFrenetFrames(e, a);
      this.tangents = o.tangents, this.normals = o.normals, this.binormals = o.binormals;
      let r = new D(), A = new D(), l = new ut(), c = new D(), h = [], p = [], E = [], u = [];
      M(), this.setIndex(u), this.setAttribute("position", new le(h, 3)), this.setAttribute("normal", new le(p, 3)), this.setAttribute("uv", new le(E, 2));
      function M() {
        for (let I = 0; I < e; I++) g(I);
        g(a === false ? e : 0), d(), m();
      }
      function g(I) {
        c = t.getPointAt(I / e, c);
        let S = o.normals[I], C = o.binormals[I];
        for (let Q = 0; Q <= s; Q++) {
          let B = Q / s * Math.PI * 2, q = Math.sin(B), U = -Math.cos(B);
          A.x = U * S.x + q * C.x, A.y = U * S.y + q * C.y, A.z = U * S.z + q * C.z, A.normalize(), p.push(A.x, A.y, A.z), r.x = c.x + i * A.x, r.y = c.y + i * A.y, r.z = c.z + i * A.z, h.push(r.x, r.y, r.z);
        }
      }
      function m() {
        for (let I = 1; I <= e; I++) for (let S = 1; S <= s; S++) {
          let C = (s + 1) * (I - 1) + (S - 1), Q = (s + 1) * I + (S - 1), B = (s + 1) * I + S, q = (s + 1) * (I - 1) + S;
          u.push(C, Q, q), u.push(Q, B, q);
        }
      }
      function d() {
        for (let I = 0; I <= e; I++) for (let S = 0; S <= s; S++) l.x = I / e, l.y = S / s, E.push(l.x, l.y);
      }
    }
    copy(t) {
      return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
    }
    toJSON() {
      let t = super.toJSON();
      return t.path = this.parameters.path.toJSON(), t;
    }
    static fromJSON(t) {
      return new n(new IA[t.path.type]().fromJSON(t.path), t.tubularSegments, t.radius, t.radialSegments, t.closed);
    }
  };
  var Vs = class extends ti {
    constructor(t) {
      super(), this.isMeshStandardMaterial = true, this.type = "MeshStandardMaterial", this.defines = { STANDARD: "" }, this.color = new Gt(16777215), this.roughness = 1, this.metalness = 0, this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.emissive = new Gt(0), this.emissiveIntensity = 1, this.emissiveMap = null, this.bumpMap = null, this.bumpScale = 1, this.normalMap = null, this.normalMapType = Ul, this.normalScale = new ut(1, 1), this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.roughnessMap = null, this.metalnessMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new Ai(), this.envMapIntensity = 1, this.wireframe = false, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.flatShading = false, this.fog = true, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.defines = { STANDARD: "" }, this.color.copy(t.color), this.roughness = t.roughness, this.metalness = t.metalness, this.map = t.map, this.lightMap = t.lightMap, this.lightMapIntensity = t.lightMapIntensity, this.aoMap = t.aoMap, this.aoMapIntensity = t.aoMapIntensity, this.emissive.copy(t.emissive), this.emissiveMap = t.emissiveMap, this.emissiveIntensity = t.emissiveIntensity, this.bumpMap = t.bumpMap, this.bumpScale = t.bumpScale, this.normalMap = t.normalMap, this.normalMapType = t.normalMapType, this.normalScale.copy(t.normalScale), this.displacementMap = t.displacementMap, this.displacementScale = t.displacementScale, this.displacementBias = t.displacementBias, this.roughnessMap = t.roughnessMap, this.metalnessMap = t.metalnessMap, this.alphaMap = t.alphaMap, this.envMap = t.envMap, this.envMapRotation.copy(t.envMapRotation), this.envMapIntensity = t.envMapIntensity, this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, this.wireframeLinecap = t.wireframeLinecap, this.wireframeLinejoin = t.wireframeLinejoin, this.flatShading = t.flatShading, this.fog = t.fog, this;
    }
  }, Mi = class extends Vs {
    constructor(t) {
      super(), this.isMeshPhysicalMaterial = true, this.defines = { STANDARD: "", PHYSICAL: "" }, this.type = "MeshPhysicalMaterial", this.anisotropyRotation = 0, this.anisotropyMap = null, this.clearcoatMap = null, this.clearcoatRoughness = 0, this.clearcoatRoughnessMap = null, this.clearcoatNormalScale = new ut(1, 1), this.clearcoatNormalMap = null, this.ior = 1.5, Object.defineProperty(this, "reflectivity", { get: function() {
        return ie(2.5 * (this.ior - 1) / (this.ior + 1), 0, 1);
      }, set: function(e) {
        this.ior = (1 + 0.4 * e) / (1 - 0.4 * e);
      } }), this.iridescenceMap = null, this.iridescenceIOR = 1.3, this.iridescenceThicknessRange = [100, 400], this.iridescenceThicknessMap = null, this.sheenColor = new Gt(0), this.sheenColorMap = null, this.sheenRoughness = 1, this.sheenRoughnessMap = null, this.transmissionMap = null, this.thickness = 0, this.thicknessMap = null, this.attenuationDistance = 1 / 0, this.attenuationColor = new Gt(1, 1, 1), this.specularIntensity = 1, this.specularIntensityMap = null, this.specularColor = new Gt(1, 1, 1), this.specularColorMap = null, this._anisotropy = 0, this._clearcoat = 0, this._dispersion = 0, this._iridescence = 0, this._sheen = 0, this._transmission = 0, this.setValues(t);
    }
    get anisotropy() {
      return this._anisotropy;
    }
    set anisotropy(t) {
      this._anisotropy > 0 != t > 0 && this.version++, this._anisotropy = t;
    }
    get clearcoat() {
      return this._clearcoat;
    }
    set clearcoat(t) {
      this._clearcoat > 0 != t > 0 && this.version++, this._clearcoat = t;
    }
    get iridescence() {
      return this._iridescence;
    }
    set iridescence(t) {
      this._iridescence > 0 != t > 0 && this.version++, this._iridescence = t;
    }
    get dispersion() {
      return this._dispersion;
    }
    set dispersion(t) {
      this._dispersion > 0 != t > 0 && this.version++, this._dispersion = t;
    }
    get sheen() {
      return this._sheen;
    }
    set sheen(t) {
      this._sheen > 0 != t > 0 && this.version++, this._sheen = t;
    }
    get transmission() {
      return this._transmission;
    }
    set transmission(t) {
      this._transmission > 0 != t > 0 && this.version++, this._transmission = t;
    }
    copy(t) {
      return super.copy(t), this.defines = { STANDARD: "", PHYSICAL: "" }, this.anisotropy = t.anisotropy, this.anisotropyRotation = t.anisotropyRotation, this.anisotropyMap = t.anisotropyMap, this.clearcoat = t.clearcoat, this.clearcoatMap = t.clearcoatMap, this.clearcoatRoughness = t.clearcoatRoughness, this.clearcoatRoughnessMap = t.clearcoatRoughnessMap, this.clearcoatNormalMap = t.clearcoatNormalMap, this.clearcoatNormalScale.copy(t.clearcoatNormalScale), this.dispersion = t.dispersion, this.ior = t.ior, this.iridescence = t.iridescence, this.iridescenceMap = t.iridescenceMap, this.iridescenceIOR = t.iridescenceIOR, this.iridescenceThicknessRange = [...t.iridescenceThicknessRange], this.iridescenceThicknessMap = t.iridescenceThicknessMap, this.sheen = t.sheen, this.sheenColor.copy(t.sheenColor), this.sheenColorMap = t.sheenColorMap, this.sheenRoughness = t.sheenRoughness, this.sheenRoughnessMap = t.sheenRoughnessMap, this.transmission = t.transmission, this.transmissionMap = t.transmissionMap, this.thickness = t.thickness, this.thicknessMap = t.thicknessMap, this.attenuationDistance = t.attenuationDistance, this.attenuationColor.copy(t.attenuationColor), this.specularIntensity = t.specularIntensity, this.specularIntensityMap = t.specularIntensityMap, this.specularColor.copy(t.specularColor), this.specularColorMap = t.specularColorMap, this;
    }
  }, Pi = class extends ti {
    constructor(t) {
      super(), this.isMeshPhongMaterial = true, this.type = "MeshPhongMaterial", this.color = new Gt(16777215), this.specular = new Gt(1118481), this.shininess = 30, this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.emissive = new Gt(0), this.emissiveIntensity = 1, this.emissiveMap = null, this.bumpMap = null, this.bumpScale = 1, this.normalMap = null, this.normalMapType = Ul, this.normalScale = new ut(1, 1), this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new Ai(), this.combine = FA, this.reflectivity = 1, this.refractionRatio = 0.98, this.wireframe = false, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.flatShading = false, this.fog = true, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.color.copy(t.color), this.specular.copy(t.specular), this.shininess = t.shininess, this.map = t.map, this.lightMap = t.lightMap, this.lightMapIntensity = t.lightMapIntensity, this.aoMap = t.aoMap, this.aoMapIntensity = t.aoMapIntensity, this.emissive.copy(t.emissive), this.emissiveMap = t.emissiveMap, this.emissiveIntensity = t.emissiveIntensity, this.bumpMap = t.bumpMap, this.bumpScale = t.bumpScale, this.normalMap = t.normalMap, this.normalMapType = t.normalMapType, this.normalScale.copy(t.normalScale), this.displacementMap = t.displacementMap, this.displacementScale = t.displacementScale, this.displacementBias = t.displacementBias, this.specularMap = t.specularMap, this.alphaMap = t.alphaMap, this.envMap = t.envMap, this.envMapRotation.copy(t.envMapRotation), this.combine = t.combine, this.reflectivity = t.reflectivity, this.refractionRatio = t.refractionRatio, this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, this.wireframeLinecap = t.wireframeLinecap, this.wireframeLinejoin = t.wireframeLinejoin, this.flatShading = t.flatShading, this.fog = t.fog, this;
    }
  };
  var RA = class extends ti {
    constructor(t) {
      super(), this.isMeshDepthMaterial = true, this.type = "MeshDepthMaterial", this.depthPacking = PE, this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.wireframe = false, this.wireframeLinewidth = 1, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.depthPacking = t.depthPacking, this.map = t.map, this.alphaMap = t.alphaMap, this.displacementMap = t.displacementMap, this.displacementScale = t.displacementScale, this.displacementBias = t.displacementBias, this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, this;
    }
  }, UA = class extends ti {
    constructor(t) {
      super(), this.isMeshDistanceMaterial = true, this.type = "MeshDistanceMaterial", this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.setValues(t);
    }
    copy(t) {
      return super.copy(t), this.map = t.map, this.alphaMap = t.alphaMap, this.displacementMap = t.displacementMap, this.displacementScale = t.displacementScale, this.displacementBias = t.displacementBias, this;
    }
  };
  function sA(n, t) {
    return !n || n.constructor === t ? n : typeof t.BYTES_PER_ELEMENT == "number" ? new t(n) : Array.prototype.slice.call(n);
  }
  function aM(n) {
    return ArrayBuffer.isView(n) && !(n instanceof DataView);
  }
  function oM(n) {
    function t(s, a) {
      return n[s] - n[a];
    }
    let e = n.length, i = new Array(e);
    for (let s = 0; s !== e; ++s) i[s] = s;
    return i.sort(t), i;
  }
  function uE(n, t, e) {
    let i = n.length, s = new n.constructor(i);
    for (let a = 0, o = 0; o !== i; ++a) {
      let r = e[a] * t;
      for (let A = 0; A !== t; ++A) s[o++] = n[r + A];
    }
    return s;
  }
  function um(n, t, e, i) {
    let s = 1, a = n[0];
    for (; a !== void 0 && a[i] === void 0; ) a = n[s++];
    if (a === void 0) return;
    let o = a[i];
    if (o !== void 0) if (Array.isArray(o)) do
      o = a[i], o !== void 0 && (t.push(a.time), e.push(...o)), a = n[s++];
    while (a !== void 0);
    else if (o.toArray !== void 0) do
      o = a[i], o !== void 0 && (t.push(a.time), o.toArray(e, e.length)), a = n[s++];
    while (a !== void 0);
    else do
      o = a[i], o !== void 0 && (t.push(a.time), e.push(o)), a = n[s++];
    while (a !== void 0);
  }
  var Fn = class {
    constructor(t, e, i, s) {
      this.parameterPositions = t, this._cachedIndex = 0, this.resultBuffer = s !== void 0 ? s : new e.constructor(i), this.sampleValues = e, this.valueSize = i, this.settings = null, this.DefaultSettings_ = {};
    }
    evaluate(t) {
      let e = this.parameterPositions, i = this._cachedIndex, s = e[i], a = e[i - 1];
      i: {
        t: {
          let o;
          e: {
            n: if (!(t < s)) {
              for (let r = i + 2; ; ) {
                if (s === void 0) {
                  if (t < a) break n;
                  return i = e.length, this._cachedIndex = i, this.copySampleValue_(i - 1);
                }
                if (i === r) break;
                if (a = s, s = e[++i], t < s) break t;
              }
              o = e.length;
              break e;
            }
            if (!(t >= a)) {
              let r = e[1];
              t < r && (i = 2, a = r);
              for (let A = i - 2; ; ) {
                if (a === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
                if (i === A) break;
                if (s = a, a = e[--i - 1], t >= a) break t;
              }
              o = i, i = 0;
              break e;
            }
            break i;
          }
          for (; i < o; ) {
            let r = i + o >>> 1;
            t < e[r] ? o = r : i = r + 1;
          }
          if (s = e[i], a = e[i - 1], a === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
          if (s === void 0) return i = e.length, this._cachedIndex = i, this.copySampleValue_(i - 1);
        }
        this._cachedIndex = i, this.intervalChanged_(i, a, s);
      }
      return this.interpolate_(i, a, t, s);
    }
    getSettings_() {
      return this.settings || this.DefaultSettings_;
    }
    copySampleValue_(t) {
      let e = this.resultBuffer, i = this.sampleValues, s = this.valueSize, a = t * s;
      for (let o = 0; o !== s; ++o) e[o] = i[a + o];
      return e;
    }
    interpolate_() {
      throw new Error("call to abstract method");
    }
    intervalChanged_() {
    }
  }, CA = class extends Fn {
    constructor(t, e, i, s) {
      super(t, e, i, s), this._weightPrev = -0, this._offsetPrev = -0, this._weightNext = -0, this._offsetNext = -0, this.DefaultSettings_ = { endingStart: Bc, endingEnd: Bc };
    }
    intervalChanged_(t, e, i) {
      let s = this.parameterPositions, a = t - 2, o = t + 1, r = s[a], A = s[o];
      if (r === void 0) switch (this.getSettings_().endingStart) {
        case Gc:
          a = t, r = 2 * e - i;
          break;
        case Kc:
          a = s.length - 2, r = e + s[a] - s[a + 1];
          break;
        default:
          a = t, r = i;
      }
      if (A === void 0) switch (this.getSettings_().endingEnd) {
        case Gc:
          o = t, A = 2 * i - e;
          break;
        case Kc:
          o = 1, A = i + s[1] - s[0];
          break;
        default:
          o = t - 1, A = e;
      }
      let l = (i - e) * 0.5, c = this.valueSize;
      this._weightPrev = l / (e - r), this._weightNext = l / (A - i), this._offsetPrev = a * c, this._offsetNext = o * c;
    }
    interpolate_(t, e, i, s) {
      let a = this.resultBuffer, o = this.sampleValues, r = this.valueSize, A = t * r, l = A - r, c = this._offsetPrev, h = this._offsetNext, p = this._weightPrev, E = this._weightNext, u = (i - e) / (s - e), M = u * u, g = M * u, m = -p * g + 2 * p * M - p * u, d = (1 + p) * g + (-1.5 - 2 * p) * M + (-0.5 + p) * u + 1, I = (-1 - E) * g + (1.5 + E) * M + 0.5 * u, S = E * g - E * M;
      for (let C = 0; C !== r; ++C) a[C] = m * o[c + C] + d * o[l + C] + I * o[A + C] + S * o[h + C];
      return a;
    }
  }, kA = class extends Fn {
    constructor(t, e, i, s) {
      super(t, e, i, s);
    }
    interpolate_(t, e, i, s) {
      let a = this.resultBuffer, o = this.sampleValues, r = this.valueSize, A = t * r, l = A - r, c = (i - e) / (s - e), h = 1 - c;
      for (let p = 0; p !== r; ++p) a[p] = o[l + p] * h + o[A + p] * c;
      return a;
    }
  }, yA = class extends Fn {
    constructor(t, e, i, s) {
      super(t, e, i, s);
    }
    interpolate_(t) {
      return this.copySampleValue_(t - 1);
    }
  }, Si = class {
    constructor(t, e, i, s) {
      if (t === void 0) throw new Error("THREE.KeyframeTrack: track name is undefined");
      if (e === void 0 || e.length === 0) throw new Error("THREE.KeyframeTrack: no keyframes in track named " + t);
      this.name = t, this.times = sA(e, this.TimeBufferType), this.values = sA(i, this.ValueBufferType), this.setInterpolation(s || this.DefaultInterpolation);
    }
    static toJSON(t) {
      let e = t.constructor, i;
      if (e.toJSON !== this.toJSON) i = e.toJSON(t);
      else {
        i = { name: t.name, times: sA(t.times, Array), values: sA(t.values, Array) };
        let s = t.getInterpolation();
        s !== t.DefaultInterpolation && (i.interpolation = s);
      }
      return i.type = t.ValueTypeName, i;
    }
    InterpolantFactoryMethodDiscrete(t) {
      return new yA(this.times, this.values, this.getValueSize(), t);
    }
    InterpolantFactoryMethodLinear(t) {
      return new kA(this.times, this.values, this.getValueSize(), t);
    }
    InterpolantFactoryMethodSmooth(t) {
      return new CA(this.times, this.values, this.getValueSize(), t);
    }
    setInterpolation(t) {
      let e;
      switch (t) {
        case ys:
          e = this.InterpolantFactoryMethodDiscrete;
          break;
        case Qs:
          e = this.InterpolantFactoryMethodLinear;
          break;
        case aA:
          e = this.InterpolantFactoryMethodSmooth;
          break;
      }
      if (e === void 0) {
        let i = "unsupported interpolation for " + this.ValueTypeName + " keyframe track named " + this.name;
        if (this.createInterpolant === void 0) if (t !== this.DefaultInterpolation) this.setInterpolation(this.DefaultInterpolation);
        else throw new Error(i);
        return console.warn("THREE.KeyframeTrack:", i), this;
      }
      return this.createInterpolant = e, this;
    }
    getInterpolation() {
      switch (this.createInterpolant) {
        case this.InterpolantFactoryMethodDiscrete:
          return ys;
        case this.InterpolantFactoryMethodLinear:
          return Qs;
        case this.InterpolantFactoryMethodSmooth:
          return aA;
      }
    }
    getValueSize() {
      return this.values.length / this.times.length;
    }
    shift(t) {
      if (t !== 0) {
        let e = this.times;
        for (let i = 0, s = e.length; i !== s; ++i) e[i] += t;
      }
      return this;
    }
    scale(t) {
      if (t !== 1) {
        let e = this.times;
        for (let i = 0, s = e.length; i !== s; ++i) e[i] *= t;
      }
      return this;
    }
    trim(t, e) {
      let i = this.times, s = i.length, a = 0, o = s - 1;
      for (; a !== s && i[a] < t; ) ++a;
      for (; o !== -1 && i[o] > e; ) --o;
      if (++o, a !== 0 || o !== s) {
        a >= o && (o = Math.max(o, 1), a = o - 1);
        let r = this.getValueSize();
        this.times = i.slice(a, o), this.values = this.values.slice(a * r, o * r);
      }
      return this;
    }
    validate() {
      let t = true, e = this.getValueSize();
      e - Math.floor(e) !== 0 && (console.error("THREE.KeyframeTrack: Invalid value size in track.", this), t = false);
      let i = this.times, s = this.values, a = i.length;
      a === 0 && (console.error("THREE.KeyframeTrack: Track is empty.", this), t = false);
      let o = null;
      for (let r = 0; r !== a; r++) {
        let A = i[r];
        if (typeof A == "number" && isNaN(A)) {
          console.error("THREE.KeyframeTrack: Time is not a valid number.", this, r, A), t = false;
          break;
        }
        if (o !== null && o > A) {
          console.error("THREE.KeyframeTrack: Out of order keys.", this, r, A, o), t = false;
          break;
        }
        o = A;
      }
      if (s !== void 0 && aM(s)) for (let r = 0, A = s.length; r !== A; ++r) {
        let l = s[r];
        if (isNaN(l)) {
          console.error("THREE.KeyframeTrack: Value is not a valid number.", this, r, l), t = false;
          break;
        }
      }
      return t;
    }
    optimize() {
      let t = this.times.slice(), e = this.values.slice(), i = this.getValueSize(), s = this.getInterpolation() === aA, a = t.length - 1, o = 1;
      for (let r = 1; r < a; ++r) {
        let A = false, l = t[r], c = t[r + 1];
        if (l !== c && (r !== 1 || l !== t[0])) if (s) A = true;
        else {
          let h = r * i, p = h - i, E = h + i;
          for (let u = 0; u !== i; ++u) {
            let M = e[h + u];
            if (M !== e[p + u] || M !== e[E + u]) {
              A = true;
              break;
            }
          }
        }
        if (A) {
          if (r !== o) {
            t[o] = t[r];
            let h = r * i, p = o * i;
            for (let E = 0; E !== i; ++E) e[p + E] = e[h + E];
          }
          ++o;
        }
      }
      if (a > 0) {
        t[o] = t[a];
        for (let r = a * i, A = o * i, l = 0; l !== i; ++l) e[A + l] = e[r + l];
        ++o;
      }
      return o !== t.length ? (this.times = t.slice(0, o), this.values = e.slice(0, o * i)) : (this.times = t, this.values = e), this;
    }
    clone() {
      let t = this.times.slice(), e = this.values.slice(), i = this.constructor, s = new i(this.name, t, e);
      return s.createInterpolant = this.createInterpolant, s;
    }
  };
  Si.prototype.ValueTypeName = "";
  Si.prototype.TimeBufferType = Float32Array;
  Si.prototype.ValueBufferType = Float32Array;
  Si.prototype.DefaultInterpolation = Qs;
  var Tn = class extends Si {
    constructor(t, e, i) {
      super(t, e, i);
    }
  };
  Tn.prototype.ValueTypeName = "bool";
  Tn.prototype.ValueBufferType = Array;
  Tn.prototype.DefaultInterpolation = ys;
  Tn.prototype.InterpolantFactoryMethodLinear = void 0;
  Tn.prototype.InterpolantFactoryMethodSmooth = void 0;
  var vo = class extends Si {
    constructor(t, e, i, s) {
      super(t, e, i, s);
    }
  };
  vo.prototype.ValueTypeName = "color";
  var mn = class extends Si {
    constructor(t, e, i, s) {
      super(t, e, i, s);
    }
  };
  mn.prototype.ValueTypeName = "number";
  var QA = class extends Fn {
    constructor(t, e, i, s) {
      super(t, e, i, s);
    }
    interpolate_(t, e, i, s) {
      let a = this.resultBuffer, o = this.sampleValues, r = this.valueSize, A = (i - e) / (s - e), l = t * r;
      for (let c = l + r; l !== c; l += 4) Ei.slerpFlat(a, 0, o, l - r, o, l, A);
      return a;
    }
  }, gn = class extends Si {
    constructor(t, e, i, s) {
      super(t, e, i, s);
    }
    InterpolantFactoryMethodLinear(t) {
      return new QA(this.times, this.values, this.getValueSize(), t);
    }
  };
  gn.prototype.ValueTypeName = "quaternion";
  gn.prototype.InterpolantFactoryMethodSmooth = void 0;
  var Nn = class extends Si {
    constructor(t, e, i) {
      super(t, e, i);
    }
  };
  Nn.prototype.ValueTypeName = "string";
  Nn.prototype.ValueBufferType = Array;
  Nn.prototype.DefaultInterpolation = ys;
  Nn.prototype.InterpolantFactoryMethodLinear = void 0;
  Nn.prototype.InterpolantFactoryMethodSmooth = void 0;
  var un = class extends Si {
    constructor(t, e, i, s) {
      super(t, e, i, s);
    }
  };
  un.prototype.ValueTypeName = "vector";
  var Xo = class {
    constructor(t = "", e = -1, i = [], s = HE) {
      this.name = t, this.tracks = i, this.duration = e, this.blendMode = s, this.uuid = Vi(), this.userData = {}, this.duration < 0 && this.resetDuration();
    }
    static parse(t) {
      let e = [], i = t.tracks, s = 1 / (t.fps || 1);
      for (let o = 0, r = i.length; o !== r; ++o) e.push(AM(i[o]).scale(s));
      let a = new this(t.name, t.duration, e, t.blendMode);
      return a.uuid = t.uuid, a.userData = JSON.parse(t.userData || "{}"), a;
    }
    static toJSON(t) {
      let e = [], i = t.tracks, s = { name: t.name, duration: t.duration, tracks: e, uuid: t.uuid, blendMode: t.blendMode, userData: JSON.stringify(t.userData) };
      for (let a = 0, o = i.length; a !== o; ++a) e.push(Si.toJSON(i[a]));
      return s;
    }
    static CreateFromMorphTargetSequence(t, e, i, s) {
      let a = e.length, o = [];
      for (let r = 0; r < a; r++) {
        let A = [], l = [];
        A.push((r + a - 1) % a, r, (r + 1) % a), l.push(0, 1, 0);
        let c = oM(A);
        A = uE(A, 1, c), l = uE(l, 1, c), !s && A[0] === 0 && (A.push(a), l.push(l[0])), o.push(new mn(".morphTargetInfluences[" + e[r].name + "]", A, l).scale(1 / i));
      }
      return new this(t, -1, o);
    }
    static findByName(t, e) {
      let i = t;
      if (!Array.isArray(t)) {
        let s = t;
        i = s.geometry && s.geometry.animations || s.animations;
      }
      for (let s = 0; s < i.length; s++) if (i[s].name === e) return i[s];
      return null;
    }
    static CreateClipsFromMorphTargetSequences(t, e, i) {
      let s = {}, a = /^([\w-]*?)([\d]+)$/;
      for (let r = 0, A = t.length; r < A; r++) {
        let l = t[r], c = l.name.match(a);
        if (c && c.length > 1) {
          let h = c[1], p = s[h];
          p || (s[h] = p = []), p.push(l);
        }
      }
      let o = [];
      for (let r in s) o.push(this.CreateFromMorphTargetSequence(r, s[r], e, i));
      return o;
    }
    static parseAnimation(t, e) {
      if (console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"), !t) return console.error("THREE.AnimationClip: No animation in JSONLoader data."), null;
      let i = function(h, p, E, u, M) {
        if (E.length !== 0) {
          let g = [], m = [];
          um(E, g, m, u), g.length !== 0 && M.push(new h(p, g, m));
        }
      }, s = [], a = t.name || "default", o = t.fps || 30, r = t.blendMode, A = t.length || -1, l = t.hierarchy || [];
      for (let h = 0; h < l.length; h++) {
        let p = l[h].keys;
        if (!(!p || p.length === 0)) if (p[0].morphTargets) {
          let E = {}, u;
          for (u = 0; u < p.length; u++) if (p[u].morphTargets) for (let M = 0; M < p[u].morphTargets.length; M++) E[p[u].morphTargets[M]] = -1;
          for (let M in E) {
            let g = [], m = [];
            for (let d = 0; d !== p[u].morphTargets.length; ++d) {
              let I = p[u];
              g.push(I.time), m.push(I.morphTarget === M ? 1 : 0);
            }
            s.push(new mn(".morphTargetInfluence[" + M + "]", g, m));
          }
          A = E.length * o;
        } else {
          let E = ".bones[" + e[h].name + "]";
          i(un, E + ".position", p, "pos", s), i(gn, E + ".quaternion", p, "rot", s), i(un, E + ".scale", p, "scl", s);
        }
      }
      return s.length === 0 ? null : new this(a, A, s, r);
    }
    resetDuration() {
      let t = this.tracks, e = 0;
      for (let i = 0, s = t.length; i !== s; ++i) {
        let a = this.tracks[i];
        e = Math.max(e, a.times[a.times.length - 1]);
      }
      return this.duration = e, this;
    }
    trim() {
      for (let t = 0; t < this.tracks.length; t++) this.tracks[t].trim(0, this.duration);
      return this;
    }
    validate() {
      let t = true;
      for (let e = 0; e < this.tracks.length; e++) t = t && this.tracks[e].validate();
      return t;
    }
    optimize() {
      for (let t = 0; t < this.tracks.length; t++) this.tracks[t].optimize();
      return this;
    }
    clone() {
      let t = [];
      for (let i = 0; i < this.tracks.length; i++) t.push(this.tracks[i].clone());
      let e = new this.constructor(this.name, this.duration, t, this.blendMode);
      return e.userData = JSON.parse(JSON.stringify(this.userData)), e;
    }
    toJSON() {
      return this.constructor.toJSON(this);
    }
  };
  function rM(n) {
    switch (n.toLowerCase()) {
      case "scalar":
      case "double":
      case "float":
      case "number":
      case "integer":
        return mn;
      case "vector":
      case "vector2":
      case "vector3":
      case "vector4":
        return un;
      case "color":
        return vo;
      case "quaternion":
        return gn;
      case "bool":
      case "boolean":
        return Tn;
      case "string":
        return Nn;
    }
    throw new Error("THREE.KeyframeTrack: Unsupported typeName: " + n);
  }
  function AM(n) {
    if (n.type === void 0) throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");
    let t = rM(n.type);
    if (n.times === void 0) {
      let e = [], i = [];
      um(n.keys, e, i, "value"), n.times = e, n.values = i;
    }
    return t.parse !== void 0 ? t.parse(n) : new t(n.name, n.times, n.values, n.interpolation);
  }
  var hn = { enabled: false, files: {}, add: function(n, t) {
    this.enabled !== false && (this.files[n] = t);
  }, get: function(n) {
    if (this.enabled !== false) return this.files[n];
  }, remove: function(n) {
    delete this.files[n];
  }, clear: function() {
    this.files = {};
  } }, YA = class {
    constructor(t, e, i) {
      let s = this, a = false, o = 0, r = 0, A, l = [];
      this.onStart = void 0, this.onLoad = t, this.onProgress = e, this.onError = i, this.abortController = new AbortController(), this.itemStart = function(c) {
        r++, a === false && s.onStart !== void 0 && s.onStart(c, o, r), a = true;
      }, this.itemEnd = function(c) {
        o++, s.onProgress !== void 0 && s.onProgress(c, o, r), o === r && (a = false, s.onLoad !== void 0 && s.onLoad());
      }, this.itemError = function(c) {
        s.onError !== void 0 && s.onError(c);
      }, this.resolveURL = function(c) {
        return A ? A(c) : c;
      }, this.setURLModifier = function(c) {
        return A = c, this;
      }, this.addHandler = function(c, h) {
        return l.push(c, h), this;
      }, this.removeHandler = function(c) {
        let h = l.indexOf(c);
        return h !== -1 && l.splice(h, 2), this;
      }, this.getHandler = function(c) {
        for (let h = 0, p = l.length; h < p; h += 2) {
          let E = l[h], u = l[h + 1];
          if (E.global && (E.lastIndex = 0), E.test(c)) return u;
        }
        return null;
      }, this.abort = function() {
        return this.abortController.abort(), this.abortController = new AbortController(), this;
      };
    }
  }, Mm = new YA(), _i = class {
    constructor(t) {
      this.manager = t !== void 0 ? t : Mm, this.crossOrigin = "anonymous", this.withCredentials = false, this.path = "", this.resourcePath = "", this.requestHeader = {};
    }
    load() {
    }
    loadAsync(t, e) {
      let i = this;
      return new Promise(function(s, a) {
        i.load(t, s, e, a);
      });
    }
    parse() {
    }
    setCrossOrigin(t) {
      return this.crossOrigin = t, this;
    }
    setWithCredentials(t) {
      return this.withCredentials = t, this;
    }
    setPath(t) {
      return this.path = t, this;
    }
    setResourcePath(t) {
      return this.resourcePath = t, this;
    }
    setRequestHeader(t) {
      return this.requestHeader = t, this;
    }
    abort() {
      return this;
    }
  };
  _i.DEFAULT_MATERIAL_NAME = "__DEFAULT";
  var fn = {}, wc = class extends Error {
    constructor(t, e) {
      super(t), this.response = e;
    }
  }, xs = class extends _i {
    constructor(t) {
      super(t), this.mimeType = "", this.responseType = "", this._abortController = new AbortController();
    }
    load(t, e, i, s) {
      t === void 0 && (t = ""), this.path !== void 0 && (t = this.path + t), t = this.manager.resolveURL(t);
      let a = hn.get(`file:${t}`);
      if (a !== void 0) return this.manager.itemStart(t), setTimeout(() => {
        e && e(a), this.manager.itemEnd(t);
      }, 0), a;
      if (fn[t] !== void 0) {
        fn[t].push({ onLoad: e, onProgress: i, onError: s });
        return;
      }
      fn[t] = [], fn[t].push({ onLoad: e, onProgress: i, onError: s });
      let o = new Request(t, { headers: new Headers(this.requestHeader), credentials: this.withCredentials ? "include" : "same-origin", signal: typeof AbortSignal.any == "function" ? AbortSignal.any([this._abortController.signal, this.manager.abortController.signal]) : this._abortController.signal }), r = this.mimeType, A = this.responseType;
      fetch(o).then((l) => {
        if (l.status === 200 || l.status === 0) {
          if (l.status === 0 && console.warn("THREE.FileLoader: HTTP Status 0 received."), typeof ReadableStream > "u" || l.body === void 0 || l.body.getReader === void 0) return l;
          let c = fn[t], h = l.body.getReader(), p = l.headers.get("X-File-Size") || l.headers.get("Content-Length"), E = p ? parseInt(p) : 0, u = E !== 0, M = 0, g = new ReadableStream({ start(m) {
            d();
            function d() {
              h.read().then(({ done: I, value: S }) => {
                if (I) m.close();
                else {
                  M += S.byteLength;
                  let C = new ProgressEvent("progress", { lengthComputable: u, loaded: M, total: E });
                  for (let Q = 0, B = c.length; Q < B; Q++) {
                    let q = c[Q];
                    q.onProgress && q.onProgress(C);
                  }
                  m.enqueue(S), d();
                }
              }, (I) => {
                m.error(I);
              });
            }
          } });
          return new Response(g);
        } else throw new wc(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`, l);
      }).then((l) => {
        switch (A) {
          case "arraybuffer":
            return l.arrayBuffer();
          case "blob":
            return l.blob();
          case "document":
            return l.text().then((c) => new DOMParser().parseFromString(c, r));
          case "json":
            return l.json();
          default:
            if (r === "") return l.text();
            {
              let h = /charset="?([^;"\s]*)"?/i.exec(r), p = h && h[1] ? h[1].toLowerCase() : void 0, E = new TextDecoder(p);
              return l.arrayBuffer().then((u) => E.decode(u));
            }
        }
      }).then((l) => {
        hn.add(`file:${t}`, l);
        let c = fn[t];
        delete fn[t];
        for (let h = 0, p = c.length; h < p; h++) {
          let E = c[h];
          E.onLoad && E.onLoad(l);
        }
      }).catch((l) => {
        let c = fn[t];
        if (c === void 0) throw this.manager.itemError(t), l;
        delete fn[t];
        for (let h = 0, p = c.length; h < p; h++) {
          let E = c[h];
          E.onError && E.onError(l);
        }
        this.manager.itemError(t);
      }).finally(() => {
        this.manager.itemEnd(t);
      }), this.manager.itemStart(t);
    }
    setResponseType(t) {
      return this.responseType = t, this;
    }
    setMimeType(t) {
      return this.mimeType = t, this;
    }
    abort() {
      return this._abortController.abort(), this._abortController = new AbortController(), this;
    }
  };
  var da = /* @__PURE__ */ new WeakMap(), qA = class extends _i {
    constructor(t) {
      super(t);
    }
    load(t, e, i, s) {
      this.path !== void 0 && (t = this.path + t), t = this.manager.resolveURL(t);
      let a = this, o = hn.get(`image:${t}`);
      if (o !== void 0) {
        if (o.complete === true) a.manager.itemStart(t), setTimeout(function() {
          e && e(o), a.manager.itemEnd(t);
        }, 0);
        else {
          let h = da.get(o);
          h === void 0 && (h = [], da.set(o, h)), h.push({ onLoad: e, onError: s });
        }
        return o;
      }
      let r = ka("img");
      function A() {
        c(), e && e(this);
        let h = da.get(this) || [];
        for (let p = 0; p < h.length; p++) {
          let E = h[p];
          E.onLoad && E.onLoad(this);
        }
        da.delete(this), a.manager.itemEnd(t);
      }
      function l(h) {
        c(), s && s(h), hn.remove(`image:${t}`);
        let p = da.get(this) || [];
        for (let E = 0; E < p.length; E++) {
          let u = p[E];
          u.onError && u.onError(h);
        }
        da.delete(this), a.manager.itemError(t), a.manager.itemEnd(t);
      }
      function c() {
        r.removeEventListener("load", A, false), r.removeEventListener("error", l, false);
      }
      return r.addEventListener("load", A, false), r.addEventListener("error", l, false), t.slice(0, 5) !== "data:" && this.crossOrigin !== void 0 && (r.crossOrigin = this.crossOrigin), hn.add(`image:${t}`, r), a.manager.itemStart(t), r.src = t, r;
    }
  };
  var Ho = class extends _i {
    constructor(t) {
      super(t);
    }
    load(t, e, i, s) {
      let a = new Ne(), o = new qA(this.manager);
      return o.setCrossOrigin(this.crossOrigin), o.setPath(this.path), o.load(t, function(r) {
        a.image = r, a.needsUpdate = true, e !== void 0 && e(a);
      }, i, s), a;
    }
  }, ws = class extends Me {
    constructor(t, e = 1) {
      super(), this.isLight = true, this.type = "Light", this.color = new Gt(t), this.intensity = e;
    }
    dispose() {
    }
    copy(t, e) {
      return super.copy(t, e), this.color.copy(t.color), this.intensity = t.intensity, this;
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return e.object.color = this.color.getHex(), e.object.intensity = this.intensity, this.groundColor !== void 0 && (e.object.groundColor = this.groundColor.getHex()), this.distance !== void 0 && (e.object.distance = this.distance), this.angle !== void 0 && (e.object.angle = this.angle), this.decay !== void 0 && (e.object.decay = this.decay), this.penumbra !== void 0 && (e.object.penumbra = this.penumbra), this.shadow !== void 0 && (e.object.shadow = this.shadow.toJSON()), this.target !== void 0 && (e.object.target = this.target.uuid), e;
    }
  }, Fs = class extends ws {
    constructor(t, e, i) {
      super(t, i), this.isHemisphereLight = true, this.type = "HemisphereLight", this.position.copy(Me.DEFAULT_UP), this.updateMatrix(), this.groundColor = new Gt(e);
    }
    copy(t, e) {
      return super.copy(t, e), this.groundColor.copy(t.groundColor), this;
    }
  }, yc = new Ht(), ME = new D(), SE = new D(), Po = class {
    constructor(t) {
      this.camera = t, this.intensity = 1, this.bias = 0, this.normalBias = 0, this.radius = 1, this.blurSamples = 8, this.mapSize = new ut(512, 512), this.mapType = en, this.map = null, this.mapPass = null, this.matrix = new Ht(), this.autoUpdate = true, this.needsUpdate = false, this._frustum = new Ga(), this._frameExtents = new ut(1, 1), this._viewportCount = 1, this._viewports = [new pe(0, 0, 1, 1)];
    }
    getViewportCount() {
      return this._viewportCount;
    }
    getFrustum() {
      return this._frustum;
    }
    updateMatrices(t) {
      let e = this.camera, i = this.matrix;
      ME.setFromMatrixPosition(t.matrixWorld), e.position.copy(ME), SE.setFromMatrixPosition(t.target.matrixWorld), e.lookAt(SE), e.updateMatrixWorld(), yc.multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse), this._frustum.setFromProjectionMatrix(yc, e.coordinateSystem, e.reversedDepth), e.reversedDepth ? i.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 1, 0, 0, 0, 0, 1) : i.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1), i.multiply(yc);
    }
    getViewport(t) {
      return this._viewports[t];
    }
    getFrameExtents() {
      return this._frameExtents;
    }
    dispose() {
      this.map && this.map.dispose(), this.mapPass && this.mapPass.dispose();
    }
    copy(t) {
      return this.camera = t.camera.clone(), this.intensity = t.intensity, this.bias = t.bias, this.radius = t.radius, this.autoUpdate = t.autoUpdate, this.needsUpdate = t.needsUpdate, this.normalBias = t.normalBias, this.blurSamples = t.blurSamples, this.mapSize.copy(t.mapSize), this;
    }
    clone() {
      return new this.constructor().copy(this);
    }
    toJSON() {
      let t = {};
      return this.intensity !== 1 && (t.intensity = this.intensity), this.bias !== 0 && (t.bias = this.bias), this.normalBias !== 0 && (t.normalBias = this.normalBias), this.radius !== 1 && (t.radius = this.radius), (this.mapSize.x !== 512 || this.mapSize.y !== 512) && (t.mapSize = this.mapSize.toArray()), t.camera = this.camera.toJSON(false).object, delete t.camera.matrix, t;
    }
  }, Fc = class extends Po {
    constructor() {
      super(new we(50, 1, 0.5, 500)), this.isSpotLightShadow = true, this.focus = 1, this.aspect = 1;
    }
    updateMatrices(t) {
      let e = this.camera, i = Ys * 2 * t.angle * this.focus, s = this.mapSize.width / this.mapSize.height * this.aspect, a = t.distance || e.far;
      (i !== e.fov || s !== e.aspect || a !== e.far) && (e.fov = i, e.aspect = s, e.far = a, e.updateProjectionMatrix()), super.updateMatrices(t);
    }
    copy(t) {
      return super.copy(t), this.focus = t.focus, this;
    }
  }, _o = class extends ws {
    constructor(t, e, i = 0, s = Math.PI / 3, a = 0, o = 2) {
      super(t, e), this.isSpotLight = true, this.type = "SpotLight", this.position.copy(Me.DEFAULT_UP), this.updateMatrix(), this.target = new Me(), this.distance = i, this.angle = s, this.penumbra = a, this.decay = o, this.map = null, this.shadow = new Fc();
    }
    get power() {
      return this.intensity * Math.PI;
    }
    set power(t) {
      this.intensity = t / Math.PI;
    }
    dispose() {
      this.shadow.dispose();
    }
    copy(t, e) {
      return super.copy(t, e), this.distance = t.distance, this.angle = t.angle, this.penumbra = t.penumbra, this.decay = t.decay, this.target = t.target.clone(), this.shadow = t.shadow.clone(), this;
    }
  }, IE = new Ht(), Eo = new D(), Qc = new D(), Tc = class extends Po {
    constructor() {
      super(new we(90, 1, 0.5, 500)), this.isPointLightShadow = true, this._frameExtents = new ut(4, 2), this._viewportCount = 6, this._viewports = [new pe(2, 1, 1, 1), new pe(0, 1, 1, 1), new pe(3, 1, 1, 1), new pe(1, 1, 1, 1), new pe(3, 0, 1, 1), new pe(1, 0, 1, 1)], this._cubeDirections = [new D(1, 0, 0), new D(-1, 0, 0), new D(0, 0, 1), new D(0, 0, -1), new D(0, 1, 0), new D(0, -1, 0)], this._cubeUps = [new D(0, 1, 0), new D(0, 1, 0), new D(0, 1, 0), new D(0, 1, 0), new D(0, 0, 1), new D(0, 0, -1)];
    }
    updateMatrices(t, e = 0) {
      let i = this.camera, s = this.matrix, a = t.distance || i.far;
      a !== i.far && (i.far = a, i.updateProjectionMatrix()), Eo.setFromMatrixPosition(t.matrixWorld), i.position.copy(Eo), Qc.copy(i.position), Qc.add(this._cubeDirections[e]), i.up.copy(this._cubeUps[e]), i.lookAt(Qc), i.updateMatrixWorld(), s.makeTranslation(-Eo.x, -Eo.y, -Eo.z), IE.multiplyMatrices(i.projectionMatrix, i.matrixWorldInverse), this._frustum.setFromProjectionMatrix(IE, i.coordinateSystem, i.reversedDepth);
    }
  }, $o = class extends ws {
    constructor(t, e, i = 0, s = 2) {
      super(t, e), this.isPointLight = true, this.type = "PointLight", this.distance = i, this.decay = s, this.shadow = new Tc();
    }
    get power() {
      return this.intensity * 4 * Math.PI;
    }
    set power(t) {
      this.intensity = t / (4 * Math.PI);
    }
    dispose() {
      this.shadow.dispose();
    }
    copy(t, e) {
      return super.copy(t, e), this.distance = t.distance, this.decay = t.decay, this.shadow = t.shadow.clone(), this;
    }
  }, Ts = class extends Qo {
    constructor(t = -1, e = 1, i = 1, s = -1, a = 0.1, o = 2e3) {
      super(), this.isOrthographicCamera = true, this.type = "OrthographicCamera", this.zoom = 1, this.view = null, this.left = t, this.right = e, this.top = i, this.bottom = s, this.near = a, this.far = o, this.updateProjectionMatrix();
    }
    copy(t, e) {
      return super.copy(t, e), this.left = t.left, this.right = t.right, this.top = t.top, this.bottom = t.bottom, this.near = t.near, this.far = t.far, this.zoom = t.zoom, this.view = t.view === null ? null : Object.assign({}, t.view), this;
    }
    setViewOffset(t, e, i, s, a, o) {
      this.view === null && (this.view = { enabled: true, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: 0, width: 1, height: 1 }), this.view.enabled = true, this.view.fullWidth = t, this.view.fullHeight = e, this.view.offsetX = i, this.view.offsetY = s, this.view.width = a, this.view.height = o, this.updateProjectionMatrix();
    }
    clearViewOffset() {
      this.view !== null && (this.view.enabled = false), this.updateProjectionMatrix();
    }
    updateProjectionMatrix() {
      let t = (this.right - this.left) / (2 * this.zoom), e = (this.top - this.bottom) / (2 * this.zoom), i = (this.right + this.left) / 2, s = (this.top + this.bottom) / 2, a = i - t, o = i + t, r = s + e, A = s - e;
      if (this.view !== null && this.view.enabled) {
        let l = (this.right - this.left) / this.view.fullWidth / this.zoom, c = (this.top - this.bottom) / this.view.fullHeight / this.zoom;
        a += l * this.view.offsetX, o = a + l * this.view.width, r -= c * this.view.offsetY, A = r - c * this.view.height;
      }
      this.projectionMatrix.makeOrthographic(a, o, r, A, this.near, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    }
    toJSON(t) {
      let e = super.toJSON(t);
      return e.object.zoom = this.zoom, e.object.left = this.left, e.object.right = this.right, e.object.top = this.top, e.object.bottom = this.bottom, e.object.near = this.near, e.object.far = this.far, this.view !== null && (e.object.view = Object.assign({}, this.view)), e;
    }
  }, Nc = class extends Po {
    constructor() {
      super(new Ts(-5, 5, 5, -5, 0.5, 500)), this.isDirectionalLightShadow = true;
    }
  }, $i = class extends ws {
    constructor(t, e) {
      super(t, e), this.isDirectionalLight = true, this.type = "DirectionalLight", this.position.copy(Me.DEFAULT_UP), this.updateMatrix(), this.target = new Me(), this.shadow = new Nc();
    }
    dispose() {
      this.shadow.dispose();
    }
    copy(t) {
      return super.copy(t), this.target = t.target.clone(), this.shadow = t.shadow.clone(), this;
    }
  };
  var Jn = class {
    static extractUrlBase(t) {
      let e = t.lastIndexOf("/");
      return e === -1 ? "./" : t.slice(0, e + 1);
    }
    static resolveURL(t, e) {
      return typeof t != "string" || t === "" ? "" : (/^https?:\/\//i.test(e) && /^\//.test(t) && (e = e.replace(/(^https?:\/\/[^\/]+).*/i, "$1")), /^(https?:)?\/\//i.test(t) || /^data:.*,.*$/i.test(t) || /^blob:.*$/i.test(t) ? t : e + t);
    }
  };
  var Yc = /* @__PURE__ */ new WeakMap(), tr = class extends _i {
    constructor(t) {
      super(t), this.isImageBitmapLoader = true, typeof createImageBitmap > "u" && console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."), typeof fetch > "u" && console.warn("THREE.ImageBitmapLoader: fetch() not supported."), this.options = { premultiplyAlpha: "none" }, this._abortController = new AbortController();
    }
    setOptions(t) {
      return this.options = t, this;
    }
    load(t, e, i, s) {
      t === void 0 && (t = ""), this.path !== void 0 && (t = this.path + t), t = this.manager.resolveURL(t);
      let a = this, o = hn.get(`image-bitmap:${t}`);
      if (o !== void 0) {
        if (a.manager.itemStart(t), o.then) {
          o.then((l) => {
            if (Yc.has(o) === true) s && s(Yc.get(o)), a.manager.itemError(t), a.manager.itemEnd(t);
            else return e && e(l), a.manager.itemEnd(t), l;
          });
          return;
        }
        return setTimeout(function() {
          e && e(o), a.manager.itemEnd(t);
        }, 0), o;
      }
      let r = {};
      r.credentials = this.crossOrigin === "anonymous" ? "same-origin" : "include", r.headers = this.requestHeader, r.signal = typeof AbortSignal.any == "function" ? AbortSignal.any([this._abortController.signal, this.manager.abortController.signal]) : this._abortController.signal;
      let A = fetch(t, r).then(function(l) {
        return l.blob();
      }).then(function(l) {
        return createImageBitmap(l, Object.assign(a.options, { colorSpaceConversion: "none" }));
      }).then(function(l) {
        return hn.add(`image-bitmap:${t}`, l), e && e(l), a.manager.itemEnd(t), l;
      }).catch(function(l) {
        s && s(l), Yc.set(A, l), hn.remove(`image-bitmap:${t}`), a.manager.itemError(t), a.manager.itemEnd(t);
      });
      hn.add(`image-bitmap:${t}`, A), a.manager.itemStart(t);
    }
    abort() {
      return this._abortController.abort(), this._abortController = new AbortController(), this;
    }
  };
  var BA = class extends we {
    constructor(t = []) {
      super(), this.isArrayCamera = true, this.isMultiViewCamera = false, this.cameras = t;
    }
  };
  var rh = "\\[\\]\\.:\\/", lM = new RegExp("[" + rh + "]", "g"), Ah = "[^" + rh + "]", cM = "[^" + rh.replace("\\.", "") + "]", hM = /((?:WC+[\/:])*)/.source.replace("WC", Ah), pM = /(WCOD+)?/.source.replace("WCOD", cM), EM = /(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC", Ah), mM = /\.(WC+)(?:\[(.+)\])?/.source.replace("WC", Ah), gM = new RegExp("^" + hM + pM + EM + mM + "$"), uM = ["material", "materials", "bones", "map"], Jc = class {
    constructor(t, e, i) {
      let s = i || Ce.parseTrackName(e);
      this._targetGroup = t, this._bindings = t.subscribe_(e, s);
    }
    getValue(t, e) {
      this.bind();
      let i = this._targetGroup.nCachedObjects_, s = this._bindings[i];
      s !== void 0 && s.getValue(t, e);
    }
    setValue(t, e) {
      let i = this._bindings;
      for (let s = this._targetGroup.nCachedObjects_, a = i.length; s !== a; ++s) i[s].setValue(t, e);
    }
    bind() {
      let t = this._bindings;
      for (let e = this._targetGroup.nCachedObjects_, i = t.length; e !== i; ++e) t[e].bind();
    }
    unbind() {
      let t = this._bindings;
      for (let e = this._targetGroup.nCachedObjects_, i = t.length; e !== i; ++e) t[e].unbind();
    }
  }, Ce = class n {
    constructor(t, e, i) {
      this.path = e, this.parsedPath = i || n.parseTrackName(e), this.node = n.findNode(t, this.parsedPath.nodeName), this.rootNode = t, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
    }
    static create(t, e, i) {
      return t && t.isAnimationObjectGroup ? new n.Composite(t, e, i) : new n(t, e, i);
    }
    static sanitizeNodeName(t) {
      return t.replace(/\s/g, "_").replace(lM, "");
    }
    static parseTrackName(t) {
      let e = gM.exec(t);
      if (e === null) throw new Error("PropertyBinding: Cannot parse trackName: " + t);
      let i = { nodeName: e[2], objectName: e[3], objectIndex: e[4], propertyName: e[5], propertyIndex: e[6] }, s = i.nodeName && i.nodeName.lastIndexOf(".");
      if (s !== void 0 && s !== -1) {
        let a = i.nodeName.substring(s + 1);
        uM.indexOf(a) !== -1 && (i.nodeName = i.nodeName.substring(0, s), i.objectName = a);
      }
      if (i.propertyName === null || i.propertyName.length === 0) throw new Error("PropertyBinding: can not parse propertyName from trackName: " + t);
      return i;
    }
    static findNode(t, e) {
      if (e === void 0 || e === "" || e === "." || e === -1 || e === t.name || e === t.uuid) return t;
      if (t.skeleton) {
        let i = t.skeleton.getBoneByName(e);
        if (i !== void 0) return i;
      }
      if (t.children) {
        let i = function(a) {
          for (let o = 0; o < a.length; o++) {
            let r = a[o];
            if (r.name === e || r.uuid === e) return r;
            let A = i(r.children);
            if (A) return A;
          }
          return null;
        }, s = i(t.children);
        if (s) return s;
      }
      return null;
    }
    _getValue_unavailable() {
    }
    _setValue_unavailable() {
    }
    _getValue_direct(t, e) {
      t[e] = this.targetObject[this.propertyName];
    }
    _getValue_array(t, e) {
      let i = this.resolvedProperty;
      for (let s = 0, a = i.length; s !== a; ++s) t[e++] = i[s];
    }
    _getValue_arrayElement(t, e) {
      t[e] = this.resolvedProperty[this.propertyIndex];
    }
    _getValue_toArray(t, e) {
      this.resolvedProperty.toArray(t, e);
    }
    _setValue_direct(t, e) {
      this.targetObject[this.propertyName] = t[e];
    }
    _setValue_direct_setNeedsUpdate(t, e) {
      this.targetObject[this.propertyName] = t[e], this.targetObject.needsUpdate = true;
    }
    _setValue_direct_setMatrixWorldNeedsUpdate(t, e) {
      this.targetObject[this.propertyName] = t[e], this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _setValue_array(t, e) {
      let i = this.resolvedProperty;
      for (let s = 0, a = i.length; s !== a; ++s) i[s] = t[e++];
    }
    _setValue_array_setNeedsUpdate(t, e) {
      let i = this.resolvedProperty;
      for (let s = 0, a = i.length; s !== a; ++s) i[s] = t[e++];
      this.targetObject.needsUpdate = true;
    }
    _setValue_array_setMatrixWorldNeedsUpdate(t, e) {
      let i = this.resolvedProperty;
      for (let s = 0, a = i.length; s !== a; ++s) i[s] = t[e++];
      this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _setValue_arrayElement(t, e) {
      this.resolvedProperty[this.propertyIndex] = t[e];
    }
    _setValue_arrayElement_setNeedsUpdate(t, e) {
      this.resolvedProperty[this.propertyIndex] = t[e], this.targetObject.needsUpdate = true;
    }
    _setValue_arrayElement_setMatrixWorldNeedsUpdate(t, e) {
      this.resolvedProperty[this.propertyIndex] = t[e], this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _setValue_fromArray(t, e) {
      this.resolvedProperty.fromArray(t, e);
    }
    _setValue_fromArray_setNeedsUpdate(t, e) {
      this.resolvedProperty.fromArray(t, e), this.targetObject.needsUpdate = true;
    }
    _setValue_fromArray_setMatrixWorldNeedsUpdate(t, e) {
      this.resolvedProperty.fromArray(t, e), this.targetObject.matrixWorldNeedsUpdate = true;
    }
    _getValue_unbound(t, e) {
      this.bind(), this.getValue(t, e);
    }
    _setValue_unbound(t, e) {
      this.bind(), this.setValue(t, e);
    }
    bind() {
      let t = this.node, e = this.parsedPath, i = e.objectName, s = e.propertyName, a = e.propertyIndex;
      if (t || (t = n.findNode(this.rootNode, e.nodeName), this.node = t), this.getValue = this._getValue_unavailable, this.setValue = this._setValue_unavailable, !t) {
        console.warn("THREE.PropertyBinding: No target node found for track: " + this.path + ".");
        return;
      }
      if (i) {
        let l = e.objectIndex;
        switch (i) {
          case "materials":
            if (!t.material) {
              console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.", this);
              return;
            }
            if (!t.material.materials) {
              console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.", this);
              return;
            }
            t = t.material.materials;
            break;
          case "bones":
            if (!t.skeleton) {
              console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.", this);
              return;
            }
            t = t.skeleton.bones;
            for (let c = 0; c < t.length; c++) if (t[c].name === l) {
              l = c;
              break;
            }
            break;
          case "map":
            if ("map" in t) {
              t = t.map;
              break;
            }
            if (!t.material) {
              console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.", this);
              return;
            }
            if (!t.material.map) {
              console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.", this);
              return;
            }
            t = t.material.map;
            break;
          default:
            if (t[i] === void 0) {
              console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.", this);
              return;
            }
            t = t[i];
        }
        if (l !== void 0) {
          if (t[l] === void 0) {
            console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.", this, t);
            return;
          }
          t = t[l];
        }
      }
      let o = t[s];
      if (o === void 0) {
        let l = e.nodeName;
        console.error("THREE.PropertyBinding: Trying to update property for track: " + l + "." + s + " but it wasn't found.", t);
        return;
      }
      let r = this.Versioning.None;
      this.targetObject = t, t.isMaterial === true ? r = this.Versioning.NeedsUpdate : t.isObject3D === true && (r = this.Versioning.MatrixWorldNeedsUpdate);
      let A = this.BindingType.Direct;
      if (a !== void 0) {
        if (s === "morphTargetInfluences") {
          if (!t.geometry) {
            console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.", this);
            return;
          }
          if (!t.geometry.morphAttributes) {
            console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.", this);
            return;
          }
          t.morphTargetDictionary[a] !== void 0 && (a = t.morphTargetDictionary[a]);
        }
        A = this.BindingType.ArrayElement, this.resolvedProperty = o, this.propertyIndex = a;
      } else o.fromArray !== void 0 && o.toArray !== void 0 ? (A = this.BindingType.HasFromToArray, this.resolvedProperty = o) : Array.isArray(o) ? (A = this.BindingType.EntireArray, this.resolvedProperty = o) : this.propertyName = s;
      this.getValue = this.GetterByBindingType[A], this.setValue = this.SetterByBindingTypeAndVersioning[A][r];
    }
    unbind() {
      this.node = null, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
    }
  };
  Ce.Composite = Jc;
  Ce.prototype.BindingType = { Direct: 0, EntireArray: 1, ArrayElement: 2, HasFromToArray: 3 };
  Ce.prototype.Versioning = { None: 0, NeedsUpdate: 1, MatrixWorldNeedsUpdate: 2 };
  Ce.prototype.GetterByBindingType = [Ce.prototype._getValue_direct, Ce.prototype._getValue_array, Ce.prototype._getValue_arrayElement, Ce.prototype._getValue_toArray];
  Ce.prototype.SetterByBindingTypeAndVersioning = [[Ce.prototype._setValue_direct, Ce.prototype._setValue_direct_setNeedsUpdate, Ce.prototype._setValue_direct_setMatrixWorldNeedsUpdate], [Ce.prototype._setValue_array, Ce.prototype._setValue_array_setNeedsUpdate, Ce.prototype._setValue_array_setMatrixWorldNeedsUpdate], [Ce.prototype._setValue_arrayElement, Ce.prototype._setValue_arrayElement_setNeedsUpdate, Ce.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate], [Ce.prototype._setValue_fromArray, Ce.prototype._setValue_fromArray_setNeedsUpdate, Ce.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];
  var VU = new Float32Array(1);
  var er = class {
    constructor() {
      this.type = "ShapePath", this.color = new Gt(), this.subPaths = [], this.currentPath = null;
    }
    moveTo(t, e) {
      return this.currentPath = new Va(), this.subPaths.push(this.currentPath), this.currentPath.moveTo(t, e), this;
    }
    lineTo(t, e) {
      return this.currentPath.lineTo(t, e), this;
    }
    quadraticCurveTo(t, e, i, s) {
      return this.currentPath.quadraticCurveTo(t, e, i, s), this;
    }
    bezierCurveTo(t, e, i, s, a, o) {
      return this.currentPath.bezierCurveTo(t, e, i, s, a, o), this;
    }
    splineThru(t) {
      return this.currentPath.splineThru(t), this;
    }
    toShapes(t) {
      function e(m) {
        let d = [];
        for (let I = 0, S = m.length; I < S; I++) {
          let C = m[I], Q = new yi();
          Q.curves = C.curves, d.push(Q);
        }
        return d;
      }
      function i(m, d) {
        let I = d.length, S = false;
        for (let C = I - 1, Q = 0; Q < I; C = Q++) {
          let B = d[C], q = d[Q], U = q.x - B.x, R = q.y - B.y;
          if (Math.abs(R) > Number.EPSILON) {
            if (R < 0 && (B = d[Q], U = -U, q = d[C], R = -R), m.y < B.y || m.y > q.y) continue;
            if (m.y === B.y) {
              if (m.x === B.x) return true;
            } else {
              let k = R * (m.x - B.x) - U * (m.y - B.y);
              if (k === 0) return true;
              if (k < 0) continue;
              S = !S;
            }
          } else {
            if (m.y !== B.y) continue;
            if (q.x <= m.x && m.x <= B.x || B.x <= m.x && m.x <= q.x) return true;
          }
        }
        return S;
      }
      let s = cn.isClockWise, a = this.subPaths;
      if (a.length === 0) return [];
      let o, r, A, l = [];
      if (a.length === 1) return r = a[0], A = new yi(), A.curves = r.curves, l.push(A), l;
      let c = !s(a[0].getPoints());
      c = t ? !c : c;
      let h = [], p = [], E = [], u = 0, M;
      p[u] = void 0, E[u] = [];
      for (let m = 0, d = a.length; m < d; m++) r = a[m], M = r.getPoints(), o = s(M), o = t ? !o : o, o ? (!c && p[u] && u++, p[u] = { s: new yi(), p: M }, p[u].s.curves = r.curves, c && u++, E[u] = []) : E[u].push({ h: r, p: M[0] });
      if (!p[0]) return e(a);
      if (p.length > 1) {
        let m = false, d = 0;
        for (let I = 0, S = p.length; I < S; I++) h[I] = [];
        for (let I = 0, S = p.length; I < S; I++) {
          let C = E[I];
          for (let Q = 0; Q < C.length; Q++) {
            let B = C[Q], q = true;
            for (let U = 0; U < p.length; U++) i(B.p, p[U].p) && (I !== U && d++, q ? (q = false, h[U].push(B)) : m = true);
            q && h[I].push(B);
          }
        }
        d > 0 && m === false && (E = h);
      }
      let g;
      for (let m = 0, d = p.length; m < d; m++) {
        A = p[m].s, l.push(A), g = E[m];
        for (let I = 0, S = g.length; I < S; I++) A.holes.push(g[I].h);
      }
      return l;
    }
  };
  function lh(n, t, e, i) {
    let s = MM(i);
    switch (e) {
      case Pc:
        return n * t;
      case La:
        return n * t / s.components * s.byteLength;
      case jA:
        return n * t / s.components * s.byteLength;
      case $c:
        return n * t * 2 / s.components * s.byteLength;
      case zA:
        return n * t * 2 / s.components * s.byteLength;
      case _c:
        return n * t * 3 / s.components * s.byteLength;
      case qi:
        return n * t * 4 / s.components * s.byteLength;
      case OA:
        return n * t * 4 / s.components * s.byteLength;
      case nr:
      case sr:
        return Math.floor((n + 3) / 4) * Math.floor((t + 3) / 4) * 8;
      case ar:
      case or:
        return Math.floor((n + 3) / 4) * Math.floor((t + 3) / 4) * 16;
      case XA:
      case PA:
        return Math.max(n, 16) * Math.max(t, 8) / 4;
      case vA:
      case HA:
        return Math.max(n, 8) * Math.max(t, 8) / 2;
      case _A:
      case $A:
        return Math.floor((n + 3) / 4) * Math.floor((t + 3) / 4) * 8;
      case tl:
        return Math.floor((n + 3) / 4) * Math.floor((t + 3) / 4) * 16;
      case el:
        return Math.floor((n + 3) / 4) * Math.floor((t + 3) / 4) * 16;
      case il:
        return Math.floor((n + 4) / 5) * Math.floor((t + 3) / 4) * 16;
      case nl:
        return Math.floor((n + 4) / 5) * Math.floor((t + 4) / 5) * 16;
      case sl:
        return Math.floor((n + 5) / 6) * Math.floor((t + 4) / 5) * 16;
      case al:
        return Math.floor((n + 5) / 6) * Math.floor((t + 5) / 6) * 16;
      case ol:
        return Math.floor((n + 7) / 8) * Math.floor((t + 4) / 5) * 16;
      case rl:
        return Math.floor((n + 7) / 8) * Math.floor((t + 5) / 6) * 16;
      case Al:
        return Math.floor((n + 7) / 8) * Math.floor((t + 7) / 8) * 16;
      case ll:
        return Math.floor((n + 9) / 10) * Math.floor((t + 4) / 5) * 16;
      case cl:
        return Math.floor((n + 9) / 10) * Math.floor((t + 5) / 6) * 16;
      case hl:
        return Math.floor((n + 9) / 10) * Math.floor((t + 7) / 8) * 16;
      case pl:
        return Math.floor((n + 9) / 10) * Math.floor((t + 9) / 10) * 16;
      case El:
        return Math.floor((n + 11) / 12) * Math.floor((t + 9) / 10) * 16;
      case ml:
        return Math.floor((n + 11) / 12) * Math.floor((t + 11) / 12) * 16;
      case gl:
      case ul:
      case Ml:
        return Math.ceil(n / 4) * Math.ceil(t / 4) * 16;
      case Sl:
      case Il:
        return Math.ceil(n / 4) * Math.ceil(t / 4) * 8;
      case dl:
      case Rl:
        return Math.ceil(n / 4) * Math.ceil(t / 4) * 16;
    }
    throw new Error(`Unable to determine texture byte length for ${e} format.`);
  }
  function MM(n) {
    switch (n) {
      case en:
      case Oc:
        return { byteLength: 1, components: 1 };
      case Ta:
      case vc:
      case Na:
        return { byteLength: 2, components: 1 };
      case LA:
      case bA:
        return { byteLength: 2, components: 4 };
      case as:
      case ZA:
      case xi:
        return { byteLength: 4, components: 1 };
      case Xc:
      case Hc:
        return { byteLength: 4, components: 3 };
    }
    throw new Error(`Unknown texture type ${n}.`);
  }
  typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: { revision: "180" } }));
  typeof window < "u" && (window.__THREE__ ? console.warn("WARNING: Multiple instances of Three.js being imported.") : window.__THREE__ = "180");
  /**
  * @license
  * Copyright 2010-2025 Three.js Authors
  * SPDX-License-Identifier: MIT
  */
  function Jm() {
    let n = null, t = false, e = null, i = null;
    function s(a, o) {
      e(a, o), i = n.requestAnimationFrame(s);
    }
    return { start: function() {
      t !== true && e !== null && (i = n.requestAnimationFrame(s), t = true);
    }, stop: function() {
      n.cancelAnimationFrame(i), t = false;
    }, setAnimationLoop: function(a) {
      e = a;
    }, setContext: function(a) {
      n = a;
    } };
  }
  function IM(n) {
    let t = /* @__PURE__ */ new WeakMap();
    function e(r, A) {
      let l = r.array, c = r.usage, h = l.byteLength, p = n.createBuffer();
      n.bindBuffer(A, p), n.bufferData(A, l, c), r.onUploadCallback();
      let E;
      if (l instanceof Float32Array) E = n.FLOAT;
      else if (typeof Float16Array < "u" && l instanceof Float16Array) E = n.HALF_FLOAT;
      else if (l instanceof Uint16Array) r.isFloat16BufferAttribute ? E = n.HALF_FLOAT : E = n.UNSIGNED_SHORT;
      else if (l instanceof Int16Array) E = n.SHORT;
      else if (l instanceof Uint32Array) E = n.UNSIGNED_INT;
      else if (l instanceof Int32Array) E = n.INT;
      else if (l instanceof Int8Array) E = n.BYTE;
      else if (l instanceof Uint8Array) E = n.UNSIGNED_BYTE;
      else if (l instanceof Uint8ClampedArray) E = n.UNSIGNED_BYTE;
      else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: " + l);
      return { buffer: p, type: E, bytesPerElement: l.BYTES_PER_ELEMENT, version: r.version, size: h };
    }
    function i(r, A, l) {
      let c = A.array, h = A.updateRanges;
      if (n.bindBuffer(l, r), h.length === 0) n.bufferSubData(l, 0, c);
      else {
        h.sort((E, u) => E.start - u.start);
        let p = 0;
        for (let E = 1; E < h.length; E++) {
          let u = h[p], M = h[E];
          M.start <= u.start + u.count + 1 ? u.count = Math.max(u.count, M.start + M.count - u.start) : (++p, h[p] = M);
        }
        h.length = p + 1;
        for (let E = 0, u = h.length; E < u; E++) {
          let M = h[E];
          n.bufferSubData(l, M.start * c.BYTES_PER_ELEMENT, c, M.start, M.count);
        }
        A.clearUpdateRanges();
      }
      A.onUploadCallback();
    }
    function s(r) {
      return r.isInterleavedBufferAttribute && (r = r.data), t.get(r);
    }
    function a(r) {
      r.isInterleavedBufferAttribute && (r = r.data);
      let A = t.get(r);
      A && (n.deleteBuffer(A.buffer), t.delete(r));
    }
    function o(r, A) {
      if (r.isInterleavedBufferAttribute && (r = r.data), r.isGLBufferAttribute) {
        let c = t.get(r);
        (!c || c.version < r.version) && t.set(r, { buffer: r.buffer, type: r.type, bytesPerElement: r.elementSize, version: r.version });
        return;
      }
      let l = t.get(r);
      if (l === void 0) t.set(r, e(r, A));
      else if (l.version < r.version) {
        if (l.size !== r.array.byteLength) throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");
        i(l.buffer, r, A), l.version = r.version;
      }
    }
    return { get: s, remove: a, update: o };
  }
  var dM = `#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`, RM = `#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`, UM = `#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`, CM = `#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`, kM = `#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`, yM = `#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`, QM = `#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`, YM = `#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`, qM = `#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`, BM = `#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`, GM = `vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`, KM = `vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`, fM = `float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`, WM = `#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`, DM = `#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`, VM = `#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`, xM = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`, wM = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`, FM = `#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`, TM = `#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`, NM = `#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`, JM = `#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`, ZM = `#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`, LM = `#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`, bM = `#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`, jM = `vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`, zM = `#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`, OM = `#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`, vM = `#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`, XM = `#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`, HM = "gl_FragColor = linearToOutputTexel( gl_FragColor );", PM = `vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`, _M = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`, $M = `#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`, tS = `#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`, eS = `#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`, iS = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`, nS = `#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`, sS = `#ifdef USE_FOG
	varying float vFogDepth;
#endif`, aS = `#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`, oS = `#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`, rS = `#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`, AS = `#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`, lS = `LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`, cS = `varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`, hS = `uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`, pS = `#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`, ES = `ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`, mS = `varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`, gS = `BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`, uS = `varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`, MS = `PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`, SS = `struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`, IS = `
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`, dS = `#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`, RS = `#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`, US = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`, CS = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`, kS = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`, yS = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`, QS = `#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`, YS = `#ifdef USE_MAP
	uniform sampler2D map;
#endif`, qS = `#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`, BS = `#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`, GS = `float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`, KS = `#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`, fS = `#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`, WS = `#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`, DS = `#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`, VS = `#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`, xS = `#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`, wS = `float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`, FS = `#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`, TS = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`, NS = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`, JS = `#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`, ZS = `#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`, LS = `#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`, bS = `#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`, jS = `#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`, zS = `#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`, OS = `#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`, vS = `vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`, XS = `#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`, HS = `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`, PS = `#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`, _S = `#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`, $S = `float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`, tI = `#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`, eI = `#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`, iI = `#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`, nI = `#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`, sI = `float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`, aI = `#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`, oI = `#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`, rI = `#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`, AI = `#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`, lI = `float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`, cI = `#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`, hI = `#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`, pI = `#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`, EI = `#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`, mI = `#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`, gI = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`, uI = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`, MI = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`, SI = `#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`, II = `varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`, dI = `uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, RI = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`, UI = `#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, CI = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`, kI = `uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, yI = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`, QI = `#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`, YI = `#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`, qI = `#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`, BI = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`, GI = `uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, KI = `uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`, fI = `uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`, WI = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`, DI = `uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, VI = `#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, xI = `#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, wI = `#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`, FI = `#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, TI = `#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`, NI = `#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`, JI = `#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, ZI = `#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, LI = `#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`, bI = `#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, jI = `#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, zI = `#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, OI = `uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`, vI = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`, XI = `#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, HI = `uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`, PI = `uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`, _I = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`, ee = { alphahash_fragment: dM, alphahash_pars_fragment: RM, alphamap_fragment: UM, alphamap_pars_fragment: CM, alphatest_fragment: kM, alphatest_pars_fragment: yM, aomap_fragment: QM, aomap_pars_fragment: YM, batching_pars_vertex: qM, batching_vertex: BM, begin_vertex: GM, beginnormal_vertex: KM, bsdfs: fM, iridescence_fragment: WM, bumpmap_pars_fragment: DM, clipping_planes_fragment: VM, clipping_planes_pars_fragment: xM, clipping_planes_pars_vertex: wM, clipping_planes_vertex: FM, color_fragment: TM, color_pars_fragment: NM, color_pars_vertex: JM, color_vertex: ZM, common: LM, cube_uv_reflection_fragment: bM, defaultnormal_vertex: jM, displacementmap_pars_vertex: zM, displacementmap_vertex: OM, emissivemap_fragment: vM, emissivemap_pars_fragment: XM, colorspace_fragment: HM, colorspace_pars_fragment: PM, envmap_fragment: _M, envmap_common_pars_fragment: $M, envmap_pars_fragment: tS, envmap_pars_vertex: eS, envmap_physical_pars_fragment: pS, envmap_vertex: iS, fog_vertex: nS, fog_pars_vertex: sS, fog_fragment: aS, fog_pars_fragment: oS, gradientmap_pars_fragment: rS, lightmap_pars_fragment: AS, lights_lambert_fragment: lS, lights_lambert_pars_fragment: cS, lights_pars_begin: hS, lights_toon_fragment: ES, lights_toon_pars_fragment: mS, lights_phong_fragment: gS, lights_phong_pars_fragment: uS, lights_physical_fragment: MS, lights_physical_pars_fragment: SS, lights_fragment_begin: IS, lights_fragment_maps: dS, lights_fragment_end: RS, logdepthbuf_fragment: US, logdepthbuf_pars_fragment: CS, logdepthbuf_pars_vertex: kS, logdepthbuf_vertex: yS, map_fragment: QS, map_pars_fragment: YS, map_particle_fragment: qS, map_particle_pars_fragment: BS, metalnessmap_fragment: GS, metalnessmap_pars_fragment: KS, morphinstance_vertex: fS, morphcolor_vertex: WS, morphnormal_vertex: DS, morphtarget_pars_vertex: VS, morphtarget_vertex: xS, normal_fragment_begin: wS, normal_fragment_maps: FS, normal_pars_fragment: TS, normal_pars_vertex: NS, normal_vertex: JS, normalmap_pars_fragment: ZS, clearcoat_normal_fragment_begin: LS, clearcoat_normal_fragment_maps: bS, clearcoat_pars_fragment: jS, iridescence_pars_fragment: zS, opaque_fragment: OS, packing: vS, premultiplied_alpha_fragment: XS, project_vertex: HS, dithering_fragment: PS, dithering_pars_fragment: _S, roughnessmap_fragment: $S, roughnessmap_pars_fragment: tI, shadowmap_pars_fragment: eI, shadowmap_pars_vertex: iI, shadowmap_vertex: nI, shadowmask_pars_fragment: sI, skinbase_vertex: aI, skinning_pars_vertex: oI, skinning_vertex: rI, skinnormal_vertex: AI, specularmap_fragment: lI, specularmap_pars_fragment: cI, tonemapping_fragment: hI, tonemapping_pars_fragment: pI, transmission_fragment: EI, transmission_pars_fragment: mI, uv_pars_fragment: gI, uv_pars_vertex: uI, uv_vertex: MI, worldpos_vertex: SI, background_vert: II, background_frag: dI, backgroundCube_vert: RI, backgroundCube_frag: UI, cube_vert: CI, cube_frag: kI, depth_vert: yI, depth_frag: QI, distanceRGBA_vert: YI, distanceRGBA_frag: qI, equirect_vert: BI, equirect_frag: GI, linedashed_vert: KI, linedashed_frag: fI, meshbasic_vert: WI, meshbasic_frag: DI, meshlambert_vert: VI, meshlambert_frag: xI, meshmatcap_vert: wI, meshmatcap_frag: FI, meshnormal_vert: TI, meshnormal_frag: NI, meshphong_vert: JI, meshphong_frag: ZI, meshphysical_vert: LI, meshphysical_frag: bI, meshtoon_vert: jI, meshtoon_frag: zI, points_vert: OI, points_frag: vI, shadow_vert: XI, shadow_frag: HI, sprite_vert: PI, sprite_frag: _I }, Qt = { common: { diffuse: { value: new Gt(16777215) }, opacity: { value: 1 }, map: { value: null }, mapTransform: { value: new $t() }, alphaMap: { value: null }, alphaMapTransform: { value: new $t() }, alphaTest: { value: 0 } }, specularmap: { specularMap: { value: null }, specularMapTransform: { value: new $t() } }, envmap: { envMap: { value: null }, envMapRotation: { value: new $t() }, flipEnvMap: { value: -1 }, reflectivity: { value: 1 }, ior: { value: 1.5 }, refractionRatio: { value: 0.98 } }, aomap: { aoMap: { value: null }, aoMapIntensity: { value: 1 }, aoMapTransform: { value: new $t() } }, lightmap: { lightMap: { value: null }, lightMapIntensity: { value: 1 }, lightMapTransform: { value: new $t() } }, bumpmap: { bumpMap: { value: null }, bumpMapTransform: { value: new $t() }, bumpScale: { value: 1 } }, normalmap: { normalMap: { value: null }, normalMapTransform: { value: new $t() }, normalScale: { value: new ut(1, 1) } }, displacementmap: { displacementMap: { value: null }, displacementMapTransform: { value: new $t() }, displacementScale: { value: 1 }, displacementBias: { value: 0 } }, emissivemap: { emissiveMap: { value: null }, emissiveMapTransform: { value: new $t() } }, metalnessmap: { metalnessMap: { value: null }, metalnessMapTransform: { value: new $t() } }, roughnessmap: { roughnessMap: { value: null }, roughnessMapTransform: { value: new $t() } }, gradientmap: { gradientMap: { value: null } }, fog: { fogDensity: { value: 25e-5 }, fogNear: { value: 1 }, fogFar: { value: 2e3 }, fogColor: { value: new Gt(16777215) } }, lights: { ambientLightColor: { value: [] }, lightProbe: { value: [] }, directionalLights: { value: [], properties: { direction: {}, color: {} } }, directionalLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} } }, directionalShadowMap: { value: [] }, directionalShadowMatrix: { value: [] }, spotLights: { value: [], properties: { color: {}, position: {}, direction: {}, distance: {}, coneCos: {}, penumbraCos: {}, decay: {} } }, spotLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {} } }, spotLightMap: { value: [] }, spotShadowMap: { value: [] }, spotLightMatrix: { value: [] }, pointLights: { value: [], properties: { color: {}, position: {}, decay: {}, distance: {} } }, pointLightShadows: { value: [], properties: { shadowIntensity: 1, shadowBias: {}, shadowNormalBias: {}, shadowRadius: {}, shadowMapSize: {}, shadowCameraNear: {}, shadowCameraFar: {} } }, pointShadowMap: { value: [] }, pointShadowMatrix: { value: [] }, hemisphereLights: { value: [], properties: { direction: {}, skyColor: {}, groundColor: {} } }, rectAreaLights: { value: [], properties: { color: {}, position: {}, width: {}, height: {} } }, ltc_1: { value: null }, ltc_2: { value: null } }, points: { diffuse: { value: new Gt(16777215) }, opacity: { value: 1 }, size: { value: 1 }, scale: { value: 1 }, map: { value: null }, alphaMap: { value: null }, alphaMapTransform: { value: new $t() }, alphaTest: { value: 0 }, uvTransform: { value: new $t() } }, sprite: { diffuse: { value: new Gt(16777215) }, opacity: { value: 1 }, center: { value: new ut(0.5, 0.5) }, rotation: { value: 0 }, map: { value: null }, mapTransform: { value: new $t() }, alphaMap: { value: null }, alphaMapTransform: { value: new $t() }, alphaTest: { value: 0 } } }, Sn = { basic: { uniforms: ni([Qt.common, Qt.specularmap, Qt.envmap, Qt.aomap, Qt.lightmap, Qt.fog]), vertexShader: ee.meshbasic_vert, fragmentShader: ee.meshbasic_frag }, lambert: { uniforms: ni([Qt.common, Qt.specularmap, Qt.envmap, Qt.aomap, Qt.lightmap, Qt.emissivemap, Qt.bumpmap, Qt.normalmap, Qt.displacementmap, Qt.fog, Qt.lights, { emissive: { value: new Gt(0) } }]), vertexShader: ee.meshlambert_vert, fragmentShader: ee.meshlambert_frag }, phong: { uniforms: ni([Qt.common, Qt.specularmap, Qt.envmap, Qt.aomap, Qt.lightmap, Qt.emissivemap, Qt.bumpmap, Qt.normalmap, Qt.displacementmap, Qt.fog, Qt.lights, { emissive: { value: new Gt(0) }, specular: { value: new Gt(1118481) }, shininess: { value: 30 } }]), vertexShader: ee.meshphong_vert, fragmentShader: ee.meshphong_frag }, standard: { uniforms: ni([Qt.common, Qt.envmap, Qt.aomap, Qt.lightmap, Qt.emissivemap, Qt.bumpmap, Qt.normalmap, Qt.displacementmap, Qt.roughnessmap, Qt.metalnessmap, Qt.fog, Qt.lights, { emissive: { value: new Gt(0) }, roughness: { value: 1 }, metalness: { value: 0 }, envMapIntensity: { value: 1 } }]), vertexShader: ee.meshphysical_vert, fragmentShader: ee.meshphysical_frag }, toon: { uniforms: ni([Qt.common, Qt.aomap, Qt.lightmap, Qt.emissivemap, Qt.bumpmap, Qt.normalmap, Qt.displacementmap, Qt.gradientmap, Qt.fog, Qt.lights, { emissive: { value: new Gt(0) } }]), vertexShader: ee.meshtoon_vert, fragmentShader: ee.meshtoon_frag }, matcap: { uniforms: ni([Qt.common, Qt.bumpmap, Qt.normalmap, Qt.displacementmap, Qt.fog, { matcap: { value: null } }]), vertexShader: ee.meshmatcap_vert, fragmentShader: ee.meshmatcap_frag }, points: { uniforms: ni([Qt.points, Qt.fog]), vertexShader: ee.points_vert, fragmentShader: ee.points_frag }, dashed: { uniforms: ni([Qt.common, Qt.fog, { scale: { value: 1 }, dashSize: { value: 1 }, totalSize: { value: 2 } }]), vertexShader: ee.linedashed_vert, fragmentShader: ee.linedashed_frag }, depth: { uniforms: ni([Qt.common, Qt.displacementmap]), vertexShader: ee.depth_vert, fragmentShader: ee.depth_frag }, normal: { uniforms: ni([Qt.common, Qt.bumpmap, Qt.normalmap, Qt.displacementmap, { opacity: { value: 1 } }]), vertexShader: ee.meshnormal_vert, fragmentShader: ee.meshnormal_frag }, sprite: { uniforms: ni([Qt.sprite, Qt.fog]), vertexShader: ee.sprite_vert, fragmentShader: ee.sprite_frag }, background: { uniforms: { uvTransform: { value: new $t() }, t2D: { value: null }, backgroundIntensity: { value: 1 } }, vertexShader: ee.background_vert, fragmentShader: ee.background_frag }, backgroundCube: { uniforms: { envMap: { value: null }, flipEnvMap: { value: -1 }, backgroundBlurriness: { value: 0 }, backgroundIntensity: { value: 1 }, backgroundRotation: { value: new $t() } }, vertexShader: ee.backgroundCube_vert, fragmentShader: ee.backgroundCube_frag }, cube: { uniforms: { tCube: { value: null }, tFlip: { value: -1 }, opacity: { value: 1 } }, vertexShader: ee.cube_vert, fragmentShader: ee.cube_frag }, equirect: { uniforms: { tEquirect: { value: null } }, vertexShader: ee.equirect_vert, fragmentShader: ee.equirect_frag }, distanceRGBA: { uniforms: ni([Qt.common, Qt.displacementmap, { referencePosition: { value: new D() }, nearDistance: { value: 1 }, farDistance: { value: 1e3 } }]), vertexShader: ee.distanceRGBA_vert, fragmentShader: ee.distanceRGBA_frag }, shadow: { uniforms: ni([Qt.lights, Qt.fog, { color: { value: new Gt(0) }, opacity: { value: 1 } }]), vertexShader: ee.shadow_vert, fragmentShader: ee.shadow_frag } };
  Sn.physical = { uniforms: ni([Sn.standard.uniforms, { clearcoat: { value: 0 }, clearcoatMap: { value: null }, clearcoatMapTransform: { value: new $t() }, clearcoatNormalMap: { value: null }, clearcoatNormalMapTransform: { value: new $t() }, clearcoatNormalScale: { value: new ut(1, 1) }, clearcoatRoughness: { value: 0 }, clearcoatRoughnessMap: { value: null }, clearcoatRoughnessMapTransform: { value: new $t() }, dispersion: { value: 0 }, iridescence: { value: 0 }, iridescenceMap: { value: null }, iridescenceMapTransform: { value: new $t() }, iridescenceIOR: { value: 1.3 }, iridescenceThicknessMinimum: { value: 100 }, iridescenceThicknessMaximum: { value: 400 }, iridescenceThicknessMap: { value: null }, iridescenceThicknessMapTransform: { value: new $t() }, sheen: { value: 0 }, sheenColor: { value: new Gt(0) }, sheenColorMap: { value: null }, sheenColorMapTransform: { value: new $t() }, sheenRoughness: { value: 1 }, sheenRoughnessMap: { value: null }, sheenRoughnessMapTransform: { value: new $t() }, transmission: { value: 0 }, transmissionMap: { value: null }, transmissionMapTransform: { value: new $t() }, transmissionSamplerSize: { value: new ut() }, transmissionSamplerMap: { value: null }, thickness: { value: 0 }, thicknessMap: { value: null }, thicknessMapTransform: { value: new $t() }, attenuationDistance: { value: 0 }, attenuationColor: { value: new Gt(0) }, specularColor: { value: new Gt(1, 1, 1) }, specularColorMap: { value: null }, specularColorMapTransform: { value: new $t() }, specularIntensity: { value: 1 }, specularIntensityMap: { value: null }, specularIntensityMapTransform: { value: new $t() }, anisotropyVector: { value: new ut() }, anisotropyMap: { value: null }, anisotropyMapTransform: { value: new $t() } }]), vertexShader: ee.meshphysical_vert, fragmentShader: ee.meshphysical_frag };
  var Cl = { r: 0, b: 0, g: 0 }, bs = new Ai(), $I = new Ht();
  function td(n, t, e, i, s, a, o) {
    let r = new Gt(0), A = a === true ? 0 : 1, l, c, h = null, p = 0, E = null;
    function u(I) {
      let S = I.isScene === true ? I.background : null;
      return S && S.isTexture && (S = (I.backgroundBlurriness > 0 ? e : t).get(S)), S;
    }
    function M(I) {
      let S = false, C = u(I);
      C === null ? m(r, A) : C && C.isColor && (m(C, 1), S = true);
      let Q = n.xr.getEnvironmentBlendMode();
      Q === "additive" ? i.buffers.color.setClear(0, 0, 0, 1, o) : Q === "alpha-blend" && i.buffers.color.setClear(0, 0, 0, 0, o), (n.autoClear || S) && (i.buffers.depth.setTest(true), i.buffers.depth.setMask(true), i.buffers.color.setMask(true), n.clear(n.autoClearColor, n.autoClearDepth, n.autoClearStencil));
    }
    function g(I, S) {
      let C = u(S);
      C && (C.isCubeTexture || C.mapping === ir) ? (c === void 0 && (c = new Se(new ei(1, 1, 1), new gi({ name: "BackgroundCubeMaterial", uniforms: Ls(Sn.backgroundCube.uniforms), vertexShader: Sn.backgroundCube.vertexShader, fragmentShader: Sn.backgroundCube.fragmentShader, side: Xe, depthTest: false, depthWrite: false, fog: false, allowOverride: false })), c.geometry.deleteAttribute("normal"), c.geometry.deleteAttribute("uv"), c.onBeforeRender = function(Q, B, q) {
        this.matrixWorld.copyPosition(q.matrixWorld);
      }, Object.defineProperty(c.material, "envMap", { get: function() {
        return this.uniforms.envMap.value;
      } }), s.update(c)), bs.copy(S.backgroundRotation), bs.x *= -1, bs.y *= -1, bs.z *= -1, C.isCubeTexture && C.isRenderTargetTexture === false && (bs.y *= -1, bs.z *= -1), c.material.uniforms.envMap.value = C, c.material.uniforms.flipEnvMap.value = C.isCubeTexture && C.isRenderTargetTexture === false ? -1 : 1, c.material.uniforms.backgroundBlurriness.value = S.backgroundBlurriness, c.material.uniforms.backgroundIntensity.value = S.backgroundIntensity, c.material.uniforms.backgroundRotation.value.setFromMatrix4($I.makeRotationFromEuler(bs)), c.material.toneMapped = Ae.getTransfer(C.colorSpace) !== ue, (h !== C || p !== C.version || E !== n.toneMapping) && (c.material.needsUpdate = true, h = C, p = C.version, E = n.toneMapping), c.layers.enableAll(), I.unshift(c, c.geometry, c.material, 0, 0, null)) : C && C.isTexture && (l === void 0 && (l = new Se(new wn(2, 2), new gi({ name: "BackgroundMaterial", uniforms: Ls(Sn.background.uniforms), vertexShader: Sn.background.vertexShader, fragmentShader: Sn.background.fragmentShader, side: vi, depthTest: false, depthWrite: false, fog: false, allowOverride: false })), l.geometry.deleteAttribute("normal"), Object.defineProperty(l.material, "map", { get: function() {
        return this.uniforms.t2D.value;
      } }), s.update(l)), l.material.uniforms.t2D.value = C, l.material.uniforms.backgroundIntensity.value = S.backgroundIntensity, l.material.toneMapped = Ae.getTransfer(C.colorSpace) !== ue, C.matrixAutoUpdate === true && C.updateMatrix(), l.material.uniforms.uvTransform.value.copy(C.matrix), (h !== C || p !== C.version || E !== n.toneMapping) && (l.material.needsUpdate = true, h = C, p = C.version, E = n.toneMapping), l.layers.enableAll(), I.unshift(l, l.geometry, l.material, 0, 0, null));
    }
    function m(I, S) {
      I.getRGB(Cl, ah(n)), i.buffers.color.setClear(Cl.r, Cl.g, Cl.b, S, o);
    }
    function d() {
      c !== void 0 && (c.geometry.dispose(), c.material.dispose(), c = void 0), l !== void 0 && (l.geometry.dispose(), l.material.dispose(), l = void 0);
    }
    return { getClearColor: function() {
      return r;
    }, setClearColor: function(I, S = 1) {
      r.set(I), A = S, m(r, A);
    }, getClearAlpha: function() {
      return A;
    }, setClearAlpha: function(I) {
      A = I, m(r, A);
    }, render: M, addToRenderList: g, dispose: d };
  }
  function ed(n, t) {
    let e = n.getParameter(n.MAX_VERTEX_ATTRIBS), i = {}, s = p(null), a = s, o = false;
    function r(R, k, y, V, w) {
      let T = false, N = h(V, y, k);
      a !== N && (a = N, l(a.object)), T = E(R, V, y, w), T && u(R, V, y, w), w !== null && t.update(w, n.ELEMENT_ARRAY_BUFFER), (T || o) && (o = false, S(R, k, y, V), w !== null && n.bindBuffer(n.ELEMENT_ARRAY_BUFFER, t.get(w).buffer));
    }
    function A() {
      return n.createVertexArray();
    }
    function l(R) {
      return n.bindVertexArray(R);
    }
    function c(R) {
      return n.deleteVertexArray(R);
    }
    function h(R, k, y) {
      let V = y.wireframe === true, w = i[R.id];
      w === void 0 && (w = {}, i[R.id] = w);
      let T = w[k.id];
      T === void 0 && (T = {}, w[k.id] = T);
      let N = T[V];
      return N === void 0 && (N = p(A()), T[V] = N), N;
    }
    function p(R) {
      let k = [], y = [], V = [];
      for (let w = 0; w < e; w++) k[w] = 0, y[w] = 0, V[w] = 0;
      return { geometry: null, program: null, wireframe: false, newAttributes: k, enabledAttributes: y, attributeDivisors: V, object: R, attributes: {}, index: null };
    }
    function E(R, k, y, V) {
      let w = a.attributes, T = k.attributes, N = 0, W = y.getAttributes();
      for (let b in W) if (W[b].location >= 0) {
        let J = w[b], _ = T[b];
        if (_ === void 0 && (b === "instanceMatrix" && R.instanceMatrix && (_ = R.instanceMatrix), b === "instanceColor" && R.instanceColor && (_ = R.instanceColor)), J === void 0 || J.attribute !== _ || _ && J.data !== _.data) return true;
        N++;
      }
      return a.attributesNum !== N || a.index !== V;
    }
    function u(R, k, y, V) {
      let w = {}, T = k.attributes, N = 0, W = y.getAttributes();
      for (let b in W) if (W[b].location >= 0) {
        let J = T[b];
        J === void 0 && (b === "instanceMatrix" && R.instanceMatrix && (J = R.instanceMatrix), b === "instanceColor" && R.instanceColor && (J = R.instanceColor));
        let _ = {};
        _.attribute = J, J && J.data && (_.data = J.data), w[b] = _, N++;
      }
      a.attributes = w, a.attributesNum = N, a.index = V;
    }
    function M() {
      let R = a.newAttributes;
      for (let k = 0, y = R.length; k < y; k++) R[k] = 0;
    }
    function g(R) {
      m(R, 0);
    }
    function m(R, k) {
      let y = a.newAttributes, V = a.enabledAttributes, w = a.attributeDivisors;
      y[R] = 1, V[R] === 0 && (n.enableVertexAttribArray(R), V[R] = 1), w[R] !== k && (n.vertexAttribDivisor(R, k), w[R] = k);
    }
    function d() {
      let R = a.newAttributes, k = a.enabledAttributes;
      for (let y = 0, V = k.length; y < V; y++) k[y] !== R[y] && (n.disableVertexAttribArray(y), k[y] = 0);
    }
    function I(R, k, y, V, w, T, N) {
      N === true ? n.vertexAttribIPointer(R, k, y, w, T) : n.vertexAttribPointer(R, k, y, V, w, T);
    }
    function S(R, k, y, V) {
      M();
      let w = V.attributes, T = y.getAttributes(), N = k.defaultAttributeValues;
      for (let W in T) {
        let b = T[W];
        if (b.location >= 0) {
          let X = w[W];
          if (X === void 0 && (W === "instanceMatrix" && R.instanceMatrix && (X = R.instanceMatrix), W === "instanceColor" && R.instanceColor && (X = R.instanceColor)), X !== void 0) {
            let J = X.normalized, _ = X.itemSize, H = t.get(X);
            if (H === void 0) continue;
            let Rt = H.buffer, ct = H.type, mt = H.bytesPerElement, O = ct === n.INT || ct === n.UNSIGNED_INT || X.gpuType === ZA;
            if (X.isInterleavedBufferAttribute) {
              let lt = X.data, Ct = lt.stride, v = X.offset;
              if (lt.isInstancedInterleavedBuffer) {
                for (let P = 0; P < b.locationSize; P++) m(b.location + P, lt.meshPerAttribute);
                R.isInstancedMesh !== true && V._maxInstanceCount === void 0 && (V._maxInstanceCount = lt.meshPerAttribute * lt.count);
              } else for (let P = 0; P < b.locationSize; P++) g(b.location + P);
              n.bindBuffer(n.ARRAY_BUFFER, Rt);
              for (let P = 0; P < b.locationSize; P++) I(b.location + P, _ / b.locationSize, ct, J, Ct * mt, (v + _ / b.locationSize * P) * mt, O);
            } else {
              if (X.isInstancedBufferAttribute) {
                for (let lt = 0; lt < b.locationSize; lt++) m(b.location + lt, X.meshPerAttribute);
                R.isInstancedMesh !== true && V._maxInstanceCount === void 0 && (V._maxInstanceCount = X.meshPerAttribute * X.count);
              } else for (let lt = 0; lt < b.locationSize; lt++) g(b.location + lt);
              n.bindBuffer(n.ARRAY_BUFFER, Rt);
              for (let lt = 0; lt < b.locationSize; lt++) I(b.location + lt, _ / b.locationSize, ct, J, _ * mt, _ / b.locationSize * lt * mt, O);
            }
          } else if (N !== void 0) {
            let J = N[W];
            if (J !== void 0) switch (J.length) {
              case 2:
                n.vertexAttrib2fv(b.location, J);
                break;
              case 3:
                n.vertexAttrib3fv(b.location, J);
                break;
              case 4:
                n.vertexAttrib4fv(b.location, J);
                break;
              default:
                n.vertexAttrib1fv(b.location, J);
            }
          }
        }
      }
      d();
    }
    function C() {
      q();
      for (let R in i) {
        let k = i[R];
        for (let y in k) {
          let V = k[y];
          for (let w in V) c(V[w].object), delete V[w];
          delete k[y];
        }
        delete i[R];
      }
    }
    function Q(R) {
      if (i[R.id] === void 0) return;
      let k = i[R.id];
      for (let y in k) {
        let V = k[y];
        for (let w in V) c(V[w].object), delete V[w];
        delete k[y];
      }
      delete i[R.id];
    }
    function B(R) {
      for (let k in i) {
        let y = i[k];
        if (y[R.id] === void 0) continue;
        let V = y[R.id];
        for (let w in V) c(V[w].object), delete V[w];
        delete y[R.id];
      }
    }
    function q() {
      U(), o = true, a !== s && (a = s, l(a.object));
    }
    function U() {
      s.geometry = null, s.program = null, s.wireframe = false;
    }
    return { setup: r, reset: q, resetDefaultState: U, dispose: C, releaseStatesOfGeometry: Q, releaseStatesOfProgram: B, initAttributes: M, enableAttribute: g, disableUnusedAttributes: d };
  }
  function id(n, t, e) {
    let i;
    function s(l) {
      i = l;
    }
    function a(l, c) {
      n.drawArrays(i, l, c), e.update(c, i, 1);
    }
    function o(l, c, h) {
      h !== 0 && (n.drawArraysInstanced(i, l, c, h), e.update(c, i, h));
    }
    function r(l, c, h) {
      if (h === 0) return;
      t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i, l, 0, c, 0, h);
      let E = 0;
      for (let u = 0; u < h; u++) E += c[u];
      e.update(E, i, 1);
    }
    function A(l, c, h, p) {
      if (h === 0) return;
      let E = t.get("WEBGL_multi_draw");
      if (E === null) for (let u = 0; u < l.length; u++) o(l[u], c[u], p[u]);
      else {
        E.multiDrawArraysInstancedWEBGL(i, l, 0, c, 0, p, 0, h);
        let u = 0;
        for (let M = 0; M < h; M++) u += c[M] * p[M];
        e.update(u, i, 1);
      }
    }
    this.setMode = s, this.render = a, this.renderInstances = o, this.renderMultiDraw = r, this.renderMultiDrawInstances = A;
  }
  function nd(n, t, e, i) {
    let s;
    function a() {
      if (s !== void 0) return s;
      if (t.has("EXT_texture_filter_anisotropic") === true) {
        let B = t.get("EXT_texture_filter_anisotropic");
        s = n.getParameter(B.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      } else s = 0;
      return s;
    }
    function o(B) {
      return !(B !== qi && i.convert(B) !== n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT));
    }
    function r(B) {
      let q = B === Na && (t.has("EXT_color_buffer_half_float") || t.has("EXT_color_buffer_float"));
      return !(B !== en && i.convert(B) !== n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE) && B !== xi && !q);
    }
    function A(B) {
      if (B === "highp") {
        if (n.getShaderPrecisionFormat(n.VERTEX_SHADER, n.HIGH_FLOAT).precision > 0 && n.getShaderPrecisionFormat(n.FRAGMENT_SHADER, n.HIGH_FLOAT).precision > 0) return "highp";
        B = "mediump";
      }
      return B === "mediump" && n.getShaderPrecisionFormat(n.VERTEX_SHADER, n.MEDIUM_FLOAT).precision > 0 && n.getShaderPrecisionFormat(n.FRAGMENT_SHADER, n.MEDIUM_FLOAT).precision > 0 ? "mediump" : "lowp";
    }
    let l = e.precision !== void 0 ? e.precision : "highp", c = A(l);
    c !== l && (console.warn("THREE.WebGLRenderer:", l, "not supported, using", c, "instead."), l = c);
    let h = e.logarithmicDepthBuffer === true, p = e.reversedDepthBuffer === true && t.has("EXT_clip_control"), E = n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS), u = n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS), M = n.getParameter(n.MAX_TEXTURE_SIZE), g = n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE), m = n.getParameter(n.MAX_VERTEX_ATTRIBS), d = n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS), I = n.getParameter(n.MAX_VARYING_VECTORS), S = n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS), C = u > 0, Q = n.getParameter(n.MAX_SAMPLES);
    return { isWebGL2: true, getMaxAnisotropy: a, getMaxPrecision: A, textureFormatReadable: o, textureTypeReadable: r, precision: l, logarithmicDepthBuffer: h, reversedDepthBuffer: p, maxTextures: E, maxVertexTextures: u, maxTextureSize: M, maxCubemapSize: g, maxAttributes: m, maxVertexUniforms: d, maxVaryings: I, maxFragmentUniforms: S, vertexTextures: C, maxSamples: Q };
  }
  function sd(n) {
    let t = this, e = null, i = 0, s = false, a = false, o = new An(), r = new $t(), A = { value: null, needsUpdate: false };
    this.uniform = A, this.numPlanes = 0, this.numIntersection = 0, this.init = function(h, p) {
      let E = h.length !== 0 || p || i !== 0 || s;
      return s = p, i = h.length, E;
    }, this.beginShadows = function() {
      a = true, c(null);
    }, this.endShadows = function() {
      a = false;
    }, this.setGlobalState = function(h, p) {
      e = c(h, p, 0);
    }, this.setState = function(h, p, E) {
      let u = h.clippingPlanes, M = h.clipIntersection, g = h.clipShadows, m = n.get(h);
      if (!s || u === null || u.length === 0 || a && !g) a ? c(null) : l();
      else {
        let d = a ? 0 : i, I = d * 4, S = m.clippingState || null;
        A.value = S, S = c(u, p, I, E);
        for (let C = 0; C !== I; ++C) S[C] = e[C];
        m.clippingState = S, this.numIntersection = M ? this.numPlanes : 0, this.numPlanes += d;
      }
    };
    function l() {
      A.value !== e && (A.value = e, A.needsUpdate = i > 0), t.numPlanes = i, t.numIntersection = 0;
    }
    function c(h, p, E, u) {
      let M = h !== null ? h.length : 0, g = null;
      if (M !== 0) {
        if (g = A.value, u !== true || g === null) {
          let m = E + M * 4, d = p.matrixWorldInverse;
          r.getNormalMatrix(d), (g === null || g.length < m) && (g = new Float32Array(m));
          for (let I = 0, S = E; I !== M; ++I, S += 4) o.copy(h[I]).applyMatrix4(d, r), o.normal.toArray(g, S), g[S + 3] = o.constant;
        }
        A.value = g, A.needsUpdate = true;
      }
      return t.numPlanes = M, t.numIntersection = 0, g;
    }
  }
  function ad(n) {
    let t = /* @__PURE__ */ new WeakMap();
    function e(o, r) {
      return r === TA ? o.mapping = Ns : r === NA && (o.mapping = Js), o;
    }
    function i(o) {
      if (o && o.isTexture) {
        let r = o.mapping;
        if (r === TA || r === NA) if (t.has(o)) {
          let A = t.get(o).texture;
          return e(A, o.mapping);
        } else {
          let A = o.image;
          if (A && A.height > 0) {
            let l = new EA(A.height);
            return l.fromEquirectangularTexture(n, o), t.set(o, l), o.addEventListener("dispose", s), e(l.texture, o.mapping);
          } else return null;
        }
      }
      return o;
    }
    function s(o) {
      let r = o.target;
      r.removeEventListener("dispose", s);
      let A = t.get(r);
      A !== void 0 && (t.delete(r), A.dispose());
    }
    function a() {
      t = /* @__PURE__ */ new WeakMap();
    }
    return { get: i, dispose: a };
  }
  var za = 4, Sm = [0.125, 0.215, 0.35, 0.446, 0.526, 0.582], Os = 20, ch = new Ts(), Im = new Gt(), hh = null, ph = 0, Eh = 0, mh = false, zs = (1 + Math.sqrt(5)) / 2, ja = 1 / zs, dm = [new D(-zs, ja, 0), new D(zs, ja, 0), new D(-ja, 0, zs), new D(ja, 0, zs), new D(0, zs, -ja), new D(0, zs, ja), new D(-1, 1, -1), new D(1, 1, -1), new D(-1, 1, 1), new D(1, 1, 1)], od = new D(), Ql = class {
    constructor(t) {
      this._renderer = t, this._pingPongRenderTarget = null, this._lodMax = 0, this._cubeSize = 0, this._lodPlanes = [], this._sizeLods = [], this._sigmas = [], this._blurMaterial = null, this._cubemapMaterial = null, this._equirectMaterial = null, this._compileMaterial(this._blurMaterial);
    }
    fromScene(t, e = 0, i = 0.1, s = 100, a = {}) {
      let { size: o = 256, position: r = od } = a;
      hh = this._renderer.getRenderTarget(), ph = this._renderer.getActiveCubeFace(), Eh = this._renderer.getActiveMipmapLevel(), mh = this._renderer.xr.enabled, this._renderer.xr.enabled = false, this._setSize(o);
      let A = this._allocateTargets();
      return A.depthBuffer = true, this._sceneToCubeUV(t, i, s, A, r), e > 0 && this._blur(A, 0, 0, e), this._applyPMREM(A), this._cleanup(A), A;
    }
    fromEquirectangular(t, e = null) {
      return this._fromTexture(t, e);
    }
    fromCubemap(t, e = null) {
      return this._fromTexture(t, e);
    }
    compileCubemapShader() {
      this._cubemapMaterial === null && (this._cubemapMaterial = Cm(), this._compileMaterial(this._cubemapMaterial));
    }
    compileEquirectangularShader() {
      this._equirectMaterial === null && (this._equirectMaterial = Um(), this._compileMaterial(this._equirectMaterial));
    }
    dispose() {
      this._dispose(), this._cubemapMaterial !== null && this._cubemapMaterial.dispose(), this._equirectMaterial !== null && this._equirectMaterial.dispose();
    }
    _setSize(t) {
      this._lodMax = Math.floor(Math.log2(t)), this._cubeSize = Math.pow(2, this._lodMax);
    }
    _dispose() {
      this._blurMaterial !== null && this._blurMaterial.dispose(), this._pingPongRenderTarget !== null && this._pingPongRenderTarget.dispose();
      for (let t = 0; t < this._lodPlanes.length; t++) this._lodPlanes[t].dispose();
    }
    _cleanup(t) {
      this._renderer.setRenderTarget(hh, ph, Eh), this._renderer.xr.enabled = mh, t.scissorTest = false, kl(t, 0, 0, t.width, t.height);
    }
    _fromTexture(t, e) {
      t.mapping === Ns || t.mapping === Js ? this._setSize(t.image.length === 0 ? 16 : t.image[0].width || t.image[0].image.width) : this._setSize(t.image.width / 4), hh = this._renderer.getRenderTarget(), ph = this._renderer.getActiveCubeFace(), Eh = this._renderer.getActiveMipmapLevel(), mh = this._renderer.xr.enabled, this._renderer.xr.enabled = false;
      let i = e || this._allocateTargets();
      return this._textureToCubeUV(t, i), this._applyPMREM(i), this._cleanup(i), i;
    }
    _allocateTargets() {
      let t = 3 * Math.max(this._cubeSize, 112), e = 4 * this._cubeSize, i = { magFilter: ze, minFilter: ze, generateMipmaps: false, type: Na, format: qi, colorSpace: Oe, depthBuffer: false }, s = Rm(t, e, i);
      if (this._pingPongRenderTarget === null || this._pingPongRenderTarget.width !== t || this._pingPongRenderTarget.height !== e) {
        this._pingPongRenderTarget !== null && this._dispose(), this._pingPongRenderTarget = Rm(t, e, i);
        let { _lodMax: a } = this;
        ({ sizeLods: this._sizeLods, lodPlanes: this._lodPlanes, sigmas: this._sigmas } = rd(a)), this._blurMaterial = Ad(a, t, e);
      }
      return s;
    }
    _compileMaterial(t) {
      let e = new Se(this._lodPlanes[0], t);
      this._renderer.compile(e, ch);
    }
    _sceneToCubeUV(t, e, i, s, a) {
      let A = new we(90, 1, e, i), l = [1, -1, 1, 1, 1, 1], c = [1, 1, 1, -1, -1, -1], h = this._renderer, p = h.autoClear, E = h.toneMapping;
      h.getClearColor(Im), h.toneMapping = Ln, h.autoClear = false, h.state.buffers.depth.getReversed() && (h.setRenderTarget(s), h.clearDepth(), h.setRenderTarget(null));
      let M = new Ve({ name: "PMREM.Background", side: Xe, depthWrite: false, depthTest: false }), g = new Se(new ei(), M), m = false, d = t.background;
      d ? d.isColor && (M.color.copy(d), t.background = null, m = true) : (M.color.copy(Im), m = true);
      for (let I = 0; I < 6; I++) {
        let S = I % 3;
        S === 0 ? (A.up.set(0, l[I], 0), A.position.set(a.x, a.y, a.z), A.lookAt(a.x + c[I], a.y, a.z)) : S === 1 ? (A.up.set(0, 0, l[I]), A.position.set(a.x, a.y, a.z), A.lookAt(a.x, a.y + c[I], a.z)) : (A.up.set(0, l[I], 0), A.position.set(a.x, a.y, a.z), A.lookAt(a.x, a.y, a.z + c[I]));
        let C = this._cubeSize;
        kl(s, S * C, I > 2 ? C : 0, C, C), h.setRenderTarget(s), m && h.render(g, A), h.render(t, A);
      }
      g.geometry.dispose(), g.material.dispose(), h.toneMapping = E, h.autoClear = p, t.background = d;
    }
    _textureToCubeUV(t, e) {
      let i = this._renderer, s = t.mapping === Ns || t.mapping === Js;
      s ? (this._cubemapMaterial === null && (this._cubemapMaterial = Cm()), this._cubemapMaterial.uniforms.flipEnvMap.value = t.isRenderTargetTexture === false ? -1 : 1) : this._equirectMaterial === null && (this._equirectMaterial = Um());
      let a = s ? this._cubemapMaterial : this._equirectMaterial, o = new Se(this._lodPlanes[0], a), r = a.uniforms;
      r.envMap.value = t;
      let A = this._cubeSize;
      kl(e, 0, 0, 3 * A, 2 * A), i.setRenderTarget(e), i.render(o, ch);
    }
    _applyPMREM(t) {
      let e = this._renderer, i = e.autoClear;
      e.autoClear = false;
      let s = this._lodPlanes.length;
      for (let a = 1; a < s; a++) {
        let o = Math.sqrt(this._sigmas[a] * this._sigmas[a] - this._sigmas[a - 1] * this._sigmas[a - 1]), r = dm[(s - a - 1) % dm.length];
        this._blur(t, a - 1, a, o, r);
      }
      e.autoClear = i;
    }
    _blur(t, e, i, s, a) {
      let o = this._pingPongRenderTarget;
      this._halfBlur(t, o, e, i, s, "latitudinal", a), this._halfBlur(o, t, i, i, s, "longitudinal", a);
    }
    _halfBlur(t, e, i, s, a, o, r) {
      let A = this._renderer, l = this._blurMaterial;
      o !== "latitudinal" && o !== "longitudinal" && console.error("blur direction must be either latitudinal or longitudinal!");
      let c = 3, h = new Se(this._lodPlanes[s], l), p = l.uniforms, E = this._sizeLods[i] - 1, u = isFinite(a) ? Math.PI / (2 * E) : 2 * Math.PI / (2 * Os - 1), M = a / u, g = isFinite(a) ? 1 + Math.floor(c * M) : Os;
      g > Os && console.warn(`sigmaRadians, ${a}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Os}`);
      let m = [], d = 0;
      for (let B = 0; B < Os; ++B) {
        let q = B / M, U = Math.exp(-q * q / 2);
        m.push(U), B === 0 ? d += U : B < g && (d += 2 * U);
      }
      for (let B = 0; B < m.length; B++) m[B] = m[B] / d;
      p.envMap.value = t.texture, p.samples.value = g, p.weights.value = m, p.latitudinal.value = o === "latitudinal", r && (p.poleAxis.value = r);
      let { _lodMax: I } = this;
      p.dTheta.value = u, p.mipInt.value = I - i;
      let S = this._sizeLods[s], C = 3 * S * (s > I - za ? s - I + za : 0), Q = 4 * (this._cubeSize - S);
      kl(e, C, Q, 3 * S, 2 * S), A.setRenderTarget(e), A.render(h, ch);
    }
  };
  function rd(n) {
    let t = [], e = [], i = [], s = n, a = n - za + 1 + Sm.length;
    for (let o = 0; o < a; o++) {
      let r = Math.pow(2, s);
      e.push(r);
      let A = 1 / r;
      o > n - za ? A = Sm[o - n + za - 1] : o === 0 && (A = 0), i.push(A);
      let l = 1 / (r - 2), c = -l, h = 1 + l, p = [c, c, h, c, h, h, c, c, h, h, c, h], E = 6, u = 6, M = 3, g = 2, m = 1, d = new Float32Array(M * u * E), I = new Float32Array(g * u * E), S = new Float32Array(m * u * E);
      for (let Q = 0; Q < E; Q++) {
        let B = Q % 3 * 2 / 3 - 1, q = Q > 2 ? 0 : -1, U = [B, q, 0, B + 2 / 3, q, 0, B + 2 / 3, q + 1, 0, B, q, 0, B + 2 / 3, q + 1, 0, B, q + 1, 0];
        d.set(U, M * u * Q), I.set(p, g * u * Q);
        let R = [Q, Q, Q, Q, Q, Q];
        S.set(R, m * u * Q);
      }
      let C = new ye();
      C.setAttribute("position", new Fe(d, M)), C.setAttribute("uv", new Fe(I, g)), C.setAttribute("faceIndex", new Fe(S, m)), t.push(C), s > za && s--;
    }
    return { lodPlanes: t, sizeLods: e, sigmas: i };
  }
  function Rm(n, t, e) {
    let i = new En(n, t, e);
    return i.texture.mapping = ir, i.texture.name = "PMREM.cubeUv", i.scissorTest = true, i;
  }
  function kl(n, t, e, i, s) {
    n.viewport.set(t, e, i, s), n.scissor.set(t, e, i, s);
  }
  function Ad(n, t, e) {
    let i = new Float32Array(Os), s = new D(0, 1, 0);
    return new gi({ name: "SphericalGaussianBlur", defines: { n: Os, CUBEUV_TEXEL_WIDTH: 1 / t, CUBEUV_TEXEL_HEIGHT: 1 / e, CUBEUV_MAX_MIP: `${n}.0` }, uniforms: { envMap: { value: null }, samples: { value: 1 }, weights: { value: i }, latitudinal: { value: false }, dTheta: { value: 0 }, mipInt: { value: 0 }, poleAxis: { value: s } }, vertexShader: kh(), fragmentShader: `

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`, blending: Zn, depthTest: false, depthWrite: false });
  }
  function Um() {
    return new gi({ name: "EquirectangularToCubeUV", uniforms: { envMap: { value: null } }, vertexShader: kh(), fragmentShader: `

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`, blending: Zn, depthTest: false, depthWrite: false });
  }
  function Cm() {
    return new gi({ name: "CubemapToCubeUV", uniforms: { envMap: { value: null }, flipEnvMap: { value: -1 } }, vertexShader: kh(), fragmentShader: `

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`, blending: Zn, depthTest: false, depthWrite: false });
  }
  function kh() {
    return `

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`;
  }
  function ld(n) {
    let t = /* @__PURE__ */ new WeakMap(), e = null;
    function i(r) {
      if (r && r.isTexture) {
        let A = r.mapping, l = A === TA || A === NA, c = A === Ns || A === Js;
        if (l || c) {
          let h = t.get(r), p = h !== void 0 ? h.texture.pmremVersion : 0;
          if (r.isRenderTargetTexture && r.pmremVersion !== p) return e === null && (e = new Ql(n)), h = l ? e.fromEquirectangular(r, h) : e.fromCubemap(r, h), h.texture.pmremVersion = r.pmremVersion, t.set(r, h), h.texture;
          if (h !== void 0) return h.texture;
          {
            let E = r.image;
            return l && E && E.height > 0 || c && E && s(E) ? (e === null && (e = new Ql(n)), h = l ? e.fromEquirectangular(r) : e.fromCubemap(r), h.texture.pmremVersion = r.pmremVersion, t.set(r, h), r.addEventListener("dispose", a), h.texture) : null;
          }
        }
      }
      return r;
    }
    function s(r) {
      let A = 0, l = 6;
      for (let c = 0; c < l; c++) r[c] !== void 0 && A++;
      return A === l;
    }
    function a(r) {
      let A = r.target;
      A.removeEventListener("dispose", a);
      let l = t.get(A);
      l !== void 0 && (t.delete(A), l.dispose());
    }
    function o() {
      t = /* @__PURE__ */ new WeakMap(), e !== null && (e.dispose(), e = null);
    }
    return { get: i, dispose: o };
  }
  function cd(n) {
    let t = {};
    function e(i) {
      if (t[i] !== void 0) return t[i];
      let s;
      switch (i) {
        case "WEBGL_depth_texture":
          s = n.getExtension("WEBGL_depth_texture") || n.getExtension("MOZ_WEBGL_depth_texture") || n.getExtension("WEBKIT_WEBGL_depth_texture");
          break;
        case "EXT_texture_filter_anisotropic":
          s = n.getExtension("EXT_texture_filter_anisotropic") || n.getExtension("MOZ_EXT_texture_filter_anisotropic") || n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
          break;
        case "WEBGL_compressed_texture_s3tc":
          s = n.getExtension("WEBGL_compressed_texture_s3tc") || n.getExtension("MOZ_WEBGL_compressed_texture_s3tc") || n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");
          break;
        case "WEBGL_compressed_texture_pvrtc":
          s = n.getExtension("WEBGL_compressed_texture_pvrtc") || n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");
          break;
        default:
          s = n.getExtension(i);
      }
      return t[i] = s, s;
    }
    return { has: function(i) {
      return e(i) !== null;
    }, init: function() {
      e("EXT_color_buffer_float"), e("WEBGL_clip_cull_distance"), e("OES_texture_float_linear"), e("EXT_color_buffer_half_float"), e("WEBGL_multisampled_render_to_texture"), e("WEBGL_render_shared_exponent");
    }, get: function(i) {
      let s = e(i);
      return s === null && ya("THREE.WebGLRenderer: " + i + " extension not supported."), s;
    } };
  }
  function hd(n, t, e, i) {
    let s = {}, a = /* @__PURE__ */ new WeakMap();
    function o(h) {
      let p = h.target;
      p.index !== null && t.remove(p.index);
      for (let u in p.attributes) t.remove(p.attributes[u]);
      p.removeEventListener("dispose", o), delete s[p.id];
      let E = a.get(p);
      E && (t.remove(E), a.delete(p)), i.releaseStatesOfGeometry(p), p.isInstancedBufferGeometry === true && delete p._maxInstanceCount, e.memory.geometries--;
    }
    function r(h, p) {
      return s[p.id] === true || (p.addEventListener("dispose", o), s[p.id] = true, e.memory.geometries++), p;
    }
    function A(h) {
      let p = h.attributes;
      for (let E in p) t.update(p[E], n.ARRAY_BUFFER);
    }
    function l(h) {
      let p = [], E = h.index, u = h.attributes.position, M = 0;
      if (E !== null) {
        let d = E.array;
        M = E.version;
        for (let I = 0, S = d.length; I < S; I += 3) {
          let C = d[I + 0], Q = d[I + 1], B = d[I + 2];
          p.push(C, Q, Q, B, B, C);
        }
      } else if (u !== void 0) {
        let d = u.array;
        M = u.version;
        for (let I = 0, S = d.length / 3 - 1; I < S; I += 3) {
          let C = I + 0, Q = I + 1, B = I + 2;
          p.push(C, Q, Q, B, B, C);
        }
      } else return;
      let g = new (sh(p) ? yo : ko)(p, 1);
      g.version = M;
      let m = a.get(h);
      m && t.remove(m), a.set(h, g);
    }
    function c(h) {
      let p = a.get(h);
      if (p) {
        let E = h.index;
        E !== null && p.version < E.version && l(h);
      } else l(h);
      return a.get(h);
    }
    return { get: r, update: A, getWireframeAttribute: c };
  }
  function pd(n, t, e) {
    let i;
    function s(p) {
      i = p;
    }
    let a, o;
    function r(p) {
      a = p.type, o = p.bytesPerElement;
    }
    function A(p, E) {
      n.drawElements(i, E, a, p * o), e.update(E, i, 1);
    }
    function l(p, E, u) {
      u !== 0 && (n.drawElementsInstanced(i, E, a, p * o, u), e.update(E, i, u));
    }
    function c(p, E, u) {
      if (u === 0) return;
      t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i, E, 0, a, p, 0, u);
      let g = 0;
      for (let m = 0; m < u; m++) g += E[m];
      e.update(g, i, 1);
    }
    function h(p, E, u, M) {
      if (u === 0) return;
      let g = t.get("WEBGL_multi_draw");
      if (g === null) for (let m = 0; m < p.length; m++) l(p[m] / o, E[m], M[m]);
      else {
        g.multiDrawElementsInstancedWEBGL(i, E, 0, a, p, 0, M, 0, u);
        let m = 0;
        for (let d = 0; d < u; d++) m += E[d] * M[d];
        e.update(m, i, 1);
      }
    }
    this.setMode = s, this.setIndex = r, this.render = A, this.renderInstances = l, this.renderMultiDraw = c, this.renderMultiDrawInstances = h;
  }
  function Ed(n) {
    let t = { geometries: 0, textures: 0 }, e = { frame: 0, calls: 0, triangles: 0, points: 0, lines: 0 };
    function i(a, o, r) {
      switch (e.calls++, o) {
        case n.TRIANGLES:
          e.triangles += r * (a / 3);
          break;
        case n.LINES:
          e.lines += r * (a / 2);
          break;
        case n.LINE_STRIP:
          e.lines += r * (a - 1);
          break;
        case n.LINE_LOOP:
          e.lines += r * a;
          break;
        case n.POINTS:
          e.points += r * a;
          break;
        default:
          console.error("THREE.WebGLInfo: Unknown draw mode:", o);
          break;
      }
    }
    function s() {
      e.calls = 0, e.triangles = 0, e.points = 0, e.lines = 0;
    }
    return { memory: t, render: e, programs: null, autoReset: true, reset: s, update: i };
  }
  function md(n, t, e) {
    let i = /* @__PURE__ */ new WeakMap(), s = new pe();
    function a(o, r, A) {
      let l = o.morphTargetInfluences, c = r.morphAttributes.position || r.morphAttributes.normal || r.morphAttributes.color, h = c !== void 0 ? c.length : 0, p = i.get(r);
      if (p === void 0 || p.count !== h) {
        let U = function() {
          B.dispose(), i.delete(r), r.removeEventListener("dispose", U);
        };
        p !== void 0 && p.texture.dispose();
        let E = r.morphAttributes.position !== void 0, u = r.morphAttributes.normal !== void 0, M = r.morphAttributes.color !== void 0, g = r.morphAttributes.position || [], m = r.morphAttributes.normal || [], d = r.morphAttributes.color || [], I = 0;
        E === true && (I = 1), u === true && (I = 2), M === true && (I = 3);
        let S = r.attributes.position.count * I, C = 1;
        S > t.maxTextureSize && (C = Math.ceil(S / t.maxTextureSize), S = t.maxTextureSize);
        let Q = new Float32Array(S * C * 4 * h), B = new Uo(Q, S, C, h);
        B.type = xi, B.needsUpdate = true;
        let q = I * 4;
        for (let R = 0; R < h; R++) {
          let k = g[R], y = m[R], V = d[R], w = S * C * 4 * R;
          for (let T = 0; T < k.count; T++) {
            let N = T * q;
            E === true && (s.fromBufferAttribute(k, T), Q[w + N + 0] = s.x, Q[w + N + 1] = s.y, Q[w + N + 2] = s.z, Q[w + N + 3] = 0), u === true && (s.fromBufferAttribute(y, T), Q[w + N + 4] = s.x, Q[w + N + 5] = s.y, Q[w + N + 6] = s.z, Q[w + N + 7] = 0), M === true && (s.fromBufferAttribute(V, T), Q[w + N + 8] = s.x, Q[w + N + 9] = s.y, Q[w + N + 10] = s.z, Q[w + N + 11] = V.itemSize === 4 ? s.w : 1);
          }
        }
        p = { count: h, texture: B, size: new ut(S, C) }, i.set(r, p), r.addEventListener("dispose", U);
      }
      if (o.isInstancedMesh === true && o.morphTexture !== null) A.getUniforms().setValue(n, "morphTexture", o.morphTexture, e);
      else {
        let E = 0;
        for (let M = 0; M < l.length; M++) E += l[M];
        let u = r.morphTargetsRelative ? 1 : 1 - E;
        A.getUniforms().setValue(n, "morphTargetBaseInfluence", u), A.getUniforms().setValue(n, "morphTargetInfluences", l);
      }
      A.getUniforms().setValue(n, "morphTargetsTexture", p.texture, e), A.getUniforms().setValue(n, "morphTargetsTextureSize", p.size);
    }
    return { update: a };
  }
  function gd(n, t, e, i) {
    let s = /* @__PURE__ */ new WeakMap();
    function a(A) {
      let l = i.render.frame, c = A.geometry, h = t.get(A, c);
      if (s.get(h) !== l && (t.update(h), s.set(h, l)), A.isInstancedMesh && (A.hasEventListener("dispose", r) === false && A.addEventListener("dispose", r), s.get(A) !== l && (e.update(A.instanceMatrix, n.ARRAY_BUFFER), A.instanceColor !== null && e.update(A.instanceColor, n.ARRAY_BUFFER), s.set(A, l))), A.isSkinnedMesh) {
        let p = A.skeleton;
        s.get(p) !== l && (p.update(), s.set(p, l));
      }
      return h;
    }
    function o() {
      s = /* @__PURE__ */ new WeakMap();
    }
    function r(A) {
      let l = A.target;
      l.removeEventListener("dispose", r), e.remove(l.instanceMatrix), l.instanceColor !== null && e.remove(l.instanceColor);
    }
    return { update: a, dispose: o };
  }
  var Zm = new Ne(), km = new Do(1, 1), Lm = new Uo(), bm = new hA(), jm = new Yo(), ym = [], Qm = [], Ym = new Float32Array(16), qm = new Float32Array(9), Bm = new Float32Array(4);
  function va(n, t, e) {
    let i = n[0];
    if (i <= 0 || i > 0) return n;
    let s = t * e, a = ym[s];
    if (a === void 0 && (a = new Float32Array(s), ym[s] = a), t !== 0) {
      i.toArray(a, 0);
      for (let o = 1, r = 0; o !== t; ++o) r += e, n[o].toArray(a, r);
    }
    return a;
  }
  function Je(n, t) {
    if (n.length !== t.length) return false;
    for (let e = 0, i = n.length; e < i; e++) if (n[e] !== t[e]) return false;
    return true;
  }
  function Ze(n, t) {
    for (let e = 0, i = t.length; e < i; e++) n[e] = t[e];
  }
  function ql(n, t) {
    let e = Qm[t];
    e === void 0 && (e = new Int32Array(t), Qm[t] = e);
    for (let i = 0; i !== t; ++i) e[i] = n.allocateTextureUnit();
    return e;
  }
  function ud(n, t) {
    let e = this.cache;
    e[0] !== t && (n.uniform1f(this.addr, t), e[0] = t);
  }
  function Md(n, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y) && (n.uniform2f(this.addr, t.x, t.y), e[0] = t.x, e[1] = t.y);
    else {
      if (Je(e, t)) return;
      n.uniform2fv(this.addr, t), Ze(e, t);
    }
  }
  function Sd(n, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) && (n.uniform3f(this.addr, t.x, t.y, t.z), e[0] = t.x, e[1] = t.y, e[2] = t.z);
    else if (t.r !== void 0) (e[0] !== t.r || e[1] !== t.g || e[2] !== t.b) && (n.uniform3f(this.addr, t.r, t.g, t.b), e[0] = t.r, e[1] = t.g, e[2] = t.b);
    else {
      if (Je(e, t)) return;
      n.uniform3fv(this.addr, t), Ze(e, t);
    }
  }
  function Id(n, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) && (n.uniform4f(this.addr, t.x, t.y, t.z, t.w), e[0] = t.x, e[1] = t.y, e[2] = t.z, e[3] = t.w);
    else {
      if (Je(e, t)) return;
      n.uniform4fv(this.addr, t), Ze(e, t);
    }
  }
  function dd(n, t) {
    let e = this.cache, i = t.elements;
    if (i === void 0) {
      if (Je(e, t)) return;
      n.uniformMatrix2fv(this.addr, false, t), Ze(e, t);
    } else {
      if (Je(e, i)) return;
      Bm.set(i), n.uniformMatrix2fv(this.addr, false, Bm), Ze(e, i);
    }
  }
  function Rd(n, t) {
    let e = this.cache, i = t.elements;
    if (i === void 0) {
      if (Je(e, t)) return;
      n.uniformMatrix3fv(this.addr, false, t), Ze(e, t);
    } else {
      if (Je(e, i)) return;
      qm.set(i), n.uniformMatrix3fv(this.addr, false, qm), Ze(e, i);
    }
  }
  function Ud(n, t) {
    let e = this.cache, i = t.elements;
    if (i === void 0) {
      if (Je(e, t)) return;
      n.uniformMatrix4fv(this.addr, false, t), Ze(e, t);
    } else {
      if (Je(e, i)) return;
      Ym.set(i), n.uniformMatrix4fv(this.addr, false, Ym), Ze(e, i);
    }
  }
  function Cd(n, t) {
    let e = this.cache;
    e[0] !== t && (n.uniform1i(this.addr, t), e[0] = t);
  }
  function kd(n, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y) && (n.uniform2i(this.addr, t.x, t.y), e[0] = t.x, e[1] = t.y);
    else {
      if (Je(e, t)) return;
      n.uniform2iv(this.addr, t), Ze(e, t);
    }
  }
  function yd(n, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) && (n.uniform3i(this.addr, t.x, t.y, t.z), e[0] = t.x, e[1] = t.y, e[2] = t.z);
    else {
      if (Je(e, t)) return;
      n.uniform3iv(this.addr, t), Ze(e, t);
    }
  }
  function Qd(n, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) && (n.uniform4i(this.addr, t.x, t.y, t.z, t.w), e[0] = t.x, e[1] = t.y, e[2] = t.z, e[3] = t.w);
    else {
      if (Je(e, t)) return;
      n.uniform4iv(this.addr, t), Ze(e, t);
    }
  }
  function Yd(n, t) {
    let e = this.cache;
    e[0] !== t && (n.uniform1ui(this.addr, t), e[0] = t);
  }
  function qd(n, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y) && (n.uniform2ui(this.addr, t.x, t.y), e[0] = t.x, e[1] = t.y);
    else {
      if (Je(e, t)) return;
      n.uniform2uiv(this.addr, t), Ze(e, t);
    }
  }
  function Bd(n, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) && (n.uniform3ui(this.addr, t.x, t.y, t.z), e[0] = t.x, e[1] = t.y, e[2] = t.z);
    else {
      if (Je(e, t)) return;
      n.uniform3uiv(this.addr, t), Ze(e, t);
    }
  }
  function Gd(n, t) {
    let e = this.cache;
    if (t.x !== void 0) (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) && (n.uniform4ui(this.addr, t.x, t.y, t.z, t.w), e[0] = t.x, e[1] = t.y, e[2] = t.z, e[3] = t.w);
    else {
      if (Je(e, t)) return;
      n.uniform4uiv(this.addr, t), Ze(e, t);
    }
  }
  function Kd(n, t, e) {
    let i = this.cache, s = e.allocateTextureUnit();
    i[0] !== s && (n.uniform1i(this.addr, s), i[0] = s);
    let a;
    this.type === n.SAMPLER_2D_SHADOW ? (km.compareFunction = eh, a = km) : a = Zm, e.setTexture2D(t || a, s);
  }
  function fd(n, t, e) {
    let i = this.cache, s = e.allocateTextureUnit();
    i[0] !== s && (n.uniform1i(this.addr, s), i[0] = s), e.setTexture3D(t || bm, s);
  }
  function Wd(n, t, e) {
    let i = this.cache, s = e.allocateTextureUnit();
    i[0] !== s && (n.uniform1i(this.addr, s), i[0] = s), e.setTextureCube(t || jm, s);
  }
  function Dd(n, t, e) {
    let i = this.cache, s = e.allocateTextureUnit();
    i[0] !== s && (n.uniform1i(this.addr, s), i[0] = s), e.setTexture2DArray(t || Lm, s);
  }
  function Vd(n) {
    switch (n) {
      case 5126:
        return ud;
      case 35664:
        return Md;
      case 35665:
        return Sd;
      case 35666:
        return Id;
      case 35674:
        return dd;
      case 35675:
        return Rd;
      case 35676:
        return Ud;
      case 5124:
      case 35670:
        return Cd;
      case 35667:
      case 35671:
        return kd;
      case 35668:
      case 35672:
        return yd;
      case 35669:
      case 35673:
        return Qd;
      case 5125:
        return Yd;
      case 36294:
        return qd;
      case 36295:
        return Bd;
      case 36296:
        return Gd;
      case 35678:
      case 36198:
      case 36298:
      case 36306:
      case 35682:
        return Kd;
      case 35679:
      case 36299:
      case 36307:
        return fd;
      case 35680:
      case 36300:
      case 36308:
      case 36293:
        return Wd;
      case 36289:
      case 36303:
      case 36311:
      case 36292:
        return Dd;
    }
  }
  function xd(n, t) {
    n.uniform1fv(this.addr, t);
  }
  function wd(n, t) {
    let e = va(t, this.size, 2);
    n.uniform2fv(this.addr, e);
  }
  function Fd(n, t) {
    let e = va(t, this.size, 3);
    n.uniform3fv(this.addr, e);
  }
  function Td(n, t) {
    let e = va(t, this.size, 4);
    n.uniform4fv(this.addr, e);
  }
  function Nd(n, t) {
    let e = va(t, this.size, 4);
    n.uniformMatrix2fv(this.addr, false, e);
  }
  function Jd(n, t) {
    let e = va(t, this.size, 9);
    n.uniformMatrix3fv(this.addr, false, e);
  }
  function Zd(n, t) {
    let e = va(t, this.size, 16);
    n.uniformMatrix4fv(this.addr, false, e);
  }
  function Ld(n, t) {
    n.uniform1iv(this.addr, t);
  }
  function bd(n, t) {
    n.uniform2iv(this.addr, t);
  }
  function jd(n, t) {
    n.uniform3iv(this.addr, t);
  }
  function zd(n, t) {
    n.uniform4iv(this.addr, t);
  }
  function Od(n, t) {
    n.uniform1uiv(this.addr, t);
  }
  function vd(n, t) {
    n.uniform2uiv(this.addr, t);
  }
  function Xd(n, t) {
    n.uniform3uiv(this.addr, t);
  }
  function Hd(n, t) {
    n.uniform4uiv(this.addr, t);
  }
  function Pd(n, t, e) {
    let i = this.cache, s = t.length, a = ql(e, s);
    Je(i, a) || (n.uniform1iv(this.addr, a), Ze(i, a));
    for (let o = 0; o !== s; ++o) e.setTexture2D(t[o] || Zm, a[o]);
  }
  function _d(n, t, e) {
    let i = this.cache, s = t.length, a = ql(e, s);
    Je(i, a) || (n.uniform1iv(this.addr, a), Ze(i, a));
    for (let o = 0; o !== s; ++o) e.setTexture3D(t[o] || bm, a[o]);
  }
  function $d(n, t, e) {
    let i = this.cache, s = t.length, a = ql(e, s);
    Je(i, a) || (n.uniform1iv(this.addr, a), Ze(i, a));
    for (let o = 0; o !== s; ++o) e.setTextureCube(t[o] || jm, a[o]);
  }
  function tR(n, t, e) {
    let i = this.cache, s = t.length, a = ql(e, s);
    Je(i, a) || (n.uniform1iv(this.addr, a), Ze(i, a));
    for (let o = 0; o !== s; ++o) e.setTexture2DArray(t[o] || Lm, a[o]);
  }
  function eR(n) {
    switch (n) {
      case 5126:
        return xd;
      case 35664:
        return wd;
      case 35665:
        return Fd;
      case 35666:
        return Td;
      case 35674:
        return Nd;
      case 35675:
        return Jd;
      case 35676:
        return Zd;
      case 5124:
      case 35670:
        return Ld;
      case 35667:
      case 35671:
        return bd;
      case 35668:
      case 35672:
        return jd;
      case 35669:
      case 35673:
        return zd;
      case 5125:
        return Od;
      case 36294:
        return vd;
      case 36295:
        return Xd;
      case 36296:
        return Hd;
      case 35678:
      case 36198:
      case 36298:
      case 36306:
      case 35682:
        return Pd;
      case 35679:
      case 36299:
      case 36307:
        return _d;
      case 35680:
      case 36300:
      case 36308:
      case 36293:
        return $d;
      case 36289:
      case 36303:
      case 36311:
      case 36292:
        return tR;
    }
  }
  var uh = class {
    constructor(t, e, i) {
      this.id = t, this.addr = i, this.cache = [], this.type = e.type, this.setValue = Vd(e.type);
    }
  }, Mh = class {
    constructor(t, e, i) {
      this.id = t, this.addr = i, this.cache = [], this.type = e.type, this.size = e.size, this.setValue = eR(e.type);
    }
  }, Sh = class {
    constructor(t) {
      this.id = t, this.seq = [], this.map = {};
    }
    setValue(t, e, i) {
      let s = this.seq;
      for (let a = 0, o = s.length; a !== o; ++a) {
        let r = s[a];
        r.setValue(t, e[r.id], i);
      }
    }
  }, gh = /(\w+)(\])?(\[|\.)?/g;
  function Gm(n, t) {
    n.seq.push(t), n.map[t.id] = t;
  }
  function iR(n, t, e) {
    let i = n.name, s = i.length;
    for (gh.lastIndex = 0; ; ) {
      let a = gh.exec(i), o = gh.lastIndex, r = a[1], A = a[2] === "]", l = a[3];
      if (A && (r = r | 0), l === void 0 || l === "[" && o + 2 === s) {
        Gm(e, l === void 0 ? new uh(r, n, t) : new Mh(r, n, t));
        break;
      } else {
        let h = e.map[r];
        h === void 0 && (h = new Sh(r), Gm(e, h)), e = h;
      }
    }
  }
  var Oa = class {
    constructor(t, e) {
      this.seq = [], this.map = {};
      let i = t.getProgramParameter(e, t.ACTIVE_UNIFORMS);
      for (let s = 0; s < i; ++s) {
        let a = t.getActiveUniform(e, s), o = t.getUniformLocation(e, a.name);
        iR(a, o, this);
      }
    }
    setValue(t, e, i, s) {
      let a = this.map[e];
      a !== void 0 && a.setValue(t, i, s);
    }
    setOptional(t, e, i) {
      let s = e[i];
      s !== void 0 && this.setValue(t, i, s);
    }
    static upload(t, e, i, s) {
      for (let a = 0, o = e.length; a !== o; ++a) {
        let r = e[a], A = i[r.id];
        A.needsUpdate !== false && r.setValue(t, A.value, s);
      }
    }
    static seqWithValue(t, e) {
      let i = [];
      for (let s = 0, a = t.length; s !== a; ++s) {
        let o = t[s];
        o.id in e && i.push(o);
      }
      return i;
    }
  };
  function Km(n, t, e) {
    let i = n.createShader(t);
    return n.shaderSource(i, e), n.compileShader(i), i;
  }
  var nR = 37297, sR = 0;
  function aR(n, t) {
    let e = n.split(`
`), i = [], s = Math.max(t - 6, 0), a = Math.min(t + 6, e.length);
    for (let o = s; o < a; o++) {
      let r = o + 1;
      i.push(`${r === t ? ">" : " "} ${r}: ${e[o]}`);
    }
    return i.join(`
`);
  }
  var fm = new $t();
  function oR(n) {
    Ae._getMatrix(fm, Ae.workingColorSpace, n);
    let t = `mat3( ${fm.elements.map((e) => e.toFixed(4))} )`;
    switch (Ae.getTransfer(n)) {
      case Io:
        return [t, "LinearTransferOETF"];
      case ue:
        return [t, "sRGBTransferOETF"];
      default:
        return console.warn("THREE.WebGLProgram: Unsupported color space: ", n), [t, "LinearTransferOETF"];
    }
  }
  function Wm(n, t, e) {
    let i = n.getShaderParameter(t, n.COMPILE_STATUS), a = (n.getShaderInfoLog(t) || "").trim();
    if (i && a === "") return "";
    let o = /ERROR: 0:(\d+)/.exec(a);
    if (o) {
      let r = parseInt(o[1]);
      return e.toUpperCase() + `

` + a + `

` + aR(n.getShaderSource(t), r);
    } else return a;
  }
  function rR(n, t) {
    let e = oR(t);
    return [`vec4 ${n}( vec4 value ) {`, `	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`, "}"].join(`
`);
  }
  function AR(n, t) {
    let e;
    switch (t) {
      case ZE:
        e = "Linear";
        break;
      case LE:
        e = "Reinhard";
        break;
      case bE:
        e = "Cineon";
        break;
      case jE:
        e = "ACESFilmic";
        break;
      case OE:
        e = "AgX";
        break;
      case vE:
        e = "Neutral";
        break;
      case zE:
        e = "Custom";
        break;
      default:
        console.warn("THREE.WebGLProgram: Unsupported toneMapping:", t), e = "Linear";
    }
    return "vec3 " + n + "( vec3 color ) { return " + e + "ToneMapping( color ); }";
  }
  var yl = new D();
  function lR() {
    Ae.getLuminanceCoefficients(yl);
    let n = yl.x.toFixed(4), t = yl.y.toFixed(4), e = yl.z.toFixed(4);
    return ["float luminance( const in vec3 rgb ) {", `	const vec3 weights = vec3( ${n}, ${t}, ${e} );`, "	return dot( weights, rgb );", "}"].join(`
`);
  }
  function cR(n) {
    return [n.extensionClipCullDistance ? "#extension GL_ANGLE_clip_cull_distance : require" : "", n.extensionMultiDraw ? "#extension GL_ANGLE_multi_draw : require" : ""].filter(Ar).join(`
`);
  }
  function hR(n) {
    let t = [];
    for (let e in n) {
      let i = n[e];
      i !== false && t.push("#define " + e + " " + i);
    }
    return t.join(`
`);
  }
  function pR(n, t) {
    let e = {}, i = n.getProgramParameter(t, n.ACTIVE_ATTRIBUTES);
    for (let s = 0; s < i; s++) {
      let a = n.getActiveAttrib(t, s), o = a.name, r = 1;
      a.type === n.FLOAT_MAT2 && (r = 2), a.type === n.FLOAT_MAT3 && (r = 3), a.type === n.FLOAT_MAT4 && (r = 4), e[o] = { type: a.type, location: n.getAttribLocation(t, o), locationSize: r };
    }
    return e;
  }
  function Ar(n) {
    return n !== "";
  }
  function Dm(n, t) {
    let e = t.numSpotLightShadows + t.numSpotLightMaps - t.numSpotLightShadowsWithMaps;
    return n.replace(/NUM_DIR_LIGHTS/g, t.numDirLights).replace(/NUM_SPOT_LIGHTS/g, t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g, t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g, e).replace(/NUM_RECT_AREA_LIGHTS/g, t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g, t.numPointLights).replace(/NUM_HEMI_LIGHTS/g, t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g, t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g, t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g, t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g, t.numPointLightShadows);
  }
  function Vm(n, t) {
    return n.replace(/NUM_CLIPPING_PLANES/g, t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g, t.numClippingPlanes - t.numClipIntersection);
  }
  var ER = /^[ \t]*#include +<([\w\d./]+)>/gm;
  function Ih(n) {
    return n.replace(ER, gR);
  }
  var mR = /* @__PURE__ */ new Map();
  function gR(n, t) {
    let e = ee[t];
    if (e === void 0) {
      let i = mR.get(t);
      if (i !== void 0) e = ee[i], console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.', t, i);
      else throw new Error("Can not resolve #include <" + t + ">");
    }
    return Ih(e);
  }
  var uR = /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;
  function xm(n) {
    return n.replace(uR, MR);
  }
  function MR(n, t, e, i) {
    let s = "";
    for (let a = parseInt(t); a < parseInt(e); a++) s += i.replace(/\[\s*i\s*\]/g, "[ " + a + " ]").replace(/UNROLLED_LOOP_INDEX/g, a);
    return s;
  }
  function wm(n) {
    let t = `precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;
    return n.precision === "highp" ? t += `
#define HIGH_PRECISION` : n.precision === "mediump" ? t += `
#define MEDIUM_PRECISION` : n.precision === "lowp" && (t += `
#define LOW_PRECISION`), t;
  }
  function SR(n) {
    let t = "SHADOWMAP_TYPE_BASIC";
    return n.shadowMapType === Lc ? t = "SHADOWMAP_TYPE_PCF" : n.shadowMapType === GA ? t = "SHADOWMAP_TYPE_PCF_SOFT" : n.shadowMapType === Mn && (t = "SHADOWMAP_TYPE_VSM"), t;
  }
  function IR(n) {
    let t = "ENVMAP_TYPE_CUBE";
    if (n.envMap) switch (n.envMapMode) {
      case Ns:
      case Js:
        t = "ENVMAP_TYPE_CUBE";
        break;
      case ir:
        t = "ENVMAP_TYPE_CUBE_UV";
        break;
    }
    return t;
  }
  function dR(n) {
    let t = "ENVMAP_MODE_REFLECTION";
    return n.envMap && n.envMapMode === Js && (t = "ENVMAP_MODE_REFRACTION"), t;
  }
  function RR(n) {
    let t = "ENVMAP_BLENDING_NONE";
    if (n.envMap) switch (n.combine) {
      case FA:
        t = "ENVMAP_BLENDING_MULTIPLY";
        break;
      case NE:
        t = "ENVMAP_BLENDING_MIX";
        break;
      case JE:
        t = "ENVMAP_BLENDING_ADD";
        break;
    }
    return t;
  }
  function UR(n) {
    let t = n.envMapCubeUVHeight;
    if (t === null) return null;
    let e = Math.log2(t) - 2, i = 1 / t;
    return { texelWidth: 1 / (3 * Math.max(Math.pow(2, e), 112)), texelHeight: i, maxMip: e };
  }
  function CR(n, t, e, i) {
    let s = n.getContext(), a = e.defines, o = e.vertexShader, r = e.fragmentShader, A = SR(e), l = IR(e), c = dR(e), h = RR(e), p = UR(e), E = cR(e), u = hR(a), M = s.createProgram(), g, m, d = e.glslVersion ? "#version " + e.glslVersion + `
` : "";
    e.isRawShaderMaterial ? (g = ["#define SHADER_TYPE " + e.shaderType, "#define SHADER_NAME " + e.shaderName, u].filter(Ar).join(`
`), g.length > 0 && (g += `
`), m = ["#define SHADER_TYPE " + e.shaderType, "#define SHADER_NAME " + e.shaderName, u].filter(Ar).join(`
`), m.length > 0 && (m += `
`)) : (g = [wm(e), "#define SHADER_TYPE " + e.shaderType, "#define SHADER_NAME " + e.shaderName, u, e.extensionClipCullDistance ? "#define USE_CLIP_DISTANCE" : "", e.batching ? "#define USE_BATCHING" : "", e.batchingColor ? "#define USE_BATCHING_COLOR" : "", e.instancing ? "#define USE_INSTANCING" : "", e.instancingColor ? "#define USE_INSTANCING_COLOR" : "", e.instancingMorph ? "#define USE_INSTANCING_MORPH" : "", e.useFog && e.fog ? "#define USE_FOG" : "", e.useFog && e.fogExp2 ? "#define FOG_EXP2" : "", e.map ? "#define USE_MAP" : "", e.envMap ? "#define USE_ENVMAP" : "", e.envMap ? "#define " + c : "", e.lightMap ? "#define USE_LIGHTMAP" : "", e.aoMap ? "#define USE_AOMAP" : "", e.bumpMap ? "#define USE_BUMPMAP" : "", e.normalMap ? "#define USE_NORMALMAP" : "", e.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "", e.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "", e.displacementMap ? "#define USE_DISPLACEMENTMAP" : "", e.emissiveMap ? "#define USE_EMISSIVEMAP" : "", e.anisotropy ? "#define USE_ANISOTROPY" : "", e.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "", e.clearcoatMap ? "#define USE_CLEARCOATMAP" : "", e.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "", e.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "", e.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "", e.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "", e.specularMap ? "#define USE_SPECULARMAP" : "", e.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "", e.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "", e.roughnessMap ? "#define USE_ROUGHNESSMAP" : "", e.metalnessMap ? "#define USE_METALNESSMAP" : "", e.alphaMap ? "#define USE_ALPHAMAP" : "", e.alphaHash ? "#define USE_ALPHAHASH" : "", e.transmission ? "#define USE_TRANSMISSION" : "", e.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "", e.thicknessMap ? "#define USE_THICKNESSMAP" : "", e.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "", e.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "", e.mapUv ? "#define MAP_UV " + e.mapUv : "", e.alphaMapUv ? "#define ALPHAMAP_UV " + e.alphaMapUv : "", e.lightMapUv ? "#define LIGHTMAP_UV " + e.lightMapUv : "", e.aoMapUv ? "#define AOMAP_UV " + e.aoMapUv : "", e.emissiveMapUv ? "#define EMISSIVEMAP_UV " + e.emissiveMapUv : "", e.bumpMapUv ? "#define BUMPMAP_UV " + e.bumpMapUv : "", e.normalMapUv ? "#define NORMALMAP_UV " + e.normalMapUv : "", e.displacementMapUv ? "#define DISPLACEMENTMAP_UV " + e.displacementMapUv : "", e.metalnessMapUv ? "#define METALNESSMAP_UV " + e.metalnessMapUv : "", e.roughnessMapUv ? "#define ROUGHNESSMAP_UV " + e.roughnessMapUv : "", e.anisotropyMapUv ? "#define ANISOTROPYMAP_UV " + e.anisotropyMapUv : "", e.clearcoatMapUv ? "#define CLEARCOATMAP_UV " + e.clearcoatMapUv : "", e.clearcoatNormalMapUv ? "#define CLEARCOAT_NORMALMAP_UV " + e.clearcoatNormalMapUv : "", e.clearcoatRoughnessMapUv ? "#define CLEARCOAT_ROUGHNESSMAP_UV " + e.clearcoatRoughnessMapUv : "", e.iridescenceMapUv ? "#define IRIDESCENCEMAP_UV " + e.iridescenceMapUv : "", e.iridescenceThicknessMapUv ? "#define IRIDESCENCE_THICKNESSMAP_UV " + e.iridescenceThicknessMapUv : "", e.sheenColorMapUv ? "#define SHEEN_COLORMAP_UV " + e.sheenColorMapUv : "", e.sheenRoughnessMapUv ? "#define SHEEN_ROUGHNESSMAP_UV " + e.sheenRoughnessMapUv : "", e.specularMapUv ? "#define SPECULARMAP_UV " + e.specularMapUv : "", e.specularColorMapUv ? "#define SPECULAR_COLORMAP_UV " + e.specularColorMapUv : "", e.specularIntensityMapUv ? "#define SPECULAR_INTENSITYMAP_UV " + e.specularIntensityMapUv : "", e.transmissionMapUv ? "#define TRANSMISSIONMAP_UV " + e.transmissionMapUv : "", e.thicknessMapUv ? "#define THICKNESSMAP_UV " + e.thicknessMapUv : "", e.vertexTangents && e.flatShading === false ? "#define USE_TANGENT" : "", e.vertexColors ? "#define USE_COLOR" : "", e.vertexAlphas ? "#define USE_COLOR_ALPHA" : "", e.vertexUv1s ? "#define USE_UV1" : "", e.vertexUv2s ? "#define USE_UV2" : "", e.vertexUv3s ? "#define USE_UV3" : "", e.pointsUvs ? "#define USE_POINTS_UV" : "", e.flatShading ? "#define FLAT_SHADED" : "", e.skinning ? "#define USE_SKINNING" : "", e.morphTargets ? "#define USE_MORPHTARGETS" : "", e.morphNormals && e.flatShading === false ? "#define USE_MORPHNORMALS" : "", e.morphColors ? "#define USE_MORPHCOLORS" : "", e.morphTargetsCount > 0 ? "#define MORPHTARGETS_TEXTURE_STRIDE " + e.morphTextureStride : "", e.morphTargetsCount > 0 ? "#define MORPHTARGETS_COUNT " + e.morphTargetsCount : "", e.doubleSided ? "#define DOUBLE_SIDED" : "", e.flipSided ? "#define FLIP_SIDED" : "", e.shadowMapEnabled ? "#define USE_SHADOWMAP" : "", e.shadowMapEnabled ? "#define " + A : "", e.sizeAttenuation ? "#define USE_SIZEATTENUATION" : "", e.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "", e.logarithmicDepthBuffer ? "#define USE_LOGARITHMIC_DEPTH_BUFFER" : "", e.reversedDepthBuffer ? "#define USE_REVERSED_DEPTH_BUFFER" : "", "uniform mat4 modelMatrix;", "uniform mat4 modelViewMatrix;", "uniform mat4 projectionMatrix;", "uniform mat4 viewMatrix;", "uniform mat3 normalMatrix;", "uniform vec3 cameraPosition;", "uniform bool isOrthographic;", "#ifdef USE_INSTANCING", "	attribute mat4 instanceMatrix;", "#endif", "#ifdef USE_INSTANCING_COLOR", "	attribute vec3 instanceColor;", "#endif", "#ifdef USE_INSTANCING_MORPH", "	uniform sampler2D morphTexture;", "#endif", "attribute vec3 position;", "attribute vec3 normal;", "attribute vec2 uv;", "#ifdef USE_UV1", "	attribute vec2 uv1;", "#endif", "#ifdef USE_UV2", "	attribute vec2 uv2;", "#endif", "#ifdef USE_UV3", "	attribute vec2 uv3;", "#endif", "#ifdef USE_TANGENT", "	attribute vec4 tangent;", "#endif", "#if defined( USE_COLOR_ALPHA )", "	attribute vec4 color;", "#elif defined( USE_COLOR )", "	attribute vec3 color;", "#endif", "#ifdef USE_SKINNING", "	attribute vec4 skinIndex;", "	attribute vec4 skinWeight;", "#endif", `
`].filter(Ar).join(`
`), m = [wm(e), "#define SHADER_TYPE " + e.shaderType, "#define SHADER_NAME " + e.shaderName, u, e.useFog && e.fog ? "#define USE_FOG" : "", e.useFog && e.fogExp2 ? "#define FOG_EXP2" : "", e.alphaToCoverage ? "#define ALPHA_TO_COVERAGE" : "", e.map ? "#define USE_MAP" : "", e.matcap ? "#define USE_MATCAP" : "", e.envMap ? "#define USE_ENVMAP" : "", e.envMap ? "#define " + l : "", e.envMap ? "#define " + c : "", e.envMap ? "#define " + h : "", p ? "#define CUBEUV_TEXEL_WIDTH " + p.texelWidth : "", p ? "#define CUBEUV_TEXEL_HEIGHT " + p.texelHeight : "", p ? "#define CUBEUV_MAX_MIP " + p.maxMip + ".0" : "", e.lightMap ? "#define USE_LIGHTMAP" : "", e.aoMap ? "#define USE_AOMAP" : "", e.bumpMap ? "#define USE_BUMPMAP" : "", e.normalMap ? "#define USE_NORMALMAP" : "", e.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "", e.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "", e.emissiveMap ? "#define USE_EMISSIVEMAP" : "", e.anisotropy ? "#define USE_ANISOTROPY" : "", e.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "", e.clearcoat ? "#define USE_CLEARCOAT" : "", e.clearcoatMap ? "#define USE_CLEARCOATMAP" : "", e.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "", e.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "", e.dispersion ? "#define USE_DISPERSION" : "", e.iridescence ? "#define USE_IRIDESCENCE" : "", e.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "", e.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "", e.specularMap ? "#define USE_SPECULARMAP" : "", e.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "", e.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "", e.roughnessMap ? "#define USE_ROUGHNESSMAP" : "", e.metalnessMap ? "#define USE_METALNESSMAP" : "", e.alphaMap ? "#define USE_ALPHAMAP" : "", e.alphaTest ? "#define USE_ALPHATEST" : "", e.alphaHash ? "#define USE_ALPHAHASH" : "", e.sheen ? "#define USE_SHEEN" : "", e.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "", e.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "", e.transmission ? "#define USE_TRANSMISSION" : "", e.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "", e.thicknessMap ? "#define USE_THICKNESSMAP" : "", e.vertexTangents && e.flatShading === false ? "#define USE_TANGENT" : "", e.vertexColors || e.instancingColor || e.batchingColor ? "#define USE_COLOR" : "", e.vertexAlphas ? "#define USE_COLOR_ALPHA" : "", e.vertexUv1s ? "#define USE_UV1" : "", e.vertexUv2s ? "#define USE_UV2" : "", e.vertexUv3s ? "#define USE_UV3" : "", e.pointsUvs ? "#define USE_POINTS_UV" : "", e.gradientMap ? "#define USE_GRADIENTMAP" : "", e.flatShading ? "#define FLAT_SHADED" : "", e.doubleSided ? "#define DOUBLE_SIDED" : "", e.flipSided ? "#define FLIP_SIDED" : "", e.shadowMapEnabled ? "#define USE_SHADOWMAP" : "", e.shadowMapEnabled ? "#define " + A : "", e.premultipliedAlpha ? "#define PREMULTIPLIED_ALPHA" : "", e.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "", e.decodeVideoTexture ? "#define DECODE_VIDEO_TEXTURE" : "", e.decodeVideoTextureEmissive ? "#define DECODE_VIDEO_TEXTURE_EMISSIVE" : "", e.logarithmicDepthBuffer ? "#define USE_LOGARITHMIC_DEPTH_BUFFER" : "", e.reversedDepthBuffer ? "#define USE_REVERSED_DEPTH_BUFFER" : "", "uniform mat4 viewMatrix;", "uniform vec3 cameraPosition;", "uniform bool isOrthographic;", e.toneMapping !== Ln ? "#define TONE_MAPPING" : "", e.toneMapping !== Ln ? ee.tonemapping_pars_fragment : "", e.toneMapping !== Ln ? AR("toneMapping", e.toneMapping) : "", e.dithering ? "#define DITHERING" : "", e.opaque ? "#define OPAQUE" : "", ee.colorspace_pars_fragment, rR("linearToOutputTexel", e.outputColorSpace), lR(), e.useDepthPacking ? "#define DEPTH_PACKING " + e.depthPacking : "", `
`].filter(Ar).join(`
`)), o = Ih(o), o = Dm(o, e), o = Vm(o, e), r = Ih(r), r = Dm(r, e), r = Vm(r, e), o = xm(o), r = xm(r), e.isRawShaderMaterial !== true && (d = `#version 300 es
`, g = [E, "#define attribute in", "#define varying out", "#define texture2D texture"].join(`
`) + `
` + g, m = ["#define varying in", e.glslVersion === ih ? "" : "layout(location = 0) out highp vec4 pc_fragColor;", e.glslVersion === ih ? "" : "#define gl_FragColor pc_fragColor", "#define gl_FragDepthEXT gl_FragDepth", "#define texture2D texture", "#define textureCube texture", "#define texture2DProj textureProj", "#define texture2DLodEXT textureLod", "#define texture2DProjLodEXT textureProjLod", "#define textureCubeLodEXT textureLod", "#define texture2DGradEXT textureGrad", "#define texture2DProjGradEXT textureProjGrad", "#define textureCubeGradEXT textureGrad"].join(`
`) + `
` + m);
    let I = d + g + o, S = d + m + r, C = Km(s, s.VERTEX_SHADER, I), Q = Km(s, s.FRAGMENT_SHADER, S);
    s.attachShader(M, C), s.attachShader(M, Q), e.index0AttributeName !== void 0 ? s.bindAttribLocation(M, 0, e.index0AttributeName) : e.morphTargets === true && s.bindAttribLocation(M, 0, "position"), s.linkProgram(M);
    function B(k) {
      if (n.debug.checkShaderErrors) {
        let y = s.getProgramInfoLog(M) || "", V = s.getShaderInfoLog(C) || "", w = s.getShaderInfoLog(Q) || "", T = y.trim(), N = V.trim(), W = w.trim(), b = true, X = true;
        if (s.getProgramParameter(M, s.LINK_STATUS) === false) if (b = false, typeof n.debug.onShaderError == "function") n.debug.onShaderError(s, M, C, Q);
        else {
          let J = Wm(s, C, "vertex"), _ = Wm(s, Q, "fragment");
          console.error("THREE.WebGLProgram: Shader Error " + s.getError() + " - VALIDATE_STATUS " + s.getProgramParameter(M, s.VALIDATE_STATUS) + `

Material Name: ` + k.name + `
Material Type: ` + k.type + `

Program Info Log: ` + T + `
` + J + `
` + _);
        }
        else T !== "" ? console.warn("THREE.WebGLProgram: Program Info Log:", T) : (N === "" || W === "") && (X = false);
        X && (k.diagnostics = { runnable: b, programLog: T, vertexShader: { log: N, prefix: g }, fragmentShader: { log: W, prefix: m } });
      }
      s.deleteShader(C), s.deleteShader(Q), q = new Oa(s, M), U = pR(s, M);
    }
    let q;
    this.getUniforms = function() {
      return q === void 0 && B(this), q;
    };
    let U;
    this.getAttributes = function() {
      return U === void 0 && B(this), U;
    };
    let R = e.rendererExtensionParallelShaderCompile === false;
    return this.isReady = function() {
      return R === false && (R = s.getProgramParameter(M, nR)), R;
    }, this.destroy = function() {
      i.releaseStatesOfProgram(this), s.deleteProgram(M), this.program = void 0;
    }, this.type = e.shaderType, this.name = e.shaderName, this.id = sR++, this.cacheKey = t, this.usedTimes = 1, this.program = M, this.vertexShader = C, this.fragmentShader = Q, this;
  }
  var kR = 0, dh = class {
    constructor() {
      this.shaderCache = /* @__PURE__ */ new Map(), this.materialCache = /* @__PURE__ */ new Map();
    }
    update(t) {
      let e = t.vertexShader, i = t.fragmentShader, s = this._getShaderStage(e), a = this._getShaderStage(i), o = this._getShaderCacheForMaterial(t);
      return o.has(s) === false && (o.add(s), s.usedTimes++), o.has(a) === false && (o.add(a), a.usedTimes++), this;
    }
    remove(t) {
      let e = this.materialCache.get(t);
      for (let i of e) i.usedTimes--, i.usedTimes === 0 && this.shaderCache.delete(i.code);
      return this.materialCache.delete(t), this;
    }
    getVertexShaderID(t) {
      return this._getShaderStage(t.vertexShader).id;
    }
    getFragmentShaderID(t) {
      return this._getShaderStage(t.fragmentShader).id;
    }
    dispose() {
      this.shaderCache.clear(), this.materialCache.clear();
    }
    _getShaderCacheForMaterial(t) {
      let e = this.materialCache, i = e.get(t);
      return i === void 0 && (i = /* @__PURE__ */ new Set(), e.set(t, i)), i;
    }
    _getShaderStage(t) {
      let e = this.shaderCache, i = e.get(t);
      return i === void 0 && (i = new Rh(t), e.set(t, i)), i;
    }
  }, Rh = class {
    constructor(t) {
      this.id = kR++, this.code = t, this.usedTimes = 0;
    }
  };
  function yR(n, t, e, i, s, a, o) {
    let r = new Co(), A = new dh(), l = /* @__PURE__ */ new Set(), c = [], h = s.logarithmicDepthBuffer, p = s.vertexTextures, E = s.precision, u = { MeshDepthMaterial: "depth", MeshDistanceMaterial: "distanceRGBA", MeshNormalMaterial: "normal", MeshBasicMaterial: "basic", MeshLambertMaterial: "lambert", MeshPhongMaterial: "phong", MeshToonMaterial: "toon", MeshStandardMaterial: "physical", MeshPhysicalMaterial: "physical", MeshMatcapMaterial: "matcap", LineBasicMaterial: "basic", LineDashedMaterial: "dashed", PointsMaterial: "points", ShadowMaterial: "shadow", SpriteMaterial: "sprite" };
    function M(U) {
      return l.add(U), U === 0 ? "uv" : `uv${U}`;
    }
    function g(U, R, k, y, V) {
      let w = y.fog, T = V.geometry, N = U.isMeshStandardMaterial ? y.environment : null, W = (U.isMeshStandardMaterial ? e : t).get(U.envMap || N), b = W && W.mapping === ir ? W.image.height : null, X = u[U.type];
      U.precision !== null && (E = s.getMaxPrecision(U.precision), E !== U.precision && console.warn("THREE.WebGLProgram.getParameters:", U.precision, "not supported, using", E, "instead."));
      let J = T.morphAttributes.position || T.morphAttributes.normal || T.morphAttributes.color, _ = J !== void 0 ? J.length : 0, H = 0;
      T.morphAttributes.position !== void 0 && (H = 1), T.morphAttributes.normal !== void 0 && (H = 2), T.morphAttributes.color !== void 0 && (H = 3);
      let Rt, ct, mt, O;
      if (X) {
        let Ee = Sn[X];
        Rt = Ee.vertexShader, ct = Ee.fragmentShader;
      } else Rt = U.vertexShader, ct = U.fragmentShader, A.update(U), mt = A.getVertexShaderID(U), O = A.getFragmentShaderID(U);
      let lt = n.getRenderTarget(), Ct = n.state.buffers.depth.getReversed(), v = V.isInstancedMesh === true, P = V.isBatchedMesh === true, gt = !!U.map, yt = !!U.matcap, f = !!W, tt = !!U.aoMap, st = !!U.lightMap, x = !!U.bumpMap, L = !!U.normalMap, ot = !!U.displacementMap, rt = !!U.emissiveMap, ht = !!U.metalnessMap, Vt = !!U.roughnessMap, Kt = U.anisotropy > 0, K = U.clearcoat > 0, Y = U.dispersion > 0, z = U.iridescence > 0, $ = U.sheen > 0, Et = U.transmission > 0, at = Kt && !!U.anisotropyMap, Wt = K && !!U.clearcoatMap, Ut = K && !!U.clearcoatNormalMap, wt = K && !!U.clearcoatRoughnessMap, Ft = z && !!U.iridescenceMap, Mt = z && !!U.iridescenceThicknessMap, Bt = $ && !!U.sheenColorMap, vt = $ && !!U.sheenRoughnessMap, Jt = !!U.specularMap, Yt = !!U.specularColorMap, te = !!U.specularIntensityMap, F = Et && !!U.transmissionMap, dt = Et && !!U.thicknessMap, kt = !!U.gradientMap, Dt = !!U.alphaMap, St = U.alphaTest > 0, pt = !!U.alphaHash, Tt = !!U.extensions, Pt = Ln;
      U.toneMapped && (lt === null || lt.isXRRenderTarget === true) && (Pt = n.toneMapping);
      let Ye = { shaderID: X, shaderType: U.type, shaderName: U.name, vertexShader: Rt, fragmentShader: ct, defines: U.defines, customVertexShaderID: mt, customFragmentShaderID: O, isRawShaderMaterial: U.isRawShaderMaterial === true, glslVersion: U.glslVersion, precision: E, batching: P, batchingColor: P && V._colorsTexture !== null, instancing: v, instancingColor: v && V.instanceColor !== null, instancingMorph: v && V.morphTexture !== null, supportsVertexTextures: p, outputColorSpace: lt === null ? n.outputColorSpace : lt.isXRRenderTarget === true ? lt.texture.colorSpace : Oe, alphaToCoverage: !!U.alphaToCoverage, map: gt, matcap: yt, envMap: f, envMapMode: f && W.mapping, envMapCubeUVHeight: b, aoMap: tt, lightMap: st, bumpMap: x, normalMap: L, displacementMap: p && ot, emissiveMap: rt, normalMapObjectSpace: L && U.normalMapType === $E, normalMapTangentSpace: L && U.normalMapType === Ul, metalnessMap: ht, roughnessMap: Vt, anisotropy: Kt, anisotropyMap: at, clearcoat: K, clearcoatMap: Wt, clearcoatNormalMap: Ut, clearcoatRoughnessMap: wt, dispersion: Y, iridescence: z, iridescenceMap: Ft, iridescenceThicknessMap: Mt, sheen: $, sheenColorMap: Bt, sheenRoughnessMap: vt, specularMap: Jt, specularColorMap: Yt, specularIntensityMap: te, transmission: Et, transmissionMap: F, thicknessMap: dt, gradientMap: kt, opaque: U.transparent === false && U.blending === Cs && U.alphaToCoverage === false, alphaMap: Dt, alphaTest: St, alphaHash: pt, combine: U.combine, mapUv: gt && M(U.map.channel), aoMapUv: tt && M(U.aoMap.channel), lightMapUv: st && M(U.lightMap.channel), bumpMapUv: x && M(U.bumpMap.channel), normalMapUv: L && M(U.normalMap.channel), displacementMapUv: ot && M(U.displacementMap.channel), emissiveMapUv: rt && M(U.emissiveMap.channel), metalnessMapUv: ht && M(U.metalnessMap.channel), roughnessMapUv: Vt && M(U.roughnessMap.channel), anisotropyMapUv: at && M(U.anisotropyMap.channel), clearcoatMapUv: Wt && M(U.clearcoatMap.channel), clearcoatNormalMapUv: Ut && M(U.clearcoatNormalMap.channel), clearcoatRoughnessMapUv: wt && M(U.clearcoatRoughnessMap.channel), iridescenceMapUv: Ft && M(U.iridescenceMap.channel), iridescenceThicknessMapUv: Mt && M(U.iridescenceThicknessMap.channel), sheenColorMapUv: Bt && M(U.sheenColorMap.channel), sheenRoughnessMapUv: vt && M(U.sheenRoughnessMap.channel), specularMapUv: Jt && M(U.specularMap.channel), specularColorMapUv: Yt && M(U.specularColorMap.channel), specularIntensityMapUv: te && M(U.specularIntensityMap.channel), transmissionMapUv: F && M(U.transmissionMap.channel), thicknessMapUv: dt && M(U.thicknessMap.channel), alphaMapUv: Dt && M(U.alphaMap.channel), vertexTangents: !!T.attributes.tangent && (L || Kt), vertexColors: U.vertexColors, vertexAlphas: U.vertexColors === true && !!T.attributes.color && T.attributes.color.itemSize === 4, pointsUvs: V.isPoints === true && !!T.attributes.uv && (gt || Dt), fog: !!w, useFog: U.fog === true, fogExp2: !!w && w.isFogExp2, flatShading: U.flatShading === true && U.wireframe === false, sizeAttenuation: U.sizeAttenuation === true, logarithmicDepthBuffer: h, reversedDepthBuffer: Ct, skinning: V.isSkinnedMesh === true, morphTargets: T.morphAttributes.position !== void 0, morphNormals: T.morphAttributes.normal !== void 0, morphColors: T.morphAttributes.color !== void 0, morphTargetsCount: _, morphTextureStride: H, numDirLights: R.directional.length, numPointLights: R.point.length, numSpotLights: R.spot.length, numSpotLightMaps: R.spotLightMap.length, numRectAreaLights: R.rectArea.length, numHemiLights: R.hemi.length, numDirLightShadows: R.directionalShadowMap.length, numPointLightShadows: R.pointShadowMap.length, numSpotLightShadows: R.spotShadowMap.length, numSpotLightShadowsWithMaps: R.numSpotLightShadowsWithMaps, numLightProbes: R.numLightProbes, numClippingPlanes: o.numPlanes, numClipIntersection: o.numIntersection, dithering: U.dithering, shadowMapEnabled: n.shadowMap.enabled && k.length > 0, shadowMapType: n.shadowMap.type, toneMapping: Pt, decodeVideoTexture: gt && U.map.isVideoTexture === true && Ae.getTransfer(U.map.colorSpace) === ue, decodeVideoTextureEmissive: rt && U.emissiveMap.isVideoTexture === true && Ae.getTransfer(U.emissiveMap.colorSpace) === ue, premultipliedAlpha: U.premultipliedAlpha, doubleSided: U.side === ii, flipSided: U.side === Xe, useDepthPacking: U.depthPacking >= 0, depthPacking: U.depthPacking || 0, index0AttributeName: U.index0AttributeName, extensionClipCullDistance: Tt && U.extensions.clipCullDistance === true && i.has("WEBGL_clip_cull_distance"), extensionMultiDraw: (Tt && U.extensions.multiDraw === true || P) && i.has("WEBGL_multi_draw"), rendererExtensionParallelShaderCompile: i.has("KHR_parallel_shader_compile"), customProgramCacheKey: U.customProgramCacheKey() };
      return Ye.vertexUv1s = l.has(1), Ye.vertexUv2s = l.has(2), Ye.vertexUv3s = l.has(3), l.clear(), Ye;
    }
    function m(U) {
      let R = [];
      if (U.shaderID ? R.push(U.shaderID) : (R.push(U.customVertexShaderID), R.push(U.customFragmentShaderID)), U.defines !== void 0) for (let k in U.defines) R.push(k), R.push(U.defines[k]);
      return U.isRawShaderMaterial === false && (d(R, U), I(R, U), R.push(n.outputColorSpace)), R.push(U.customProgramCacheKey), R.join();
    }
    function d(U, R) {
      U.push(R.precision), U.push(R.outputColorSpace), U.push(R.envMapMode), U.push(R.envMapCubeUVHeight), U.push(R.mapUv), U.push(R.alphaMapUv), U.push(R.lightMapUv), U.push(R.aoMapUv), U.push(R.bumpMapUv), U.push(R.normalMapUv), U.push(R.displacementMapUv), U.push(R.emissiveMapUv), U.push(R.metalnessMapUv), U.push(R.roughnessMapUv), U.push(R.anisotropyMapUv), U.push(R.clearcoatMapUv), U.push(R.clearcoatNormalMapUv), U.push(R.clearcoatRoughnessMapUv), U.push(R.iridescenceMapUv), U.push(R.iridescenceThicknessMapUv), U.push(R.sheenColorMapUv), U.push(R.sheenRoughnessMapUv), U.push(R.specularMapUv), U.push(R.specularColorMapUv), U.push(R.specularIntensityMapUv), U.push(R.transmissionMapUv), U.push(R.thicknessMapUv), U.push(R.combine), U.push(R.fogExp2), U.push(R.sizeAttenuation), U.push(R.morphTargetsCount), U.push(R.morphAttributeCount), U.push(R.numDirLights), U.push(R.numPointLights), U.push(R.numSpotLights), U.push(R.numSpotLightMaps), U.push(R.numHemiLights), U.push(R.numRectAreaLights), U.push(R.numDirLightShadows), U.push(R.numPointLightShadows), U.push(R.numSpotLightShadows), U.push(R.numSpotLightShadowsWithMaps), U.push(R.numLightProbes), U.push(R.shadowMapType), U.push(R.toneMapping), U.push(R.numClippingPlanes), U.push(R.numClipIntersection), U.push(R.depthPacking);
    }
    function I(U, R) {
      r.disableAll(), R.supportsVertexTextures && r.enable(0), R.instancing && r.enable(1), R.instancingColor && r.enable(2), R.instancingMorph && r.enable(3), R.matcap && r.enable(4), R.envMap && r.enable(5), R.normalMapObjectSpace && r.enable(6), R.normalMapTangentSpace && r.enable(7), R.clearcoat && r.enable(8), R.iridescence && r.enable(9), R.alphaTest && r.enable(10), R.vertexColors && r.enable(11), R.vertexAlphas && r.enable(12), R.vertexUv1s && r.enable(13), R.vertexUv2s && r.enable(14), R.vertexUv3s && r.enable(15), R.vertexTangents && r.enable(16), R.anisotropy && r.enable(17), R.alphaHash && r.enable(18), R.batching && r.enable(19), R.dispersion && r.enable(20), R.batchingColor && r.enable(21), R.gradientMap && r.enable(22), U.push(r.mask), r.disableAll(), R.fog && r.enable(0), R.useFog && r.enable(1), R.flatShading && r.enable(2), R.logarithmicDepthBuffer && r.enable(3), R.reversedDepthBuffer && r.enable(4), R.skinning && r.enable(5), R.morphTargets && r.enable(6), R.morphNormals && r.enable(7), R.morphColors && r.enable(8), R.premultipliedAlpha && r.enable(9), R.shadowMapEnabled && r.enable(10), R.doubleSided && r.enable(11), R.flipSided && r.enable(12), R.useDepthPacking && r.enable(13), R.dithering && r.enable(14), R.transmission && r.enable(15), R.sheen && r.enable(16), R.opaque && r.enable(17), R.pointsUvs && r.enable(18), R.decodeVideoTexture && r.enable(19), R.decodeVideoTextureEmissive && r.enable(20), R.alphaToCoverage && r.enable(21), U.push(r.mask);
    }
    function S(U) {
      let R = u[U.type], k;
      if (R) {
        let y = Sn[R];
        k = cm.clone(y.uniforms);
      } else k = U.uniforms;
      return k;
    }
    function C(U, R) {
      let k;
      for (let y = 0, V = c.length; y < V; y++) {
        let w = c[y];
        if (w.cacheKey === R) {
          k = w, ++k.usedTimes;
          break;
        }
      }
      return k === void 0 && (k = new CR(n, R, U, a), c.push(k)), k;
    }
    function Q(U) {
      if (--U.usedTimes === 0) {
        let R = c.indexOf(U);
        c[R] = c[c.length - 1], c.pop(), U.destroy();
      }
    }
    function B(U) {
      A.remove(U);
    }
    function q() {
      A.dispose();
    }
    return { getParameters: g, getProgramCacheKey: m, getUniforms: S, acquireProgram: C, releaseProgram: Q, releaseShaderCache: B, programs: c, dispose: q };
  }
  function QR() {
    let n = /* @__PURE__ */ new WeakMap();
    function t(o) {
      return n.has(o);
    }
    function e(o) {
      let r = n.get(o);
      return r === void 0 && (r = {}, n.set(o, r)), r;
    }
    function i(o) {
      n.delete(o);
    }
    function s(o, r, A) {
      n.get(o)[r] = A;
    }
    function a() {
      n = /* @__PURE__ */ new WeakMap();
    }
    return { has: t, get: e, remove: i, update: s, dispose: a };
  }
  function YR(n, t) {
    return n.groupOrder !== t.groupOrder ? n.groupOrder - t.groupOrder : n.renderOrder !== t.renderOrder ? n.renderOrder - t.renderOrder : n.material.id !== t.material.id ? n.material.id - t.material.id : n.z !== t.z ? n.z - t.z : n.id - t.id;
  }
  function Fm(n, t) {
    return n.groupOrder !== t.groupOrder ? n.groupOrder - t.groupOrder : n.renderOrder !== t.renderOrder ? n.renderOrder - t.renderOrder : n.z !== t.z ? t.z - n.z : n.id - t.id;
  }
  function Tm() {
    let n = [], t = 0, e = [], i = [], s = [];
    function a() {
      t = 0, e.length = 0, i.length = 0, s.length = 0;
    }
    function o(h, p, E, u, M, g) {
      let m = n[t];
      return m === void 0 ? (m = { id: h.id, object: h, geometry: p, material: E, groupOrder: u, renderOrder: h.renderOrder, z: M, group: g }, n[t] = m) : (m.id = h.id, m.object = h, m.geometry = p, m.material = E, m.groupOrder = u, m.renderOrder = h.renderOrder, m.z = M, m.group = g), t++, m;
    }
    function r(h, p, E, u, M, g) {
      let m = o(h, p, E, u, M, g);
      E.transmission > 0 ? i.push(m) : E.transparent === true ? s.push(m) : e.push(m);
    }
    function A(h, p, E, u, M, g) {
      let m = o(h, p, E, u, M, g);
      E.transmission > 0 ? i.unshift(m) : E.transparent === true ? s.unshift(m) : e.unshift(m);
    }
    function l(h, p) {
      e.length > 1 && e.sort(h || YR), i.length > 1 && i.sort(p || Fm), s.length > 1 && s.sort(p || Fm);
    }
    function c() {
      for (let h = t, p = n.length; h < p; h++) {
        let E = n[h];
        if (E.id === null) break;
        E.id = null, E.object = null, E.geometry = null, E.material = null, E.group = null;
      }
    }
    return { opaque: e, transmissive: i, transparent: s, init: a, push: r, unshift: A, finish: c, sort: l };
  }
  function qR() {
    let n = /* @__PURE__ */ new WeakMap();
    function t(i, s) {
      let a = n.get(i), o;
      return a === void 0 ? (o = new Tm(), n.set(i, [o])) : s >= a.length ? (o = new Tm(), a.push(o)) : o = a[s], o;
    }
    function e() {
      n = /* @__PURE__ */ new WeakMap();
    }
    return { get: t, dispose: e };
  }
  function BR() {
    let n = {};
    return { get: function(t) {
      if (n[t.id] !== void 0) return n[t.id];
      let e;
      switch (t.type) {
        case "DirectionalLight":
          e = { direction: new D(), color: new Gt() };
          break;
        case "SpotLight":
          e = { position: new D(), direction: new D(), color: new Gt(), distance: 0, coneCos: 0, penumbraCos: 0, decay: 0 };
          break;
        case "PointLight":
          e = { position: new D(), color: new Gt(), distance: 0, decay: 0 };
          break;
        case "HemisphereLight":
          e = { direction: new D(), skyColor: new Gt(), groundColor: new Gt() };
          break;
        case "RectAreaLight":
          e = { color: new Gt(), position: new D(), halfWidth: new D(), halfHeight: new D() };
          break;
      }
      return n[t.id] = e, e;
    } };
  }
  function GR() {
    let n = {};
    return { get: function(t) {
      if (n[t.id] !== void 0) return n[t.id];
      let e;
      switch (t.type) {
        case "DirectionalLight":
          e = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new ut() };
          break;
        case "SpotLight":
          e = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new ut() };
          break;
        case "PointLight":
          e = { shadowIntensity: 1, shadowBias: 0, shadowNormalBias: 0, shadowRadius: 1, shadowMapSize: new ut(), shadowCameraNear: 1, shadowCameraFar: 1e3 };
          break;
      }
      return n[t.id] = e, e;
    } };
  }
  var KR = 0;
  function fR(n, t) {
    return (t.castShadow ? 2 : 0) - (n.castShadow ? 2 : 0) + (t.map ? 1 : 0) - (n.map ? 1 : 0);
  }
  function WR(n) {
    let t = new BR(), e = GR(), i = { version: 0, hash: { directionalLength: -1, pointLength: -1, spotLength: -1, rectAreaLength: -1, hemiLength: -1, numDirectionalShadows: -1, numPointShadows: -1, numSpotShadows: -1, numSpotMaps: -1, numLightProbes: -1 }, ambient: [0, 0, 0], probe: [], directional: [], directionalShadow: [], directionalShadowMap: [], directionalShadowMatrix: [], spot: [], spotLightMap: [], spotShadow: [], spotShadowMap: [], spotLightMatrix: [], rectArea: [], rectAreaLTC1: null, rectAreaLTC2: null, point: [], pointShadow: [], pointShadowMap: [], pointShadowMatrix: [], hemi: [], numSpotLightShadowsWithMaps: 0, numLightProbes: 0 };
    for (let l = 0; l < 9; l++) i.probe.push(new D());
    let s = new D(), a = new Ht(), o = new Ht();
    function r(l) {
      let c = 0, h = 0, p = 0;
      for (let U = 0; U < 9; U++) i.probe[U].set(0, 0, 0);
      let E = 0, u = 0, M = 0, g = 0, m = 0, d = 0, I = 0, S = 0, C = 0, Q = 0, B = 0;
      l.sort(fR);
      for (let U = 0, R = l.length; U < R; U++) {
        let k = l[U], y = k.color, V = k.intensity, w = k.distance, T = k.shadow && k.shadow.map ? k.shadow.map.texture : null;
        if (k.isAmbientLight) c += y.r * V, h += y.g * V, p += y.b * V;
        else if (k.isLightProbe) {
          for (let N = 0; N < 9; N++) i.probe[N].addScaledVector(k.sh.coefficients[N], V);
          B++;
        } else if (k.isDirectionalLight) {
          let N = t.get(k);
          if (N.color.copy(k.color).multiplyScalar(k.intensity), k.castShadow) {
            let W = k.shadow, b = e.get(k);
            b.shadowIntensity = W.intensity, b.shadowBias = W.bias, b.shadowNormalBias = W.normalBias, b.shadowRadius = W.radius, b.shadowMapSize = W.mapSize, i.directionalShadow[E] = b, i.directionalShadowMap[E] = T, i.directionalShadowMatrix[E] = k.shadow.matrix, d++;
          }
          i.directional[E] = N, E++;
        } else if (k.isSpotLight) {
          let N = t.get(k);
          N.position.setFromMatrixPosition(k.matrixWorld), N.color.copy(y).multiplyScalar(V), N.distance = w, N.coneCos = Math.cos(k.angle), N.penumbraCos = Math.cos(k.angle * (1 - k.penumbra)), N.decay = k.decay, i.spot[M] = N;
          let W = k.shadow;
          if (k.map && (i.spotLightMap[C] = k.map, C++, W.updateMatrices(k), k.castShadow && Q++), i.spotLightMatrix[M] = W.matrix, k.castShadow) {
            let b = e.get(k);
            b.shadowIntensity = W.intensity, b.shadowBias = W.bias, b.shadowNormalBias = W.normalBias, b.shadowRadius = W.radius, b.shadowMapSize = W.mapSize, i.spotShadow[M] = b, i.spotShadowMap[M] = T, S++;
          }
          M++;
        } else if (k.isRectAreaLight) {
          let N = t.get(k);
          N.color.copy(y).multiplyScalar(V), N.halfWidth.set(k.width * 0.5, 0, 0), N.halfHeight.set(0, k.height * 0.5, 0), i.rectArea[g] = N, g++;
        } else if (k.isPointLight) {
          let N = t.get(k);
          if (N.color.copy(k.color).multiplyScalar(k.intensity), N.distance = k.distance, N.decay = k.decay, k.castShadow) {
            let W = k.shadow, b = e.get(k);
            b.shadowIntensity = W.intensity, b.shadowBias = W.bias, b.shadowNormalBias = W.normalBias, b.shadowRadius = W.radius, b.shadowMapSize = W.mapSize, b.shadowCameraNear = W.camera.near, b.shadowCameraFar = W.camera.far, i.pointShadow[u] = b, i.pointShadowMap[u] = T, i.pointShadowMatrix[u] = k.shadow.matrix, I++;
          }
          i.point[u] = N, u++;
        } else if (k.isHemisphereLight) {
          let N = t.get(k);
          N.skyColor.copy(k.color).multiplyScalar(V), N.groundColor.copy(k.groundColor).multiplyScalar(V), i.hemi[m] = N, m++;
        }
      }
      g > 0 && (n.has("OES_texture_float_linear") === true ? (i.rectAreaLTC1 = Qt.LTC_FLOAT_1, i.rectAreaLTC2 = Qt.LTC_FLOAT_2) : (i.rectAreaLTC1 = Qt.LTC_HALF_1, i.rectAreaLTC2 = Qt.LTC_HALF_2)), i.ambient[0] = c, i.ambient[1] = h, i.ambient[2] = p;
      let q = i.hash;
      (q.directionalLength !== E || q.pointLength !== u || q.spotLength !== M || q.rectAreaLength !== g || q.hemiLength !== m || q.numDirectionalShadows !== d || q.numPointShadows !== I || q.numSpotShadows !== S || q.numSpotMaps !== C || q.numLightProbes !== B) && (i.directional.length = E, i.spot.length = M, i.rectArea.length = g, i.point.length = u, i.hemi.length = m, i.directionalShadow.length = d, i.directionalShadowMap.length = d, i.pointShadow.length = I, i.pointShadowMap.length = I, i.spotShadow.length = S, i.spotShadowMap.length = S, i.directionalShadowMatrix.length = d, i.pointShadowMatrix.length = I, i.spotLightMatrix.length = S + C - Q, i.spotLightMap.length = C, i.numSpotLightShadowsWithMaps = Q, i.numLightProbes = B, q.directionalLength = E, q.pointLength = u, q.spotLength = M, q.rectAreaLength = g, q.hemiLength = m, q.numDirectionalShadows = d, q.numPointShadows = I, q.numSpotShadows = S, q.numSpotMaps = C, q.numLightProbes = B, i.version = KR++);
    }
    function A(l, c) {
      let h = 0, p = 0, E = 0, u = 0, M = 0, g = c.matrixWorldInverse;
      for (let m = 0, d = l.length; m < d; m++) {
        let I = l[m];
        if (I.isDirectionalLight) {
          let S = i.directional[h];
          S.direction.setFromMatrixPosition(I.matrixWorld), s.setFromMatrixPosition(I.target.matrixWorld), S.direction.sub(s), S.direction.transformDirection(g), h++;
        } else if (I.isSpotLight) {
          let S = i.spot[E];
          S.position.setFromMatrixPosition(I.matrixWorld), S.position.applyMatrix4(g), S.direction.setFromMatrixPosition(I.matrixWorld), s.setFromMatrixPosition(I.target.matrixWorld), S.direction.sub(s), S.direction.transformDirection(g), E++;
        } else if (I.isRectAreaLight) {
          let S = i.rectArea[u];
          S.position.setFromMatrixPosition(I.matrixWorld), S.position.applyMatrix4(g), o.identity(), a.copy(I.matrixWorld), a.premultiply(g), o.extractRotation(a), S.halfWidth.set(I.width * 0.5, 0, 0), S.halfHeight.set(0, I.height * 0.5, 0), S.halfWidth.applyMatrix4(o), S.halfHeight.applyMatrix4(o), u++;
        } else if (I.isPointLight) {
          let S = i.point[p];
          S.position.setFromMatrixPosition(I.matrixWorld), S.position.applyMatrix4(g), p++;
        } else if (I.isHemisphereLight) {
          let S = i.hemi[M];
          S.direction.setFromMatrixPosition(I.matrixWorld), S.direction.transformDirection(g), M++;
        }
      }
    }
    return { setup: r, setupView: A, state: i };
  }
  function Nm(n) {
    let t = new WR(n), e = [], i = [];
    function s(c) {
      l.camera = c, e.length = 0, i.length = 0;
    }
    function a(c) {
      e.push(c);
    }
    function o(c) {
      i.push(c);
    }
    function r() {
      t.setup(e);
    }
    function A(c) {
      t.setupView(e, c);
    }
    let l = { lightsArray: e, shadowsArray: i, camera: null, lights: t, transmissionRenderTarget: {} };
    return { init: s, state: l, setupLights: r, setupLightsView: A, pushLight: a, pushShadow: o };
  }
  function DR(n) {
    let t = /* @__PURE__ */ new WeakMap();
    function e(s, a = 0) {
      let o = t.get(s), r;
      return o === void 0 ? (r = new Nm(n), t.set(s, [r])) : a >= o.length ? (r = new Nm(n), o.push(r)) : r = o[a], r;
    }
    function i() {
      t = /* @__PURE__ */ new WeakMap();
    }
    return { get: e, dispose: i };
  }
  var VR = `void main() {
	gl_Position = vec4( position, 1.0 );
}`, xR = `uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;
  function wR(n, t, e) {
    let i = new Ga(), s = new ut(), a = new ut(), o = new pe(), r = new RA({ depthPacking: _E }), A = new UA(), l = {}, c = e.maxTextureSize, h = { [vi]: Xe, [Xe]: vi, [ii]: ii }, p = new gi({ defines: { VSM_SAMPLES: 8 }, uniforms: { shadow_pass: { value: null }, resolution: { value: new ut() }, radius: { value: 4 } }, vertexShader: VR, fragmentShader: xR }), E = p.clone();
    E.defines.HORIZONTAL_PASS = 1;
    let u = new ye();
    u.setAttribute("position", new Fe(new Float32Array([-1, -1, 0.5, 3, -1, 0.5, -1, 3, 0.5]), 3));
    let M = new Se(u, p), g = this;
    this.enabled = false, this.autoUpdate = true, this.needsUpdate = false, this.type = Lc;
    let m = this.type;
    this.render = function(Q, B, q) {
      if (g.enabled === false || g.autoUpdate === false && g.needsUpdate === false || Q.length === 0) return;
      let U = n.getRenderTarget(), R = n.getActiveCubeFace(), k = n.getActiveMipmapLevel(), y = n.state;
      y.setBlending(Zn), y.buffers.depth.getReversed() === true ? y.buffers.color.setClear(0, 0, 0, 0) : y.buffers.color.setClear(1, 1, 1, 1), y.buffers.depth.setTest(true), y.setScissorTest(false);
      let V = m !== Mn && this.type === Mn, w = m === Mn && this.type !== Mn;
      for (let T = 0, N = Q.length; T < N; T++) {
        let W = Q[T], b = W.shadow;
        if (b === void 0) {
          console.warn("THREE.WebGLShadowMap:", W, "has no shadow.");
          continue;
        }
        if (b.autoUpdate === false && b.needsUpdate === false) continue;
        s.copy(b.mapSize);
        let X = b.getFrameExtents();
        if (s.multiply(X), a.copy(b.mapSize), (s.x > c || s.y > c) && (s.x > c && (a.x = Math.floor(c / X.x), s.x = a.x * X.x, b.mapSize.x = a.x), s.y > c && (a.y = Math.floor(c / X.y), s.y = a.y * X.y, b.mapSize.y = a.y)), b.map === null || V === true || w === true) {
          let _ = this.type !== Mn ? { minFilter: je, magFilter: je } : {};
          b.map !== null && b.map.dispose(), b.map = new En(s.x, s.y, _), b.map.texture.name = W.name + ".shadowMap", b.camera.updateProjectionMatrix();
        }
        n.setRenderTarget(b.map), n.clear();
        let J = b.getViewportCount();
        for (let _ = 0; _ < J; _++) {
          let H = b.getViewport(_);
          o.set(a.x * H.x, a.y * H.y, a.x * H.z, a.y * H.w), y.viewport(o), b.updateMatrices(W, _), i = b.getFrustum(), S(B, q, b.camera, W, this.type);
        }
        b.isPointLightShadow !== true && this.type === Mn && d(b, q), b.needsUpdate = false;
      }
      m = this.type, g.needsUpdate = false, n.setRenderTarget(U, R, k);
    };
    function d(Q, B) {
      let q = t.update(M);
      p.defines.VSM_SAMPLES !== Q.blurSamples && (p.defines.VSM_SAMPLES = Q.blurSamples, E.defines.VSM_SAMPLES = Q.blurSamples, p.needsUpdate = true, E.needsUpdate = true), Q.mapPass === null && (Q.mapPass = new En(s.x, s.y)), p.uniforms.shadow_pass.value = Q.map.texture, p.uniforms.resolution.value = Q.mapSize, p.uniforms.radius.value = Q.radius, n.setRenderTarget(Q.mapPass), n.clear(), n.renderBufferDirect(B, null, q, p, M, null), E.uniforms.shadow_pass.value = Q.mapPass.texture, E.uniforms.resolution.value = Q.mapSize, E.uniforms.radius.value = Q.radius, n.setRenderTarget(Q.map), n.clear(), n.renderBufferDirect(B, null, q, E, M, null);
    }
    function I(Q, B, q, U) {
      let R = null, k = q.isPointLight === true ? Q.customDistanceMaterial : Q.customDepthMaterial;
      if (k !== void 0) R = k;
      else if (R = q.isPointLight === true ? A : r, n.localClippingEnabled && B.clipShadows === true && Array.isArray(B.clippingPlanes) && B.clippingPlanes.length !== 0 || B.displacementMap && B.displacementScale !== 0 || B.alphaMap && B.alphaTest > 0 || B.map && B.alphaTest > 0 || B.alphaToCoverage === true) {
        let y = R.uuid, V = B.uuid, w = l[y];
        w === void 0 && (w = {}, l[y] = w);
        let T = w[V];
        T === void 0 && (T = R.clone(), w[V] = T, B.addEventListener("dispose", C)), R = T;
      }
      if (R.visible = B.visible, R.wireframe = B.wireframe, U === Mn ? R.side = B.shadowSide !== null ? B.shadowSide : B.side : R.side = B.shadowSide !== null ? B.shadowSide : h[B.side], R.alphaMap = B.alphaMap, R.alphaTest = B.alphaToCoverage === true ? 0.5 : B.alphaTest, R.map = B.map, R.clipShadows = B.clipShadows, R.clippingPlanes = B.clippingPlanes, R.clipIntersection = B.clipIntersection, R.displacementMap = B.displacementMap, R.displacementScale = B.displacementScale, R.displacementBias = B.displacementBias, R.wireframeLinewidth = B.wireframeLinewidth, R.linewidth = B.linewidth, q.isPointLight === true && R.isMeshDistanceMaterial === true) {
        let y = n.properties.get(R);
        y.light = q;
      }
      return R;
    }
    function S(Q, B, q, U, R) {
      if (Q.visible === false) return;
      if (Q.layers.test(B.layers) && (Q.isMesh || Q.isLine || Q.isPoints) && (Q.castShadow || Q.receiveShadow && R === Mn) && (!Q.frustumCulled || i.intersectsObject(Q))) {
        Q.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse, Q.matrixWorld);
        let V = t.update(Q), w = Q.material;
        if (Array.isArray(w)) {
          let T = V.groups;
          for (let N = 0, W = T.length; N < W; N++) {
            let b = T[N], X = w[b.materialIndex];
            if (X && X.visible) {
              let J = I(Q, X, U, R);
              Q.onBeforeShadow(n, Q, B, q, V, J, b), n.renderBufferDirect(q, null, V, J, Q, b), Q.onAfterShadow(n, Q, B, q, V, J, b);
            }
          }
        } else if (w.visible) {
          let T = I(Q, w, U, R);
          Q.onBeforeShadow(n, Q, B, q, V, T, null), n.renderBufferDirect(q, null, V, T, Q, null), Q.onAfterShadow(n, Q, B, q, V, T, null);
        }
      }
      let y = Q.children;
      for (let V = 0, w = y.length; V < w; V++) S(y[V], B, q, U, R);
    }
    function C(Q) {
      Q.target.removeEventListener("dispose", C);
      for (let q in l) {
        let U = l[q], R = Q.target.uuid;
        R in U && (U[R].dispose(), delete U[R]);
      }
    }
  }
  var FR = { [KA]: fA, [WA]: xA, [DA]: wA, [ks]: VA, [fA]: KA, [xA]: WA, [wA]: DA, [VA]: ks };
  function TR(n, t) {
    function e() {
      let F = false, dt = new pe(), kt = null, Dt = new pe(0, 0, 0, 0);
      return { setMask: function(St) {
        kt !== St && !F && (n.colorMask(St, St, St, St), kt = St);
      }, setLocked: function(St) {
        F = St;
      }, setClear: function(St, pt, Tt, Pt, Ye) {
        Ye === true && (St *= Pt, pt *= Pt, Tt *= Pt), dt.set(St, pt, Tt, Pt), Dt.equals(dt) === false && (n.clearColor(St, pt, Tt, Pt), Dt.copy(dt));
      }, reset: function() {
        F = false, kt = null, Dt.set(-1, 0, 0, 0);
      } };
    }
    function i() {
      let F = false, dt = false, kt = null, Dt = null, St = null;
      return { setReversed: function(pt) {
        if (dt !== pt) {
          let Tt = t.get("EXT_clip_control");
          pt ? Tt.clipControlEXT(Tt.LOWER_LEFT_EXT, Tt.ZERO_TO_ONE_EXT) : Tt.clipControlEXT(Tt.LOWER_LEFT_EXT, Tt.NEGATIVE_ONE_TO_ONE_EXT), dt = pt;
          let Pt = St;
          St = null, this.setClear(Pt);
        }
      }, getReversed: function() {
        return dt;
      }, setTest: function(pt) {
        pt ? lt(n.DEPTH_TEST) : Ct(n.DEPTH_TEST);
      }, setMask: function(pt) {
        kt !== pt && !F && (n.depthMask(pt), kt = pt);
      }, setFunc: function(pt) {
        if (dt && (pt = FR[pt]), Dt !== pt) {
          switch (pt) {
            case KA:
              n.depthFunc(n.NEVER);
              break;
            case fA:
              n.depthFunc(n.ALWAYS);
              break;
            case WA:
              n.depthFunc(n.LESS);
              break;
            case ks:
              n.depthFunc(n.LEQUAL);
              break;
            case DA:
              n.depthFunc(n.EQUAL);
              break;
            case VA:
              n.depthFunc(n.GEQUAL);
              break;
            case xA:
              n.depthFunc(n.GREATER);
              break;
            case wA:
              n.depthFunc(n.NOTEQUAL);
              break;
            default:
              n.depthFunc(n.LEQUAL);
          }
          Dt = pt;
        }
      }, setLocked: function(pt) {
        F = pt;
      }, setClear: function(pt) {
        St !== pt && (dt && (pt = 1 - pt), n.clearDepth(pt), St = pt);
      }, reset: function() {
        F = false, kt = null, Dt = null, St = null, dt = false;
      } };
    }
    function s() {
      let F = false, dt = null, kt = null, Dt = null, St = null, pt = null, Tt = null, Pt = null, Ye = null;
      return { setTest: function(Ee) {
        F || (Ee ? lt(n.STENCIL_TEST) : Ct(n.STENCIL_TEST));
      }, setMask: function(Ee) {
        dt !== Ee && !F && (n.stencilMask(Ee), dt = Ee);
      }, setFunc: function(Ee, Qn, rn) {
        (kt !== Ee || Dt !== Qn || St !== rn) && (n.stencilFunc(Ee, Qn, rn), kt = Ee, Dt = Qn, St = rn);
      }, setOp: function(Ee, Qn, rn) {
        (pt !== Ee || Tt !== Qn || Pt !== rn) && (n.stencilOp(Ee, Qn, rn), pt = Ee, Tt = Qn, Pt = rn);
      }, setLocked: function(Ee) {
        F = Ee;
      }, setClear: function(Ee) {
        Ye !== Ee && (n.clearStencil(Ee), Ye = Ee);
      }, reset: function() {
        F = false, dt = null, kt = null, Dt = null, St = null, pt = null, Tt = null, Pt = null, Ye = null;
      } };
    }
    let a = new e(), o = new i(), r = new s(), A = /* @__PURE__ */ new WeakMap(), l = /* @__PURE__ */ new WeakMap(), c = {}, h = {}, p = /* @__PURE__ */ new WeakMap(), E = [], u = null, M = false, g = null, m = null, d = null, I = null, S = null, C = null, Q = null, B = new Gt(0, 0, 0), q = 0, U = false, R = null, k = null, y = null, V = null, w = null, T = n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS), N = false, W = 0, b = n.getParameter(n.VERSION);
    b.indexOf("WebGL") !== -1 ? (W = parseFloat(/^WebGL (\d)/.exec(b)[1]), N = W >= 1) : b.indexOf("OpenGL ES") !== -1 && (W = parseFloat(/^OpenGL ES (\d)/.exec(b)[1]), N = W >= 2);
    let X = null, J = {}, _ = n.getParameter(n.SCISSOR_BOX), H = n.getParameter(n.VIEWPORT), Rt = new pe().fromArray(_), ct = new pe().fromArray(H);
    function mt(F, dt, kt, Dt) {
      let St = new Uint8Array(4), pt = n.createTexture();
      n.bindTexture(F, pt), n.texParameteri(F, n.TEXTURE_MIN_FILTER, n.NEAREST), n.texParameteri(F, n.TEXTURE_MAG_FILTER, n.NEAREST);
      for (let Tt = 0; Tt < kt; Tt++) F === n.TEXTURE_3D || F === n.TEXTURE_2D_ARRAY ? n.texImage3D(dt, 0, n.RGBA, 1, 1, Dt, 0, n.RGBA, n.UNSIGNED_BYTE, St) : n.texImage2D(dt + Tt, 0, n.RGBA, 1, 1, 0, n.RGBA, n.UNSIGNED_BYTE, St);
      return pt;
    }
    let O = {};
    O[n.TEXTURE_2D] = mt(n.TEXTURE_2D, n.TEXTURE_2D, 1), O[n.TEXTURE_CUBE_MAP] = mt(n.TEXTURE_CUBE_MAP, n.TEXTURE_CUBE_MAP_POSITIVE_X, 6), O[n.TEXTURE_2D_ARRAY] = mt(n.TEXTURE_2D_ARRAY, n.TEXTURE_2D_ARRAY, 1, 1), O[n.TEXTURE_3D] = mt(n.TEXTURE_3D, n.TEXTURE_3D, 1, 1), a.setClear(0, 0, 0, 1), o.setClear(1), r.setClear(0), lt(n.DEPTH_TEST), o.setFunc(ks), x(false), L(Zc), lt(n.CULL_FACE), tt(Zn);
    function lt(F) {
      c[F] !== true && (n.enable(F), c[F] = true);
    }
    function Ct(F) {
      c[F] !== false && (n.disable(F), c[F] = false);
    }
    function v(F, dt) {
      return h[F] !== dt ? (n.bindFramebuffer(F, dt), h[F] = dt, F === n.DRAW_FRAMEBUFFER && (h[n.FRAMEBUFFER] = dt), F === n.FRAMEBUFFER && (h[n.DRAW_FRAMEBUFFER] = dt), true) : false;
    }
    function P(F, dt) {
      let kt = E, Dt = false;
      if (F) {
        kt = p.get(dt), kt === void 0 && (kt = [], p.set(dt, kt));
        let St = F.textures;
        if (kt.length !== St.length || kt[0] !== n.COLOR_ATTACHMENT0) {
          for (let pt = 0, Tt = St.length; pt < Tt; pt++) kt[pt] = n.COLOR_ATTACHMENT0 + pt;
          kt.length = St.length, Dt = true;
        }
      } else kt[0] !== n.BACK && (kt[0] = n.BACK, Dt = true);
      Dt && n.drawBuffers(kt);
    }
    function gt(F) {
      return u !== F ? (n.useProgram(F), u = F, true) : false;
    }
    let yt = { [is]: n.FUNC_ADD, [CE]: n.FUNC_SUBTRACT, [kE]: n.FUNC_REVERSE_SUBTRACT };
    yt[yE] = n.MIN, yt[QE] = n.MAX;
    let f = { [YE]: n.ZERO, [qE]: n.ONE, [BE]: n.SRC_COLOR, [oA]: n.SRC_ALPHA, [VE]: n.SRC_ALPHA_SATURATE, [WE]: n.DST_COLOR, [KE]: n.DST_ALPHA, [GE]: n.ONE_MINUS_SRC_COLOR, [rA]: n.ONE_MINUS_SRC_ALPHA, [DE]: n.ONE_MINUS_DST_COLOR, [fE]: n.ONE_MINUS_DST_ALPHA, [xE]: n.CONSTANT_COLOR, [wE]: n.ONE_MINUS_CONSTANT_COLOR, [FE]: n.CONSTANT_ALPHA, [TE]: n.ONE_MINUS_CONSTANT_ALPHA };
    function tt(F, dt, kt, Dt, St, pt, Tt, Pt, Ye, Ee) {
      if (F === Zn) {
        M === true && (Ct(n.BLEND), M = false);
        return;
      }
      if (M === false && (lt(n.BLEND), M = true), F !== UE) {
        if (F !== g || Ee !== U) {
          if ((m !== is || S !== is) && (n.blendEquation(n.FUNC_ADD), m = is, S = is), Ee) switch (F) {
            case Cs:
              n.blendFuncSeparate(n.ONE, n.ONE_MINUS_SRC_ALPHA, n.ONE, n.ONE_MINUS_SRC_ALPHA);
              break;
            case wa:
              n.blendFunc(n.ONE, n.ONE);
              break;
            case bc:
              n.blendFuncSeparate(n.ZERO, n.ONE_MINUS_SRC_COLOR, n.ZERO, n.ONE);
              break;
            case jc:
              n.blendFuncSeparate(n.DST_COLOR, n.ONE_MINUS_SRC_ALPHA, n.ZERO, n.ONE);
              break;
            default:
              console.error("THREE.WebGLState: Invalid blending: ", F);
              break;
          }
          else switch (F) {
            case Cs:
              n.blendFuncSeparate(n.SRC_ALPHA, n.ONE_MINUS_SRC_ALPHA, n.ONE, n.ONE_MINUS_SRC_ALPHA);
              break;
            case wa:
              n.blendFuncSeparate(n.SRC_ALPHA, n.ONE, n.ONE, n.ONE);
              break;
            case bc:
              console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");
              break;
            case jc:
              console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");
              break;
            default:
              console.error("THREE.WebGLState: Invalid blending: ", F);
              break;
          }
          d = null, I = null, C = null, Q = null, B.set(0, 0, 0), q = 0, g = F, U = Ee;
        }
        return;
      }
      St = St || dt, pt = pt || kt, Tt = Tt || Dt, (dt !== m || St !== S) && (n.blendEquationSeparate(yt[dt], yt[St]), m = dt, S = St), (kt !== d || Dt !== I || pt !== C || Tt !== Q) && (n.blendFuncSeparate(f[kt], f[Dt], f[pt], f[Tt]), d = kt, I = Dt, C = pt, Q = Tt), (Pt.equals(B) === false || Ye !== q) && (n.blendColor(Pt.r, Pt.g, Pt.b, Ye), B.copy(Pt), q = Ye), g = F, U = false;
    }
    function st(F, dt) {
      F.side === ii ? Ct(n.CULL_FACE) : lt(n.CULL_FACE);
      let kt = F.side === Xe;
      dt && (kt = !kt), x(kt), F.blending === Cs && F.transparent === false ? tt(Zn) : tt(F.blending, F.blendEquation, F.blendSrc, F.blendDst, F.blendEquationAlpha, F.blendSrcAlpha, F.blendDstAlpha, F.blendColor, F.blendAlpha, F.premultipliedAlpha), o.setFunc(F.depthFunc), o.setTest(F.depthTest), o.setMask(F.depthWrite), a.setMask(F.colorWrite);
      let Dt = F.stencilWrite;
      r.setTest(Dt), Dt && (r.setMask(F.stencilWriteMask), r.setFunc(F.stencilFunc, F.stencilRef, F.stencilFuncMask), r.setOp(F.stencilFail, F.stencilZFail, F.stencilZPass)), rt(F.polygonOffset, F.polygonOffsetFactor, F.polygonOffsetUnits), F.alphaToCoverage === true ? lt(n.SAMPLE_ALPHA_TO_COVERAGE) : Ct(n.SAMPLE_ALPHA_TO_COVERAGE);
    }
    function x(F) {
      R !== F && (F ? n.frontFace(n.CW) : n.frontFace(n.CCW), R = F);
    }
    function L(F) {
      F !== dE ? (lt(n.CULL_FACE), F !== k && (F === Zc ? n.cullFace(n.BACK) : F === RE ? n.cullFace(n.FRONT) : n.cullFace(n.FRONT_AND_BACK))) : Ct(n.CULL_FACE), k = F;
    }
    function ot(F) {
      F !== y && (N && n.lineWidth(F), y = F);
    }
    function rt(F, dt, kt) {
      F ? (lt(n.POLYGON_OFFSET_FILL), (V !== dt || w !== kt) && (n.polygonOffset(dt, kt), V = dt, w = kt)) : Ct(n.POLYGON_OFFSET_FILL);
    }
    function ht(F) {
      F ? lt(n.SCISSOR_TEST) : Ct(n.SCISSOR_TEST);
    }
    function Vt(F) {
      F === void 0 && (F = n.TEXTURE0 + T - 1), X !== F && (n.activeTexture(F), X = F);
    }
    function Kt(F, dt, kt) {
      kt === void 0 && (X === null ? kt = n.TEXTURE0 + T - 1 : kt = X);
      let Dt = J[kt];
      Dt === void 0 && (Dt = { type: void 0, texture: void 0 }, J[kt] = Dt), (Dt.type !== F || Dt.texture !== dt) && (X !== kt && (n.activeTexture(kt), X = kt), n.bindTexture(F, dt || O[F]), Dt.type = F, Dt.texture = dt);
    }
    function K() {
      let F = J[X];
      F !== void 0 && F.type !== void 0 && (n.bindTexture(F.type, null), F.type = void 0, F.texture = void 0);
    }
    function Y() {
      try {
        n.compressedTexImage2D(...arguments);
      } catch (F) {
        console.error("THREE.WebGLState:", F);
      }
    }
    function z() {
      try {
        n.compressedTexImage3D(...arguments);
      } catch (F) {
        console.error("THREE.WebGLState:", F);
      }
    }
    function $() {
      try {
        n.texSubImage2D(...arguments);
      } catch (F) {
        console.error("THREE.WebGLState:", F);
      }
    }
    function Et() {
      try {
        n.texSubImage3D(...arguments);
      } catch (F) {
        console.error("THREE.WebGLState:", F);
      }
    }
    function at() {
      try {
        n.compressedTexSubImage2D(...arguments);
      } catch (F) {
        console.error("THREE.WebGLState:", F);
      }
    }
    function Wt() {
      try {
        n.compressedTexSubImage3D(...arguments);
      } catch (F) {
        console.error("THREE.WebGLState:", F);
      }
    }
    function Ut() {
      try {
        n.texStorage2D(...arguments);
      } catch (F) {
        console.error("THREE.WebGLState:", F);
      }
    }
    function wt() {
      try {
        n.texStorage3D(...arguments);
      } catch (F) {
        console.error("THREE.WebGLState:", F);
      }
    }
    function Ft() {
      try {
        n.texImage2D(...arguments);
      } catch (F) {
        console.error("THREE.WebGLState:", F);
      }
    }
    function Mt() {
      try {
        n.texImage3D(...arguments);
      } catch (F) {
        console.error("THREE.WebGLState:", F);
      }
    }
    function Bt(F) {
      Rt.equals(F) === false && (n.scissor(F.x, F.y, F.z, F.w), Rt.copy(F));
    }
    function vt(F) {
      ct.equals(F) === false && (n.viewport(F.x, F.y, F.z, F.w), ct.copy(F));
    }
    function Jt(F, dt) {
      let kt = l.get(dt);
      kt === void 0 && (kt = /* @__PURE__ */ new WeakMap(), l.set(dt, kt));
      let Dt = kt.get(F);
      Dt === void 0 && (Dt = n.getUniformBlockIndex(dt, F.name), kt.set(F, Dt));
    }
    function Yt(F, dt) {
      let Dt = l.get(dt).get(F);
      A.get(dt) !== Dt && (n.uniformBlockBinding(dt, Dt, F.__bindingPointIndex), A.set(dt, Dt));
    }
    function te() {
      n.disable(n.BLEND), n.disable(n.CULL_FACE), n.disable(n.DEPTH_TEST), n.disable(n.POLYGON_OFFSET_FILL), n.disable(n.SCISSOR_TEST), n.disable(n.STENCIL_TEST), n.disable(n.SAMPLE_ALPHA_TO_COVERAGE), n.blendEquation(n.FUNC_ADD), n.blendFunc(n.ONE, n.ZERO), n.blendFuncSeparate(n.ONE, n.ZERO, n.ONE, n.ZERO), n.blendColor(0, 0, 0, 0), n.colorMask(true, true, true, true), n.clearColor(0, 0, 0, 0), n.depthMask(true), n.depthFunc(n.LESS), o.setReversed(false), n.clearDepth(1), n.stencilMask(4294967295), n.stencilFunc(n.ALWAYS, 0, 4294967295), n.stencilOp(n.KEEP, n.KEEP, n.KEEP), n.clearStencil(0), n.cullFace(n.BACK), n.frontFace(n.CCW), n.polygonOffset(0, 0), n.activeTexture(n.TEXTURE0), n.bindFramebuffer(n.FRAMEBUFFER, null), n.bindFramebuffer(n.DRAW_FRAMEBUFFER, null), n.bindFramebuffer(n.READ_FRAMEBUFFER, null), n.useProgram(null), n.lineWidth(1), n.scissor(0, 0, n.canvas.width, n.canvas.height), n.viewport(0, 0, n.canvas.width, n.canvas.height), c = {}, X = null, J = {}, h = {}, p = /* @__PURE__ */ new WeakMap(), E = [], u = null, M = false, g = null, m = null, d = null, I = null, S = null, C = null, Q = null, B = new Gt(0, 0, 0), q = 0, U = false, R = null, k = null, y = null, V = null, w = null, Rt.set(0, 0, n.canvas.width, n.canvas.height), ct.set(0, 0, n.canvas.width, n.canvas.height), a.reset(), o.reset(), r.reset();
    }
    return { buffers: { color: a, depth: o, stencil: r }, enable: lt, disable: Ct, bindFramebuffer: v, drawBuffers: P, useProgram: gt, setBlending: tt, setMaterial: st, setFlipSided: x, setCullFace: L, setLineWidth: ot, setPolygonOffset: rt, setScissorTest: ht, activeTexture: Vt, bindTexture: Kt, unbindTexture: K, compressedTexImage2D: Y, compressedTexImage3D: z, texImage2D: Ft, texImage3D: Mt, updateUBOMapping: Jt, uniformBlockBinding: Yt, texStorage2D: Ut, texStorage3D: wt, texSubImage2D: $, texSubImage3D: Et, compressedTexSubImage2D: at, compressedTexSubImage3D: Wt, scissor: Bt, viewport: vt, reset: te };
  }
  function NR(n, t, e, i, s, a, o) {
    let r = t.has("WEBGL_multisampled_render_to_texture") ? t.get("WEBGL_multisampled_render_to_texture") : null, A = typeof navigator > "u" ? false : /OculusBrowser/g.test(navigator.userAgent), l = new ut(), c = /* @__PURE__ */ new WeakMap(), h, p = /* @__PURE__ */ new WeakMap(), E = false;
    try {
      E = typeof OffscreenCanvas < "u" && new OffscreenCanvas(1, 1).getContext("2d") !== null;
    } catch {
    }
    function u(K, Y) {
      return E ? new OffscreenCanvas(K, Y) : ka("canvas");
    }
    function M(K, Y, z) {
      let $ = 1, Et = Kt(K);
      if ((Et.width > z || Et.height > z) && ($ = z / Math.max(Et.width, Et.height)), $ < 1) if (typeof HTMLImageElement < "u" && K instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && K instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && K instanceof ImageBitmap || typeof VideoFrame < "u" && K instanceof VideoFrame) {
        let at = Math.floor($ * Et.width), Wt = Math.floor($ * Et.height);
        h === void 0 && (h = u(at, Wt));
        let Ut = Y ? u(at, Wt) : h;
        return Ut.width = at, Ut.height = Wt, Ut.getContext("2d").drawImage(K, 0, 0, at, Wt), console.warn("THREE.WebGLRenderer: Texture has been resized from (" + Et.width + "x" + Et.height + ") to (" + at + "x" + Wt + ")."), Ut;
      } else return "data" in K && console.warn("THREE.WebGLRenderer: Image in DataTexture is too big (" + Et.width + "x" + Et.height + ")."), K;
      return K;
    }
    function g(K) {
      return K.generateMipmaps;
    }
    function m(K) {
      n.generateMipmap(K);
    }
    function d(K) {
      return K.isWebGLCubeRenderTarget ? n.TEXTURE_CUBE_MAP : K.isWebGL3DRenderTarget ? n.TEXTURE_3D : K.isWebGLArrayRenderTarget || K.isCompressedArrayTexture ? n.TEXTURE_2D_ARRAY : n.TEXTURE_2D;
    }
    function I(K, Y, z, $, Et = false) {
      if (K !== null) {
        if (n[K] !== void 0) return n[K];
        console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '" + K + "'");
      }
      let at = Y;
      if (Y === n.RED && (z === n.FLOAT && (at = n.R32F), z === n.HALF_FLOAT && (at = n.R16F), z === n.UNSIGNED_BYTE && (at = n.R8)), Y === n.RED_INTEGER && (z === n.UNSIGNED_BYTE && (at = n.R8UI), z === n.UNSIGNED_SHORT && (at = n.R16UI), z === n.UNSIGNED_INT && (at = n.R32UI), z === n.BYTE && (at = n.R8I), z === n.SHORT && (at = n.R16I), z === n.INT && (at = n.R32I)), Y === n.RG && (z === n.FLOAT && (at = n.RG32F), z === n.HALF_FLOAT && (at = n.RG16F), z === n.UNSIGNED_BYTE && (at = n.RG8)), Y === n.RG_INTEGER && (z === n.UNSIGNED_BYTE && (at = n.RG8UI), z === n.UNSIGNED_SHORT && (at = n.RG16UI), z === n.UNSIGNED_INT && (at = n.RG32UI), z === n.BYTE && (at = n.RG8I), z === n.SHORT && (at = n.RG16I), z === n.INT && (at = n.RG32I)), Y === n.RGB_INTEGER && (z === n.UNSIGNED_BYTE && (at = n.RGB8UI), z === n.UNSIGNED_SHORT && (at = n.RGB16UI), z === n.UNSIGNED_INT && (at = n.RGB32UI), z === n.BYTE && (at = n.RGB8I), z === n.SHORT && (at = n.RGB16I), z === n.INT && (at = n.RGB32I)), Y === n.RGBA_INTEGER && (z === n.UNSIGNED_BYTE && (at = n.RGBA8UI), z === n.UNSIGNED_SHORT && (at = n.RGBA16UI), z === n.UNSIGNED_INT && (at = n.RGBA32UI), z === n.BYTE && (at = n.RGBA8I), z === n.SHORT && (at = n.RGBA16I), z === n.INT && (at = n.RGBA32I)), Y === n.RGB && (z === n.UNSIGNED_INT_5_9_9_9_REV && (at = n.RGB9_E5), z === n.UNSIGNED_INT_10F_11F_11F_REV && (at = n.R11F_G11F_B10F)), Y === n.RGBA) {
        let Wt = Et ? Io : Ae.getTransfer($);
        z === n.FLOAT && (at = n.RGBA32F), z === n.HALF_FLOAT && (at = n.RGBA16F), z === n.UNSIGNED_BYTE && (at = Wt === ue ? n.SRGB8_ALPHA8 : n.RGBA8), z === n.UNSIGNED_SHORT_4_4_4_4 && (at = n.RGBA4), z === n.UNSIGNED_SHORT_5_5_5_1 && (at = n.RGB5_A1);
      }
      return (at === n.R16F || at === n.R32F || at === n.RG16F || at === n.RG32F || at === n.RGBA16F || at === n.RGBA32F) && t.get("EXT_color_buffer_float"), at;
    }
    function S(K, Y) {
      let z;
      return K ? Y === null || Y === as || Y === Ja ? z = n.DEPTH24_STENCIL8 : Y === xi ? z = n.DEPTH32F_STENCIL8 : Y === Ta && (z = n.DEPTH24_STENCIL8, console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")) : Y === null || Y === as || Y === Ja ? z = n.DEPTH_COMPONENT24 : Y === xi ? z = n.DEPTH_COMPONENT32F : Y === Ta && (z = n.DEPTH_COMPONENT16), z;
    }
    function C(K, Y) {
      return g(K) === true || K.isFramebufferTexture && K.minFilter !== je && K.minFilter !== ze ? Math.log2(Math.max(Y.width, Y.height)) + 1 : K.mipmaps !== void 0 && K.mipmaps.length > 0 ? K.mipmaps.length : K.isCompressedTexture && Array.isArray(K.image) ? Y.mipmaps.length : 1;
    }
    function Q(K) {
      let Y = K.target;
      Y.removeEventListener("dispose", Q), q(Y), Y.isVideoTexture && c.delete(Y);
    }
    function B(K) {
      let Y = K.target;
      Y.removeEventListener("dispose", B), R(Y);
    }
    function q(K) {
      let Y = i.get(K);
      if (Y.__webglInit === void 0) return;
      let z = K.source, $ = p.get(z);
      if ($) {
        let Et = $[Y.__cacheKey];
        Et.usedTimes--, Et.usedTimes === 0 && U(K), Object.keys($).length === 0 && p.delete(z);
      }
      i.remove(K);
    }
    function U(K) {
      let Y = i.get(K);
      n.deleteTexture(Y.__webglTexture);
      let z = K.source, $ = p.get(z);
      delete $[Y.__cacheKey], o.memory.textures--;
    }
    function R(K) {
      let Y = i.get(K);
      if (K.depthTexture && (K.depthTexture.dispose(), i.remove(K.depthTexture)), K.isWebGLCubeRenderTarget) for (let $ = 0; $ < 6; $++) {
        if (Array.isArray(Y.__webglFramebuffer[$])) for (let Et = 0; Et < Y.__webglFramebuffer[$].length; Et++) n.deleteFramebuffer(Y.__webglFramebuffer[$][Et]);
        else n.deleteFramebuffer(Y.__webglFramebuffer[$]);
        Y.__webglDepthbuffer && n.deleteRenderbuffer(Y.__webglDepthbuffer[$]);
      }
      else {
        if (Array.isArray(Y.__webglFramebuffer)) for (let $ = 0; $ < Y.__webglFramebuffer.length; $++) n.deleteFramebuffer(Y.__webglFramebuffer[$]);
        else n.deleteFramebuffer(Y.__webglFramebuffer);
        if (Y.__webglDepthbuffer && n.deleteRenderbuffer(Y.__webglDepthbuffer), Y.__webglMultisampledFramebuffer && n.deleteFramebuffer(Y.__webglMultisampledFramebuffer), Y.__webglColorRenderbuffer) for (let $ = 0; $ < Y.__webglColorRenderbuffer.length; $++) Y.__webglColorRenderbuffer[$] && n.deleteRenderbuffer(Y.__webglColorRenderbuffer[$]);
        Y.__webglDepthRenderbuffer && n.deleteRenderbuffer(Y.__webglDepthRenderbuffer);
      }
      let z = K.textures;
      for (let $ = 0, Et = z.length; $ < Et; $++) {
        let at = i.get(z[$]);
        at.__webglTexture && (n.deleteTexture(at.__webglTexture), o.memory.textures--), i.remove(z[$]);
      }
      i.remove(K);
    }
    let k = 0;
    function y() {
      k = 0;
    }
    function V() {
      let K = k;
      return K >= s.maxTextures && console.warn("THREE.WebGLTextures: Trying to use " + K + " texture units while this GPU supports only " + s.maxTextures), k += 1, K;
    }
    function w(K) {
      let Y = [];
      return Y.push(K.wrapS), Y.push(K.wrapT), Y.push(K.wrapR || 0), Y.push(K.magFilter), Y.push(K.minFilter), Y.push(K.anisotropy), Y.push(K.internalFormat), Y.push(K.format), Y.push(K.type), Y.push(K.generateMipmaps), Y.push(K.premultiplyAlpha), Y.push(K.flipY), Y.push(K.unpackAlignment), Y.push(K.colorSpace), Y.join();
    }
    function T(K, Y) {
      let z = i.get(K);
      if (K.isVideoTexture && ht(K), K.isRenderTargetTexture === false && K.isExternalTexture !== true && K.version > 0 && z.__version !== K.version) {
        let $ = K.image;
        if ($ === null) console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");
        else if ($.complete === false) console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");
        else {
          O(z, K, Y);
          return;
        }
      } else K.isExternalTexture && (z.__webglTexture = K.sourceTexture ? K.sourceTexture : null);
      e.bindTexture(n.TEXTURE_2D, z.__webglTexture, n.TEXTURE0 + Y);
    }
    function N(K, Y) {
      let z = i.get(K);
      if (K.isRenderTargetTexture === false && K.version > 0 && z.__version !== K.version) {
        O(z, K, Y);
        return;
      }
      e.bindTexture(n.TEXTURE_2D_ARRAY, z.__webglTexture, n.TEXTURE0 + Y);
    }
    function W(K, Y) {
      let z = i.get(K);
      if (K.isRenderTargetTexture === false && K.version > 0 && z.__version !== K.version) {
        O(z, K, Y);
        return;
      }
      e.bindTexture(n.TEXTURE_3D, z.__webglTexture, n.TEXTURE0 + Y);
    }
    function b(K, Y) {
      let z = i.get(K);
      if (K.version > 0 && z.__version !== K.version) {
        lt(z, K, Y);
        return;
      }
      e.bindTexture(n.TEXTURE_CUBE_MAP, z.__webglTexture, n.TEXTURE0 + Y);
    }
    let X = { [pn]: n.REPEAT, [ln]: n.CLAMP_TO_EDGE, [Ua]: n.MIRRORED_REPEAT }, J = { [je]: n.NEAREST, [JA]: n.NEAREST_MIPMAP_NEAREST, [Zs]: n.NEAREST_MIPMAP_LINEAR, [ze]: n.LINEAR, [Fa]: n.LINEAR_MIPMAP_NEAREST, [tn]: n.LINEAR_MIPMAP_LINEAR }, _ = { [tm]: n.NEVER, [om]: n.ALWAYS, [em]: n.LESS, [eh]: n.LEQUAL, [im]: n.EQUAL, [am]: n.GEQUAL, [nm]: n.GREATER, [sm]: n.NOTEQUAL };
    function H(K, Y) {
      if (Y.type === xi && t.has("OES_texture_float_linear") === false && (Y.magFilter === ze || Y.magFilter === Fa || Y.magFilter === Zs || Y.magFilter === tn || Y.minFilter === ze || Y.minFilter === Fa || Y.minFilter === Zs || Y.minFilter === tn) && console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."), n.texParameteri(K, n.TEXTURE_WRAP_S, X[Y.wrapS]), n.texParameteri(K, n.TEXTURE_WRAP_T, X[Y.wrapT]), (K === n.TEXTURE_3D || K === n.TEXTURE_2D_ARRAY) && n.texParameteri(K, n.TEXTURE_WRAP_R, X[Y.wrapR]), n.texParameteri(K, n.TEXTURE_MAG_FILTER, J[Y.magFilter]), n.texParameteri(K, n.TEXTURE_MIN_FILTER, J[Y.minFilter]), Y.compareFunction && (n.texParameteri(K, n.TEXTURE_COMPARE_MODE, n.COMPARE_REF_TO_TEXTURE), n.texParameteri(K, n.TEXTURE_COMPARE_FUNC, _[Y.compareFunction])), t.has("EXT_texture_filter_anisotropic") === true) {
        if (Y.magFilter === je || Y.minFilter !== Zs && Y.minFilter !== tn || Y.type === xi && t.has("OES_texture_float_linear") === false) return;
        if (Y.anisotropy > 1 || i.get(Y).__currentAnisotropy) {
          let z = t.get("EXT_texture_filter_anisotropic");
          n.texParameterf(K, z.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(Y.anisotropy, s.getMaxAnisotropy())), i.get(Y).__currentAnisotropy = Y.anisotropy;
        }
      }
    }
    function Rt(K, Y) {
      let z = false;
      K.__webglInit === void 0 && (K.__webglInit = true, Y.addEventListener("dispose", Q));
      let $ = Y.source, Et = p.get($);
      Et === void 0 && (Et = {}, p.set($, Et));
      let at = w(Y);
      if (at !== K.__cacheKey) {
        Et[at] === void 0 && (Et[at] = { texture: n.createTexture(), usedTimes: 0 }, o.memory.textures++, z = true), Et[at].usedTimes++;
        let Wt = Et[K.__cacheKey];
        Wt !== void 0 && (Et[K.__cacheKey].usedTimes--, Wt.usedTimes === 0 && U(Y)), K.__cacheKey = at, K.__webglTexture = Et[at].texture;
      }
      return z;
    }
    function ct(K, Y, z) {
      return Math.floor(Math.floor(K / z) / Y);
    }
    function mt(K, Y, z, $) {
      let at = K.updateRanges;
      if (at.length === 0) e.texSubImage2D(n.TEXTURE_2D, 0, 0, 0, Y.width, Y.height, z, $, Y.data);
      else {
        at.sort((Mt, Bt) => Mt.start - Bt.start);
        let Wt = 0;
        for (let Mt = 1; Mt < at.length; Mt++) {
          let Bt = at[Wt], vt = at[Mt], Jt = Bt.start + Bt.count, Yt = ct(vt.start, Y.width, 4), te = ct(Bt.start, Y.width, 4);
          vt.start <= Jt + 1 && Yt === te && ct(vt.start + vt.count - 1, Y.width, 4) === Yt ? Bt.count = Math.max(Bt.count, vt.start + vt.count - Bt.start) : (++Wt, at[Wt] = vt);
        }
        at.length = Wt + 1;
        let Ut = n.getParameter(n.UNPACK_ROW_LENGTH), wt = n.getParameter(n.UNPACK_SKIP_PIXELS), Ft = n.getParameter(n.UNPACK_SKIP_ROWS);
        n.pixelStorei(n.UNPACK_ROW_LENGTH, Y.width);
        for (let Mt = 0, Bt = at.length; Mt < Bt; Mt++) {
          let vt = at[Mt], Jt = Math.floor(vt.start / 4), Yt = Math.ceil(vt.count / 4), te = Jt % Y.width, F = Math.floor(Jt / Y.width), dt = Yt, kt = 1;
          n.pixelStorei(n.UNPACK_SKIP_PIXELS, te), n.pixelStorei(n.UNPACK_SKIP_ROWS, F), e.texSubImage2D(n.TEXTURE_2D, 0, te, F, dt, kt, z, $, Y.data);
        }
        K.clearUpdateRanges(), n.pixelStorei(n.UNPACK_ROW_LENGTH, Ut), n.pixelStorei(n.UNPACK_SKIP_PIXELS, wt), n.pixelStorei(n.UNPACK_SKIP_ROWS, Ft);
      }
    }
    function O(K, Y, z) {
      let $ = n.TEXTURE_2D;
      (Y.isDataArrayTexture || Y.isCompressedArrayTexture) && ($ = n.TEXTURE_2D_ARRAY), Y.isData3DTexture && ($ = n.TEXTURE_3D);
      let Et = Rt(K, Y), at = Y.source;
      e.bindTexture($, K.__webglTexture, n.TEXTURE0 + z);
      let Wt = i.get(at);
      if (at.version !== Wt.__version || Et === true) {
        e.activeTexture(n.TEXTURE0 + z);
        let Ut = Ae.getPrimaries(Ae.workingColorSpace), wt = Y.colorSpace === bn ? null : Ae.getPrimaries(Y.colorSpace), Ft = Y.colorSpace === bn || Ut === wt ? n.NONE : n.BROWSER_DEFAULT_WEBGL;
        n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL, Y.flipY), n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL, Y.premultiplyAlpha), n.pixelStorei(n.UNPACK_ALIGNMENT, Y.unpackAlignment), n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL, Ft);
        let Mt = M(Y.image, false, s.maxTextureSize);
        Mt = Vt(Y, Mt);
        let Bt = a.convert(Y.format, Y.colorSpace), vt = a.convert(Y.type), Jt = I(Y.internalFormat, Bt, vt, Y.colorSpace, Y.isVideoTexture);
        H($, Y);
        let Yt, te = Y.mipmaps, F = Y.isVideoTexture !== true, dt = Wt.__version === void 0 || Et === true, kt = at.dataReady, Dt = C(Y, Mt);
        if (Y.isDepthTexture) Jt = S(Y.format === Za, Y.type), dt && (F ? e.texStorage2D(n.TEXTURE_2D, 1, Jt, Mt.width, Mt.height) : e.texImage2D(n.TEXTURE_2D, 0, Jt, Mt.width, Mt.height, 0, Bt, vt, null));
        else if (Y.isDataTexture) if (te.length > 0) {
          F && dt && e.texStorage2D(n.TEXTURE_2D, Dt, Jt, te[0].width, te[0].height);
          for (let St = 0, pt = te.length; St < pt; St++) Yt = te[St], F ? kt && e.texSubImage2D(n.TEXTURE_2D, St, 0, 0, Yt.width, Yt.height, Bt, vt, Yt.data) : e.texImage2D(n.TEXTURE_2D, St, Jt, Yt.width, Yt.height, 0, Bt, vt, Yt.data);
          Y.generateMipmaps = false;
        } else F ? (dt && e.texStorage2D(n.TEXTURE_2D, Dt, Jt, Mt.width, Mt.height), kt && mt(Y, Mt, Bt, vt)) : e.texImage2D(n.TEXTURE_2D, 0, Jt, Mt.width, Mt.height, 0, Bt, vt, Mt.data);
        else if (Y.isCompressedTexture) if (Y.isCompressedArrayTexture) {
          F && dt && e.texStorage3D(n.TEXTURE_2D_ARRAY, Dt, Jt, te[0].width, te[0].height, Mt.depth);
          for (let St = 0, pt = te.length; St < pt; St++) if (Yt = te[St], Y.format !== qi) if (Bt !== null) if (F) {
            if (kt) if (Y.layerUpdates.size > 0) {
              let Tt = lh(Yt.width, Yt.height, Y.format, Y.type);
              for (let Pt of Y.layerUpdates) {
                let Ye = Yt.data.subarray(Pt * Tt / Yt.data.BYTES_PER_ELEMENT, (Pt + 1) * Tt / Yt.data.BYTES_PER_ELEMENT);
                e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY, St, 0, 0, Pt, Yt.width, Yt.height, 1, Bt, Ye);
              }
              Y.clearLayerUpdates();
            } else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY, St, 0, 0, 0, Yt.width, Yt.height, Mt.depth, Bt, Yt.data);
          } else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY, St, Jt, Yt.width, Yt.height, Mt.depth, 0, Yt.data, 0, 0);
          else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");
          else F ? kt && e.texSubImage3D(n.TEXTURE_2D_ARRAY, St, 0, 0, 0, Yt.width, Yt.height, Mt.depth, Bt, vt, Yt.data) : e.texImage3D(n.TEXTURE_2D_ARRAY, St, Jt, Yt.width, Yt.height, Mt.depth, 0, Bt, vt, Yt.data);
        } else {
          F && dt && e.texStorage2D(n.TEXTURE_2D, Dt, Jt, te[0].width, te[0].height);
          for (let St = 0, pt = te.length; St < pt; St++) Yt = te[St], Y.format !== qi ? Bt !== null ? F ? kt && e.compressedTexSubImage2D(n.TEXTURE_2D, St, 0, 0, Yt.width, Yt.height, Bt, Yt.data) : e.compressedTexImage2D(n.TEXTURE_2D, St, Jt, Yt.width, Yt.height, 0, Yt.data) : console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()") : F ? kt && e.texSubImage2D(n.TEXTURE_2D, St, 0, 0, Yt.width, Yt.height, Bt, vt, Yt.data) : e.texImage2D(n.TEXTURE_2D, St, Jt, Yt.width, Yt.height, 0, Bt, vt, Yt.data);
        }
        else if (Y.isDataArrayTexture) if (F) {
          if (dt && e.texStorage3D(n.TEXTURE_2D_ARRAY, Dt, Jt, Mt.width, Mt.height, Mt.depth), kt) if (Y.layerUpdates.size > 0) {
            let St = lh(Mt.width, Mt.height, Y.format, Y.type);
            for (let pt of Y.layerUpdates) {
              let Tt = Mt.data.subarray(pt * St / Mt.data.BYTES_PER_ELEMENT, (pt + 1) * St / Mt.data.BYTES_PER_ELEMENT);
              e.texSubImage3D(n.TEXTURE_2D_ARRAY, 0, 0, 0, pt, Mt.width, Mt.height, 1, Bt, vt, Tt);
            }
            Y.clearLayerUpdates();
          } else e.texSubImage3D(n.TEXTURE_2D_ARRAY, 0, 0, 0, 0, Mt.width, Mt.height, Mt.depth, Bt, vt, Mt.data);
        } else e.texImage3D(n.TEXTURE_2D_ARRAY, 0, Jt, Mt.width, Mt.height, Mt.depth, 0, Bt, vt, Mt.data);
        else if (Y.isData3DTexture) F ? (dt && e.texStorage3D(n.TEXTURE_3D, Dt, Jt, Mt.width, Mt.height, Mt.depth), kt && e.texSubImage3D(n.TEXTURE_3D, 0, 0, 0, 0, Mt.width, Mt.height, Mt.depth, Bt, vt, Mt.data)) : e.texImage3D(n.TEXTURE_3D, 0, Jt, Mt.width, Mt.height, Mt.depth, 0, Bt, vt, Mt.data);
        else if (Y.isFramebufferTexture) {
          if (dt) if (F) e.texStorage2D(n.TEXTURE_2D, Dt, Jt, Mt.width, Mt.height);
          else {
            let St = Mt.width, pt = Mt.height;
            for (let Tt = 0; Tt < Dt; Tt++) e.texImage2D(n.TEXTURE_2D, Tt, Jt, St, pt, 0, Bt, vt, null), St >>= 1, pt >>= 1;
          }
        } else if (te.length > 0) {
          if (F && dt) {
            let St = Kt(te[0]);
            e.texStorage2D(n.TEXTURE_2D, Dt, Jt, St.width, St.height);
          }
          for (let St = 0, pt = te.length; St < pt; St++) Yt = te[St], F ? kt && e.texSubImage2D(n.TEXTURE_2D, St, 0, 0, Bt, vt, Yt) : e.texImage2D(n.TEXTURE_2D, St, Jt, Bt, vt, Yt);
          Y.generateMipmaps = false;
        } else if (F) {
          if (dt) {
            let St = Kt(Mt);
            e.texStorage2D(n.TEXTURE_2D, Dt, Jt, St.width, St.height);
          }
          kt && e.texSubImage2D(n.TEXTURE_2D, 0, 0, 0, Bt, vt, Mt);
        } else e.texImage2D(n.TEXTURE_2D, 0, Jt, Bt, vt, Mt);
        g(Y) && m($), Wt.__version = at.version, Y.onUpdate && Y.onUpdate(Y);
      }
      K.__version = Y.version;
    }
    function lt(K, Y, z) {
      if (Y.image.length !== 6) return;
      let $ = Rt(K, Y), Et = Y.source;
      e.bindTexture(n.TEXTURE_CUBE_MAP, K.__webglTexture, n.TEXTURE0 + z);
      let at = i.get(Et);
      if (Et.version !== at.__version || $ === true) {
        e.activeTexture(n.TEXTURE0 + z);
        let Wt = Ae.getPrimaries(Ae.workingColorSpace), Ut = Y.colorSpace === bn ? null : Ae.getPrimaries(Y.colorSpace), wt = Y.colorSpace === bn || Wt === Ut ? n.NONE : n.BROWSER_DEFAULT_WEBGL;
        n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL, Y.flipY), n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL, Y.premultiplyAlpha), n.pixelStorei(n.UNPACK_ALIGNMENT, Y.unpackAlignment), n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL, wt);
        let Ft = Y.isCompressedTexture || Y.image[0].isCompressedTexture, Mt = Y.image[0] && Y.image[0].isDataTexture, Bt = [];
        for (let pt = 0; pt < 6; pt++) !Ft && !Mt ? Bt[pt] = M(Y.image[pt], true, s.maxCubemapSize) : Bt[pt] = Mt ? Y.image[pt].image : Y.image[pt], Bt[pt] = Vt(Y, Bt[pt]);
        let vt = Bt[0], Jt = a.convert(Y.format, Y.colorSpace), Yt = a.convert(Y.type), te = I(Y.internalFormat, Jt, Yt, Y.colorSpace), F = Y.isVideoTexture !== true, dt = at.__version === void 0 || $ === true, kt = Et.dataReady, Dt = C(Y, vt);
        H(n.TEXTURE_CUBE_MAP, Y);
        let St;
        if (Ft) {
          F && dt && e.texStorage2D(n.TEXTURE_CUBE_MAP, Dt, te, vt.width, vt.height);
          for (let pt = 0; pt < 6; pt++) {
            St = Bt[pt].mipmaps;
            for (let Tt = 0; Tt < St.length; Tt++) {
              let Pt = St[Tt];
              Y.format !== qi ? Jt !== null ? F ? kt && e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Tt, 0, 0, Pt.width, Pt.height, Jt, Pt.data) : e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Tt, te, Pt.width, Pt.height, 0, Pt.data) : console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()") : F ? kt && e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Tt, 0, 0, Pt.width, Pt.height, Jt, Yt, Pt.data) : e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Tt, te, Pt.width, Pt.height, 0, Jt, Yt, Pt.data);
            }
          }
        } else {
          if (St = Y.mipmaps, F && dt) {
            St.length > 0 && Dt++;
            let pt = Kt(Bt[0]);
            e.texStorage2D(n.TEXTURE_CUBE_MAP, Dt, te, pt.width, pt.height);
          }
          for (let pt = 0; pt < 6; pt++) if (Mt) {
            F ? kt && e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X + pt, 0, 0, 0, Bt[pt].width, Bt[pt].height, Jt, Yt, Bt[pt].data) : e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X + pt, 0, te, Bt[pt].width, Bt[pt].height, 0, Jt, Yt, Bt[pt].data);
            for (let Tt = 0; Tt < St.length; Tt++) {
              let Ye = St[Tt].image[pt].image;
              F ? kt && e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Tt + 1, 0, 0, Ye.width, Ye.height, Jt, Yt, Ye.data) : e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Tt + 1, te, Ye.width, Ye.height, 0, Jt, Yt, Ye.data);
            }
          } else {
            F ? kt && e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X + pt, 0, 0, 0, Jt, Yt, Bt[pt]) : e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X + pt, 0, te, Jt, Yt, Bt[pt]);
            for (let Tt = 0; Tt < St.length; Tt++) {
              let Pt = St[Tt];
              F ? kt && e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Tt + 1, 0, 0, Jt, Yt, Pt.image[pt]) : e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X + pt, Tt + 1, te, Jt, Yt, Pt.image[pt]);
            }
          }
        }
        g(Y) && m(n.TEXTURE_CUBE_MAP), at.__version = Et.version, Y.onUpdate && Y.onUpdate(Y);
      }
      K.__version = Y.version;
    }
    function Ct(K, Y, z, $, Et, at) {
      let Wt = a.convert(z.format, z.colorSpace), Ut = a.convert(z.type), wt = I(z.internalFormat, Wt, Ut, z.colorSpace), Ft = i.get(Y), Mt = i.get(z);
      if (Mt.__renderTarget = Y, !Ft.__hasExternalTextures) {
        let Bt = Math.max(1, Y.width >> at), vt = Math.max(1, Y.height >> at);
        Et === n.TEXTURE_3D || Et === n.TEXTURE_2D_ARRAY ? e.texImage3D(Et, at, wt, Bt, vt, Y.depth, 0, Wt, Ut, null) : e.texImage2D(Et, at, wt, Bt, vt, 0, Wt, Ut, null);
      }
      e.bindFramebuffer(n.FRAMEBUFFER, K), rt(Y) ? r.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER, $, Et, Mt.__webglTexture, 0, ot(Y)) : (Et === n.TEXTURE_2D || Et >= n.TEXTURE_CUBE_MAP_POSITIVE_X && Et <= n.TEXTURE_CUBE_MAP_NEGATIVE_Z) && n.framebufferTexture2D(n.FRAMEBUFFER, $, Et, Mt.__webglTexture, at), e.bindFramebuffer(n.FRAMEBUFFER, null);
    }
    function v(K, Y, z) {
      if (n.bindRenderbuffer(n.RENDERBUFFER, K), Y.depthBuffer) {
        let $ = Y.depthTexture, Et = $ && $.isDepthTexture ? $.type : null, at = S(Y.stencilBuffer, Et), Wt = Y.stencilBuffer ? n.DEPTH_STENCIL_ATTACHMENT : n.DEPTH_ATTACHMENT, Ut = ot(Y);
        rt(Y) ? r.renderbufferStorageMultisampleEXT(n.RENDERBUFFER, Ut, at, Y.width, Y.height) : z ? n.renderbufferStorageMultisample(n.RENDERBUFFER, Ut, at, Y.width, Y.height) : n.renderbufferStorage(n.RENDERBUFFER, at, Y.width, Y.height), n.framebufferRenderbuffer(n.FRAMEBUFFER, Wt, n.RENDERBUFFER, K);
      } else {
        let $ = Y.textures;
        for (let Et = 0; Et < $.length; Et++) {
          let at = $[Et], Wt = a.convert(at.format, at.colorSpace), Ut = a.convert(at.type), wt = I(at.internalFormat, Wt, Ut, at.colorSpace), Ft = ot(Y);
          z && rt(Y) === false ? n.renderbufferStorageMultisample(n.RENDERBUFFER, Ft, wt, Y.width, Y.height) : rt(Y) ? r.renderbufferStorageMultisampleEXT(n.RENDERBUFFER, Ft, wt, Y.width, Y.height) : n.renderbufferStorage(n.RENDERBUFFER, wt, Y.width, Y.height);
        }
      }
      n.bindRenderbuffer(n.RENDERBUFFER, null);
    }
    function P(K, Y) {
      if (Y && Y.isWebGLCubeRenderTarget) throw new Error("Depth Texture with cube render targets is not supported");
      if (e.bindFramebuffer(n.FRAMEBUFFER, K), !(Y.depthTexture && Y.depthTexture.isDepthTexture)) throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");
      let $ = i.get(Y.depthTexture);
      $.__renderTarget = Y, (!$.__webglTexture || Y.depthTexture.image.width !== Y.width || Y.depthTexture.image.height !== Y.height) && (Y.depthTexture.image.width = Y.width, Y.depthTexture.image.height = Y.height, Y.depthTexture.needsUpdate = true), T(Y.depthTexture, 0);
      let Et = $.__webglTexture, at = ot(Y);
      if (Y.depthTexture.format === Ca) rt(Y) ? r.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER, n.DEPTH_ATTACHMENT, n.TEXTURE_2D, Et, 0, at) : n.framebufferTexture2D(n.FRAMEBUFFER, n.DEPTH_ATTACHMENT, n.TEXTURE_2D, Et, 0);
      else if (Y.depthTexture.format === Za) rt(Y) ? r.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER, n.DEPTH_STENCIL_ATTACHMENT, n.TEXTURE_2D, Et, 0, at) : n.framebufferTexture2D(n.FRAMEBUFFER, n.DEPTH_STENCIL_ATTACHMENT, n.TEXTURE_2D, Et, 0);
      else throw new Error("Unknown depthTexture format");
    }
    function gt(K) {
      let Y = i.get(K), z = K.isWebGLCubeRenderTarget === true;
      if (Y.__boundDepthTexture !== K.depthTexture) {
        let $ = K.depthTexture;
        if (Y.__depthDisposeCallback && Y.__depthDisposeCallback(), $) {
          let Et = () => {
            delete Y.__boundDepthTexture, delete Y.__depthDisposeCallback, $.removeEventListener("dispose", Et);
          };
          $.addEventListener("dispose", Et), Y.__depthDisposeCallback = Et;
        }
        Y.__boundDepthTexture = $;
      }
      if (K.depthTexture && !Y.__autoAllocateDepthBuffer) {
        if (z) throw new Error("target.depthTexture not supported in Cube render targets");
        let $ = K.texture.mipmaps;
        $ && $.length > 0 ? P(Y.__webglFramebuffer[0], K) : P(Y.__webglFramebuffer, K);
      } else if (z) {
        Y.__webglDepthbuffer = [];
        for (let $ = 0; $ < 6; $++) if (e.bindFramebuffer(n.FRAMEBUFFER, Y.__webglFramebuffer[$]), Y.__webglDepthbuffer[$] === void 0) Y.__webglDepthbuffer[$] = n.createRenderbuffer(), v(Y.__webglDepthbuffer[$], K, false);
        else {
          let Et = K.stencilBuffer ? n.DEPTH_STENCIL_ATTACHMENT : n.DEPTH_ATTACHMENT, at = Y.__webglDepthbuffer[$];
          n.bindRenderbuffer(n.RENDERBUFFER, at), n.framebufferRenderbuffer(n.FRAMEBUFFER, Et, n.RENDERBUFFER, at);
        }
      } else {
        let $ = K.texture.mipmaps;
        if ($ && $.length > 0 ? e.bindFramebuffer(n.FRAMEBUFFER, Y.__webglFramebuffer[0]) : e.bindFramebuffer(n.FRAMEBUFFER, Y.__webglFramebuffer), Y.__webglDepthbuffer === void 0) Y.__webglDepthbuffer = n.createRenderbuffer(), v(Y.__webglDepthbuffer, K, false);
        else {
          let Et = K.stencilBuffer ? n.DEPTH_STENCIL_ATTACHMENT : n.DEPTH_ATTACHMENT, at = Y.__webglDepthbuffer;
          n.bindRenderbuffer(n.RENDERBUFFER, at), n.framebufferRenderbuffer(n.FRAMEBUFFER, Et, n.RENDERBUFFER, at);
        }
      }
      e.bindFramebuffer(n.FRAMEBUFFER, null);
    }
    function yt(K, Y, z) {
      let $ = i.get(K);
      Y !== void 0 && Ct($.__webglFramebuffer, K, K.texture, n.COLOR_ATTACHMENT0, n.TEXTURE_2D, 0), z !== void 0 && gt(K);
    }
    function f(K) {
      let Y = K.texture, z = i.get(K), $ = i.get(Y);
      K.addEventListener("dispose", B);
      let Et = K.textures, at = K.isWebGLCubeRenderTarget === true, Wt = Et.length > 1;
      if (Wt || ($.__webglTexture === void 0 && ($.__webglTexture = n.createTexture()), $.__version = Y.version, o.memory.textures++), at) {
        z.__webglFramebuffer = [];
        for (let Ut = 0; Ut < 6; Ut++) if (Y.mipmaps && Y.mipmaps.length > 0) {
          z.__webglFramebuffer[Ut] = [];
          for (let wt = 0; wt < Y.mipmaps.length; wt++) z.__webglFramebuffer[Ut][wt] = n.createFramebuffer();
        } else z.__webglFramebuffer[Ut] = n.createFramebuffer();
      } else {
        if (Y.mipmaps && Y.mipmaps.length > 0) {
          z.__webglFramebuffer = [];
          for (let Ut = 0; Ut < Y.mipmaps.length; Ut++) z.__webglFramebuffer[Ut] = n.createFramebuffer();
        } else z.__webglFramebuffer = n.createFramebuffer();
        if (Wt) for (let Ut = 0, wt = Et.length; Ut < wt; Ut++) {
          let Ft = i.get(Et[Ut]);
          Ft.__webglTexture === void 0 && (Ft.__webglTexture = n.createTexture(), o.memory.textures++);
        }
        if (K.samples > 0 && rt(K) === false) {
          z.__webglMultisampledFramebuffer = n.createFramebuffer(), z.__webglColorRenderbuffer = [], e.bindFramebuffer(n.FRAMEBUFFER, z.__webglMultisampledFramebuffer);
          for (let Ut = 0; Ut < Et.length; Ut++) {
            let wt = Et[Ut];
            z.__webglColorRenderbuffer[Ut] = n.createRenderbuffer(), n.bindRenderbuffer(n.RENDERBUFFER, z.__webglColorRenderbuffer[Ut]);
            let Ft = a.convert(wt.format, wt.colorSpace), Mt = a.convert(wt.type), Bt = I(wt.internalFormat, Ft, Mt, wt.colorSpace, K.isXRRenderTarget === true), vt = ot(K);
            n.renderbufferStorageMultisample(n.RENDERBUFFER, vt, Bt, K.width, K.height), n.framebufferRenderbuffer(n.FRAMEBUFFER, n.COLOR_ATTACHMENT0 + Ut, n.RENDERBUFFER, z.__webglColorRenderbuffer[Ut]);
          }
          n.bindRenderbuffer(n.RENDERBUFFER, null), K.depthBuffer && (z.__webglDepthRenderbuffer = n.createRenderbuffer(), v(z.__webglDepthRenderbuffer, K, true)), e.bindFramebuffer(n.FRAMEBUFFER, null);
        }
      }
      if (at) {
        e.bindTexture(n.TEXTURE_CUBE_MAP, $.__webglTexture), H(n.TEXTURE_CUBE_MAP, Y);
        for (let Ut = 0; Ut < 6; Ut++) if (Y.mipmaps && Y.mipmaps.length > 0) for (let wt = 0; wt < Y.mipmaps.length; wt++) Ct(z.__webglFramebuffer[Ut][wt], K, Y, n.COLOR_ATTACHMENT0, n.TEXTURE_CUBE_MAP_POSITIVE_X + Ut, wt);
        else Ct(z.__webglFramebuffer[Ut], K, Y, n.COLOR_ATTACHMENT0, n.TEXTURE_CUBE_MAP_POSITIVE_X + Ut, 0);
        g(Y) && m(n.TEXTURE_CUBE_MAP), e.unbindTexture();
      } else if (Wt) {
        for (let Ut = 0, wt = Et.length; Ut < wt; Ut++) {
          let Ft = Et[Ut], Mt = i.get(Ft), Bt = n.TEXTURE_2D;
          (K.isWebGL3DRenderTarget || K.isWebGLArrayRenderTarget) && (Bt = K.isWebGL3DRenderTarget ? n.TEXTURE_3D : n.TEXTURE_2D_ARRAY), e.bindTexture(Bt, Mt.__webglTexture), H(Bt, Ft), Ct(z.__webglFramebuffer, K, Ft, n.COLOR_ATTACHMENT0 + Ut, Bt, 0), g(Ft) && m(Bt);
        }
        e.unbindTexture();
      } else {
        let Ut = n.TEXTURE_2D;
        if ((K.isWebGL3DRenderTarget || K.isWebGLArrayRenderTarget) && (Ut = K.isWebGL3DRenderTarget ? n.TEXTURE_3D : n.TEXTURE_2D_ARRAY), e.bindTexture(Ut, $.__webglTexture), H(Ut, Y), Y.mipmaps && Y.mipmaps.length > 0) for (let wt = 0; wt < Y.mipmaps.length; wt++) Ct(z.__webglFramebuffer[wt], K, Y, n.COLOR_ATTACHMENT0, Ut, wt);
        else Ct(z.__webglFramebuffer, K, Y, n.COLOR_ATTACHMENT0, Ut, 0);
        g(Y) && m(Ut), e.unbindTexture();
      }
      K.depthBuffer && gt(K);
    }
    function tt(K) {
      let Y = K.textures;
      for (let z = 0, $ = Y.length; z < $; z++) {
        let Et = Y[z];
        if (g(Et)) {
          let at = d(K), Wt = i.get(Et).__webglTexture;
          e.bindTexture(at, Wt), m(at), e.unbindTexture();
        }
      }
    }
    let st = [], x = [];
    function L(K) {
      if (K.samples > 0) {
        if (rt(K) === false) {
          let Y = K.textures, z = K.width, $ = K.height, Et = n.COLOR_BUFFER_BIT, at = K.stencilBuffer ? n.DEPTH_STENCIL_ATTACHMENT : n.DEPTH_ATTACHMENT, Wt = i.get(K), Ut = Y.length > 1;
          if (Ut) for (let Ft = 0; Ft < Y.length; Ft++) e.bindFramebuffer(n.FRAMEBUFFER, Wt.__webglMultisampledFramebuffer), n.framebufferRenderbuffer(n.FRAMEBUFFER, n.COLOR_ATTACHMENT0 + Ft, n.RENDERBUFFER, null), e.bindFramebuffer(n.FRAMEBUFFER, Wt.__webglFramebuffer), n.framebufferTexture2D(n.DRAW_FRAMEBUFFER, n.COLOR_ATTACHMENT0 + Ft, n.TEXTURE_2D, null, 0);
          e.bindFramebuffer(n.READ_FRAMEBUFFER, Wt.__webglMultisampledFramebuffer);
          let wt = K.texture.mipmaps;
          wt && wt.length > 0 ? e.bindFramebuffer(n.DRAW_FRAMEBUFFER, Wt.__webglFramebuffer[0]) : e.bindFramebuffer(n.DRAW_FRAMEBUFFER, Wt.__webglFramebuffer);
          for (let Ft = 0; Ft < Y.length; Ft++) {
            if (K.resolveDepthBuffer && (K.depthBuffer && (Et |= n.DEPTH_BUFFER_BIT), K.stencilBuffer && K.resolveStencilBuffer && (Et |= n.STENCIL_BUFFER_BIT)), Ut) {
              n.framebufferRenderbuffer(n.READ_FRAMEBUFFER, n.COLOR_ATTACHMENT0, n.RENDERBUFFER, Wt.__webglColorRenderbuffer[Ft]);
              let Mt = i.get(Y[Ft]).__webglTexture;
              n.framebufferTexture2D(n.DRAW_FRAMEBUFFER, n.COLOR_ATTACHMENT0, n.TEXTURE_2D, Mt, 0);
            }
            n.blitFramebuffer(0, 0, z, $, 0, 0, z, $, Et, n.NEAREST), A === true && (st.length = 0, x.length = 0, st.push(n.COLOR_ATTACHMENT0 + Ft), K.depthBuffer && K.resolveDepthBuffer === false && (st.push(at), x.push(at), n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER, x)), n.invalidateFramebuffer(n.READ_FRAMEBUFFER, st));
          }
          if (e.bindFramebuffer(n.READ_FRAMEBUFFER, null), e.bindFramebuffer(n.DRAW_FRAMEBUFFER, null), Ut) for (let Ft = 0; Ft < Y.length; Ft++) {
            e.bindFramebuffer(n.FRAMEBUFFER, Wt.__webglMultisampledFramebuffer), n.framebufferRenderbuffer(n.FRAMEBUFFER, n.COLOR_ATTACHMENT0 + Ft, n.RENDERBUFFER, Wt.__webglColorRenderbuffer[Ft]);
            let Mt = i.get(Y[Ft]).__webglTexture;
            e.bindFramebuffer(n.FRAMEBUFFER, Wt.__webglFramebuffer), n.framebufferTexture2D(n.DRAW_FRAMEBUFFER, n.COLOR_ATTACHMENT0 + Ft, n.TEXTURE_2D, Mt, 0);
          }
          e.bindFramebuffer(n.DRAW_FRAMEBUFFER, Wt.__webglMultisampledFramebuffer);
        } else if (K.depthBuffer && K.resolveDepthBuffer === false && A) {
          let Y = K.stencilBuffer ? n.DEPTH_STENCIL_ATTACHMENT : n.DEPTH_ATTACHMENT;
          n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER, [Y]);
        }
      }
    }
    function ot(K) {
      return Math.min(s.maxSamples, K.samples);
    }
    function rt(K) {
      let Y = i.get(K);
      return K.samples > 0 && t.has("WEBGL_multisampled_render_to_texture") === true && Y.__useRenderToTexture !== false;
    }
    function ht(K) {
      let Y = o.render.frame;
      c.get(K) !== Y && (c.set(K, Y), K.update());
    }
    function Vt(K, Y) {
      let z = K.colorSpace, $ = K.format, Et = K.type;
      return K.isCompressedTexture === true || K.isVideoTexture === true || z !== Oe && z !== bn && (Ae.getTransfer(z) === ue ? ($ !== qi || Et !== en) && console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.") : console.error("THREE.WebGLTextures: Unsupported texture color space:", z)), Y;
    }
    function Kt(K) {
      return typeof HTMLImageElement < "u" && K instanceof HTMLImageElement ? (l.width = K.naturalWidth || K.width, l.height = K.naturalHeight || K.height) : typeof VideoFrame < "u" && K instanceof VideoFrame ? (l.width = K.displayWidth, l.height = K.displayHeight) : (l.width = K.width, l.height = K.height), l;
    }
    this.allocateTextureUnit = V, this.resetTextureUnits = y, this.setTexture2D = T, this.setTexture2DArray = N, this.setTexture3D = W, this.setTextureCube = b, this.rebindTextures = yt, this.setupRenderTarget = f, this.updateRenderTargetMipmap = tt, this.updateMultisampleRenderTarget = L, this.setupDepthRenderbuffer = gt, this.setupFrameBufferTexture = Ct, this.useMultisampledRTT = rt;
  }
  function JR(n, t) {
    function e(i, s = bn) {
      let a, o = Ae.getTransfer(s);
      if (i === en) return n.UNSIGNED_BYTE;
      if (i === LA) return n.UNSIGNED_SHORT_4_4_4_4;
      if (i === bA) return n.UNSIGNED_SHORT_5_5_5_1;
      if (i === Xc) return n.UNSIGNED_INT_5_9_9_9_REV;
      if (i === Hc) return n.UNSIGNED_INT_10F_11F_11F_REV;
      if (i === Oc) return n.BYTE;
      if (i === vc) return n.SHORT;
      if (i === Ta) return n.UNSIGNED_SHORT;
      if (i === ZA) return n.INT;
      if (i === as) return n.UNSIGNED_INT;
      if (i === xi) return n.FLOAT;
      if (i === Na) return n.HALF_FLOAT;
      if (i === Pc) return n.ALPHA;
      if (i === _c) return n.RGB;
      if (i === qi) return n.RGBA;
      if (i === Ca) return n.DEPTH_COMPONENT;
      if (i === Za) return n.DEPTH_STENCIL;
      if (i === La) return n.RED;
      if (i === jA) return n.RED_INTEGER;
      if (i === $c) return n.RG;
      if (i === zA) return n.RG_INTEGER;
      if (i === OA) return n.RGBA_INTEGER;
      if (i === nr || i === sr || i === ar || i === or) if (o === ue) if (a = t.get("WEBGL_compressed_texture_s3tc_srgb"), a !== null) {
        if (i === nr) return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;
        if (i === sr) return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;
        if (i === ar) return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;
        if (i === or) return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT;
      } else return null;
      else if (a = t.get("WEBGL_compressed_texture_s3tc"), a !== null) {
        if (i === nr) return a.COMPRESSED_RGB_S3TC_DXT1_EXT;
        if (i === sr) return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;
        if (i === ar) return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;
        if (i === or) return a.COMPRESSED_RGBA_S3TC_DXT5_EXT;
      } else return null;
      if (i === vA || i === XA || i === HA || i === PA) if (a = t.get("WEBGL_compressed_texture_pvrtc"), a !== null) {
        if (i === vA) return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;
        if (i === XA) return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;
        if (i === HA) return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;
        if (i === PA) return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG;
      } else return null;
      if (i === _A || i === $A || i === tl) if (a = t.get("WEBGL_compressed_texture_etc"), a !== null) {
        if (i === _A || i === $A) return o === ue ? a.COMPRESSED_SRGB8_ETC2 : a.COMPRESSED_RGB8_ETC2;
        if (i === tl) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC : a.COMPRESSED_RGBA8_ETC2_EAC;
      } else return null;
      if (i === el || i === il || i === nl || i === sl || i === al || i === ol || i === rl || i === Al || i === ll || i === cl || i === hl || i === pl || i === El || i === ml) if (a = t.get("WEBGL_compressed_texture_astc"), a !== null) {
        if (i === el) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR : a.COMPRESSED_RGBA_ASTC_4x4_KHR;
        if (i === il) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR : a.COMPRESSED_RGBA_ASTC_5x4_KHR;
        if (i === nl) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR : a.COMPRESSED_RGBA_ASTC_5x5_KHR;
        if (i === sl) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR : a.COMPRESSED_RGBA_ASTC_6x5_KHR;
        if (i === al) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR : a.COMPRESSED_RGBA_ASTC_6x6_KHR;
        if (i === ol) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR : a.COMPRESSED_RGBA_ASTC_8x5_KHR;
        if (i === rl) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR : a.COMPRESSED_RGBA_ASTC_8x6_KHR;
        if (i === Al) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR : a.COMPRESSED_RGBA_ASTC_8x8_KHR;
        if (i === ll) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR : a.COMPRESSED_RGBA_ASTC_10x5_KHR;
        if (i === cl) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR : a.COMPRESSED_RGBA_ASTC_10x6_KHR;
        if (i === hl) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR : a.COMPRESSED_RGBA_ASTC_10x8_KHR;
        if (i === pl) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR : a.COMPRESSED_RGBA_ASTC_10x10_KHR;
        if (i === El) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR : a.COMPRESSED_RGBA_ASTC_12x10_KHR;
        if (i === ml) return o === ue ? a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR : a.COMPRESSED_RGBA_ASTC_12x12_KHR;
      } else return null;
      if (i === gl || i === ul || i === Ml) if (a = t.get("EXT_texture_compression_bptc"), a !== null) {
        if (i === gl) return o === ue ? a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT : a.COMPRESSED_RGBA_BPTC_UNORM_EXT;
        if (i === ul) return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;
        if (i === Ml) return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT;
      } else return null;
      if (i === Sl || i === Il || i === dl || i === Rl) if (a = t.get("EXT_texture_compression_rgtc"), a !== null) {
        if (i === Sl) return a.COMPRESSED_RED_RGTC1_EXT;
        if (i === Il) return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;
        if (i === dl) return a.COMPRESSED_RED_GREEN_RGTC2_EXT;
        if (i === Rl) return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT;
      } else return null;
      return i === Ja ? n.UNSIGNED_INT_24_8 : n[i] !== void 0 ? n[i] : null;
    }
    return { convert: e };
  }
  var ZR = `
void main() {

	gl_Position = vec4( position, 1.0 );

}`, LR = `
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`, Uh = class {
    constructor() {
      this.texture = null, this.mesh = null, this.depthNear = 0, this.depthFar = 0;
    }
    init(t, e) {
      if (this.texture === null) {
        let i = new Vo(t.texture);
        (t.depthNear !== e.depthNear || t.depthFar !== e.depthFar) && (this.depthNear = t.depthNear, this.depthFar = t.depthFar), this.texture = i;
      }
    }
    getMesh(t) {
      if (this.texture !== null && this.mesh === null) {
        let e = t.cameras[0].viewport, i = new gi({ vertexShader: ZR, fragmentShader: LR, uniforms: { depthColor: { value: this.texture }, depthWidth: { value: e.z }, depthHeight: { value: e.w } } });
        this.mesh = new Se(new wn(20, 20), i);
      }
      return this.mesh;
    }
    reset() {
      this.texture = null, this.mesh = null;
    }
    getDepthTexture() {
      return this.texture;
    }
  }, Ch = class extends Dn {
    constructor(t, e) {
      super();
      let i = this, s = null, a = 1, o = null, r = "local-floor", A = 1, l = null, c = null, h = null, p = null, E = null, u = null, M = typeof XRWebGLBinding < "u", g = new Uh(), m = {}, d = e.getContextAttributes(), I = null, S = null, C = [], Q = [], B = new ut(), q = null, U = new we();
      U.viewport = new pe();
      let R = new we();
      R.viewport = new pe();
      let k = [U, R], y = new BA(), V = null, w = null;
      this.cameraAutoUpdate = true, this.enabled = false, this.isPresenting = false, this.getController = function(O) {
        let lt = C[O];
        return lt === void 0 && (lt = new Ya(), C[O] = lt), lt.getTargetRaySpace();
      }, this.getControllerGrip = function(O) {
        let lt = C[O];
        return lt === void 0 && (lt = new Ya(), C[O] = lt), lt.getGripSpace();
      }, this.getHand = function(O) {
        let lt = C[O];
        return lt === void 0 && (lt = new Ya(), C[O] = lt), lt.getHandSpace();
      };
      function T(O) {
        let lt = Q.indexOf(O.inputSource);
        if (lt === -1) return;
        let Ct = C[lt];
        Ct !== void 0 && (Ct.update(O.inputSource, O.frame, l || o), Ct.dispatchEvent({ type: O.type, data: O.inputSource }));
      }
      function N() {
        s.removeEventListener("select", T), s.removeEventListener("selectstart", T), s.removeEventListener("selectend", T), s.removeEventListener("squeeze", T), s.removeEventListener("squeezestart", T), s.removeEventListener("squeezeend", T), s.removeEventListener("end", N), s.removeEventListener("inputsourceschange", W);
        for (let O = 0; O < C.length; O++) {
          let lt = Q[O];
          lt !== null && (Q[O] = null, C[O].disconnect(lt));
        }
        V = null, w = null, g.reset();
        for (let O in m) delete m[O];
        t.setRenderTarget(I), E = null, p = null, h = null, s = null, S = null, mt.stop(), i.isPresenting = false, t.setPixelRatio(q), t.setSize(B.width, B.height, false), i.dispatchEvent({ type: "sessionend" });
      }
      this.setFramebufferScaleFactor = function(O) {
        a = O, i.isPresenting === true && console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.");
      }, this.setReferenceSpaceType = function(O) {
        r = O, i.isPresenting === true && console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.");
      }, this.getReferenceSpace = function() {
        return l || o;
      }, this.setReferenceSpace = function(O) {
        l = O;
      }, this.getBaseLayer = function() {
        return p !== null ? p : E;
      }, this.getBinding = function() {
        return h === null && M && (h = new XRWebGLBinding(s, e)), h;
      }, this.getFrame = function() {
        return u;
      }, this.getSession = function() {
        return s;
      }, this.setSession = async function(O) {
        if (s = O, s !== null) {
          if (I = t.getRenderTarget(), s.addEventListener("select", T), s.addEventListener("selectstart", T), s.addEventListener("selectend", T), s.addEventListener("squeeze", T), s.addEventListener("squeezestart", T), s.addEventListener("squeezeend", T), s.addEventListener("end", N), s.addEventListener("inputsourceschange", W), d.xrCompatible !== true && await e.makeXRCompatible(), q = t.getPixelRatio(), t.getSize(B), M && "createProjectionLayer" in XRWebGLBinding.prototype) {
            let Ct = null, v = null, P = null;
            d.depth && (P = d.stencil ? e.DEPTH24_STENCIL8 : e.DEPTH_COMPONENT24, Ct = d.stencil ? Za : Ca, v = d.stencil ? Ja : as);
            let gt = { colorFormat: e.RGBA8, depthFormat: P, scaleFactor: a };
            h = this.getBinding(), p = h.createProjectionLayer(gt), s.updateRenderState({ layers: [p] }), t.setPixelRatio(1), t.setSize(p.textureWidth, p.textureHeight, false), S = new En(p.textureWidth, p.textureHeight, { format: qi, type: en, depthTexture: new Do(p.textureWidth, p.textureHeight, v, void 0, void 0, void 0, void 0, void 0, void 0, Ct), stencilBuffer: d.stencil, colorSpace: t.outputColorSpace, samples: d.antialias ? 4 : 0, resolveDepthBuffer: p.ignoreDepthValues === false, resolveStencilBuffer: p.ignoreDepthValues === false });
          } else {
            let Ct = { antialias: d.antialias, alpha: true, depth: d.depth, stencil: d.stencil, framebufferScaleFactor: a };
            E = new XRWebGLLayer(s, e, Ct), s.updateRenderState({ baseLayer: E }), t.setPixelRatio(1), t.setSize(E.framebufferWidth, E.framebufferHeight, false), S = new En(E.framebufferWidth, E.framebufferHeight, { format: qi, type: en, colorSpace: t.outputColorSpace, stencilBuffer: d.stencil, resolveDepthBuffer: E.ignoreDepthValues === false, resolveStencilBuffer: E.ignoreDepthValues === false });
          }
          S.isXRRenderTarget = true, this.setFoveation(A), l = null, o = await s.requestReferenceSpace(r), mt.setContext(s), mt.start(), i.isPresenting = true, i.dispatchEvent({ type: "sessionstart" });
        }
      }, this.getEnvironmentBlendMode = function() {
        if (s !== null) return s.environmentBlendMode;
      }, this.getDepthTexture = function() {
        return g.getDepthTexture();
      };
      function W(O) {
        for (let lt = 0; lt < O.removed.length; lt++) {
          let Ct = O.removed[lt], v = Q.indexOf(Ct);
          v >= 0 && (Q[v] = null, C[v].disconnect(Ct));
        }
        for (let lt = 0; lt < O.added.length; lt++) {
          let Ct = O.added[lt], v = Q.indexOf(Ct);
          if (v === -1) {
            for (let gt = 0; gt < C.length; gt++) if (gt >= Q.length) {
              Q.push(Ct), v = gt;
              break;
            } else if (Q[gt] === null) {
              Q[gt] = Ct, v = gt;
              break;
            }
            if (v === -1) break;
          }
          let P = C[v];
          P && P.connect(Ct);
        }
      }
      let b = new D(), X = new D();
      function J(O, lt, Ct) {
        b.setFromMatrixPosition(lt.matrixWorld), X.setFromMatrixPosition(Ct.matrixWorld);
        let v = b.distanceTo(X), P = lt.projectionMatrix.elements, gt = Ct.projectionMatrix.elements, yt = P[14] / (P[10] - 1), f = P[14] / (P[10] + 1), tt = (P[9] + 1) / P[5], st = (P[9] - 1) / P[5], x = (P[8] - 1) / P[0], L = (gt[8] + 1) / gt[0], ot = yt * x, rt = yt * L, ht = v / (-x + L), Vt = ht * -x;
        if (lt.matrixWorld.decompose(O.position, O.quaternion, O.scale), O.translateX(Vt), O.translateZ(ht), O.matrixWorld.compose(O.position, O.quaternion, O.scale), O.matrixWorldInverse.copy(O.matrixWorld).invert(), P[10] === -1) O.projectionMatrix.copy(lt.projectionMatrix), O.projectionMatrixInverse.copy(lt.projectionMatrixInverse);
        else {
          let Kt = yt + ht, K = f + ht, Y = ot - Vt, z = rt + (v - Vt), $ = tt * f / K * Kt, Et = st * f / K * Kt;
          O.projectionMatrix.makePerspective(Y, z, $, Et, Kt, K), O.projectionMatrixInverse.copy(O.projectionMatrix).invert();
        }
      }
      function _(O, lt) {
        lt === null ? O.matrixWorld.copy(O.matrix) : O.matrixWorld.multiplyMatrices(lt.matrixWorld, O.matrix), O.matrixWorldInverse.copy(O.matrixWorld).invert();
      }
      this.updateCamera = function(O) {
        if (s === null) return;
        let lt = O.near, Ct = O.far;
        g.texture !== null && (g.depthNear > 0 && (lt = g.depthNear), g.depthFar > 0 && (Ct = g.depthFar)), y.near = R.near = U.near = lt, y.far = R.far = U.far = Ct, (V !== y.near || w !== y.far) && (s.updateRenderState({ depthNear: y.near, depthFar: y.far }), V = y.near, w = y.far), y.layers.mask = O.layers.mask | 6, U.layers.mask = y.layers.mask & 3, R.layers.mask = y.layers.mask & 5;
        let v = O.parent, P = y.cameras;
        _(y, v);
        for (let gt = 0; gt < P.length; gt++) _(P[gt], v);
        P.length === 2 ? J(y, U, R) : y.projectionMatrix.copy(U.projectionMatrix), H(O, y, v);
      };
      function H(O, lt, Ct) {
        Ct === null ? O.matrix.copy(lt.matrixWorld) : (O.matrix.copy(Ct.matrixWorld), O.matrix.invert(), O.matrix.multiply(lt.matrixWorld)), O.matrix.decompose(O.position, O.quaternion, O.scale), O.updateMatrixWorld(true), O.projectionMatrix.copy(lt.projectionMatrix), O.projectionMatrixInverse.copy(lt.projectionMatrixInverse), O.isPerspectiveCamera && (O.fov = Ys * 2 * Math.atan(1 / O.projectionMatrix.elements[5]), O.zoom = 1);
      }
      this.getCamera = function() {
        return y;
      }, this.getFoveation = function() {
        if (!(p === null && E === null)) return A;
      }, this.setFoveation = function(O) {
        A = O, p !== null && (p.fixedFoveation = O), E !== null && E.fixedFoveation !== void 0 && (E.fixedFoveation = O);
      }, this.hasDepthSensing = function() {
        return g.texture !== null;
      }, this.getDepthSensingMesh = function() {
        return g.getMesh(y);
      }, this.getCameraTexture = function(O) {
        return m[O];
      };
      let Rt = null;
      function ct(O, lt) {
        if (c = lt.getViewerPose(l || o), u = lt, c !== null) {
          let Ct = c.views;
          E !== null && (t.setRenderTargetFramebuffer(S, E.framebuffer), t.setRenderTarget(S));
          let v = false;
          Ct.length !== y.cameras.length && (y.cameras.length = 0, v = true);
          for (let f = 0; f < Ct.length; f++) {
            let tt = Ct[f], st = null;
            if (E !== null) st = E.getViewport(tt);
            else {
              let L = h.getViewSubImage(p, tt);
              st = L.viewport, f === 0 && (t.setRenderTargetTextures(S, L.colorTexture, L.depthStencilTexture), t.setRenderTarget(S));
            }
            let x = k[f];
            x === void 0 && (x = new we(), x.layers.enable(f), x.viewport = new pe(), k[f] = x), x.matrix.fromArray(tt.transform.matrix), x.matrix.decompose(x.position, x.quaternion, x.scale), x.projectionMatrix.fromArray(tt.projectionMatrix), x.projectionMatrixInverse.copy(x.projectionMatrix).invert(), x.viewport.set(st.x, st.y, st.width, st.height), f === 0 && (y.matrix.copy(x.matrix), y.matrix.decompose(y.position, y.quaternion, y.scale)), v === true && y.cameras.push(x);
          }
          let P = s.enabledFeatures;
          if (P && P.includes("depth-sensing") && s.depthUsage == "gpu-optimized" && M) {
            h = i.getBinding();
            let f = h.getDepthInformation(Ct[0]);
            f && f.isValid && f.texture && g.init(f, s.renderState);
          }
          if (P && P.includes("camera-access") && M) {
            t.state.unbindTexture(), h = i.getBinding();
            for (let f = 0; f < Ct.length; f++) {
              let tt = Ct[f].camera;
              if (tt) {
                let st = m[tt];
                st || (st = new Vo(), m[tt] = st);
                let x = h.getCameraImage(tt);
                st.sourceTexture = x;
              }
            }
          }
        }
        for (let Ct = 0; Ct < C.length; Ct++) {
          let v = Q[Ct], P = C[Ct];
          v !== null && P !== void 0 && P.update(v, lt, l || o);
        }
        Rt && Rt(O, lt), lt.detectedPlanes && i.dispatchEvent({ type: "planesdetected", data: lt }), u = null;
      }
      let mt = new Jm();
      mt.setAnimationLoop(ct), this.setAnimationLoop = function(O) {
        Rt = O;
      }, this.dispose = function() {
      };
    }
  }, js = new Ai(), bR = new Ht();
  function jR(n, t) {
    function e(g, m) {
      g.matrixAutoUpdate === true && g.updateMatrix(), m.value.copy(g.matrix);
    }
    function i(g, m) {
      m.color.getRGB(g.fogColor.value, ah(n)), m.isFog ? (g.fogNear.value = m.near, g.fogFar.value = m.far) : m.isFogExp2 && (g.fogDensity.value = m.density);
    }
    function s(g, m, d, I, S) {
      m.isMeshBasicMaterial || m.isMeshLambertMaterial ? a(g, m) : m.isMeshToonMaterial ? (a(g, m), h(g, m)) : m.isMeshPhongMaterial ? (a(g, m), c(g, m)) : m.isMeshStandardMaterial ? (a(g, m), p(g, m), m.isMeshPhysicalMaterial && E(g, m, S)) : m.isMeshMatcapMaterial ? (a(g, m), u(g, m)) : m.isMeshDepthMaterial ? a(g, m) : m.isMeshDistanceMaterial ? (a(g, m), M(g, m)) : m.isMeshNormalMaterial ? a(g, m) : m.isLineBasicMaterial ? (o(g, m), m.isLineDashedMaterial && r(g, m)) : m.isPointsMaterial ? A(g, m, d, I) : m.isSpriteMaterial ? l(g, m) : m.isShadowMaterial ? (g.color.value.copy(m.color), g.opacity.value = m.opacity) : m.isShaderMaterial && (m.uniformsNeedUpdate = false);
    }
    function a(g, m) {
      g.opacity.value = m.opacity, m.color && g.diffuse.value.copy(m.color), m.emissive && g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity), m.map && (g.map.value = m.map, e(m.map, g.mapTransform)), m.alphaMap && (g.alphaMap.value = m.alphaMap, e(m.alphaMap, g.alphaMapTransform)), m.bumpMap && (g.bumpMap.value = m.bumpMap, e(m.bumpMap, g.bumpMapTransform), g.bumpScale.value = m.bumpScale, m.side === Xe && (g.bumpScale.value *= -1)), m.normalMap && (g.normalMap.value = m.normalMap, e(m.normalMap, g.normalMapTransform), g.normalScale.value.copy(m.normalScale), m.side === Xe && g.normalScale.value.negate()), m.displacementMap && (g.displacementMap.value = m.displacementMap, e(m.displacementMap, g.displacementMapTransform), g.displacementScale.value = m.displacementScale, g.displacementBias.value = m.displacementBias), m.emissiveMap && (g.emissiveMap.value = m.emissiveMap, e(m.emissiveMap, g.emissiveMapTransform)), m.specularMap && (g.specularMap.value = m.specularMap, e(m.specularMap, g.specularMapTransform)), m.alphaTest > 0 && (g.alphaTest.value = m.alphaTest);
      let d = t.get(m), I = d.envMap, S = d.envMapRotation;
      I && (g.envMap.value = I, js.copy(S), js.x *= -1, js.y *= -1, js.z *= -1, I.isCubeTexture && I.isRenderTargetTexture === false && (js.y *= -1, js.z *= -1), g.envMapRotation.value.setFromMatrix4(bR.makeRotationFromEuler(js)), g.flipEnvMap.value = I.isCubeTexture && I.isRenderTargetTexture === false ? -1 : 1, g.reflectivity.value = m.reflectivity, g.ior.value = m.ior, g.refractionRatio.value = m.refractionRatio), m.lightMap && (g.lightMap.value = m.lightMap, g.lightMapIntensity.value = m.lightMapIntensity, e(m.lightMap, g.lightMapTransform)), m.aoMap && (g.aoMap.value = m.aoMap, g.aoMapIntensity.value = m.aoMapIntensity, e(m.aoMap, g.aoMapTransform));
    }
    function o(g, m) {
      g.diffuse.value.copy(m.color), g.opacity.value = m.opacity, m.map && (g.map.value = m.map, e(m.map, g.mapTransform));
    }
    function r(g, m) {
      g.dashSize.value = m.dashSize, g.totalSize.value = m.dashSize + m.gapSize, g.scale.value = m.scale;
    }
    function A(g, m, d, I) {
      g.diffuse.value.copy(m.color), g.opacity.value = m.opacity, g.size.value = m.size * d, g.scale.value = I * 0.5, m.map && (g.map.value = m.map, e(m.map, g.uvTransform)), m.alphaMap && (g.alphaMap.value = m.alphaMap, e(m.alphaMap, g.alphaMapTransform)), m.alphaTest > 0 && (g.alphaTest.value = m.alphaTest);
    }
    function l(g, m) {
      g.diffuse.value.copy(m.color), g.opacity.value = m.opacity, g.rotation.value = m.rotation, m.map && (g.map.value = m.map, e(m.map, g.mapTransform)), m.alphaMap && (g.alphaMap.value = m.alphaMap, e(m.alphaMap, g.alphaMapTransform)), m.alphaTest > 0 && (g.alphaTest.value = m.alphaTest);
    }
    function c(g, m) {
      g.specular.value.copy(m.specular), g.shininess.value = Math.max(m.shininess, 1e-4);
    }
    function h(g, m) {
      m.gradientMap && (g.gradientMap.value = m.gradientMap);
    }
    function p(g, m) {
      g.metalness.value = m.metalness, m.metalnessMap && (g.metalnessMap.value = m.metalnessMap, e(m.metalnessMap, g.metalnessMapTransform)), g.roughness.value = m.roughness, m.roughnessMap && (g.roughnessMap.value = m.roughnessMap, e(m.roughnessMap, g.roughnessMapTransform)), m.envMap && (g.envMapIntensity.value = m.envMapIntensity);
    }
    function E(g, m, d) {
      g.ior.value = m.ior, m.sheen > 0 && (g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen), g.sheenRoughness.value = m.sheenRoughness, m.sheenColorMap && (g.sheenColorMap.value = m.sheenColorMap, e(m.sheenColorMap, g.sheenColorMapTransform)), m.sheenRoughnessMap && (g.sheenRoughnessMap.value = m.sheenRoughnessMap, e(m.sheenRoughnessMap, g.sheenRoughnessMapTransform))), m.clearcoat > 0 && (g.clearcoat.value = m.clearcoat, g.clearcoatRoughness.value = m.clearcoatRoughness, m.clearcoatMap && (g.clearcoatMap.value = m.clearcoatMap, e(m.clearcoatMap, g.clearcoatMapTransform)), m.clearcoatRoughnessMap && (g.clearcoatRoughnessMap.value = m.clearcoatRoughnessMap, e(m.clearcoatRoughnessMap, g.clearcoatRoughnessMapTransform)), m.clearcoatNormalMap && (g.clearcoatNormalMap.value = m.clearcoatNormalMap, e(m.clearcoatNormalMap, g.clearcoatNormalMapTransform), g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale), m.side === Xe && g.clearcoatNormalScale.value.negate())), m.dispersion > 0 && (g.dispersion.value = m.dispersion), m.iridescence > 0 && (g.iridescence.value = m.iridescence, g.iridescenceIOR.value = m.iridescenceIOR, g.iridescenceThicknessMinimum.value = m.iridescenceThicknessRange[0], g.iridescenceThicknessMaximum.value = m.iridescenceThicknessRange[1], m.iridescenceMap && (g.iridescenceMap.value = m.iridescenceMap, e(m.iridescenceMap, g.iridescenceMapTransform)), m.iridescenceThicknessMap && (g.iridescenceThicknessMap.value = m.iridescenceThicknessMap, e(m.iridescenceThicknessMap, g.iridescenceThicknessMapTransform))), m.transmission > 0 && (g.transmission.value = m.transmission, g.transmissionSamplerMap.value = d.texture, g.transmissionSamplerSize.value.set(d.width, d.height), m.transmissionMap && (g.transmissionMap.value = m.transmissionMap, e(m.transmissionMap, g.transmissionMapTransform)), g.thickness.value = m.thickness, m.thicknessMap && (g.thicknessMap.value = m.thicknessMap, e(m.thicknessMap, g.thicknessMapTransform)), g.attenuationDistance.value = m.attenuationDistance, g.attenuationColor.value.copy(m.attenuationColor)), m.anisotropy > 0 && (g.anisotropyVector.value.set(m.anisotropy * Math.cos(m.anisotropyRotation), m.anisotropy * Math.sin(m.anisotropyRotation)), m.anisotropyMap && (g.anisotropyMap.value = m.anisotropyMap, e(m.anisotropyMap, g.anisotropyMapTransform))), g.specularIntensity.value = m.specularIntensity, g.specularColor.value.copy(m.specularColor), m.specularColorMap && (g.specularColorMap.value = m.specularColorMap, e(m.specularColorMap, g.specularColorMapTransform)), m.specularIntensityMap && (g.specularIntensityMap.value = m.specularIntensityMap, e(m.specularIntensityMap, g.specularIntensityMapTransform));
    }
    function u(g, m) {
      m.matcap && (g.matcap.value = m.matcap);
    }
    function M(g, m) {
      let d = t.get(m).light;
      g.referencePosition.value.setFromMatrixPosition(d.matrixWorld), g.nearDistance.value = d.shadow.camera.near, g.farDistance.value = d.shadow.camera.far;
    }
    return { refreshFogUniforms: i, refreshMaterialUniforms: s };
  }
  function zR(n, t, e, i) {
    let s = {}, a = {}, o = [], r = n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);
    function A(d, I) {
      let S = I.program;
      i.uniformBlockBinding(d, S);
    }
    function l(d, I) {
      let S = s[d.id];
      S === void 0 && (u(d), S = c(d), s[d.id] = S, d.addEventListener("dispose", g));
      let C = I.program;
      i.updateUBOMapping(d, C);
      let Q = t.render.frame;
      a[d.id] !== Q && (p(d), a[d.id] = Q);
    }
    function c(d) {
      let I = h();
      d.__bindingPointIndex = I;
      let S = n.createBuffer(), C = d.__size, Q = d.usage;
      return n.bindBuffer(n.UNIFORM_BUFFER, S), n.bufferData(n.UNIFORM_BUFFER, C, Q), n.bindBuffer(n.UNIFORM_BUFFER, null), n.bindBufferBase(n.UNIFORM_BUFFER, I, S), S;
    }
    function h() {
      for (let d = 0; d < r; d++) if (o.indexOf(d) === -1) return o.push(d), d;
      return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."), 0;
    }
    function p(d) {
      let I = s[d.id], S = d.uniforms, C = d.__cache;
      n.bindBuffer(n.UNIFORM_BUFFER, I);
      for (let Q = 0, B = S.length; Q < B; Q++) {
        let q = Array.isArray(S[Q]) ? S[Q] : [S[Q]];
        for (let U = 0, R = q.length; U < R; U++) {
          let k = q[U];
          if (E(k, Q, U, C) === true) {
            let y = k.__offset, V = Array.isArray(k.value) ? k.value : [k.value], w = 0;
            for (let T = 0; T < V.length; T++) {
              let N = V[T], W = M(N);
              typeof N == "number" || typeof N == "boolean" ? (k.__data[0] = N, n.bufferSubData(n.UNIFORM_BUFFER, y + w, k.__data)) : N.isMatrix3 ? (k.__data[0] = N.elements[0], k.__data[1] = N.elements[1], k.__data[2] = N.elements[2], k.__data[3] = 0, k.__data[4] = N.elements[3], k.__data[5] = N.elements[4], k.__data[6] = N.elements[5], k.__data[7] = 0, k.__data[8] = N.elements[6], k.__data[9] = N.elements[7], k.__data[10] = N.elements[8], k.__data[11] = 0) : (N.toArray(k.__data, w), w += W.storage / Float32Array.BYTES_PER_ELEMENT);
            }
            n.bufferSubData(n.UNIFORM_BUFFER, y, k.__data);
          }
        }
      }
      n.bindBuffer(n.UNIFORM_BUFFER, null);
    }
    function E(d, I, S, C) {
      let Q = d.value, B = I + "_" + S;
      if (C[B] === void 0) return typeof Q == "number" || typeof Q == "boolean" ? C[B] = Q : C[B] = Q.clone(), true;
      {
        let q = C[B];
        if (typeof Q == "number" || typeof Q == "boolean") {
          if (q !== Q) return C[B] = Q, true;
        } else if (q.equals(Q) === false) return q.copy(Q), true;
      }
      return false;
    }
    function u(d) {
      let I = d.uniforms, S = 0, C = 16;
      for (let B = 0, q = I.length; B < q; B++) {
        let U = Array.isArray(I[B]) ? I[B] : [I[B]];
        for (let R = 0, k = U.length; R < k; R++) {
          let y = U[R], V = Array.isArray(y.value) ? y.value : [y.value];
          for (let w = 0, T = V.length; w < T; w++) {
            let N = V[w], W = M(N), b = S % C, X = b % W.boundary, J = b + X;
            S += X, J !== 0 && C - J < W.storage && (S += C - J), y.__data = new Float32Array(W.storage / Float32Array.BYTES_PER_ELEMENT), y.__offset = S, S += W.storage;
          }
        }
      }
      let Q = S % C;
      return Q > 0 && (S += C - Q), d.__size = S, d.__cache = {}, this;
    }
    function M(d) {
      let I = { boundary: 0, storage: 0 };
      return typeof d == "number" || typeof d == "boolean" ? (I.boundary = 4, I.storage = 4) : d.isVector2 ? (I.boundary = 8, I.storage = 8) : d.isVector3 || d.isColor ? (I.boundary = 16, I.storage = 12) : d.isVector4 ? (I.boundary = 16, I.storage = 16) : d.isMatrix3 ? (I.boundary = 48, I.storage = 48) : d.isMatrix4 ? (I.boundary = 64, I.storage = 64) : d.isTexture ? console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.") : console.warn("THREE.WebGLRenderer: Unsupported uniform value type.", d), I;
    }
    function g(d) {
      let I = d.target;
      I.removeEventListener("dispose", g);
      let S = o.indexOf(I.__bindingPointIndex);
      o.splice(S, 1), n.deleteBuffer(s[I.id]), delete s[I.id], delete a[I.id];
    }
    function m() {
      for (let d in s) n.deleteBuffer(s[d]);
      o = [], s = {}, a = {};
    }
    return { bind: A, update: l, dispose: m };
  }
  var Yl = class {
    constructor(t = {}) {
      let { canvas: e = rm(), context: i = null, depth: s = true, stencil: a = false, alpha: o = false, antialias: r = false, premultipliedAlpha: A = true, preserveDrawingBuffer: l = false, powerPreference: c = "default", failIfMajorPerformanceCaveat: h = false, reversedDepthBuffer: p = false } = t;
      this.isWebGLRenderer = true;
      let E;
      if (i !== null) {
        if (typeof WebGLRenderingContext < "u" && i instanceof WebGLRenderingContext) throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");
        E = i.getContextAttributes().alpha;
      } else E = o;
      let u = new Uint32Array(4), M = new Int32Array(4), g = null, m = null, d = [], I = [];
      this.domElement = e, this.debug = { checkShaderErrors: true, onShaderError: null }, this.autoClear = true, this.autoClearColor = true, this.autoClearDepth = true, this.autoClearStencil = true, this.sortObjects = true, this.clippingPlanes = [], this.localClippingEnabled = false, this.toneMapping = Ln, this.toneMappingExposure = 1, this.transmissionResolutionScale = 1;
      let S = this, C = false;
      this._outputColorSpace = We;
      let Q = 0, B = 0, q = null, U = -1, R = null, k = new pe(), y = new pe(), V = null, w = new Gt(0), T = 0, N = e.width, W = e.height, b = 1, X = null, J = null, _ = new pe(0, 0, N, W), H = new pe(0, 0, N, W), Rt = false, ct = new Ga(), mt = false, O = false, lt = new Ht(), Ct = new D(), v = new pe(), P = { background: null, fog: null, environment: null, overrideMaterial: null, isScene: true }, gt = false;
      function yt() {
        return q === null ? b : 1;
      }
      let f = i;
      function tt(G, Z) {
        return e.getContext(G, Z);
      }
      try {
        let G = { alpha: true, depth: s, stencil: a, antialias: r, premultipliedAlpha: A, preserveDrawingBuffer: l, powerPreference: c, failIfMajorPerformanceCaveat: h };
        if ("setAttribute" in e && e.setAttribute("data-engine", `three.js r${"180"}`), e.addEventListener("webglcontextlost", kt, false), e.addEventListener("webglcontextrestored", Dt, false), e.addEventListener("webglcontextcreationerror", St, false), f === null) {
          let Z = "webgl2";
          if (f = tt(Z, G), f === null) throw tt(Z) ? new Error("Error creating WebGL context with your selected attributes.") : new Error("Error creating WebGL context.");
        }
      } catch (G) {
        throw console.error("THREE.WebGLRenderer: " + G.message), G;
      }
      let st, x, L, ot, rt, ht, Vt, Kt, K, Y, z, $, Et, at, Wt, Ut, wt, Ft, Mt, Bt, vt, Jt, Yt, te;
      function F() {
        st = new cd(f), st.init(), Jt = new JR(f, st), x = new nd(f, st, t, Jt), L = new TR(f, st), x.reversedDepthBuffer && p && L.buffers.depth.setReversed(true), ot = new Ed(f), rt = new QR(), ht = new NR(f, st, L, rt, x, Jt, ot), Vt = new ad(S), Kt = new ld(S), K = new IM(f), Yt = new ed(f, K), Y = new hd(f, K, ot, Yt), z = new gd(f, Y, K, ot), Mt = new md(f, x, ht), Ut = new sd(rt), $ = new yR(S, Vt, Kt, st, x, Yt, Ut), Et = new jR(S, rt), at = new qR(), Wt = new DR(st), Ft = new td(S, Vt, Kt, L, z, E, A), wt = new wR(S, z, x), te = new zR(f, ot, x, L), Bt = new id(f, st, ot), vt = new pd(f, st, ot), ot.programs = $.programs, S.capabilities = x, S.extensions = st, S.properties = rt, S.renderLists = at, S.shadowMap = wt, S.state = L, S.info = ot;
      }
      F();
      let dt = new Ch(S, f);
      this.xr = dt, this.getContext = function() {
        return f;
      }, this.getContextAttributes = function() {
        return f.getContextAttributes();
      }, this.forceContextLoss = function() {
        let G = st.get("WEBGL_lose_context");
        G && G.loseContext();
      }, this.forceContextRestore = function() {
        let G = st.get("WEBGL_lose_context");
        G && G.restoreContext();
      }, this.getPixelRatio = function() {
        return b;
      }, this.setPixelRatio = function(G) {
        G !== void 0 && (b = G, this.setSize(N, W, false));
      }, this.getSize = function(G) {
        return G.set(N, W);
      }, this.setSize = function(G, Z, et = true) {
        if (dt.isPresenting) {
          console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");
          return;
        }
        N = G, W = Z, e.width = Math.floor(G * b), e.height = Math.floor(Z * b), et === true && (e.style.width = G + "px", e.style.height = Z + "px"), this.setViewport(0, 0, G, Z);
      }, this.getDrawingBufferSize = function(G) {
        return G.set(N * b, W * b).floor();
      }, this.setDrawingBufferSize = function(G, Z, et) {
        N = G, W = Z, b = et, e.width = Math.floor(G * et), e.height = Math.floor(Z * et), this.setViewport(0, 0, G, Z);
      }, this.getCurrentViewport = function(G) {
        return G.copy(k);
      }, this.getViewport = function(G) {
        return G.copy(_);
      }, this.setViewport = function(G, Z, et, it) {
        G.isVector4 ? _.set(G.x, G.y, G.z, G.w) : _.set(G, Z, et, it), L.viewport(k.copy(_).multiplyScalar(b).round());
      }, this.getScissor = function(G) {
        return G.copy(H);
      }, this.setScissor = function(G, Z, et, it) {
        G.isVector4 ? H.set(G.x, G.y, G.z, G.w) : H.set(G, Z, et, it), L.scissor(y.copy(H).multiplyScalar(b).round());
      }, this.getScissorTest = function() {
        return Rt;
      }, this.setScissorTest = function(G) {
        L.setScissorTest(Rt = G);
      }, this.setOpaqueSort = function(G) {
        X = G;
      }, this.setTransparentSort = function(G) {
        J = G;
      }, this.getClearColor = function(G) {
        return G.copy(Ft.getClearColor());
      }, this.setClearColor = function() {
        Ft.setClearColor(...arguments);
      }, this.getClearAlpha = function() {
        return Ft.getClearAlpha();
      }, this.setClearAlpha = function() {
        Ft.setClearAlpha(...arguments);
      }, this.clear = function(G = true, Z = true, et = true) {
        let it = 0;
        if (G) {
          let j = false;
          if (q !== null) {
            let It = q.texture.format;
            j = It === OA || It === zA || It === jA;
          }
          if (j) {
            let It = q.texture.type, qt = It === en || It === as || It === Ta || It === Ja || It === LA || It === bA, xt = Ft.getClearColor(), ft = Ft.getClearAlpha(), Ot = xt.r, Xt = xt.g, Lt = xt.b;
            qt ? (u[0] = Ot, u[1] = Xt, u[2] = Lt, u[3] = ft, f.clearBufferuiv(f.COLOR, 0, u)) : (M[0] = Ot, M[1] = Xt, M[2] = Lt, M[3] = ft, f.clearBufferiv(f.COLOR, 0, M));
          } else it |= f.COLOR_BUFFER_BIT;
        }
        Z && (it |= f.DEPTH_BUFFER_BIT), et && (it |= f.STENCIL_BUFFER_BIT, this.state.buffers.stencil.setMask(4294967295)), f.clear(it);
      }, this.clearColor = function() {
        this.clear(true, false, false);
      }, this.clearDepth = function() {
        this.clear(false, true, false);
      }, this.clearStencil = function() {
        this.clear(false, false, true);
      }, this.dispose = function() {
        e.removeEventListener("webglcontextlost", kt, false), e.removeEventListener("webglcontextrestored", Dt, false), e.removeEventListener("webglcontextcreationerror", St, false), Ft.dispose(), at.dispose(), Wt.dispose(), rt.dispose(), Vt.dispose(), Kt.dispose(), z.dispose(), Yt.dispose(), te.dispose(), $.dispose(), dt.dispose(), dt.removeEventListener("sessionstart", rn), dt.removeEventListener("sessionend", Qp), us.stop();
      };
      function kt(G) {
        G.preventDefault(), console.log("THREE.WebGLRenderer: Context Lost."), C = true;
      }
      function Dt() {
        console.log("THREE.WebGLRenderer: Context Restored."), C = false;
        let G = ot.autoReset, Z = wt.enabled, et = wt.autoUpdate, it = wt.needsUpdate, j = wt.type;
        F(), ot.autoReset = G, wt.enabled = Z, wt.autoUpdate = et, wt.needsUpdate = it, wt.type = j;
      }
      function St(G) {
        console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ", G.statusMessage);
      }
      function pt(G) {
        let Z = G.target;
        Z.removeEventListener("dispose", pt), Tt(Z);
      }
      function Tt(G) {
        Pt(G), rt.remove(G);
      }
      function Pt(G) {
        let Z = rt.get(G).programs;
        Z !== void 0 && (Z.forEach(function(et) {
          $.releaseProgram(et);
        }), G.isShaderMaterial && $.releaseShaderCache(G));
      }
      this.renderBufferDirect = function(G, Z, et, it, j, It) {
        Z === null && (Z = P);
        let qt = j.isMesh && j.matrixWorld.determinant() < 0, xt = Ng(G, Z, et, it, j);
        L.setMaterial(it, qt);
        let ft = et.index, Ot = 1;
        if (it.wireframe === true) {
          if (ft = Y.getWireframeAttribute(et), ft === void 0) return;
          Ot = 2;
        }
        let Xt = et.drawRange, Lt = et.attributes.position, re = Xt.start * Ot, Re = (Xt.start + Xt.count) * Ot;
        It !== null && (re = Math.max(re, It.start * Ot), Re = Math.min(Re, (It.start + It.count) * Ot)), ft !== null ? (re = Math.max(re, 0), Re = Math.min(Re, ft.count)) : Lt != null && (re = Math.max(re, 0), Re = Math.min(Re, Lt.count));
        let xe = Re - re;
        if (xe < 0 || xe === 1 / 0) return;
        Yt.setup(j, it, xt, et, ft);
        let qe, Ue = Bt;
        if (ft !== null && (qe = K.get(ft), Ue = vt, Ue.setIndex(qe)), j.isMesh) it.wireframe === true ? (L.setLineWidth(it.wireframeLinewidth * yt()), Ue.setMode(f.LINES)) : Ue.setMode(f.TRIANGLES);
        else if (j.isLine) {
          let jt = it.linewidth;
          jt === void 0 && (jt = 1), L.setLineWidth(jt * yt()), j.isLineSegments ? Ue.setMode(f.LINES) : j.isLineLoop ? Ue.setMode(f.LINE_LOOP) : Ue.setMode(f.LINE_STRIP);
        } else j.isPoints ? Ue.setMode(f.POINTS) : j.isSprite && Ue.setMode(f.TRIANGLES);
        if (j.isBatchedMesh) if (j._multiDrawInstances !== null) ya("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."), Ue.renderMultiDrawInstances(j._multiDrawStarts, j._multiDrawCounts, j._multiDrawCount, j._multiDrawInstances);
        else if (st.get("WEBGL_multi_draw")) Ue.renderMultiDraw(j._multiDrawStarts, j._multiDrawCounts, j._multiDrawCount);
        else {
          let jt = j._multiDrawStarts, Ke = j._multiDrawCounts, he = j._multiDrawCount, Ri = ft ? K.get(ft).bytesPerElement : 1, ia = rt.get(it).currentProgram.getUniforms();
          for (let Ui = 0; Ui < he; Ui++) ia.setValue(f, "_gl_DrawID", Ui), Ue.render(jt[Ui] / Ri, Ke[Ui]);
        }
        else if (j.isInstancedMesh) Ue.renderInstances(re, xe, j.count);
        else if (et.isInstancedBufferGeometry) {
          let jt = et._maxInstanceCount !== void 0 ? et._maxInstanceCount : 1 / 0, Ke = Math.min(et.instanceCount, jt);
          Ue.renderInstances(re, xe, Ke);
        } else Ue.render(re, xe);
      };
      function Ye(G, Z, et) {
        G.transparent === true && G.side === ii && G.forceSinglePass === false ? (G.side = Xe, G.needsUpdate = true, qr(G, Z, et), G.side = vi, G.needsUpdate = true, qr(G, Z, et), G.side = ii) : qr(G, Z, et);
      }
      this.compile = function(G, Z, et = null) {
        et === null && (et = G), m = Wt.get(et), m.init(Z), I.push(m), et.traverseVisible(function(j) {
          j.isLight && j.layers.test(Z.layers) && (m.pushLight(j), j.castShadow && m.pushShadow(j));
        }), G !== et && G.traverseVisible(function(j) {
          j.isLight && j.layers.test(Z.layers) && (m.pushLight(j), j.castShadow && m.pushShadow(j));
        }), m.setupLights();
        let it = /* @__PURE__ */ new Set();
        return G.traverse(function(j) {
          if (!(j.isMesh || j.isPoints || j.isLine || j.isSprite)) return;
          let It = j.material;
          if (It) if (Array.isArray(It)) for (let qt = 0; qt < It.length; qt++) {
            let xt = It[qt];
            Ye(xt, et, j), it.add(xt);
          }
          else Ye(It, et, j), it.add(It);
        }), m = I.pop(), it;
      }, this.compileAsync = function(G, Z, et = null) {
        let it = this.compile(G, Z, et);
        return new Promise((j) => {
          function It() {
            if (it.forEach(function(qt) {
              rt.get(qt).currentProgram.isReady() && it.delete(qt);
            }), it.size === 0) {
              j(G);
              return;
            }
            setTimeout(It, 10);
          }
          st.get("KHR_parallel_shader_compile") !== null ? It() : setTimeout(It, 10);
        });
      };
      let Ee = null;
      function Qn(G) {
        Ee && Ee(G);
      }
      function rn() {
        us.stop();
      }
      function Qp() {
        us.start();
      }
      let us = new Jm();
      us.setAnimationLoop(Qn), typeof self < "u" && us.setContext(self), this.setAnimationLoop = function(G) {
        Ee = G, dt.setAnimationLoop(G), G === null ? us.stop() : us.start();
      }, dt.addEventListener("sessionstart", rn), dt.addEventListener("sessionend", Qp), this.render = function(G, Z) {
        if (Z !== void 0 && Z.isCamera !== true) {
          console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");
          return;
        }
        if (C === true) return;
        if (G.matrixWorldAutoUpdate === true && G.updateMatrixWorld(), Z.parent === null && Z.matrixWorldAutoUpdate === true && Z.updateMatrixWorld(), dt.enabled === true && dt.isPresenting === true && (dt.cameraAutoUpdate === true && dt.updateCamera(Z), Z = dt.getCamera()), G.isScene === true && G.onBeforeRender(S, G, Z, q), m = Wt.get(G, I.length), m.init(Z), I.push(m), lt.multiplyMatrices(Z.projectionMatrix, Z.matrixWorldInverse), ct.setFromProjectionMatrix(lt, Oi, Z.reversedDepth), O = this.localClippingEnabled, mt = Ut.init(this.clippingPlanes, O), g = at.get(G, d.length), g.init(), d.push(g), dt.enabled === true && dt.isPresenting === true) {
          let It = S.xr.getDepthSensingMesh();
          It !== null && Xl(It, Z, -1 / 0, S.sortObjects);
        }
        Xl(G, Z, 0, S.sortObjects), g.finish(), S.sortObjects === true && g.sort(X, J), gt = dt.enabled === false || dt.isPresenting === false || dt.hasDepthSensing() === false, gt && Ft.addToRenderList(g, G), this.info.render.frame++, mt === true && Ut.beginShadows();
        let et = m.state.shadowsArray;
        wt.render(et, G, Z), mt === true && Ut.endShadows(), this.info.autoReset === true && this.info.reset();
        let it = g.opaque, j = g.transmissive;
        if (m.setupLights(), Z.isArrayCamera) {
          let It = Z.cameras;
          if (j.length > 0) for (let qt = 0, xt = It.length; qt < xt; qt++) {
            let ft = It[qt];
            qp(it, j, G, ft);
          }
          gt && Ft.render(G);
          for (let qt = 0, xt = It.length; qt < xt; qt++) {
            let ft = It[qt];
            Yp(g, G, ft, ft.viewport);
          }
        } else j.length > 0 && qp(it, j, G, Z), gt && Ft.render(G), Yp(g, G, Z);
        q !== null && B === 0 && (ht.updateMultisampleRenderTarget(q), ht.updateRenderTargetMipmap(q)), G.isScene === true && G.onAfterRender(S, G, Z), Yt.resetDefaultState(), U = -1, R = null, I.pop(), I.length > 0 ? (m = I[I.length - 1], mt === true && Ut.setGlobalState(S.clippingPlanes, m.state.camera)) : m = null, d.pop(), d.length > 0 ? g = d[d.length - 1] : g = null;
      };
      function Xl(G, Z, et, it) {
        if (G.visible === false) return;
        if (G.layers.test(Z.layers)) {
          if (G.isGroup) et = G.renderOrder;
          else if (G.isLOD) G.autoUpdate === true && G.update(Z);
          else if (G.isLight) m.pushLight(G), G.castShadow && m.pushShadow(G);
          else if (G.isSprite) {
            if (!G.frustumCulled || ct.intersectsSprite(G)) {
              it && v.setFromMatrixPosition(G.matrixWorld).applyMatrix4(lt);
              let qt = z.update(G), xt = G.material;
              xt.visible && g.push(G, qt, xt, et, v.z, null);
            }
          } else if ((G.isMesh || G.isLine || G.isPoints) && (!G.frustumCulled || ct.intersectsObject(G))) {
            let qt = z.update(G), xt = G.material;
            if (it && (G.boundingSphere !== void 0 ? (G.boundingSphere === null && G.computeBoundingSphere(), v.copy(G.boundingSphere.center)) : (qt.boundingSphere === null && qt.computeBoundingSphere(), v.copy(qt.boundingSphere.center)), v.applyMatrix4(G.matrixWorld).applyMatrix4(lt)), Array.isArray(xt)) {
              let ft = qt.groups;
              for (let Ot = 0, Xt = ft.length; Ot < Xt; Ot++) {
                let Lt = ft[Ot], re = xt[Lt.materialIndex];
                re && re.visible && g.push(G, qt, re, et, v.z, Lt);
              }
            } else xt.visible && g.push(G, qt, xt, et, v.z, null);
          }
        }
        let It = G.children;
        for (let qt = 0, xt = It.length; qt < xt; qt++) Xl(It[qt], Z, et, it);
      }
      function Yp(G, Z, et, it) {
        let j = G.opaque, It = G.transmissive, qt = G.transparent;
        m.setupLightsView(et), mt === true && Ut.setGlobalState(S.clippingPlanes, et), it && L.viewport(k.copy(it)), j.length > 0 && Yr(j, Z, et), It.length > 0 && Yr(It, Z, et), qt.length > 0 && Yr(qt, Z, et), L.buffers.depth.setTest(true), L.buffers.depth.setMask(true), L.buffers.color.setMask(true), L.setPolygonOffset(false);
      }
      function qp(G, Z, et, it) {
        if ((et.isScene === true ? et.overrideMaterial : null) !== null) return;
        m.state.transmissionRenderTarget[it.id] === void 0 && (m.state.transmissionRenderTarget[it.id] = new En(1, 1, { generateMipmaps: true, type: st.has("EXT_color_buffer_half_float") || st.has("EXT_color_buffer_float") ? Na : en, minFilter: tn, samples: 4, stencilBuffer: a, resolveDepthBuffer: false, resolveStencilBuffer: false, colorSpace: Ae.workingColorSpace }));
        let It = m.state.transmissionRenderTarget[it.id], qt = it.viewport || k;
        It.setSize(qt.z * S.transmissionResolutionScale, qt.w * S.transmissionResolutionScale);
        let xt = S.getRenderTarget(), ft = S.getActiveCubeFace(), Ot = S.getActiveMipmapLevel();
        S.setRenderTarget(It), S.getClearColor(w), T = S.getClearAlpha(), T < 1 && S.setClearColor(16777215, 0.5), S.clear(), gt && Ft.render(et);
        let Xt = S.toneMapping;
        S.toneMapping = Ln;
        let Lt = it.viewport;
        if (it.viewport !== void 0 && (it.viewport = void 0), m.setupLightsView(it), mt === true && Ut.setGlobalState(S.clippingPlanes, it), Yr(G, et, it), ht.updateMultisampleRenderTarget(It), ht.updateRenderTargetMipmap(It), st.has("WEBGL_multisampled_render_to_texture") === false) {
          let re = false;
          for (let Re = 0, xe = Z.length; Re < xe; Re++) {
            let qe = Z[Re], Ue = qe.object, jt = qe.geometry, Ke = qe.material, he = qe.group;
            if (Ke.side === ii && Ue.layers.test(it.layers)) {
              let Ri = Ke.side;
              Ke.side = Xe, Ke.needsUpdate = true, Bp(Ue, et, it, jt, Ke, he), Ke.side = Ri, Ke.needsUpdate = true, re = true;
            }
          }
          re === true && (ht.updateMultisampleRenderTarget(It), ht.updateRenderTargetMipmap(It));
        }
        S.setRenderTarget(xt, ft, Ot), S.setClearColor(w, T), Lt !== void 0 && (it.viewport = Lt), S.toneMapping = Xt;
      }
      function Yr(G, Z, et) {
        let it = Z.isScene === true ? Z.overrideMaterial : null;
        for (let j = 0, It = G.length; j < It; j++) {
          let qt = G[j], xt = qt.object, ft = qt.geometry, Ot = qt.group, Xt = qt.material;
          Xt.allowOverride === true && it !== null && (Xt = it), xt.layers.test(et.layers) && Bp(xt, Z, et, ft, Xt, Ot);
        }
      }
      function Bp(G, Z, et, it, j, It) {
        G.onBeforeRender(S, Z, et, it, j, It), G.modelViewMatrix.multiplyMatrices(et.matrixWorldInverse, G.matrixWorld), G.normalMatrix.getNormalMatrix(G.modelViewMatrix), j.onBeforeRender(S, Z, et, it, G, It), j.transparent === true && j.side === ii && j.forceSinglePass === false ? (j.side = Xe, j.needsUpdate = true, S.renderBufferDirect(et, Z, it, j, G, It), j.side = vi, j.needsUpdate = true, S.renderBufferDirect(et, Z, it, j, G, It), j.side = ii) : S.renderBufferDirect(et, Z, it, j, G, It), G.onAfterRender(S, Z, et, it, j, It);
      }
      function qr(G, Z, et) {
        Z.isScene !== true && (Z = P);
        let it = rt.get(G), j = m.state.lights, It = m.state.shadowsArray, qt = j.state.version, xt = $.getParameters(G, j.state, It, Z, et), ft = $.getProgramCacheKey(xt), Ot = it.programs;
        it.environment = G.isMeshStandardMaterial ? Z.environment : null, it.fog = Z.fog, it.envMap = (G.isMeshStandardMaterial ? Kt : Vt).get(G.envMap || it.environment), it.envMapRotation = it.environment !== null && G.envMap === null ? Z.environmentRotation : G.envMapRotation, Ot === void 0 && (G.addEventListener("dispose", pt), Ot = /* @__PURE__ */ new Map(), it.programs = Ot);
        let Xt = Ot.get(ft);
        if (Xt !== void 0) {
          if (it.currentProgram === Xt && it.lightsStateVersion === qt) return Kp(G, xt), Xt;
        } else xt.uniforms = $.getUniforms(G), G.onBeforeCompile(xt, S), Xt = $.acquireProgram(xt, ft), Ot.set(ft, Xt), it.uniforms = xt.uniforms;
        let Lt = it.uniforms;
        return (!G.isShaderMaterial && !G.isRawShaderMaterial || G.clipping === true) && (Lt.clippingPlanes = Ut.uniform), Kp(G, xt), it.needsLights = Zg(G), it.lightsStateVersion = qt, it.needsLights && (Lt.ambientLightColor.value = j.state.ambient, Lt.lightProbe.value = j.state.probe, Lt.directionalLights.value = j.state.directional, Lt.directionalLightShadows.value = j.state.directionalShadow, Lt.spotLights.value = j.state.spot, Lt.spotLightShadows.value = j.state.spotShadow, Lt.rectAreaLights.value = j.state.rectArea, Lt.ltc_1.value = j.state.rectAreaLTC1, Lt.ltc_2.value = j.state.rectAreaLTC2, Lt.pointLights.value = j.state.point, Lt.pointLightShadows.value = j.state.pointShadow, Lt.hemisphereLights.value = j.state.hemi, Lt.directionalShadowMap.value = j.state.directionalShadowMap, Lt.directionalShadowMatrix.value = j.state.directionalShadowMatrix, Lt.spotShadowMap.value = j.state.spotShadowMap, Lt.spotLightMatrix.value = j.state.spotLightMatrix, Lt.spotLightMap.value = j.state.spotLightMap, Lt.pointShadowMap.value = j.state.pointShadowMap, Lt.pointShadowMatrix.value = j.state.pointShadowMatrix), it.currentProgram = Xt, it.uniformsList = null, Xt;
      }
      function Gp(G) {
        if (G.uniformsList === null) {
          let Z = G.currentProgram.getUniforms();
          G.uniformsList = Oa.seqWithValue(Z.seq, G.uniforms);
        }
        return G.uniformsList;
      }
      function Kp(G, Z) {
        let et = rt.get(G);
        et.outputColorSpace = Z.outputColorSpace, et.batching = Z.batching, et.batchingColor = Z.batchingColor, et.instancing = Z.instancing, et.instancingColor = Z.instancingColor, et.instancingMorph = Z.instancingMorph, et.skinning = Z.skinning, et.morphTargets = Z.morphTargets, et.morphNormals = Z.morphNormals, et.morphColors = Z.morphColors, et.morphTargetsCount = Z.morphTargetsCount, et.numClippingPlanes = Z.numClippingPlanes, et.numIntersection = Z.numClipIntersection, et.vertexAlphas = Z.vertexAlphas, et.vertexTangents = Z.vertexTangents, et.toneMapping = Z.toneMapping;
      }
      function Ng(G, Z, et, it, j) {
        Z.isScene !== true && (Z = P), ht.resetTextureUnits();
        let It = Z.fog, qt = it.isMeshStandardMaterial ? Z.environment : null, xt = q === null ? S.outputColorSpace : q.isXRRenderTarget === true ? q.texture.colorSpace : Oe, ft = (it.isMeshStandardMaterial ? Kt : Vt).get(it.envMap || qt), Ot = it.vertexColors === true && !!et.attributes.color && et.attributes.color.itemSize === 4, Xt = !!et.attributes.tangent && (!!it.normalMap || it.anisotropy > 0), Lt = !!et.morphAttributes.position, re = !!et.morphAttributes.normal, Re = !!et.morphAttributes.color, xe = Ln;
        it.toneMapped && (q === null || q.isXRRenderTarget === true) && (xe = S.toneMapping);
        let qe = et.morphAttributes.position || et.morphAttributes.normal || et.morphAttributes.color, Ue = qe !== void 0 ? qe.length : 0, jt = rt.get(it), Ke = m.state.lights;
        if (mt === true && (O === true || G !== R)) {
          let oi = G === R && it.id === U;
          Ut.setState(it, G, oi);
        }
        let he = false;
        it.version === jt.__version ? (jt.needsLights && jt.lightsStateVersion !== Ke.state.version || jt.outputColorSpace !== xt || j.isBatchedMesh && jt.batching === false || !j.isBatchedMesh && jt.batching === true || j.isBatchedMesh && jt.batchingColor === true && j.colorTexture === null || j.isBatchedMesh && jt.batchingColor === false && j.colorTexture !== null || j.isInstancedMesh && jt.instancing === false || !j.isInstancedMesh && jt.instancing === true || j.isSkinnedMesh && jt.skinning === false || !j.isSkinnedMesh && jt.skinning === true || j.isInstancedMesh && jt.instancingColor === true && j.instanceColor === null || j.isInstancedMesh && jt.instancingColor === false && j.instanceColor !== null || j.isInstancedMesh && jt.instancingMorph === true && j.morphTexture === null || j.isInstancedMesh && jt.instancingMorph === false && j.morphTexture !== null || jt.envMap !== ft || it.fog === true && jt.fog !== It || jt.numClippingPlanes !== void 0 && (jt.numClippingPlanes !== Ut.numPlanes || jt.numIntersection !== Ut.numIntersection) || jt.vertexAlphas !== Ot || jt.vertexTangents !== Xt || jt.morphTargets !== Lt || jt.morphNormals !== re || jt.morphColors !== Re || jt.toneMapping !== xe || jt.morphTargetsCount !== Ue) && (he = true) : (he = true, jt.__version = it.version);
        let Ri = jt.currentProgram;
        he === true && (Ri = qr(it, Z, j));
        let ia = false, Ui = false, io = false, fe = Ri.getUniforms(), fi = jt.uniforms;
        if (L.useProgram(Ri.program) && (ia = true, Ui = true, io = true), it.id !== U && (U = it.id, Ui = true), ia || R !== G) {
          L.buffers.depth.getReversed() && G.reversedDepth !== true && (G._reversedDepth = true, G.updateProjectionMatrix()), fe.setValue(f, "projectionMatrix", G.projectionMatrix), fe.setValue(f, "viewMatrix", G.matrixWorldInverse);
          let pi = fe.map.cameraPosition;
          pi !== void 0 && pi.setValue(f, Ct.setFromMatrixPosition(G.matrixWorld)), x.logarithmicDepthBuffer && fe.setValue(f, "logDepthBufFC", 2 / (Math.log(G.far + 1) / Math.LN2)), (it.isMeshPhongMaterial || it.isMeshToonMaterial || it.isMeshLambertMaterial || it.isMeshBasicMaterial || it.isMeshStandardMaterial || it.isShaderMaterial) && fe.setValue(f, "isOrthographic", G.isOrthographicCamera === true), R !== G && (R = G, Ui = true, io = true);
        }
        if (j.isSkinnedMesh) {
          fe.setOptional(f, j, "bindMatrix"), fe.setOptional(f, j, "bindMatrixInverse");
          let oi = j.skeleton;
          oi && (oi.boneTexture === null && oi.computeBoneTexture(), fe.setValue(f, "boneTexture", oi.boneTexture, ht));
        }
        j.isBatchedMesh && (fe.setOptional(f, j, "batchingTexture"), fe.setValue(f, "batchingTexture", j._matricesTexture, ht), fe.setOptional(f, j, "batchingIdTexture"), fe.setValue(f, "batchingIdTexture", j._indirectTexture, ht), fe.setOptional(f, j, "batchingColorTexture"), j._colorsTexture !== null && fe.setValue(f, "batchingColorTexture", j._colorsTexture, ht));
        let Wi = et.morphAttributes;
        if ((Wi.position !== void 0 || Wi.normal !== void 0 || Wi.color !== void 0) && Mt.update(j, et, Ri), (Ui || jt.receiveShadow !== j.receiveShadow) && (jt.receiveShadow = j.receiveShadow, fe.setValue(f, "receiveShadow", j.receiveShadow)), it.isMeshGouraudMaterial && it.envMap !== null && (fi.envMap.value = ft, fi.flipEnvMap.value = ft.isCubeTexture && ft.isRenderTargetTexture === false ? -1 : 1), it.isMeshStandardMaterial && it.envMap === null && Z.environment !== null && (fi.envMapIntensity.value = Z.environmentIntensity), Ui && (fe.setValue(f, "toneMappingExposure", S.toneMappingExposure), jt.needsLights && Jg(fi, io), It && it.fog === true && Et.refreshFogUniforms(fi, It), Et.refreshMaterialUniforms(fi, it, b, W, m.state.transmissionRenderTarget[G.id]), Oa.upload(f, Gp(jt), fi, ht)), it.isShaderMaterial && it.uniformsNeedUpdate === true && (Oa.upload(f, Gp(jt), fi, ht), it.uniformsNeedUpdate = false), it.isSpriteMaterial && fe.setValue(f, "center", j.center), fe.setValue(f, "modelViewMatrix", j.modelViewMatrix), fe.setValue(f, "normalMatrix", j.normalMatrix), fe.setValue(f, "modelMatrix", j.matrixWorld), it.isShaderMaterial || it.isRawShaderMaterial) {
          let oi = it.uniformsGroups;
          for (let pi = 0, Hl = oi.length; pi < Hl; pi++) {
            let Ms = oi[pi];
            te.update(Ms, Ri), te.bind(Ms, Ri);
          }
        }
        return Ri;
      }
      function Jg(G, Z) {
        G.ambientLightColor.needsUpdate = Z, G.lightProbe.needsUpdate = Z, G.directionalLights.needsUpdate = Z, G.directionalLightShadows.needsUpdate = Z, G.pointLights.needsUpdate = Z, G.pointLightShadows.needsUpdate = Z, G.spotLights.needsUpdate = Z, G.spotLightShadows.needsUpdate = Z, G.rectAreaLights.needsUpdate = Z, G.hemisphereLights.needsUpdate = Z;
      }
      function Zg(G) {
        return G.isMeshLambertMaterial || G.isMeshToonMaterial || G.isMeshPhongMaterial || G.isMeshStandardMaterial || G.isShadowMaterial || G.isShaderMaterial && G.lights === true;
      }
      this.getActiveCubeFace = function() {
        return Q;
      }, this.getActiveMipmapLevel = function() {
        return B;
      }, this.getRenderTarget = function() {
        return q;
      }, this.setRenderTargetTextures = function(G, Z, et) {
        let it = rt.get(G);
        it.__autoAllocateDepthBuffer = G.resolveDepthBuffer === false, it.__autoAllocateDepthBuffer === false && (it.__useRenderToTexture = false), rt.get(G.texture).__webglTexture = Z, rt.get(G.depthTexture).__webglTexture = it.__autoAllocateDepthBuffer ? void 0 : et, it.__hasExternalTextures = true;
      }, this.setRenderTargetFramebuffer = function(G, Z) {
        let et = rt.get(G);
        et.__webglFramebuffer = Z, et.__useDefaultFramebuffer = Z === void 0;
      };
      let Lg = f.createFramebuffer();
      this.setRenderTarget = function(G, Z = 0, et = 0) {
        q = G, Q = Z, B = et;
        let it = true, j = null, It = false, qt = false;
        if (G) {
          let ft = rt.get(G);
          if (ft.__useDefaultFramebuffer !== void 0) L.bindFramebuffer(f.FRAMEBUFFER, null), it = false;
          else if (ft.__webglFramebuffer === void 0) ht.setupRenderTarget(G);
          else if (ft.__hasExternalTextures) ht.rebindTextures(G, rt.get(G.texture).__webglTexture, rt.get(G.depthTexture).__webglTexture);
          else if (G.depthBuffer) {
            let Lt = G.depthTexture;
            if (ft.__boundDepthTexture !== Lt) {
              if (Lt !== null && rt.has(Lt) && (G.width !== Lt.image.width || G.height !== Lt.image.height)) throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");
              ht.setupDepthRenderbuffer(G);
            }
          }
          let Ot = G.texture;
          (Ot.isData3DTexture || Ot.isDataArrayTexture || Ot.isCompressedArrayTexture) && (qt = true);
          let Xt = rt.get(G).__webglFramebuffer;
          G.isWebGLCubeRenderTarget ? (Array.isArray(Xt[Z]) ? j = Xt[Z][et] : j = Xt[Z], It = true) : G.samples > 0 && ht.useMultisampledRTT(G) === false ? j = rt.get(G).__webglMultisampledFramebuffer : Array.isArray(Xt) ? j = Xt[et] : j = Xt, k.copy(G.viewport), y.copy(G.scissor), V = G.scissorTest;
        } else k.copy(_).multiplyScalar(b).floor(), y.copy(H).multiplyScalar(b).floor(), V = Rt;
        if (et !== 0 && (j = Lg), L.bindFramebuffer(f.FRAMEBUFFER, j) && it && L.drawBuffers(G, j), L.viewport(k), L.scissor(y), L.setScissorTest(V), It) {
          let ft = rt.get(G.texture);
          f.framebufferTexture2D(f.FRAMEBUFFER, f.COLOR_ATTACHMENT0, f.TEXTURE_CUBE_MAP_POSITIVE_X + Z, ft.__webglTexture, et);
        } else if (qt) {
          let ft = Z;
          for (let Ot = 0; Ot < G.textures.length; Ot++) {
            let Xt = rt.get(G.textures[Ot]);
            f.framebufferTextureLayer(f.FRAMEBUFFER, f.COLOR_ATTACHMENT0 + Ot, Xt.__webglTexture, et, ft);
          }
        } else if (G !== null && et !== 0) {
          let ft = rt.get(G.texture);
          f.framebufferTexture2D(f.FRAMEBUFFER, f.COLOR_ATTACHMENT0, f.TEXTURE_2D, ft.__webglTexture, et);
        }
        U = -1;
      }, this.readRenderTargetPixels = function(G, Z, et, it, j, It, qt, xt = 0) {
        if (!(G && G.isWebGLRenderTarget)) {
          console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
          return;
        }
        let ft = rt.get(G).__webglFramebuffer;
        if (G.isWebGLCubeRenderTarget && qt !== void 0 && (ft = ft[qt]), ft) {
          L.bindFramebuffer(f.FRAMEBUFFER, ft);
          try {
            let Ot = G.textures[xt], Xt = Ot.format, Lt = Ot.type;
            if (!x.textureFormatReadable(Xt)) {
              console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");
              return;
            }
            if (!x.textureTypeReadable(Lt)) {
              console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");
              return;
            }
            Z >= 0 && Z <= G.width - it && et >= 0 && et <= G.height - j && (G.textures.length > 1 && f.readBuffer(f.COLOR_ATTACHMENT0 + xt), f.readPixels(Z, et, it, j, Jt.convert(Xt), Jt.convert(Lt), It));
          } finally {
            let Ot = q !== null ? rt.get(q).__webglFramebuffer : null;
            L.bindFramebuffer(f.FRAMEBUFFER, Ot);
          }
        }
      }, this.readRenderTargetPixelsAsync = async function(G, Z, et, it, j, It, qt, xt = 0) {
        if (!(G && G.isWebGLRenderTarget)) throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
        let ft = rt.get(G).__webglFramebuffer;
        if (G.isWebGLCubeRenderTarget && qt !== void 0 && (ft = ft[qt]), ft) if (Z >= 0 && Z <= G.width - it && et >= 0 && et <= G.height - j) {
          L.bindFramebuffer(f.FRAMEBUFFER, ft);
          let Ot = G.textures[xt], Xt = Ot.format, Lt = Ot.type;
          if (!x.textureFormatReadable(Xt)) throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");
          if (!x.textureTypeReadable(Lt)) throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");
          let re = f.createBuffer();
          f.bindBuffer(f.PIXEL_PACK_BUFFER, re), f.bufferData(f.PIXEL_PACK_BUFFER, It.byteLength, f.STREAM_READ), G.textures.length > 1 && f.readBuffer(f.COLOR_ATTACHMENT0 + xt), f.readPixels(Z, et, it, j, Jt.convert(Xt), Jt.convert(Lt), 0);
          let Re = q !== null ? rt.get(q).__webglFramebuffer : null;
          L.bindFramebuffer(f.FRAMEBUFFER, Re);
          let xe = f.fenceSync(f.SYNC_GPU_COMMANDS_COMPLETE, 0);
          return f.flush(), await Am(f, xe, 4), f.bindBuffer(f.PIXEL_PACK_BUFFER, re), f.getBufferSubData(f.PIXEL_PACK_BUFFER, 0, It), f.deleteBuffer(re), f.deleteSync(xe), It;
        } else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.");
      }, this.copyFramebufferToTexture = function(G, Z = null, et = 0) {
        let it = Math.pow(2, -et), j = Math.floor(G.image.width * it), It = Math.floor(G.image.height * it), qt = Z !== null ? Z.x : 0, xt = Z !== null ? Z.y : 0;
        ht.setTexture2D(G, 0), f.copyTexSubImage2D(f.TEXTURE_2D, et, 0, 0, qt, xt, j, It), L.unbindTexture();
      };
      let bg = f.createFramebuffer(), jg = f.createFramebuffer();
      this.copyTextureToTexture = function(G, Z, et = null, it = null, j = 0, It = null) {
        It === null && (j !== 0 ? (ya("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."), It = j, j = 0) : It = 0);
        let qt, xt, ft, Ot, Xt, Lt, re, Re, xe, qe = G.isCompressedTexture ? G.mipmaps[It] : G.image;
        if (et !== null) qt = et.max.x - et.min.x, xt = et.max.y - et.min.y, ft = et.isBox3 ? et.max.z - et.min.z : 1, Ot = et.min.x, Xt = et.min.y, Lt = et.isBox3 ? et.min.z : 0;
        else {
          let Wi = Math.pow(2, -j);
          qt = Math.floor(qe.width * Wi), xt = Math.floor(qe.height * Wi), G.isDataArrayTexture ? ft = qe.depth : G.isData3DTexture ? ft = Math.floor(qe.depth * Wi) : ft = 1, Ot = 0, Xt = 0, Lt = 0;
        }
        it !== null ? (re = it.x, Re = it.y, xe = it.z) : (re = 0, Re = 0, xe = 0);
        let Ue = Jt.convert(Z.format), jt = Jt.convert(Z.type), Ke;
        Z.isData3DTexture ? (ht.setTexture3D(Z, 0), Ke = f.TEXTURE_3D) : Z.isDataArrayTexture || Z.isCompressedArrayTexture ? (ht.setTexture2DArray(Z, 0), Ke = f.TEXTURE_2D_ARRAY) : (ht.setTexture2D(Z, 0), Ke = f.TEXTURE_2D), f.pixelStorei(f.UNPACK_FLIP_Y_WEBGL, Z.flipY), f.pixelStorei(f.UNPACK_PREMULTIPLY_ALPHA_WEBGL, Z.premultiplyAlpha), f.pixelStorei(f.UNPACK_ALIGNMENT, Z.unpackAlignment);
        let he = f.getParameter(f.UNPACK_ROW_LENGTH), Ri = f.getParameter(f.UNPACK_IMAGE_HEIGHT), ia = f.getParameter(f.UNPACK_SKIP_PIXELS), Ui = f.getParameter(f.UNPACK_SKIP_ROWS), io = f.getParameter(f.UNPACK_SKIP_IMAGES);
        f.pixelStorei(f.UNPACK_ROW_LENGTH, qe.width), f.pixelStorei(f.UNPACK_IMAGE_HEIGHT, qe.height), f.pixelStorei(f.UNPACK_SKIP_PIXELS, Ot), f.pixelStorei(f.UNPACK_SKIP_ROWS, Xt), f.pixelStorei(f.UNPACK_SKIP_IMAGES, Lt);
        let fe = G.isDataArrayTexture || G.isData3DTexture, fi = Z.isDataArrayTexture || Z.isData3DTexture;
        if (G.isDepthTexture) {
          let Wi = rt.get(G), oi = rt.get(Z), pi = rt.get(Wi.__renderTarget), Hl = rt.get(oi.__renderTarget);
          L.bindFramebuffer(f.READ_FRAMEBUFFER, pi.__webglFramebuffer), L.bindFramebuffer(f.DRAW_FRAMEBUFFER, Hl.__webglFramebuffer);
          for (let Ms = 0; Ms < ft; Ms++) fe && (f.framebufferTextureLayer(f.READ_FRAMEBUFFER, f.COLOR_ATTACHMENT0, rt.get(G).__webglTexture, j, Lt + Ms), f.framebufferTextureLayer(f.DRAW_FRAMEBUFFER, f.COLOR_ATTACHMENT0, rt.get(Z).__webglTexture, It, xe + Ms)), f.blitFramebuffer(Ot, Xt, qt, xt, re, Re, qt, xt, f.DEPTH_BUFFER_BIT, f.NEAREST);
          L.bindFramebuffer(f.READ_FRAMEBUFFER, null), L.bindFramebuffer(f.DRAW_FRAMEBUFFER, null);
        } else if (j !== 0 || G.isRenderTargetTexture || rt.has(G)) {
          let Wi = rt.get(G), oi = rt.get(Z);
          L.bindFramebuffer(f.READ_FRAMEBUFFER, bg), L.bindFramebuffer(f.DRAW_FRAMEBUFFER, jg);
          for (let pi = 0; pi < ft; pi++) fe ? f.framebufferTextureLayer(f.READ_FRAMEBUFFER, f.COLOR_ATTACHMENT0, Wi.__webglTexture, j, Lt + pi) : f.framebufferTexture2D(f.READ_FRAMEBUFFER, f.COLOR_ATTACHMENT0, f.TEXTURE_2D, Wi.__webglTexture, j), fi ? f.framebufferTextureLayer(f.DRAW_FRAMEBUFFER, f.COLOR_ATTACHMENT0, oi.__webglTexture, It, xe + pi) : f.framebufferTexture2D(f.DRAW_FRAMEBUFFER, f.COLOR_ATTACHMENT0, f.TEXTURE_2D, oi.__webglTexture, It), j !== 0 ? f.blitFramebuffer(Ot, Xt, qt, xt, re, Re, qt, xt, f.COLOR_BUFFER_BIT, f.NEAREST) : fi ? f.copyTexSubImage3D(Ke, It, re, Re, xe + pi, Ot, Xt, qt, xt) : f.copyTexSubImage2D(Ke, It, re, Re, Ot, Xt, qt, xt);
          L.bindFramebuffer(f.READ_FRAMEBUFFER, null), L.bindFramebuffer(f.DRAW_FRAMEBUFFER, null);
        } else fi ? G.isDataTexture || G.isData3DTexture ? f.texSubImage3D(Ke, It, re, Re, xe, qt, xt, ft, Ue, jt, qe.data) : Z.isCompressedArrayTexture ? f.compressedTexSubImage3D(Ke, It, re, Re, xe, qt, xt, ft, Ue, qe.data) : f.texSubImage3D(Ke, It, re, Re, xe, qt, xt, ft, Ue, jt, qe) : G.isDataTexture ? f.texSubImage2D(f.TEXTURE_2D, It, re, Re, qt, xt, Ue, jt, qe.data) : G.isCompressedTexture ? f.compressedTexSubImage2D(f.TEXTURE_2D, It, re, Re, qe.width, qe.height, Ue, qe.data) : f.texSubImage2D(f.TEXTURE_2D, It, re, Re, qt, xt, Ue, jt, qe);
        f.pixelStorei(f.UNPACK_ROW_LENGTH, he), f.pixelStorei(f.UNPACK_IMAGE_HEIGHT, Ri), f.pixelStorei(f.UNPACK_SKIP_PIXELS, ia), f.pixelStorei(f.UNPACK_SKIP_ROWS, Ui), f.pixelStorei(f.UNPACK_SKIP_IMAGES, io), It === 0 && Z.generateMipmaps && f.generateMipmap(Ke), L.unbindTexture();
      }, this.initRenderTarget = function(G) {
        rt.get(G).__webglFramebuffer === void 0 && ht.setupRenderTarget(G);
      }, this.initTexture = function(G) {
        G.isCubeTexture ? ht.setTextureCube(G, 0) : G.isData3DTexture ? ht.setTexture3D(G, 0) : G.isDataArrayTexture || G.isCompressedArrayTexture ? ht.setTexture2DArray(G, 0) : ht.setTexture2D(G, 0), L.unbindTexture();
      }, this.resetState = function() {
        Q = 0, B = 0, q = null, L.reset(), Yt.reset();
      }, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
    }
    get coordinateSystem() {
      return Oi;
    }
    get outputColorSpace() {
      return this._outputColorSpace;
    }
    set outputColorSpace(t) {
      this._outputColorSpace = t;
      let e = this.getContext();
      e.drawingBufferColorSpace = Ae._getDrawingBufferColorSpace(t), e.unpackColorSpace = Ae._getUnpackColorSpace();
    }
  };
  var lr = new D();
  function wi(n, t, e, i, s, a) {
    let o = 2 * Math.PI * s / 4, r = Math.max(a - 2 * s, 0), A = Math.PI / 4;
    lr.copy(t), lr[i] = 0, lr.normalize();
    let l = 0.5 * o / (o + r), c = 1 - lr.angleTo(n) / A;
    return Math.sign(lr[e]) === 1 ? c * l : r / (o + r) + l + l * (1 - c);
  }
  var Xa = class n extends ei {
    constructor(t = 1, e = 1, i = 1, s = 2, a = 0.1) {
      let o = s * 2 + 1;
      if (a = Math.min(t / 2, e / 2, i / 2, a), super(1, 1, 1, o, o, o), this.type = "RoundedBoxGeometry", this.parameters = { width: t, height: e, depth: i, segments: s, radius: a }, o === 1) return;
      let r = this.toNonIndexed();
      this.index = null, this.attributes.position = r.attributes.position, this.attributes.normal = r.attributes.normal, this.attributes.uv = r.attributes.uv;
      let A = new D(), l = new D(), c = new D(t, e, i).divideScalar(2).subScalar(a), h = this.attributes.position.array, p = this.attributes.normal.array, E = this.attributes.uv.array, u = h.length / 6, M = new D(), g = 0.5 / o;
      for (let m = 0, d = 0; m < h.length; m += 3, d += 2) switch (A.fromArray(h, m), l.copy(A), l.x -= Math.sign(l.x) * g, l.y -= Math.sign(l.y) * g, l.z -= Math.sign(l.z) * g, l.normalize(), h[m + 0] = c.x * Math.sign(A.x) + l.x * a, h[m + 1] = c.y * Math.sign(A.y) + l.y * a, h[m + 2] = c.z * Math.sign(A.z) + l.z * a, p[m + 0] = l.x, p[m + 1] = l.y, p[m + 2] = l.z, Math.floor(m / u)) {
        case 0:
          M.set(1, 0, 0), E[d + 0] = wi(M, l, "z", "y", a, i), E[d + 1] = 1 - wi(M, l, "y", "z", a, e);
          break;
        case 1:
          M.set(-1, 0, 0), E[d + 0] = 1 - wi(M, l, "z", "y", a, i), E[d + 1] = 1 - wi(M, l, "y", "z", a, e);
          break;
        case 2:
          M.set(0, 1, 0), E[d + 0] = 1 - wi(M, l, "x", "z", a, t), E[d + 1] = wi(M, l, "z", "x", a, i);
          break;
        case 3:
          M.set(0, -1, 0), E[d + 0] = 1 - wi(M, l, "x", "z", a, t), E[d + 1] = 1 - wi(M, l, "z", "x", a, i);
          break;
        case 4:
          M.set(0, 0, 1), E[d + 0] = 1 - wi(M, l, "x", "y", a, t), E[d + 1] = 1 - wi(M, l, "y", "x", a, e);
          break;
        case 5:
          M.set(0, 0, -1), E[d + 0] = wi(M, l, "x", "y", a, t), E[d + 1] = 1 - wi(M, l, "y", "x", a, e);
          break;
      }
    }
    static fromJSON(t) {
      return new n(t.width, t.height, t.depth, t.segments, t.radius);
    }
  };
  function Om(n, t = false) {
    let e = n[0].index !== null, i = new Set(Object.keys(n[0].attributes)), s = new Set(Object.keys(n[0].morphAttributes)), a = {}, o = {}, r = n[0].morphTargetsRelative, A = new ye(), l = 0;
    for (let c = 0; c < n.length; ++c) {
      let h = n[c], p = 0;
      if (e !== (h.index !== null)) return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + c + ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."), null;
      for (let E in h.attributes) {
        if (!i.has(E)) return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + c + '. All geometries must have compatible attributes; make sure "' + E + '" attribute exists among all geometries, or in none of them.'), null;
        a[E] === void 0 && (a[E] = []), a[E].push(h.attributes[E]), p++;
      }
      if (p !== i.size) return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + c + ". Make sure all geometries have the same number of attributes."), null;
      if (r !== h.morphTargetsRelative) return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + c + ". .morphTargetsRelative must be consistent throughout all geometries."), null;
      for (let E in h.morphAttributes) {
        if (!s.has(E)) return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + c + ".  .morphAttributes must be consistent throughout all geometries."), null;
        o[E] === void 0 && (o[E] = []), o[E].push(h.morphAttributes[E]);
      }
      if (t) {
        let E;
        if (e) E = h.index.count;
        else if (h.attributes.position !== void 0) E = h.attributes.position.count;
        else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + c + ". The geometry must have either an index or a position attribute"), null;
        A.addGroup(l, E, c), l += E;
      }
    }
    if (e) {
      let c = 0, h = [];
      for (let p = 0; p < n.length; ++p) {
        let E = n[p].index;
        for (let u = 0; u < E.count; ++u) h.push(E.getX(u) + c);
        c += n[p].attributes.position.count;
      }
      A.setIndex(h);
    }
    for (let c in a) {
      let h = zm(a[c]);
      if (!h) return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + c + " attribute."), null;
      A.setAttribute(c, h);
    }
    for (let c in o) {
      let h = o[c][0].length;
      if (h === 0) break;
      A.morphAttributes = A.morphAttributes || {}, A.morphAttributes[c] = [];
      for (let p = 0; p < h; ++p) {
        let E = [];
        for (let M = 0; M < o[c].length; ++M) E.push(o[c][M][p]);
        let u = zm(E);
        if (!u) return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + c + " morphAttribute."), null;
        A.morphAttributes[c].push(u);
      }
    }
    return A;
  }
  function zm(n) {
    let t, e, i, s = -1, a = 0;
    for (let l = 0; l < n.length; ++l) {
      let c = n[l];
      if (t === void 0 && (t = c.array.constructor), t !== c.array.constructor) return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."), null;
      if (e === void 0 && (e = c.itemSize), e !== c.itemSize) return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."), null;
      if (i === void 0 && (i = c.normalized), i !== c.normalized) return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."), null;
      if (s === -1 && (s = c.gpuType), s !== c.gpuType) return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."), null;
      a += c.count * e;
    }
    let o = new t(a), r = new Fe(o, e, i), A = 0;
    for (let l = 0; l < n.length; ++l) {
      let c = n[l];
      if (c.isInterleavedBufferAttribute) {
        let h = A / e;
        for (let p = 0, E = c.count; p < E; p++) for (let u = 0; u < e; u++) {
          let M = c.getComponent(p, u);
          r.setComponent(p + h, u, M);
        }
      } else o.set(c.array, A);
      A += c.count * e;
    }
    return s !== void 0 && (r.gpuType = s), r;
  }
  function yh(n, t = 1e-4) {
    t = Math.max(t, Number.EPSILON);
    let e = {}, i = n.getIndex(), s = n.getAttribute("position"), a = i ? i.count : s.count, o = 0, r = Object.keys(n.attributes), A = {}, l = {}, c = [], h = ["getX", "getY", "getZ", "getW"], p = ["setX", "setY", "setZ", "setW"];
    for (let d = 0, I = r.length; d < I; d++) {
      let S = r[d], C = n.attributes[S];
      A[S] = new C.constructor(new C.array.constructor(C.count * C.itemSize), C.itemSize, C.normalized);
      let Q = n.morphAttributes[S];
      Q && (l[S] || (l[S] = []), Q.forEach((B, q) => {
        let U = new B.array.constructor(B.count * B.itemSize);
        l[S][q] = new B.constructor(U, B.itemSize, B.normalized);
      }));
    }
    let E = t * 0.5, u = Math.log10(1 / t), M = Math.pow(10, u), g = E * M;
    for (let d = 0; d < a; d++) {
      let I = i ? i.getX(d) : d, S = "";
      for (let C = 0, Q = r.length; C < Q; C++) {
        let B = r[C], q = n.getAttribute(B), U = q.itemSize;
        for (let R = 0; R < U; R++) S += `${~~(q[h[R]](I) * M + g)},`;
      }
      if (S in e) c.push(e[S]);
      else {
        for (let C = 0, Q = r.length; C < Q; C++) {
          let B = r[C], q = n.getAttribute(B), U = n.morphAttributes[B], R = q.itemSize, k = A[B], y = l[B];
          for (let V = 0; V < R; V++) {
            let w = h[V], T = p[V];
            if (k[T](o, q[w](I)), U) for (let N = 0, W = U.length; N < W; N++) y[N][T](o, U[N][w](I));
          }
        }
        e[S] = o, c.push(o), o++;
      }
    }
    let m = n.clone();
    for (let d in n.attributes) {
      let I = A[d];
      if (m.setAttribute(d, new I.constructor(I.array.slice(0, o * I.itemSize), I.itemSize, I.normalized)), d in l) for (let S = 0; S < l[d].length; S++) {
        let C = l[d][S];
        m.morphAttributes[d][S] = new C.constructor(C.array.slice(0, o * C.itemSize), C.itemSize, C.normalized);
      }
    }
    return m.setIndex(c), m;
  }
  function Qh(n, t) {
    if (t === th) return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."), n;
    if (t === ba || t === rr) {
      let e = n.getIndex();
      if (e === null) {
        let o = [], r = n.getAttribute("position");
        if (r !== void 0) {
          for (let A = 0; A < r.count; A++) o.push(A);
          n.setIndex(o), e = n.getIndex();
        } else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."), n;
      }
      let i = e.count - 2, s = [];
      if (t === ba) for (let o = 1; o <= i; o++) s.push(e.getX(0)), s.push(e.getX(o)), s.push(e.getX(o + 1));
      else for (let o = 0; o < i; o++) o % 2 === 0 ? (s.push(e.getX(o)), s.push(e.getX(o + 1)), s.push(e.getX(o + 2))) : (s.push(e.getX(o + 2)), s.push(e.getX(o + 1)), s.push(e.getX(o)));
      s.length / 3 !== i && console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");
      let a = n.clone();
      return a.setIndex(s), a.clearGroups(), a;
    } else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:", t), n;
  }
  var Bl = class extends _i {
    constructor(t) {
      super(t), this.dracoLoader = null, this.ktx2Loader = null, this.meshoptDecoder = null, this.pluginCallbacks = [], this.register(function(e) {
        return new Wh(e);
      }), this.register(function(e) {
        return new Dh(e);
      }), this.register(function(e) {
        return new Lh(e);
      }), this.register(function(e) {
        return new bh(e);
      }), this.register(function(e) {
        return new jh(e);
      }), this.register(function(e) {
        return new xh(e);
      }), this.register(function(e) {
        return new wh(e);
      }), this.register(function(e) {
        return new Fh(e);
      }), this.register(function(e) {
        return new Th(e);
      }), this.register(function(e) {
        return new fh(e);
      }), this.register(function(e) {
        return new Nh(e);
      }), this.register(function(e) {
        return new Vh(e);
      }), this.register(function(e) {
        return new Zh(e);
      }), this.register(function(e) {
        return new Jh(e);
      }), this.register(function(e) {
        return new Gh(e);
      }), this.register(function(e) {
        return new zh(e);
      }), this.register(function(e) {
        return new Oh(e);
      });
    }
    load(t, e, i, s) {
      let a = this, o;
      if (this.resourcePath !== "") o = this.resourcePath;
      else if (this.path !== "") {
        let l = Jn.extractUrlBase(t);
        o = Jn.resolveURL(l, this.path);
      } else o = Jn.extractUrlBase(t);
      this.manager.itemStart(t);
      let r = function(l) {
        s ? s(l) : console.error(l), a.manager.itemError(t), a.manager.itemEnd(t);
      }, A = new xs(this.manager);
      A.setPath(this.path), A.setResponseType("arraybuffer"), A.setRequestHeader(this.requestHeader), A.setWithCredentials(this.withCredentials), A.load(t, function(l) {
        try {
          a.parse(l, o, function(c) {
            e(c), a.manager.itemEnd(t);
          }, r);
        } catch (c) {
          r(c);
        }
      }, i, r);
    }
    setDRACOLoader(t) {
      return this.dracoLoader = t, this;
    }
    setKTX2Loader(t) {
      return this.ktx2Loader = t, this;
    }
    setMeshoptDecoder(t) {
      return this.meshoptDecoder = t, this;
    }
    register(t) {
      return this.pluginCallbacks.indexOf(t) === -1 && this.pluginCallbacks.push(t), this;
    }
    unregister(t) {
      return this.pluginCallbacks.indexOf(t) !== -1 && this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(t), 1), this;
    }
    parse(t, e, i, s) {
      let a, o = {}, r = {}, A = new TextDecoder();
      if (typeof t == "string") a = JSON.parse(t);
      else if (t instanceof ArrayBuffer) if (A.decode(new Uint8Array(t, 0, 4)) === _m) {
        try {
          o[oe.KHR_BINARY_GLTF] = new vh(t);
        } catch (h) {
          s && s(h);
          return;
        }
        a = JSON.parse(o[oe.KHR_BINARY_GLTF].content);
      } else a = JSON.parse(A.decode(t));
      else a = t;
      if (a.asset === void 0 || a.asset.version[0] < 2) {
        s && s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));
        return;
      }
      let l = new ep(a, { path: e || this.resourcePath || "", crossOrigin: this.crossOrigin, requestHeader: this.requestHeader, manager: this.manager, ktx2Loader: this.ktx2Loader, meshoptDecoder: this.meshoptDecoder });
      l.fileLoader.setRequestHeader(this.requestHeader);
      for (let c = 0; c < this.pluginCallbacks.length; c++) {
        let h = this.pluginCallbacks[c](l);
        h.name || console.error("THREE.GLTFLoader: Invalid plugin found: missing name"), r[h.name] = h, o[h.name] = true;
      }
      if (a.extensionsUsed) for (let c = 0; c < a.extensionsUsed.length; ++c) {
        let h = a.extensionsUsed[c], p = a.extensionsRequired || [];
        switch (h) {
          case oe.KHR_MATERIALS_UNLIT:
            o[h] = new Kh();
            break;
          case oe.KHR_DRACO_MESH_COMPRESSION:
            o[h] = new Xh(a, this.dracoLoader);
            break;
          case oe.KHR_TEXTURE_TRANSFORM:
            o[h] = new Hh();
            break;
          case oe.KHR_MESH_QUANTIZATION:
            o[h] = new Ph();
            break;
          default:
            p.indexOf(h) >= 0 && r[h] === void 0 && console.warn('THREE.GLTFLoader: Unknown extension "' + h + '".');
        }
      }
      l.setExtensions(o), l.setPlugins(r), l.parse(i, s);
    }
    parseAsync(t, e) {
      let i = this;
      return new Promise(function(s, a) {
        i.parse(t, e, s, a);
      });
    }
  };
  function OR() {
    let n = {};
    return { get: function(t) {
      return n[t];
    }, add: function(t, e) {
      n[t] = e;
    }, remove: function(t) {
      delete n[t];
    }, removeAll: function() {
      n = {};
    } };
  }
  var oe = { KHR_BINARY_GLTF: "KHR_binary_glTF", KHR_DRACO_MESH_COMPRESSION: "KHR_draco_mesh_compression", KHR_LIGHTS_PUNCTUAL: "KHR_lights_punctual", KHR_MATERIALS_CLEARCOAT: "KHR_materials_clearcoat", KHR_MATERIALS_DISPERSION: "KHR_materials_dispersion", KHR_MATERIALS_IOR: "KHR_materials_ior", KHR_MATERIALS_SHEEN: "KHR_materials_sheen", KHR_MATERIALS_SPECULAR: "KHR_materials_specular", KHR_MATERIALS_TRANSMISSION: "KHR_materials_transmission", KHR_MATERIALS_IRIDESCENCE: "KHR_materials_iridescence", KHR_MATERIALS_ANISOTROPY: "KHR_materials_anisotropy", KHR_MATERIALS_UNLIT: "KHR_materials_unlit", KHR_MATERIALS_VOLUME: "KHR_materials_volume", KHR_TEXTURE_BASISU: "KHR_texture_basisu", KHR_TEXTURE_TRANSFORM: "KHR_texture_transform", KHR_MESH_QUANTIZATION: "KHR_mesh_quantization", KHR_MATERIALS_EMISSIVE_STRENGTH: "KHR_materials_emissive_strength", EXT_MATERIALS_BUMP: "EXT_materials_bump", EXT_TEXTURE_WEBP: "EXT_texture_webp", EXT_TEXTURE_AVIF: "EXT_texture_avif", EXT_MESHOPT_COMPRESSION: "EXT_meshopt_compression", EXT_MESH_GPU_INSTANCING: "EXT_mesh_gpu_instancing" }, Gh = class {
    constructor(t) {
      this.parser = t, this.name = oe.KHR_LIGHTS_PUNCTUAL, this.cache = { refs: {}, uses: {} };
    }
    _markDefs() {
      let t = this.parser, e = this.parser.json.nodes || [];
      for (let i = 0, s = e.length; i < s; i++) {
        let a = e[i];
        a.extensions && a.extensions[this.name] && a.extensions[this.name].light !== void 0 && t._addNodeRef(this.cache, a.extensions[this.name].light);
      }
    }
    _loadLight(t) {
      let e = this.parser, i = "light:" + t, s = e.cache.get(i);
      if (s) return s;
      let a = e.json, A = ((a.extensions && a.extensions[this.name] || {}).lights || [])[t], l, c = new Gt(16777215);
      A.color !== void 0 && c.setRGB(A.color[0], A.color[1], A.color[2], Oe);
      let h = A.range !== void 0 ? A.range : 0;
      switch (A.type) {
        case "directional":
          l = new $i(c), l.target.position.set(0, 0, -1), l.add(l.target);
          break;
        case "point":
          l = new $o(c), l.distance = h;
          break;
        case "spot":
          l = new _o(c), l.distance = h, A.spot = A.spot || {}, A.spot.innerConeAngle = A.spot.innerConeAngle !== void 0 ? A.spot.innerConeAngle : 0, A.spot.outerConeAngle = A.spot.outerConeAngle !== void 0 ? A.spot.outerConeAngle : Math.PI / 4, l.angle = A.spot.outerConeAngle, l.penumbra = 1 - A.spot.innerConeAngle / A.spot.outerConeAngle, l.target.position.set(0, 0, -1), l.add(l.target);
          break;
        default:
          throw new Error("THREE.GLTFLoader: Unexpected light type: " + A.type);
      }
      return l.position.set(0, 0, 0), In(l, A), A.intensity !== void 0 && (l.intensity = A.intensity), l.name = e.createUniqueName(A.name || "light_" + t), s = Promise.resolve(l), e.cache.add(i, s), s;
    }
    getDependency(t, e) {
      if (t === "light") return this._loadLight(e);
    }
    createNodeAttachment(t) {
      let e = this, i = this.parser, a = i.json.nodes[t], r = (a.extensions && a.extensions[this.name] || {}).light;
      return r === void 0 ? null : this._loadLight(r).then(function(A) {
        return i._getNodeRef(e.cache, r, A);
      });
    }
  }, Kh = class {
    constructor() {
      this.name = oe.KHR_MATERIALS_UNLIT;
    }
    getMaterialType() {
      return Ve;
    }
    extendParams(t, e, i) {
      let s = [];
      t.color = new Gt(1, 1, 1), t.opacity = 1;
      let a = e.pbrMetallicRoughness;
      if (a) {
        if (Array.isArray(a.baseColorFactor)) {
          let o = a.baseColorFactor;
          t.color.setRGB(o[0], o[1], o[2], Oe), t.opacity = o[3];
        }
        a.baseColorTexture !== void 0 && s.push(i.assignTexture(t, "map", a.baseColorTexture, We));
      }
      return Promise.all(s);
    }
  }, fh = class {
    constructor(t) {
      this.parser = t, this.name = oe.KHR_MATERIALS_EMISSIVE_STRENGTH;
    }
    extendMaterialParams(t, e) {
      let s = this.parser.json.materials[t];
      if (!s.extensions || !s.extensions[this.name]) return Promise.resolve();
      let a = s.extensions[this.name].emissiveStrength;
      return a !== void 0 && (e.emissiveIntensity = a), Promise.resolve();
    }
  }, Wh = class {
    constructor(t) {
      this.parser = t, this.name = oe.KHR_MATERIALS_CLEARCOAT;
    }
    getMaterialType(t) {
      let i = this.parser.json.materials[t];
      return !i.extensions || !i.extensions[this.name] ? null : Mi;
    }
    extendMaterialParams(t, e) {
      let i = this.parser, s = i.json.materials[t];
      if (!s.extensions || !s.extensions[this.name]) return Promise.resolve();
      let a = [], o = s.extensions[this.name];
      if (o.clearcoatFactor !== void 0 && (e.clearcoat = o.clearcoatFactor), o.clearcoatTexture !== void 0 && a.push(i.assignTexture(e, "clearcoatMap", o.clearcoatTexture)), o.clearcoatRoughnessFactor !== void 0 && (e.clearcoatRoughness = o.clearcoatRoughnessFactor), o.clearcoatRoughnessTexture !== void 0 && a.push(i.assignTexture(e, "clearcoatRoughnessMap", o.clearcoatRoughnessTexture)), o.clearcoatNormalTexture !== void 0 && (a.push(i.assignTexture(e, "clearcoatNormalMap", o.clearcoatNormalTexture)), o.clearcoatNormalTexture.scale !== void 0)) {
        let r = o.clearcoatNormalTexture.scale;
        e.clearcoatNormalScale = new ut(r, r);
      }
      return Promise.all(a);
    }
  }, Dh = class {
    constructor(t) {
      this.parser = t, this.name = oe.KHR_MATERIALS_DISPERSION;
    }
    getMaterialType(t) {
      let i = this.parser.json.materials[t];
      return !i.extensions || !i.extensions[this.name] ? null : Mi;
    }
    extendMaterialParams(t, e) {
      let s = this.parser.json.materials[t];
      if (!s.extensions || !s.extensions[this.name]) return Promise.resolve();
      let a = s.extensions[this.name];
      return e.dispersion = a.dispersion !== void 0 ? a.dispersion : 0, Promise.resolve();
    }
  }, Vh = class {
    constructor(t) {
      this.parser = t, this.name = oe.KHR_MATERIALS_IRIDESCENCE;
    }
    getMaterialType(t) {
      let i = this.parser.json.materials[t];
      return !i.extensions || !i.extensions[this.name] ? null : Mi;
    }
    extendMaterialParams(t, e) {
      let i = this.parser, s = i.json.materials[t];
      if (!s.extensions || !s.extensions[this.name]) return Promise.resolve();
      let a = [], o = s.extensions[this.name];
      return o.iridescenceFactor !== void 0 && (e.iridescence = o.iridescenceFactor), o.iridescenceTexture !== void 0 && a.push(i.assignTexture(e, "iridescenceMap", o.iridescenceTexture)), o.iridescenceIor !== void 0 && (e.iridescenceIOR = o.iridescenceIor), e.iridescenceThicknessRange === void 0 && (e.iridescenceThicknessRange = [100, 400]), o.iridescenceThicknessMinimum !== void 0 && (e.iridescenceThicknessRange[0] = o.iridescenceThicknessMinimum), o.iridescenceThicknessMaximum !== void 0 && (e.iridescenceThicknessRange[1] = o.iridescenceThicknessMaximum), o.iridescenceThicknessTexture !== void 0 && a.push(i.assignTexture(e, "iridescenceThicknessMap", o.iridescenceThicknessTexture)), Promise.all(a);
    }
  }, xh = class {
    constructor(t) {
      this.parser = t, this.name = oe.KHR_MATERIALS_SHEEN;
    }
    getMaterialType(t) {
      let i = this.parser.json.materials[t];
      return !i.extensions || !i.extensions[this.name] ? null : Mi;
    }
    extendMaterialParams(t, e) {
      let i = this.parser, s = i.json.materials[t];
      if (!s.extensions || !s.extensions[this.name]) return Promise.resolve();
      let a = [];
      e.sheenColor = new Gt(0, 0, 0), e.sheenRoughness = 0, e.sheen = 1;
      let o = s.extensions[this.name];
      if (o.sheenColorFactor !== void 0) {
        let r = o.sheenColorFactor;
        e.sheenColor.setRGB(r[0], r[1], r[2], Oe);
      }
      return o.sheenRoughnessFactor !== void 0 && (e.sheenRoughness = o.sheenRoughnessFactor), o.sheenColorTexture !== void 0 && a.push(i.assignTexture(e, "sheenColorMap", o.sheenColorTexture, We)), o.sheenRoughnessTexture !== void 0 && a.push(i.assignTexture(e, "sheenRoughnessMap", o.sheenRoughnessTexture)), Promise.all(a);
    }
  }, wh = class {
    constructor(t) {
      this.parser = t, this.name = oe.KHR_MATERIALS_TRANSMISSION;
    }
    getMaterialType(t) {
      let i = this.parser.json.materials[t];
      return !i.extensions || !i.extensions[this.name] ? null : Mi;
    }
    extendMaterialParams(t, e) {
      let i = this.parser, s = i.json.materials[t];
      if (!s.extensions || !s.extensions[this.name]) return Promise.resolve();
      let a = [], o = s.extensions[this.name];
      return o.transmissionFactor !== void 0 && (e.transmission = o.transmissionFactor), o.transmissionTexture !== void 0 && a.push(i.assignTexture(e, "transmissionMap", o.transmissionTexture)), Promise.all(a);
    }
  }, Fh = class {
    constructor(t) {
      this.parser = t, this.name = oe.KHR_MATERIALS_VOLUME;
    }
    getMaterialType(t) {
      let i = this.parser.json.materials[t];
      return !i.extensions || !i.extensions[this.name] ? null : Mi;
    }
    extendMaterialParams(t, e) {
      let i = this.parser, s = i.json.materials[t];
      if (!s.extensions || !s.extensions[this.name]) return Promise.resolve();
      let a = [], o = s.extensions[this.name];
      e.thickness = o.thicknessFactor !== void 0 ? o.thicknessFactor : 0, o.thicknessTexture !== void 0 && a.push(i.assignTexture(e, "thicknessMap", o.thicknessTexture)), e.attenuationDistance = o.attenuationDistance || 1 / 0;
      let r = o.attenuationColor || [1, 1, 1];
      return e.attenuationColor = new Gt().setRGB(r[0], r[1], r[2], Oe), Promise.all(a);
    }
  }, Th = class {
    constructor(t) {
      this.parser = t, this.name = oe.KHR_MATERIALS_IOR;
    }
    getMaterialType(t) {
      let i = this.parser.json.materials[t];
      return !i.extensions || !i.extensions[this.name] ? null : Mi;
    }
    extendMaterialParams(t, e) {
      let s = this.parser.json.materials[t];
      if (!s.extensions || !s.extensions[this.name]) return Promise.resolve();
      let a = s.extensions[this.name];
      return e.ior = a.ior !== void 0 ? a.ior : 1.5, Promise.resolve();
    }
  }, Nh = class {
    constructor(t) {
      this.parser = t, this.name = oe.KHR_MATERIALS_SPECULAR;
    }
    getMaterialType(t) {
      let i = this.parser.json.materials[t];
      return !i.extensions || !i.extensions[this.name] ? null : Mi;
    }
    extendMaterialParams(t, e) {
      let i = this.parser, s = i.json.materials[t];
      if (!s.extensions || !s.extensions[this.name]) return Promise.resolve();
      let a = [], o = s.extensions[this.name];
      e.specularIntensity = o.specularFactor !== void 0 ? o.specularFactor : 1, o.specularTexture !== void 0 && a.push(i.assignTexture(e, "specularIntensityMap", o.specularTexture));
      let r = o.specularColorFactor || [1, 1, 1];
      return e.specularColor = new Gt().setRGB(r[0], r[1], r[2], Oe), o.specularColorTexture !== void 0 && a.push(i.assignTexture(e, "specularColorMap", o.specularColorTexture, We)), Promise.all(a);
    }
  }, Jh = class {
    constructor(t) {
      this.parser = t, this.name = oe.EXT_MATERIALS_BUMP;
    }
    getMaterialType(t) {
      let i = this.parser.json.materials[t];
      return !i.extensions || !i.extensions[this.name] ? null : Mi;
    }
    extendMaterialParams(t, e) {
      let i = this.parser, s = i.json.materials[t];
      if (!s.extensions || !s.extensions[this.name]) return Promise.resolve();
      let a = [], o = s.extensions[this.name];
      return e.bumpScale = o.bumpFactor !== void 0 ? o.bumpFactor : 1, o.bumpTexture !== void 0 && a.push(i.assignTexture(e, "bumpMap", o.bumpTexture)), Promise.all(a);
    }
  }, Zh = class {
    constructor(t) {
      this.parser = t, this.name = oe.KHR_MATERIALS_ANISOTROPY;
    }
    getMaterialType(t) {
      let i = this.parser.json.materials[t];
      return !i.extensions || !i.extensions[this.name] ? null : Mi;
    }
    extendMaterialParams(t, e) {
      let i = this.parser, s = i.json.materials[t];
      if (!s.extensions || !s.extensions[this.name]) return Promise.resolve();
      let a = [], o = s.extensions[this.name];
      return o.anisotropyStrength !== void 0 && (e.anisotropy = o.anisotropyStrength), o.anisotropyRotation !== void 0 && (e.anisotropyRotation = o.anisotropyRotation), o.anisotropyTexture !== void 0 && a.push(i.assignTexture(e, "anisotropyMap", o.anisotropyTexture)), Promise.all(a);
    }
  }, Lh = class {
    constructor(t) {
      this.parser = t, this.name = oe.KHR_TEXTURE_BASISU;
    }
    loadTexture(t) {
      let e = this.parser, i = e.json, s = i.textures[t];
      if (!s.extensions || !s.extensions[this.name]) return null;
      let a = s.extensions[this.name], o = e.options.ktx2Loader;
      if (!o) {
        if (i.extensionsRequired && i.extensionsRequired.indexOf(this.name) >= 0) throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");
        return null;
      }
      return e.loadTextureImage(t, a.source, o);
    }
  }, bh = class {
    constructor(t) {
      this.parser = t, this.name = oe.EXT_TEXTURE_WEBP;
    }
    loadTexture(t) {
      let e = this.name, i = this.parser, s = i.json, a = s.textures[t];
      if (!a.extensions || !a.extensions[e]) return null;
      let o = a.extensions[e], r = s.images[o.source], A = i.textureLoader;
      if (r.uri) {
        let l = i.options.manager.getHandler(r.uri);
        l !== null && (A = l);
      }
      return i.loadTextureImage(t, o.source, A);
    }
  }, jh = class {
    constructor(t) {
      this.parser = t, this.name = oe.EXT_TEXTURE_AVIF;
    }
    loadTexture(t) {
      let e = this.name, i = this.parser, s = i.json, a = s.textures[t];
      if (!a.extensions || !a.extensions[e]) return null;
      let o = a.extensions[e], r = s.images[o.source], A = i.textureLoader;
      if (r.uri) {
        let l = i.options.manager.getHandler(r.uri);
        l !== null && (A = l);
      }
      return i.loadTextureImage(t, o.source, A);
    }
  }, zh = class {
    constructor(t) {
      this.name = oe.EXT_MESHOPT_COMPRESSION, this.parser = t;
    }
    loadBufferView(t) {
      let e = this.parser.json, i = e.bufferViews[t];
      if (i.extensions && i.extensions[this.name]) {
        let s = i.extensions[this.name], a = this.parser.getDependency("buffer", s.buffer), o = this.parser.options.meshoptDecoder;
        if (!o || !o.supported) {
          if (e.extensionsRequired && e.extensionsRequired.indexOf(this.name) >= 0) throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");
          return null;
        }
        return a.then(function(r) {
          let A = s.byteOffset || 0, l = s.byteLength || 0, c = s.count, h = s.byteStride, p = new Uint8Array(r, A, l);
          return o.decodeGltfBufferAsync ? o.decodeGltfBufferAsync(c, h, p, s.mode, s.filter).then(function(E) {
            return E.buffer;
          }) : o.ready.then(function() {
            let E = new ArrayBuffer(c * h);
            return o.decodeGltfBuffer(new Uint8Array(E), c, h, p, s.mode, s.filter), E;
          });
        });
      } else return null;
    }
  }, Oh = class {
    constructor(t) {
      this.name = oe.EXT_MESH_GPU_INSTANCING, this.parser = t;
    }
    createNodeMesh(t) {
      let e = this.parser.json, i = e.nodes[t];
      if (!i.extensions || !i.extensions[this.name] || i.mesh === void 0) return null;
      let s = e.meshes[i.mesh];
      for (let l of s.primitives) if (l.mode !== Fi.TRIANGLES && l.mode !== Fi.TRIANGLE_STRIP && l.mode !== Fi.TRIANGLE_FAN && l.mode !== void 0) return null;
      let o = i.extensions[this.name].attributes, r = [], A = {};
      for (let l in o) r.push(this.parser.getDependency("accessor", o[l]).then((c) => (A[l] = c, A[l])));
      return r.length < 1 ? null : (r.push(this.parser.createNodeMesh(t)), Promise.all(r).then((l) => {
        let c = l.pop(), h = c.isGroup ? c.children : [c], p = l[0].count, E = [];
        for (let u of h) {
          let M = new Ht(), g = new D(), m = new Ei(), d = new D(1, 1, 1), I = new Xi(u.geometry, u.material, p);
          for (let S = 0; S < p; S++) A.TRANSLATION && g.fromBufferAttribute(A.TRANSLATION, S), A.ROTATION && m.fromBufferAttribute(A.ROTATION, S), A.SCALE && d.fromBufferAttribute(A.SCALE, S), I.setMatrixAt(S, M.compose(g, m, d));
          for (let S in A) if (S === "_COLOR_0") {
            let C = A[S];
            I.instanceColor = new ss(C.array, C.itemSize, C.normalized);
          } else S !== "TRANSLATION" && S !== "ROTATION" && S !== "SCALE" && u.geometry.setAttribute(S, A[S]);
          Me.prototype.copy.call(I, u), this.parser.assignFinalMaterial(I), E.push(I);
        }
        return c.isGroup ? (c.clear(), c.add(...E), c) : E[0];
      }));
    }
  }, _m = "glTF", cr = 12, vm = { JSON: 1313821514, BIN: 5130562 }, vh = class {
    constructor(t) {
      this.name = oe.KHR_BINARY_GLTF, this.content = null, this.body = null;
      let e = new DataView(t, 0, cr), i = new TextDecoder();
      if (this.header = { magic: i.decode(new Uint8Array(t.slice(0, 4))), version: e.getUint32(4, true), length: e.getUint32(8, true) }, this.header.magic !== _m) throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");
      if (this.header.version < 2) throw new Error("THREE.GLTFLoader: Legacy binary file detected.");
      let s = this.header.length - cr, a = new DataView(t, cr), o = 0;
      for (; o < s; ) {
        let r = a.getUint32(o, true);
        o += 4;
        let A = a.getUint32(o, true);
        if (o += 4, A === vm.JSON) {
          let l = new Uint8Array(t, cr + o, r);
          this.content = i.decode(l);
        } else if (A === vm.BIN) {
          let l = cr + o;
          this.body = t.slice(l, l + r);
        }
        o += r;
      }
      if (this.content === null) throw new Error("THREE.GLTFLoader: JSON content not found.");
    }
  }, Xh = class {
    constructor(t, e) {
      if (!e) throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");
      this.name = oe.KHR_DRACO_MESH_COMPRESSION, this.json = t, this.dracoLoader = e, this.dracoLoader.preload();
    }
    decodePrimitive(t, e) {
      let i = this.json, s = this.dracoLoader, a = t.extensions[this.name].bufferView, o = t.extensions[this.name].attributes, r = {}, A = {}, l = {};
      for (let c in o) {
        let h = $h[c] || c.toLowerCase();
        r[h] = o[c];
      }
      for (let c in t.attributes) {
        let h = $h[c] || c.toLowerCase();
        if (o[c] !== void 0) {
          let p = i.accessors[t.attributes[c]], E = Ha[p.componentType];
          l[h] = E.name, A[h] = p.normalized === true;
        }
      }
      return e.getDependency("bufferView", a).then(function(c) {
        return new Promise(function(h, p) {
          s.decodeDracoFile(c, function(E) {
            for (let u in E.attributes) {
              let M = E.attributes[u], g = A[u];
              g !== void 0 && (M.normalized = g);
            }
            h(E);
          }, r, l, Oe, p);
        });
      });
    }
  }, Hh = class {
    constructor() {
      this.name = oe.KHR_TEXTURE_TRANSFORM;
    }
    extendTexture(t, e) {
      return (e.texCoord === void 0 || e.texCoord === t.channel) && e.offset === void 0 && e.rotation === void 0 && e.scale === void 0 || (t = t.clone(), e.texCoord !== void 0 && (t.channel = e.texCoord), e.offset !== void 0 && t.offset.fromArray(e.offset), e.rotation !== void 0 && (t.rotation = e.rotation), e.scale !== void 0 && t.repeat.fromArray(e.scale), t.needsUpdate = true), t;
    }
  }, Ph = class {
    constructor() {
      this.name = oe.KHR_MESH_QUANTIZATION;
    }
  }, Gl = class extends Fn {
    constructor(t, e, i, s) {
      super(t, e, i, s);
    }
    copySampleValue_(t) {
      let e = this.resultBuffer, i = this.sampleValues, s = this.valueSize, a = t * s * 3 + s;
      for (let o = 0; o !== s; o++) e[o] = i[a + o];
      return e;
    }
    interpolate_(t, e, i, s) {
      let a = this.resultBuffer, o = this.sampleValues, r = this.valueSize, A = r * 2, l = r * 3, c = s - e, h = (i - e) / c, p = h * h, E = p * h, u = t * l, M = u - l, g = -2 * E + 3 * p, m = E - p, d = 1 - g, I = m - p + h;
      for (let S = 0; S !== r; S++) {
        let C = o[M + S + r], Q = o[M + S + A] * c, B = o[u + S + r], q = o[u + S] * c;
        a[S] = d * C + I * Q + g * B + m * q;
      }
      return a;
    }
  }, vR = new Ei(), _h = class extends Gl {
    interpolate_(t, e, i, s) {
      let a = super.interpolate_(t, e, i, s);
      return vR.fromArray(a).normalize().toArray(a), a;
    }
  }, Fi = { FLOAT: 5126, FLOAT_MAT3: 35675, FLOAT_MAT4: 35676, FLOAT_VEC2: 35664, FLOAT_VEC3: 35665, FLOAT_VEC4: 35666, LINEAR: 9729, REPEAT: 10497, SAMPLER_2D: 35678, POINTS: 0, LINES: 1, LINE_LOOP: 2, LINE_STRIP: 3, TRIANGLES: 4, TRIANGLE_STRIP: 5, TRIANGLE_FAN: 6, UNSIGNED_BYTE: 5121, UNSIGNED_SHORT: 5123 }, Ha = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, Xm = { 9728: je, 9729: ze, 9984: JA, 9985: Fa, 9986: Zs, 9987: tn }, Hm = { 33071: ln, 33648: Ua, 10497: pn }, Yh = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 }, $h = { POSITION: "position", NORMAL: "normal", TANGENT: "tangent", TEXCOORD_0: "uv", TEXCOORD_1: "uv1", TEXCOORD_2: "uv2", TEXCOORD_3: "uv3", COLOR_0: "color", WEIGHTS_0: "skinWeight", JOINTS_0: "skinIndex" }, os = { scale: "scale", translation: "position", rotation: "quaternion", weights: "morphTargetInfluences" }, XR = { CUBICSPLINE: void 0, LINEAR: Qs, STEP: ys }, qh = { OPAQUE: "OPAQUE", MASK: "MASK", BLEND: "BLEND" };
  function HR(n) {
    return n.DefaultMaterial === void 0 && (n.DefaultMaterial = new Vs({ color: 16777215, emissive: 0, metalness: 1, roughness: 1, transparent: false, depthTest: true, side: vi })), n.DefaultMaterial;
  }
  function vs(n, t, e) {
    for (let i in e.extensions) n[i] === void 0 && (t.userData.gltfExtensions = t.userData.gltfExtensions || {}, t.userData.gltfExtensions[i] = e.extensions[i]);
  }
  function In(n, t) {
    t.extras !== void 0 && (typeof t.extras == "object" ? Object.assign(n.userData, t.extras) : console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, " + t.extras));
  }
  function PR(n, t, e) {
    let i = false, s = false, a = false;
    for (let l = 0, c = t.length; l < c; l++) {
      let h = t[l];
      if (h.POSITION !== void 0 && (i = true), h.NORMAL !== void 0 && (s = true), h.COLOR_0 !== void 0 && (a = true), i && s && a) break;
    }
    if (!i && !s && !a) return Promise.resolve(n);
    let o = [], r = [], A = [];
    for (let l = 0, c = t.length; l < c; l++) {
      let h = t[l];
      if (i) {
        let p = h.POSITION !== void 0 ? e.getDependency("accessor", h.POSITION) : n.attributes.position;
        o.push(p);
      }
      if (s) {
        let p = h.NORMAL !== void 0 ? e.getDependency("accessor", h.NORMAL) : n.attributes.normal;
        r.push(p);
      }
      if (a) {
        let p = h.COLOR_0 !== void 0 ? e.getDependency("accessor", h.COLOR_0) : n.attributes.color;
        A.push(p);
      }
    }
    return Promise.all([Promise.all(o), Promise.all(r), Promise.all(A)]).then(function(l) {
      let c = l[0], h = l[1], p = l[2];
      return i && (n.morphAttributes.position = c), s && (n.morphAttributes.normal = h), a && (n.morphAttributes.color = p), n.morphTargetsRelative = true, n;
    });
  }
  function _R(n, t) {
    if (n.updateMorphTargets(), t.weights !== void 0) for (let e = 0, i = t.weights.length; e < i; e++) n.morphTargetInfluences[e] = t.weights[e];
    if (t.extras && Array.isArray(t.extras.targetNames)) {
      let e = t.extras.targetNames;
      if (n.morphTargetInfluences.length === e.length) {
        n.morphTargetDictionary = {};
        for (let i = 0, s = e.length; i < s; i++) n.morphTargetDictionary[e[i]] = i;
      } else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.");
    }
  }
  function $R(n) {
    let t, e = n.extensions && n.extensions[oe.KHR_DRACO_MESH_COMPRESSION];
    if (e ? t = "draco:" + e.bufferView + ":" + e.indices + ":" + Bh(e.attributes) : t = n.indices + ":" + Bh(n.attributes) + ":" + n.mode, n.targets !== void 0) for (let i = 0, s = n.targets.length; i < s; i++) t += ":" + Bh(n.targets[i]);
    return t;
  }
  function Bh(n) {
    let t = "", e = Object.keys(n).sort();
    for (let i = 0, s = e.length; i < s; i++) t += e[i] + ":" + n[e[i]] + ";";
    return t;
  }
  function tp(n) {
    switch (n) {
      case Int8Array:
        return 1 / 127;
      case Uint8Array:
        return 1 / 255;
      case Int16Array:
        return 1 / 32767;
      case Uint16Array:
        return 1 / 65535;
      default:
        throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.");
    }
  }
  function tU(n) {
    return n.search(/\.jpe?g($|\?)/i) > 0 || n.search(/^data\:image\/jpeg/) === 0 ? "image/jpeg" : n.search(/\.webp($|\?)/i) > 0 || n.search(/^data\:image\/webp/) === 0 ? "image/webp" : n.search(/\.ktx2($|\?)/i) > 0 || n.search(/^data\:image\/ktx2/) === 0 ? "image/ktx2" : "image/png";
  }
  var eU = new Ht(), ep = class {
    constructor(t = {}, e = {}) {
      this.json = t, this.extensions = {}, this.plugins = {}, this.options = e, this.cache = new OR(), this.associations = /* @__PURE__ */ new Map(), this.primitiveCache = {}, this.nodeCache = {}, this.meshCache = { refs: {}, uses: {} }, this.cameraCache = { refs: {}, uses: {} }, this.lightCache = { refs: {}, uses: {} }, this.sourceCache = {}, this.textureCache = {}, this.nodeNamesUsed = {};
      let i = false, s = -1, a = false, o = -1;
      if (typeof navigator < "u") {
        let r = navigator.userAgent;
        i = /^((?!chrome|android).)*safari/i.test(r) === true;
        let A = r.match(/Version\/(\d+)/);
        s = i && A ? parseInt(A[1], 10) : -1, a = r.indexOf("Firefox") > -1, o = a ? r.match(/Firefox\/([0-9]+)\./)[1] : -1;
      }
      typeof createImageBitmap > "u" || i && s < 17 || a && o < 98 ? this.textureLoader = new Ho(this.options.manager) : this.textureLoader = new tr(this.options.manager), this.textureLoader.setCrossOrigin(this.options.crossOrigin), this.textureLoader.setRequestHeader(this.options.requestHeader), this.fileLoader = new xs(this.options.manager), this.fileLoader.setResponseType("arraybuffer"), this.options.crossOrigin === "use-credentials" && this.fileLoader.setWithCredentials(true);
    }
    setExtensions(t) {
      this.extensions = t;
    }
    setPlugins(t) {
      this.plugins = t;
    }
    parse(t, e) {
      let i = this, s = this.json, a = this.extensions;
      this.cache.removeAll(), this.nodeCache = {}, this._invokeAll(function(o) {
        return o._markDefs && o._markDefs();
      }), Promise.all(this._invokeAll(function(o) {
        return o.beforeRoot && o.beforeRoot();
      })).then(function() {
        return Promise.all([i.getDependencies("scene"), i.getDependencies("animation"), i.getDependencies("camera")]);
      }).then(function(o) {
        let r = { scene: o[0][s.scene || 0], scenes: o[0], animations: o[1], cameras: o[2], asset: s.asset, parser: i, userData: {} };
        return vs(a, r, s), In(r, s), Promise.all(i._invokeAll(function(A) {
          return A.afterRoot && A.afterRoot(r);
        })).then(function() {
          for (let A of r.scenes) A.updateMatrixWorld();
          t(r);
        });
      }).catch(e);
    }
    _markDefs() {
      let t = this.json.nodes || [], e = this.json.skins || [], i = this.json.meshes || [];
      for (let s = 0, a = e.length; s < a; s++) {
        let o = e[s].joints;
        for (let r = 0, A = o.length; r < A; r++) t[o[r]].isBone = true;
      }
      for (let s = 0, a = t.length; s < a; s++) {
        let o = t[s];
        o.mesh !== void 0 && (this._addNodeRef(this.meshCache, o.mesh), o.skin !== void 0 && (i[o.mesh].isSkinnedMesh = true)), o.camera !== void 0 && this._addNodeRef(this.cameraCache, o.camera);
      }
    }
    _addNodeRef(t, e) {
      e !== void 0 && (t.refs[e] === void 0 && (t.refs[e] = t.uses[e] = 0), t.refs[e]++);
    }
    _getNodeRef(t, e, i) {
      if (t.refs[e] <= 1) return i;
      let s = i.clone(), a = (o, r) => {
        let A = this.associations.get(o);
        A != null && this.associations.set(r, A);
        for (let [l, c] of o.children.entries()) a(c, r.children[l]);
      };
      return a(i, s), s.name += "_instance_" + t.uses[e]++, s;
    }
    _invokeOne(t) {
      let e = Object.values(this.plugins);
      e.push(this);
      for (let i = 0; i < e.length; i++) {
        let s = t(e[i]);
        if (s) return s;
      }
      return null;
    }
    _invokeAll(t) {
      let e = Object.values(this.plugins);
      e.unshift(this);
      let i = [];
      for (let s = 0; s < e.length; s++) {
        let a = t(e[s]);
        a && i.push(a);
      }
      return i;
    }
    getDependency(t, e) {
      let i = t + ":" + e, s = this.cache.get(i);
      if (!s) {
        switch (t) {
          case "scene":
            s = this.loadScene(e);
            break;
          case "node":
            s = this._invokeOne(function(a) {
              return a.loadNode && a.loadNode(e);
            });
            break;
          case "mesh":
            s = this._invokeOne(function(a) {
              return a.loadMesh && a.loadMesh(e);
            });
            break;
          case "accessor":
            s = this.loadAccessor(e);
            break;
          case "bufferView":
            s = this._invokeOne(function(a) {
              return a.loadBufferView && a.loadBufferView(e);
            });
            break;
          case "buffer":
            s = this.loadBuffer(e);
            break;
          case "material":
            s = this._invokeOne(function(a) {
              return a.loadMaterial && a.loadMaterial(e);
            });
            break;
          case "texture":
            s = this._invokeOne(function(a) {
              return a.loadTexture && a.loadTexture(e);
            });
            break;
          case "skin":
            s = this.loadSkin(e);
            break;
          case "animation":
            s = this._invokeOne(function(a) {
              return a.loadAnimation && a.loadAnimation(e);
            });
            break;
          case "camera":
            s = this.loadCamera(e);
            break;
          default:
            if (s = this._invokeOne(function(a) {
              return a != this && a.getDependency && a.getDependency(t, e);
            }), !s) throw new Error("Unknown type: " + t);
            break;
        }
        this.cache.add(i, s);
      }
      return s;
    }
    getDependencies(t) {
      let e = this.cache.get(t);
      if (!e) {
        let i = this, s = this.json[t + (t === "mesh" ? "es" : "s")] || [];
        e = Promise.all(s.map(function(a, o) {
          return i.getDependency(t, o);
        })), this.cache.add(t, e);
      }
      return e;
    }
    loadBuffer(t) {
      let e = this.json.buffers[t], i = this.fileLoader;
      if (e.type && e.type !== "arraybuffer") throw new Error("THREE.GLTFLoader: " + e.type + " buffer type is not supported.");
      if (e.uri === void 0 && t === 0) return Promise.resolve(this.extensions[oe.KHR_BINARY_GLTF].body);
      let s = this.options;
      return new Promise(function(a, o) {
        i.load(Jn.resolveURL(e.uri, s.path), a, void 0, function() {
          o(new Error('THREE.GLTFLoader: Failed to load buffer "' + e.uri + '".'));
        });
      });
    }
    loadBufferView(t) {
      let e = this.json.bufferViews[t];
      return this.getDependency("buffer", e.buffer).then(function(i) {
        let s = e.byteLength || 0, a = e.byteOffset || 0;
        return i.slice(a, a + s);
      });
    }
    loadAccessor(t) {
      let e = this, i = this.json, s = this.json.accessors[t];
      if (s.bufferView === void 0 && s.sparse === void 0) {
        let o = Yh[s.type], r = Ha[s.componentType], A = s.normalized === true, l = new r(s.count * o);
        return Promise.resolve(new Fe(l, o, A));
      }
      let a = [];
      return s.bufferView !== void 0 ? a.push(this.getDependency("bufferView", s.bufferView)) : a.push(null), s.sparse !== void 0 && (a.push(this.getDependency("bufferView", s.sparse.indices.bufferView)), a.push(this.getDependency("bufferView", s.sparse.values.bufferView))), Promise.all(a).then(function(o) {
        let r = o[0], A = Yh[s.type], l = Ha[s.componentType], c = l.BYTES_PER_ELEMENT, h = c * A, p = s.byteOffset || 0, E = s.bufferView !== void 0 ? i.bufferViews[s.bufferView].byteStride : void 0, u = s.normalized === true, M, g;
        if (E && E !== h) {
          let m = Math.floor(p / E), d = "InterleavedBuffer:" + s.bufferView + ":" + s.componentType + ":" + m + ":" + s.count, I = e.cache.get(d);
          I || (M = new l(r, m * E, s.count * E / c), I = new Ks(M, E / c), e.cache.add(d, I)), g = new ns(I, A, p % E / c, u);
        } else r === null ? M = new l(s.count * A) : M = new l(r, p, s.count * A), g = new Fe(M, A, u);
        if (s.sparse !== void 0) {
          let m = Yh.SCALAR, d = Ha[s.sparse.indices.componentType], I = s.sparse.indices.byteOffset || 0, S = s.sparse.values.byteOffset || 0, C = new d(o[1], I, s.sparse.count * m), Q = new l(o[2], S, s.sparse.count * A);
          r !== null && (g = new Fe(g.array.slice(), g.itemSize, g.normalized)), g.normalized = false;
          for (let B = 0, q = C.length; B < q; B++) {
            let U = C[B];
            if (g.setX(U, Q[B * A]), A >= 2 && g.setY(U, Q[B * A + 1]), A >= 3 && g.setZ(U, Q[B * A + 2]), A >= 4 && g.setW(U, Q[B * A + 3]), A >= 5) throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.");
          }
          g.normalized = u;
        }
        return g;
      });
    }
    loadTexture(t) {
      let e = this.json, i = this.options, a = e.textures[t].source, o = e.images[a], r = this.textureLoader;
      if (o.uri) {
        let A = i.manager.getHandler(o.uri);
        A !== null && (r = A);
      }
      return this.loadTextureImage(t, a, r);
    }
    loadTextureImage(t, e, i) {
      let s = this, a = this.json, o = a.textures[t], r = a.images[e], A = (r.uri || r.bufferView) + ":" + o.sampler;
      if (this.textureCache[A]) return this.textureCache[A];
      let l = this.loadImageSource(e, i).then(function(c) {
        c.flipY = false, c.name = o.name || r.name || "", c.name === "" && typeof r.uri == "string" && r.uri.startsWith("data:image/") === false && (c.name = r.uri);
        let p = (a.samplers || {})[o.sampler] || {};
        return c.magFilter = Xm[p.magFilter] || ze, c.minFilter = Xm[p.minFilter] || tn, c.wrapS = Hm[p.wrapS] || pn, c.wrapT = Hm[p.wrapT] || pn, c.generateMipmaps = !c.isCompressedTexture && c.minFilter !== je && c.minFilter !== ze, s.associations.set(c, { textures: t }), c;
      }).catch(function() {
        return null;
      });
      return this.textureCache[A] = l, l;
    }
    loadImageSource(t, e) {
      let i = this, s = this.json, a = this.options;
      if (this.sourceCache[t] !== void 0) return this.sourceCache[t].then((h) => h.clone());
      let o = s.images[t], r = self.URL || self.webkitURL, A = o.uri || "", l = false;
      if (o.bufferView !== void 0) A = i.getDependency("bufferView", o.bufferView).then(function(h) {
        l = true;
        let p = new Blob([h], { type: o.mimeType });
        return A = r.createObjectURL(p), A;
      });
      else if (o.uri === void 0) throw new Error("THREE.GLTFLoader: Image " + t + " is missing URI and bufferView");
      let c = Promise.resolve(A).then(function(h) {
        return new Promise(function(p, E) {
          let u = p;
          e.isImageBitmapLoader === true && (u = function(M) {
            let g = new Ne(M);
            g.needsUpdate = true, p(g);
          }), e.load(Jn.resolveURL(h, a.path), u, void 0, E);
        });
      }).then(function(h) {
        return l === true && r.revokeObjectURL(A), In(h, o), h.userData.mimeType = o.mimeType || tU(o.uri), h;
      }).catch(function(h) {
        throw console.error("THREE.GLTFLoader: Couldn't load texture", A), h;
      });
      return this.sourceCache[t] = c, c;
    }
    assignTexture(t, e, i, s) {
      let a = this;
      return this.getDependency("texture", i.index).then(function(o) {
        if (!o) return null;
        if (i.texCoord !== void 0 && i.texCoord > 0 && (o = o.clone(), o.channel = i.texCoord), a.extensions[oe.KHR_TEXTURE_TRANSFORM]) {
          let r = i.extensions !== void 0 ? i.extensions[oe.KHR_TEXTURE_TRANSFORM] : void 0;
          if (r) {
            let A = a.associations.get(o);
            o = a.extensions[oe.KHR_TEXTURE_TRANSFORM].extendTexture(o, r), a.associations.set(o, A);
          }
        }
        return s !== void 0 && (o.colorSpace = s), t[e] = o, o;
      });
    }
    assignFinalMaterial(t) {
      let e = t.geometry, i = t.material, s = e.attributes.tangent === void 0, a = e.attributes.color !== void 0, o = e.attributes.normal === void 0;
      if (t.isPoints) {
        let r = "PointsMaterial:" + i.uuid, A = this.cache.get(r);
        A || (A = new fa(), ti.prototype.copy.call(A, i), A.color.copy(i.color), A.map = i.map, A.sizeAttenuation = false, this.cache.add(r, A)), i = A;
      } else if (t.isLine) {
        let r = "LineBasicMaterial:" + i.uuid, A = this.cache.get(r);
        A || (A = new Ka(), ti.prototype.copy.call(A, i), A.color.copy(i.color), A.map = i.map, this.cache.add(r, A)), i = A;
      }
      if (s || a || o) {
        let r = "ClonedMaterial:" + i.uuid + ":";
        s && (r += "derivative-tangents:"), a && (r += "vertex-colors:"), o && (r += "flat-shading:");
        let A = this.cache.get(r);
        A || (A = i.clone(), a && (A.vertexColors = true), o && (A.flatShading = true), s && (A.normalScale && (A.normalScale.y *= -1), A.clearcoatNormalScale && (A.clearcoatNormalScale.y *= -1)), this.cache.add(r, A), this.associations.set(A, this.associations.get(i))), i = A;
      }
      t.material = i;
    }
    getMaterialType() {
      return Vs;
    }
    loadMaterial(t) {
      let e = this, i = this.json, s = this.extensions, a = i.materials[t], o, r = {}, A = a.extensions || {}, l = [];
      if (A[oe.KHR_MATERIALS_UNLIT]) {
        let h = s[oe.KHR_MATERIALS_UNLIT];
        o = h.getMaterialType(), l.push(h.extendParams(r, a, e));
      } else {
        let h = a.pbrMetallicRoughness || {};
        if (r.color = new Gt(1, 1, 1), r.opacity = 1, Array.isArray(h.baseColorFactor)) {
          let p = h.baseColorFactor;
          r.color.setRGB(p[0], p[1], p[2], Oe), r.opacity = p[3];
        }
        h.baseColorTexture !== void 0 && l.push(e.assignTexture(r, "map", h.baseColorTexture, We)), r.metalness = h.metallicFactor !== void 0 ? h.metallicFactor : 1, r.roughness = h.roughnessFactor !== void 0 ? h.roughnessFactor : 1, h.metallicRoughnessTexture !== void 0 && (l.push(e.assignTexture(r, "metalnessMap", h.metallicRoughnessTexture)), l.push(e.assignTexture(r, "roughnessMap", h.metallicRoughnessTexture))), o = this._invokeOne(function(p) {
          return p.getMaterialType && p.getMaterialType(t);
        }), l.push(Promise.all(this._invokeAll(function(p) {
          return p.extendMaterialParams && p.extendMaterialParams(t, r);
        })));
      }
      a.doubleSided === true && (r.side = ii);
      let c = a.alphaMode || qh.OPAQUE;
      if (c === qh.BLEND ? (r.transparent = true, r.depthWrite = false) : (r.transparent = false, c === qh.MASK && (r.alphaTest = a.alphaCutoff !== void 0 ? a.alphaCutoff : 0.5)), a.normalTexture !== void 0 && o !== Ve && (l.push(e.assignTexture(r, "normalMap", a.normalTexture)), r.normalScale = new ut(1, 1), a.normalTexture.scale !== void 0)) {
        let h = a.normalTexture.scale;
        r.normalScale.set(h, h);
      }
      if (a.occlusionTexture !== void 0 && o !== Ve && (l.push(e.assignTexture(r, "aoMap", a.occlusionTexture)), a.occlusionTexture.strength !== void 0 && (r.aoMapIntensity = a.occlusionTexture.strength)), a.emissiveFactor !== void 0 && o !== Ve) {
        let h = a.emissiveFactor;
        r.emissive = new Gt().setRGB(h[0], h[1], h[2], Oe);
      }
      return a.emissiveTexture !== void 0 && o !== Ve && l.push(e.assignTexture(r, "emissiveMap", a.emissiveTexture, We)), Promise.all(l).then(function() {
        let h = new o(r);
        return a.name && (h.name = a.name), In(h, a), e.associations.set(h, { materials: t }), a.extensions && vs(s, h, a), h;
      });
    }
    createUniqueName(t) {
      let e = Ce.sanitizeNodeName(t || "");
      return e in this.nodeNamesUsed ? e + "_" + ++this.nodeNamesUsed[e] : (this.nodeNamesUsed[e] = 0, e);
    }
    loadGeometries(t) {
      let e = this, i = this.extensions, s = this.primitiveCache;
      function a(r) {
        return i[oe.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(r, e).then(function(A) {
          return Pm(A, r, e);
        });
      }
      let o = [];
      for (let r = 0, A = t.length; r < A; r++) {
        let l = t[r], c = $R(l), h = s[c];
        if (h) o.push(h.promise);
        else {
          let p;
          l.extensions && l.extensions[oe.KHR_DRACO_MESH_COMPRESSION] ? p = a(l) : p = Pm(new ye(), l, e), s[c] = { primitive: l, promise: p }, o.push(p);
        }
      }
      return Promise.all(o);
    }
    loadMesh(t) {
      let e = this, i = this.json, s = this.extensions, a = i.meshes[t], o = a.primitives, r = [];
      for (let A = 0, l = o.length; A < l; A++) {
        let c = o[A].material === void 0 ? HR(this.cache) : this.getDependency("material", o[A].material);
        r.push(c);
      }
      return r.push(e.loadGeometries(o)), Promise.all(r).then(function(A) {
        let l = A.slice(0, A.length - 1), c = A[A.length - 1], h = [];
        for (let E = 0, u = c.length; E < u; E++) {
          let M = c[E], g = o[E], m, d = l[E];
          if (g.mode === Fi.TRIANGLES || g.mode === Fi.TRIANGLE_STRIP || g.mode === Fi.TRIANGLE_FAN || g.mode === void 0) m = a.isSkinnedMesh === true ? new Bo(M, d) : new Se(M, d), m.isSkinnedMesh === true && m.normalizeSkinWeights(), g.mode === Fi.TRIANGLE_STRIP ? m.geometry = Qh(m.geometry, rr) : g.mode === Fi.TRIANGLE_FAN && (m.geometry = Qh(m.geometry, ba));
          else if (g.mode === Fi.LINES) m = new Ko(M, d);
          else if (g.mode === Fi.LINE_STRIP) m = new Ws(M, d);
          else if (g.mode === Fi.LINE_LOOP) m = new fo(M, d);
          else if (g.mode === Fi.POINTS) m = new Wo(M, d);
          else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: " + g.mode);
          Object.keys(m.geometry.morphAttributes).length > 0 && _R(m, a), m.name = e.createUniqueName(a.name || "mesh_" + t), In(m, a), g.extensions && vs(s, m, g), e.assignFinalMaterial(m), h.push(m);
        }
        for (let E = 0, u = h.length; E < u; E++) e.associations.set(h[E], { meshes: t, primitives: E });
        if (h.length === 1) return a.extensions && vs(s, h[0], a), h[0];
        let p = new ke();
        a.extensions && vs(s, p, a), e.associations.set(p, { meshes: t });
        for (let E = 0, u = h.length; E < u; E++) p.add(h[E]);
        return p;
      });
    }
    loadCamera(t) {
      let e, i = this.json.cameras[t], s = i[i.type];
      if (!s) {
        console.warn("THREE.GLTFLoader: Missing camera parameters.");
        return;
      }
      return i.type === "perspective" ? e = new we(jn.radToDeg(s.yfov), s.aspectRatio || 1, s.znear || 1, s.zfar || 2e6) : i.type === "orthographic" && (e = new Ts(-s.xmag, s.xmag, s.ymag, -s.ymag, s.znear, s.zfar)), i.name && (e.name = this.createUniqueName(i.name)), In(e, i), Promise.resolve(e);
    }
    loadSkin(t) {
      let e = this.json.skins[t], i = [];
      for (let s = 0, a = e.joints.length; s < a; s++) i.push(this._loadNodeShallow(e.joints[s]));
      return e.inverseBindMatrices !== void 0 ? i.push(this.getDependency("accessor", e.inverseBindMatrices)) : i.push(null), Promise.all(i).then(function(s) {
        let a = s.pop(), o = s, r = [], A = [];
        for (let l = 0, c = o.length; l < c; l++) {
          let h = o[l];
          if (h) {
            r.push(h);
            let p = new Ht();
            a !== null && p.fromArray(a.array, l * 16), A.push(p);
          } else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.', e.joints[l]);
        }
        return new Go(r, A);
      });
    }
    loadAnimation(t) {
      let e = this.json, i = this, s = e.animations[t], a = s.name ? s.name : "animation_" + t, o = [], r = [], A = [], l = [], c = [];
      for (let h = 0, p = s.channels.length; h < p; h++) {
        let E = s.channels[h], u = s.samplers[E.sampler], M = E.target, g = M.node, m = s.parameters !== void 0 ? s.parameters[u.input] : u.input, d = s.parameters !== void 0 ? s.parameters[u.output] : u.output;
        M.node !== void 0 && (o.push(this.getDependency("node", g)), r.push(this.getDependency("accessor", m)), A.push(this.getDependency("accessor", d)), l.push(u), c.push(M));
      }
      return Promise.all([Promise.all(o), Promise.all(r), Promise.all(A), Promise.all(l), Promise.all(c)]).then(function(h) {
        let p = h[0], E = h[1], u = h[2], M = h[3], g = h[4], m = [];
        for (let I = 0, S = p.length; I < S; I++) {
          let C = p[I], Q = E[I], B = u[I], q = M[I], U = g[I];
          if (C === void 0) continue;
          C.updateMatrix && C.updateMatrix();
          let R = i._createAnimationTracks(C, Q, B, q, U);
          if (R) for (let k = 0; k < R.length; k++) m.push(R[k]);
        }
        let d = new Xo(a, void 0, m);
        return In(d, s), d;
      });
    }
    createNodeMesh(t) {
      let e = this.json, i = this, s = e.nodes[t];
      return s.mesh === void 0 ? null : i.getDependency("mesh", s.mesh).then(function(a) {
        let o = i._getNodeRef(i.meshCache, s.mesh, a);
        return s.weights !== void 0 && o.traverse(function(r) {
          if (r.isMesh) for (let A = 0, l = s.weights.length; A < l; A++) r.morphTargetInfluences[A] = s.weights[A];
        }), o;
      });
    }
    loadNode(t) {
      let e = this.json, i = this, s = e.nodes[t], a = i._loadNodeShallow(t), o = [], r = s.children || [];
      for (let l = 0, c = r.length; l < c; l++) o.push(i.getDependency("node", r[l]));
      let A = s.skin === void 0 ? Promise.resolve(null) : i.getDependency("skin", s.skin);
      return Promise.all([a, Promise.all(o), A]).then(function(l) {
        let c = l[0], h = l[1], p = l[2];
        p !== null && c.traverse(function(E) {
          E.isSkinnedMesh && E.bind(p, eU);
        });
        for (let E = 0, u = h.length; E < u; E++) c.add(h[E]);
        return c;
      });
    }
    _loadNodeShallow(t) {
      let e = this.json, i = this.extensions, s = this;
      if (this.nodeCache[t] !== void 0) return this.nodeCache[t];
      let a = e.nodes[t], o = a.name ? s.createUniqueName(a.name) : "", r = [], A = s._invokeOne(function(l) {
        return l.createNodeMesh && l.createNodeMesh(t);
      });
      return A && r.push(A), a.camera !== void 0 && r.push(s.getDependency("camera", a.camera).then(function(l) {
        return s._getNodeRef(s.cameraCache, a.camera, l);
      })), s._invokeAll(function(l) {
        return l.createNodeAttachment && l.createNodeAttachment(t);
      }).forEach(function(l) {
        r.push(l);
      }), this.nodeCache[t] = Promise.all(r).then(function(l) {
        let c;
        if (a.isBone === true ? c = new Ba() : l.length > 1 ? c = new ke() : l.length === 1 ? c = l[0] : c = new Me(), c !== l[0]) for (let h = 0, p = l.length; h < p; h++) c.add(l[h]);
        if (a.name && (c.userData.name = a.name, c.name = o), In(c, a), a.extensions && vs(i, c, a), a.matrix !== void 0) {
          let h = new Ht();
          h.fromArray(a.matrix), c.applyMatrix4(h);
        } else a.translation !== void 0 && c.position.fromArray(a.translation), a.rotation !== void 0 && c.quaternion.fromArray(a.rotation), a.scale !== void 0 && c.scale.fromArray(a.scale);
        if (!s.associations.has(c)) s.associations.set(c, {});
        else if (a.mesh !== void 0 && s.meshCache.refs[a.mesh] > 1) {
          let h = s.associations.get(c);
          s.associations.set(c, { ...h });
        }
        return s.associations.get(c).nodes = t, c;
      }), this.nodeCache[t];
    }
    loadScene(t) {
      let e = this.extensions, i = this.json.scenes[t], s = this, a = new ke();
      i.name && (a.name = s.createUniqueName(i.name)), In(a, i), i.extensions && vs(e, a, i);
      let o = i.nodes || [], r = [];
      for (let A = 0, l = o.length; A < l; A++) r.push(s.getDependency("node", o[A]));
      return Promise.all(r).then(function(A) {
        for (let c = 0, h = A.length; c < h; c++) a.add(A[c]);
        let l = (c) => {
          let h = /* @__PURE__ */ new Map();
          for (let [p, E] of s.associations) (p instanceof ti || p instanceof Ne) && h.set(p, E);
          return c.traverse((p) => {
            let E = s.associations.get(p);
            E != null && h.set(p, E);
          }), h;
        };
        return s.associations = l(a), a;
      });
    }
    _createAnimationTracks(t, e, i, s, a) {
      let o = [], r = t.name ? t.name : t.uuid, A = [];
      os[a.path] === os.weights ? t.traverse(function(p) {
        p.morphTargetInfluences && A.push(p.name ? p.name : p.uuid);
      }) : A.push(r);
      let l;
      switch (os[a.path]) {
        case os.weights:
          l = mn;
          break;
        case os.rotation:
          l = gn;
          break;
        case os.translation:
        case os.scale:
          l = un;
          break;
        default:
          i.itemSize === 1 ? l = mn : l = un;
          break;
      }
      let c = s.interpolation !== void 0 ? XR[s.interpolation] : Qs, h = this._getArrayFromAccessor(i);
      for (let p = 0, E = A.length; p < E; p++) {
        let u = new l(A[p] + "." + os[a.path], e.array, h, c);
        s.interpolation === "CUBICSPLINE" && this._createCubicSplineTrackInterpolant(u), o.push(u);
      }
      return o;
    }
    _getArrayFromAccessor(t) {
      let e = t.array;
      if (t.normalized) {
        let i = tp(e.constructor), s = new Float32Array(e.length);
        for (let a = 0, o = e.length; a < o; a++) s[a] = e[a] * i;
        e = s;
      }
      return e;
    }
    _createCubicSplineTrackInterpolant(t) {
      t.createInterpolant = function(i) {
        let s = this instanceof gn ? _h : Gl;
        return new s(this.times, this.values, this.getValueSize() / 3, i);
      }, t.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = true;
    }
  };
  function iU(n, t, e) {
    let i = t.attributes, s = new Qi();
    if (i.POSITION !== void 0) {
      let r = e.json.accessors[i.POSITION], A = r.min, l = r.max;
      if (A !== void 0 && l !== void 0) {
        if (s.set(new D(A[0], A[1], A[2]), new D(l[0], l[1], l[2])), r.normalized) {
          let c = tp(Ha[r.componentType]);
          s.min.multiplyScalar(c), s.max.multiplyScalar(c);
        }
      } else {
        console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
        return;
      }
    } else return;
    let a = t.targets;
    if (a !== void 0) {
      let r = new D(), A = new D();
      for (let l = 0, c = a.length; l < c; l++) {
        let h = a[l];
        if (h.POSITION !== void 0) {
          let p = e.json.accessors[h.POSITION], E = p.min, u = p.max;
          if (E !== void 0 && u !== void 0) {
            if (A.setX(Math.max(Math.abs(E[0]), Math.abs(u[0]))), A.setY(Math.max(Math.abs(E[1]), Math.abs(u[1]))), A.setZ(Math.max(Math.abs(E[2]), Math.abs(u[2]))), p.normalized) {
              let M = tp(Ha[p.componentType]);
              A.multiplyScalar(M);
            }
            r.max(A);
          } else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");
        }
      }
      s.expandByVector(r);
    }
    n.boundingBox = s;
    let o = new mi();
    s.getCenter(o.center), o.radius = s.min.distanceTo(s.max) / 2, n.boundingSphere = o;
  }
  function Pm(n, t, e) {
    let i = t.attributes, s = [];
    function a(o, r) {
      return e.getDependency("accessor", o).then(function(A) {
        n.setAttribute(r, A);
      });
    }
    for (let o in i) {
      let r = $h[o] || o.toLowerCase();
      r in n.attributes || s.push(a(i[o], r));
    }
    if (t.indices !== void 0 && !n.index) {
      let o = e.getDependency("accessor", t.indices).then(function(r) {
        n.setIndex(r);
      });
      s.push(o);
    }
    return Ae.workingColorSpace !== Oe && "COLOR_0" in i && console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ae.workingColorSpace}" not supported.`), In(n, t), iU(n, t, e), Promise.all(s).then(function() {
      return t.targets !== void 0 ? PR(n, t.targets, e) : n;
    });
  }
  var { PI: Ni, cos: Pa, sin: Qe, abs: sp } = Math, Ii = 1446184, On = 16775155, $m = 14161717, ip = 11419135, hr = 16751275, nU = new Xa(1, 1, 1, 2, 0.145), Kl = new ei(), sU = new li(0.5, 20, 14), aU = new xo(0.5, 1, 8);
  function zt(n, t = 0, e = 0, i = 0) {
    let s = new ke();
    return n.add(s), s.position.set(t, e, i), s;
  }
  function bt(n, t, e, i, s, a, o, r, A = Kl, l = false) {
    let c = r?.isTexture ? { map: r } : { color: r }, h = new Se(A, l ? new Ve(c) : new Pi({ ...c, shininess: 24, specular: 2564154 }));
    return n.add(h), h.scale.set(s, a, o), h.position.set(t, e, i), h;
  }
  var Ie = (n, t, e, i, s, a, o, r, A) => bt(n, t, e, i, s, a, o, r, sU, A);
  function Ti(n, t, e, i, s, a = false, o = false) {
    let r = new D(...t), A = new D(...e), l = r.clone().lerp(A, 0.5), c = bt(n, ...l.toArray(), i, r.distanceTo(A), i, s, a ? aU : Kl, o);
    return c.quaternion.setFromUnitVectors(new D(0, 1, 0), A.sub(r).normalize()), c;
  }
  function pr(n) {
    let t = zt(n), e = new yi([new ut(-0.52, -0.38), new ut(0.58, -0.38), new ut(-0.52, 0.38)]);
    bt(t, 0, 0, -0.32, 1, 1, 1, 16761635, new Hi(e, { depth: 0.64, bevelSegments: 1, bevelSize: 0.03, bevelThickness: 0.02 }));
    for (let i of [-1, 1]) for (let [s, a, o] of [[-0.29, 0.047, 0.19], [0.03, -0.23, 0.17], [-0.35, -0.25, 0.11]]) Ie(t, s, a, i * 0.344, o, o, 0.02, 12872203);
    return t;
  }
  var rs, Xs;
  function np(n) {
    let t = document.createElement("canvas");
    t.width = t.height = 256;
    let e = t.getContext("2d");
    n(e);
    let i = new Vn(t);
    return i.userData.shared = true, i.colorSpace = We, i.anisotropy = 4, i;
  }
  function oU() {
    let n = np((i) => {
      i.fillStyle = "#be0c25", i.fillRect(0, 0, 256, 256), i.fillStyle = "#ffede2";
      for (let s of [29, 38, 82, 173, 219, 226]) i.fillRect(0, s, 256, 4);
      for (let s = 0; s < 5; s++) {
        let a = 25 + s * 51;
        i.fillRect(a - 4, 150, 8, 15);
        for (let o = 0; o < 3; o++) {
          let r = 93 + o * 15, A = 13 + o * 4;
          i.beginPath(), i.moveTo(a, r), i.lineTo(a - A, r + 31), i.lineTo(a + A, r + 31), i.fill();
        }
      }
      for (let s of [60, 197]) for (let a = 0; a < 12; a++) i.save(), i.translate(10 + a * 21, s), i.rotate(Ni / 4), i.fillRect(-5, -5, 10, 10), i.restore();
    }), t = np((i) => {
      i.fillStyle = "#e12b36", i.fillRect(0, 0, 256, 256), i.fillStyle = "#140b20a4";
      for (let s = 0; s < 6; s++) i.fillRect(s * 86, 0, 41, 256), i.fillRect(0, s * 43, 256, 22);
    }), e = np((i) => {
      for (let s = 0; s < 6; s++) for (let a = 0; a < 6; a++) i.fillStyle = (s + a) % 2 ? "#c2bfd5" : "#100e1d", i.fillRect(s * 43, a * 43, 43, 43);
    });
    return { knit: n, plaid: t, check: e };
  }
  async function tg(n) {
    let t = new Bl();
    t.register((c) => ({ name: "KHR_materials_pbrSpecularGlossiness", beforeRoot() {
      for (let h of c.json.materials) {
        let p = h.extensions?.KHR_materials_pbrSpecularGlossiness;
        p && (h.pbrMetallicRoughness = { baseColorTexture: p.diffuseTexture, metallicFactor: 0, roughnessFactor: 1 });
      }
    } }));
    let e = await t.parseAsync(n, ""), i = [], s;
    e.scene.traverse((c) => {
      if (!c.isSkinnedMesh) return;
      s = c.material.map;
      let h = new ye();
      h.setAttribute("position", c.geometry.attributes.position.clone()), h.setAttribute("normal", c.geometry.attributes.normal.clone()), h.setAttribute("uv", c.geometry.attributes.uv), h.setIndex(c.geometry.index), h.translate(1.635, 0.073, -7.55).scale(0.48, 0.48, 0.48).rotateY(Ni), i.push(h);
    });
    function a(c, h, p = false, E = false) {
      let u = Qe(c) * h, M = 0.065 * u ** 2, g = i.map((d, I) => {
        let S = d.clone(), C = I === 2 || I === 3 ? -1 : 1;
        if (I === 2 || I === 4) S.translate(0, -1.06, 0).rotateX(p ? C * 0.6 - 0.26 : C * u * 0.61).translate(0, 1.06, 0);
        else if (I === 3 || I === 5) S.translate(-C * 0.52, -1.77, 0).rotateX(p ? -0.55 : -C * u * 0.65).rotateZ(C * (E ? 2.31 + 0.53 * Pa(c) : p ? 2.16 : 0.066)).translate(C * 0.52, 1.77, 0);
        else {
          let Q = I === 6 || I === 0;
          S.rotateY((Q ? 0.037 : 0.109) * u);
        }
        return S.translate(0, M, 0), S;
      }), m = Om(g);
      return m.computeBoundingBox(), p || m.translate(0, -m.boundingBox.min.y, 0), m;
    }
    let o = Array.from({ length: 32 }, (c, h) => a(2 * Ni * h / 32, 1)), r = a(0, 0), A = a(0, 0, true), l = Array.from({ length: 16 }, (c, h) => a(2 * Ni * h / 16, 0.65, false, true));
    if (!s) throw Error("Missing Bacon atlas");
    s.userData.shared = true, rs = { frames: o, texture: s, still: r, leap: A, disco: l };
  }
  function rU(n) {
    let t = zt(n), e = zt(t), i = zt(e, 0, 1.93, 0);
    Ie(e, 0, 0.92, 0, 0.85, 1.62, 0.76, On), Ie(e, 0, 1.33, 0, 0.54, 1.11, 0.5, On);
    let s = [], a = [], o = [];
    for (let h of [-1, 1]) {
      let p = zt(i, h * 0.75, 0.39, -0.1);
      Ie(p, 0, 0, 0, 0.91, 0.98, 0.39, 16766936), Ie(p, 0, 0, 0.051, 0.77, 0.84, 0.39, hr), Ie(p, 0, 0, 0.118, 0.58, 0.64, 0.28, 15632284);
      let E = zt(e, 0.32 * h, 1.23, 0);
      Ie(E, 0, -0.2, 0.08, 0.19, 0.65, 0.24, On), Ie(E, 0, -0.49, 0.17, 0.16, 0.27, 0.22, hr), o.push(E);
      let u = zt(e, h * 0.22, 0.37, 0);
      Ie(u, 0, -0.24, 0.095, 0.31, 0.23, 0.5, hr), a.push(u);
    }
    Ie(i, 0, 0, 0, 1.72, 1.46, 1.27, On);
    for (let h = 0; h < 23; h++) {
      let p = h * Ni * 2 / 23;
      Ti(i, [0.68 * Qe(p), 0.53 * Pa(p), 0.025], [0.95 * Qe(p) + 0.08, 0.83 * Pa(p), 0.021], 0.24, On, true);
    }
    for (let h of [-1, 1]) {
      let p = zt(i, h * 0.371, 0.064, 0.48);
      Ie(p, 0, 0, 0, 0.702, 0.76, 0.44, 4203320), Ie(p, 0, 0, 0.016, 0.66, 0.716, 0.45, 16775658), Ie(p, -h * 0.043, 0.02, 0.24, 0.061, 0.066, 0.046, 788499), s.push(p);
      for (let E = 0; E < 3; E++) Ti(i, [h * 0.43, -0.22 - E * 0.072, 0.54], [1.19 * h, -0.14 - E * 0.17, 0.48], 0.014, Ii);
    }
    Ie(i, 0, -0.235, 0.644, 0.221, 0.131, 0.145, hr), Ti(i, [0, -0.24, 0.63], [0, -0.36, 0.585], 0.017, Ii);
    for (let h of [-1, 1]) Ti(i, [0, -0.36, 0.585], [0.22 * h, -0.398, 0.507], 0.023, Ii);
    let r = zt(e), A = new Da([[0, 0.34, -0.26], [0.31, 0.16, -0.59], [0.89, 0.087, -0.43], [1.15, 0.14, 0.03], [1, 0.33, 0.12], [0.88, 0.35, 0.07]].map((h) => new D(...h)));
    bt(r, 0, 0, 0, 1, 1, 1, hr, new Oo(A, 28, 0.056, 9, false)).userData.unique = true;
    let l = zt(o[1], 0.12, -0.44, 0.2);
    Ti(l, [0, -0.21, 0], [0, 1.77, 0], 0.105, 14083839), Ie(l, 0, 1.98, 0, 0.62, 0.94, 0.22, On), Ie(l, 0, 1.98, 0.05, 0.48, 0.79, 0.18, 10466782), l.rotation.z = -0.68, l.visible = false;
    let c = zt(i, 0, 0.08, 0.76);
    for (let h of [-1, 1]) bt(c, h * 0.38, 0, 0, 0.69, 0.4, 0.12, Ii);
    return bt(c, 0, 0.145, 0, 1.6, 0.13, 0.13, Ii), c.visible = false, { g: t, body: e, head: i, eyes: s, arms: o, legs: a, spoon: l, glasses: c, animate(h, p, E, u = 0, M) {
      let g = M ?? h * 9;
      e.position.y = (p ? 0.07 * Qe(g) ** 2 : 0) + 0.014 * Qe(h * 3), r.rotation.y = 0.25 * Qe(h * 3), i.rotation.z = 0.05 * Qe(h * 2), i.rotation.y = 0;
      for (let m = 0; m < 2; m++) s[m].scale.y = 1 - 0.96 * Math.max(0, 1 - sp(h % 4 - 2.5) * 13), o[m].rotation.x = u > 0.05 ? -0.55 : p ? -0.56 * Qe(g + m * Ni) : -0.16 + 0.05 * Qe(h * 2 + m), o[m].rotation.z = u > 0.05 ? (m ? 1 : -1) * 1.64 : E ? (m ? 1 : -1) * (1.88 + 0.53 * Qe(8 * h)) : 0, a[m].rotation.x = u > 0.05 ? (m ? 1 : -1) * 0.48 : p ? 0.81 * Qe(g + m * Ni) : 0;
    } };
  }
  function AU(n) {
    Xs ?? (Xs = oU());
    function t(c, h, p, E, u, M, g, m) {
      return bt(c, h, p, E, u, M, g, m, nU);
    }
    let e = zt(n), i = zt(e), s = zt(i, 0, 2.29, 0), a = [], o = [], r = [];
    t(i, 0, 1.36, 0, 1.1, 1.03, 0.6, Xs.knit), t(i, 0, 1.83, 0, 1.12, 0.26, 0.77, $m), t(i, 0.29, 1.54, 0.36, 0.24, 0.52, 0.12, Xs.knit), Ie(i, 0.29, 1.38, 0.47, 0.23, 0.2, 0.15, 13535581), t(s, 0, 0, 0, 0.92, 0.85, 0.79, On);
    let A = zt(s, 0, 0.5, 0);
    t(A, 0, 0, 0, 1.18, 0.23, 1, Ii), Ie(A, 0, 0.15, 0, 1.24, 0.61, 1.06, Ii);
    for (let c of [-1, 1]) {
      let h = zt(i, 0.808 * c, 1.82, 0), p = zt(i, 0.279 * c, 0.9, 0);
      o.push(h), a.push(p), t(h, 0, -0.346, 0, 0.493, 0.785, 0.56, Xs.knit), t(h, 0, -0.87, 0, 0.451, 0.31, 0.52, On), t(h, 0, -0.72, 0, 0.523, 0.15, 0.59, 13552863), c < 0 && Ie(h, 0, -0.71, 0.31, 0.28, 0.28, 0.06, 9472428), t(p, 0, -0.45, 0, 0.536, 0.9, 0.57, Xs.plaid), t(p, 0, -0.826, 0.048, 0.54, 0.17, 0.675, 5444140), t(p, 0, -0.885, 0.048, 0.55, 0.065, 0.688, 2233126);
      let E = zt(i, 0.29, 1.39, 0.55);
      Ie(E, 0.048 * c, 0.025, 0, 0.027, 0.034, 0.018, Ii), Ie(E, 0.091 * c, 0.101, -0.054, 0.061, 0.061, 0.06, 9061416), Ie(s, c * 0.493, 0.017, 0, 0.22, 0.55, 0.5, $m);
      for (let g = 0; g < 3; g++) Ti(s, [0.55 * c, 0.053, 0.247], [0.55 * c + 0.089 * Pa(Ni * g / 3), 0.053 + 0.089 * Qe(Ni * g / 3), 0.247], 0.019, On);
      for (let g = 0; g < 2; g++) bt(s, c * 0.208, -0.017, 0.41, 0.165, 0.05, 0.025, Ii).rotation.z = c * (g ? 0.59 : -0.59);
      Ti(s, [0, -0.153, 0.423], [c * 0.112, -0.123, 0.423], 0.033, Ii);
      let u = zt(A);
      for (let g = 0; g < 10; g++) {
        let m = g / 9, d = 0.46 * (1 - 0.79 * m), I = t(u, c * (0.18 + 0.64 * Qe(m * 1.64)), 0.24 + 0.34 * Qe(m * Ni) - 0.43 * m, 0, d, d * 0.94, d, c < 0 ? Xs.check : Ii);
        I.rotation.z = c * (0.41 - 2 * m);
      }
      Ie(u, 0.82 * c, -0.28, 0, 0.164, 0.19, 0.164, Ii);
      let M = zt(h, 0, -0.87, 0.04);
      r.push(M), M.rotation.x = -1.23, bt(M, 0, 0, 0, 0.1, 0.65, 0.12, Ii);
      for (let g of [-1, 1]) Ti(M, [g * 0.27, -0.36, 0], [0, -0.18, 0], 0.105, ip, false, true);
      bt(M, 0, -0.88, 0, 0.235, 1.28, 0.1, ip, Kl, true), bt(M, 0, -0.88, 0, 0.17, 1.25, 0.137, Ii), Ti(M, [0, -1.49, 0], [0.09 * c, -1.83, 0], 0.227, ip, true, true);
    }
    Ie(s, 0, -0.206, 0.424, 0.093, 0.11, 0.046, 16735861);
    for (let c = 0; c < 18; c++) {
      let h = c * 2 * Ni / 18, p = 0.49 * Qe(h), E = 0.43 * Pa(h), u = E > 0.24 ? 0.32 + sp(p) * 0.61 : 0.84;
      Ti(s, [p, 0.51, E], [p + 0.102 * Qe(h * 4 + 0.5), 0.42 - u, E * 1.16], 0.27, 15395071, true);
    }
    let l = [];
    for (let c = 0; c < 12; c++) l.push(bt(s, 0, 0, 0, 0.042, 0.13, 0.042, 16738047, Kl, true));
    return { g: e, body: i, head: s, arms: o, legs: a, swords: r, animate(c, h, p, E = 0, u) {
      let M = E > 0.05 ? 0.52 : h ? Qe(u ?? c * 10) * 0.67 : p ? Qe(c * 7) * 0.33 : 0;
      i.rotation.y = M * 0.12, i.position.y = M ** 2 * 0.15 + 0.019 * Qe(c * 3), s.rotation.set(0, 0, 0.032 * Qe(3 * c));
      for (let g = 0; g < 2; g++) a[g].rotation.x = (g ? -1 : 1) * M, o[g].rotation.set(E > 0.05 ? -0.8 : -a[g].rotation.x + 0.045 * Qe(c * 3 + g), 0, (g ? 1 : -1) * (E > 0.05 ? 1.94 : p ? 2.3 + 0.41 * Qe(c * 7) : 0.064)), r[g].rotation.set(-1.23, 0, 0);
      l.forEach((g, m) => {
        let d = 2.4 * m + c * 0.97;
        g.position.set(0.95 * Pa(d), 0.46 + (c + m * 0.46) % 1.31, 0.75 * Qe(d)), g.rotation.z = d, g.scale.y = 0.12 * (0.55 + 0.52 * Qe(m + c * 6));
      });
    } };
  }
  function dn(n, t) {
    if (t === "owner") return AU(n);
    if (t === "mouse") return rU(n);
    if (!rs) return null;
    let e = zt(n), i = zt(e), s = bt(i, 0, 0, 0, 1, 1, 1, rs.texture, rs.still);
    return s.material.side = ii, { g: e, body: i, animate(a, o, r, A = 0, l) {
      let c = l ?? a * 9;
      s.geometry = A > 0.05 ? rs.leap : r ? rs.disco[Math.floor(a * 16) % 16] : o ? rs.frames[Math.floor(c * 32 / (2 * Ni)) % 32] : rs.still, s.scale.y = o || r || A ? 1 : 1 + 6e-3 * Qe(a * 2.4), s.position.y = r ? 0.09 * sp(Qe(a * 6)) : 0, s.rotation.z = r ? 0.2 * Qe(a * 6) : 0;
    } };
  }
  var Hs = [{ title: "Незваный гость", at: 0, length: 100 }, { title: "Сырный дождь", game: "cheese", length: 35 }, { title: "Молочное цунами", game: "milk", length: 24 }, { title: "Мышь смотрит", game: "freeze", length: 27 }, { title: "Хрупкие плиты", game: "tiles", length: 24 }, { title: "Спаси владельца", game: "rescue", length: 36 }, { title: "Дуэль", at: 120, length: 25 }, { title: "Финал шоу", at: 145, length: 8 }, { title: "После титров", at: 153, length: 17 }];
  function fl(n, t) {
    if (!n) return null;
    let e = Hs[n.index];
    return e.game ? null : e.at + Math.min(e.length - 1e-3, Math.max(0, ((n.pauseAt ?? t) - n.start) / 1e3));
  }
  var Er = Array.from({ length: 25 }, (n, t) => [(t % 5 - 2) * 4, (Math.floor(t / 5) - 2) * 4 + 2]), ap = Array.from({ length: 9 }, (n, t) => [(t % 3 - 1) * 2.95, (Math.floor(t / 3) - 1) * 2.95]), eg = (n, t) => ap.findIndex(([e, i]) => Math.abs(n - e) < 1.51 && Math.abs(t - i) < 1.51), Wl = (n, t, e) => n >= 0 && (n + t.seed + e) % 3 === 0;
  function As(n, t) {
    let e = Math.max(0, t - n.start);
    return { wave: e % 4e3 * 0.011 - 22, pass: Math.floor(e / 4e3), cycle: Math.floor(e / 3e3), gone: e % 3e3 >= 2200 };
  }
  var si = Math.PI, me = si / 2, vn = si * 2;
  function Ps(n) {
    return () => (n = Math.imul(1664525, n) + 1013904223 >>> 0) / 4294967296;
  }
  var nt = { blue: 1201644, dark: 601256, indigo: 1121634, ice: 372223, navy: 1054779, black: 855332, orange: 16741381, mango: 16756232, gold: 16763904, yellow: 16772897, red: 16721212, turf: 5556267, white: 16776447, cream: 16773829, mint: 649471, cyan: 7798783, pink: 16717228 };
  function Ji(n) {
    let t = /* @__PURE__ */ new Map(), e = [], i = /* @__PURE__ */ new Map(), s = { plastic: new Pi({ vertexColors: true, shininess: 40, specular: 2564407 }), lit: new Ve({ vertexColors: true }), satin: new Pi({ vertexColors: true, shininess: 26, specular: 1316132 }), gold: new Pi({ vertexColors: true, specular: 16764249, shininess: 16 }) }, a = "Ground", o = new Ht(), r = new Ei(), A = new D(), l = new D(), c = new Gt(), h = (S, C) => (t.has(S) || t.set(S, C()), t.get(S));
    function p(S, C, Q, B, q, U = [], R = "plastic", k = [1, 1, 1]) {
      let y = a + " / " + R;
      i.has(y) || i.set(y, { section: a, type: R, p: [], n: [], rgb: [], i: [] });
      let V = i.get(y), w = V.p.length / 3;
      r.setFromEuler(new Ai(U[0] || 0, U[1] || 0, U[2] || 0, "YXZ")), o.compose(A.set(C, Q, B), r, l.set(...k));
      let { position: T, normal: N } = S.attributes;
      c.set(q);
      for (let W = 0; W < T.count; W++) A.fromBufferAttribute(T, W).applyMatrix4(o), l.fromBufferAttribute(N, W), l.set(l.x / k[0], l.y / k[1], l.z / k[2]).normalize().applyQuaternion(r), V.p.push(A.x, A.y, A.z), V.n.push(l.x, l.y, l.z), V.rgb.push(c.r, c.g, c.b);
      if (S.index) for (let W of S.index.array) V.i.push(w + W);
      else for (let W = 0; W < T.count; W++) V.i.push(w + W);
    }
    let E = new ei();
    function u(S, C, Q, B, q, U, R, k = 0.035, y = [], V = "plastic") {
      if (!k) return p(E, S, C, Q, R, y, V, [B, q, U]);
      let w = h([B, q, U, k].join(), () => {
        let T = new Xa(B, q, U, 1, k);
        return T.deleteAttribute("uv"), yh(T);
      });
      p(w, S, C, Q, R, y, V);
    }
    function M(S, C, Q, B, q, U, R = [], k = 32, y = "plastic", V = B) {
      let w = h("c" + [B, q, k, V], () => new ui(V, B, q, k));
      p(w, S, C, Q, U, R, y);
    }
    function g(S, C, Q, B, q, U, R = "plastic", k = []) {
      p(h("r" + [B, q], () => new ve(B, q, 10, 64)), S, C, Q, U, k, R);
    }
    function m(S, C, Q, B, q = 1, U = false) {
      e.push({ x: S, y: C, z: Q, c: B, s: q, face: U });
    }
    function d(S, C, Q, B, q, U, R, k = 0.5, y = 0.035) {
      u(S, C, Q, B, q, U, R, y);
      let V = Math.round(B / k), w = Math.round(U / k);
      for (let T = 0; T < V; T++) for (let N = 0; N < w; N++) m(S + (T - (V - 1) * 0.5) * k, C + q / 2, Q + (N - (w - 1) * 0.5) * k, R, 2 * k);
    }
    function I() {
      for (let [q, { p: U, n: R, rgb: k, i: y, type: V }] of i) {
        let w = new ye();
        for (let [N, W] of [["position", U], ["normal", R], ["color", k]]) w.setAttribute(N, new le(W, 3));
        w.setIndex(y);
        let T = new Se(w, s[V]);
        T.name = q, T.castShadow = T.receiveShadow = V !== "lit", n.add(T);
      }
      if (i.clear(), t.clear(), !e.length) return;
      let S = new ui(0.142, 0.15, 0.077, 10, 1, false);
      S.deleteAttribute("uv"), S.setIndex(Array.from(S.index.array.slice(0, 90))), S.clearGroups();
      let C = yh(S), Q = [];
      for (let q = 0; q < C.attributes.position.count; q++) {
        let U = C.attributes.position.getY(q) < 0 ? 0.64 : 1;
        Q.push(U, U, U);
      }
      C.setAttribute("color", new le(Q, 3));
      let B = new Xi(C, s.satin, e.length);
      B.name = "Studs", B.receiveShadow = true, e.forEach(({ x: q, y: U, z: R, c: k, s: y, face: V }, w) => {
        r.setFromEuler(new Ai(V ? me : 0, 0, 0)), o.compose(A.set(q, U + (V ? 0 : 0.036 * y), R + (V ? 0.036 * y : 0)), r, l.setScalar(y)), B.setMatrixAt(w, o), B.setColorAt(w, c.set(k));
      }), n.add(B);
    }
    return { part: p, box: u, plate: d, cylinder: M, ring: g, stud: m, finish: I, section: (S) => a = S };
  }
  var mr = [{ mode: "upgrader", title: "Upgrader", x: -6.15, z: 9.15, yaw: 0.82, color: 8470783, glow: 7667711 }, { mode: "cases", title: "Кейсы", x: 6.15, z: 9.15, yaw: -0.82, color: 16740869, glow: 16771664 }, { mode: "mines", title: "Мины", x: -13.85, z: -2.15, yaw: 1.22, color: 15668808, glow: 16760648 }, { mode: "slots", title: "Автоматы", x: 13.85, z: -2.15, yaw: -1.22, color: 14684844, glow: 7340031 }, { mode: "dice", title: "Дайсы", x: -6.85, z: -9.6, yaw: 0.42, color: 36740, glow: 8257406 }].map((n) => ({ ...n, sin: Math.sin(n.yaw), cos: Math.cos(n.yaw) }));
  function ig(n, t) {
    for (let e of mr) {
      let i = n - e.x, s = t - e.z;
      if (Math.abs(i) > 2.4 || Math.abs(s) > 2.4) continue;
      let a = i * e.cos - s * e.sin, o = i * e.sin + s * e.cos;
      if (Math.abs(a) < 1.55 && o > -1.23 && o < 1.56) return true;
    }
    return false;
  }
  function ng({ x: n, z: t, air: e }) {
    if (!(e > 1.9)) return mr.find((i) => Math.hypot(n - i.x, t - i.z) < 4.15);
  }
  function sg(n, t) {
    for (let e of mr) {
      let i = n.x - e.x, s = n.z - e.z, a = t.x - n.x, o = t.z - n.z, r = i * e.cos - s * e.sin, A = i * e.sin + s * e.cos, l = a * e.cos - o * e.sin, c = a * e.sin + o * e.cos, h = 0, p = 1;
      for (let E = 0; E < 3; E++) {
        let u = E === 0 ? r : E === 1 ? A : n.y - 2, M = E === 0 ? l : E === 1 ? c : t.y - n.y, g = E === 0 ? 1.36 : E === 1 ? 0.91 : 2.04;
        if (Math.abs(M) < 1e-5) {
          if (Math.abs(u) > g) {
            p = -1;
            break;
          }
          continue;
        }
        let m = (-g - u) / M, d = (g - u) / M;
        if (h = Math.max(h, Math.min(m, d)), p = Math.min(p, Math.max(m, d)), p < h) break;
      }
      if (h > 0 && h <= p) return true;
    }
    return false;
  }
  function lU(n, t) {
    if (typeof document > "u") return;
    let e = document.createElement("canvas");
    e.width = 768, e.height = 164;
    let i = e.getContext("2d"), s = new Vn(e);
    s.colorSpace = We, s.anisotropy = 4;
    function a() {
      i.fillStyle = "#0c0f29", i.fillRect(0, 0, 768, 164), i.save(), i.textAlign = "center", i.textBaseline = "middle", i.font = "108px Russo, sans-serif", i.shadowBlur = 16, i.shadowColor = "#" + t.color.toString(16).padStart(6, "0"), i.fillStyle = "#ffffff", i.fillText(t.title.toUpperCase(), 384, 90, 668), i.restore(), s.needsUpdate = true;
    }
    a(), document.fonts?.load("108px Russo", t.title.toUpperCase()).then(a).catch(() => {
    });
    let o = new Se(new wn(2.36, 0.505), new Ve({ map: s }));
    o.position.set(0, 3.56, 0.884), n.add(o);
  }
  function cU(n, t) {
    let e = Ji(n), { box: i, cylinder: s, ring: a, part: o } = e, r = 5859226, A = (l, c, h, p, E) => s(l, c, h, p, 0.03, E, [me], 12, "lit");
    if (t.mode === "cases") {
      for (let l of [-1, 1]) {
        i(0, l * 0.22, 0, 1.4, 0.411, 0.9, l > 0 ? 16748039 : 12862472, 0.09);
        for (let c of [-1, 1]) i(c * 0.45, l * 0.22, 0, 0.15, 0.44, 0.94, nt.gold);
      }
      i(0, 0, 0, 1.42, 0.068, 0.92, 16774260, 0.02, [], "lit"), i(0, 0, 0.47, 0.39, 0.36, 0.1, nt.yellow, 0.05), A(0, 0.035, 0.525, 0.075, nt.navy), i(0, -0.046, 0.53, 0.079, 0.13, 0.02, nt.navy, 0);
      for (let l = -1; l <= 1; l += 2) for (let c = -1; c <= 1; c += 2) A(l * 0.45, c * 0.27, 0.475, 0.04, nt.white);
    } else if (t.mode === "upgrader") {
      let l = new xn(0.52);
      o(l, 0, -0.06, 0, 2482175, [], "plastic", [1, 1.13, 1]), a(0, -0.06, 0, 0.68, 0.034, 8716287, "lit", [me - 0.31, 0, 0.27]);
      for (let c of [-1, 1]) i(c * 0.16, 0.52, 0, 0.42, 0.13, 0.12, 16772165, 0.024, [0, 0, -c * 0.54], "lit");
    } else if (t.mode === "mines") {
      o(new Fo(0.52), 0, 0, 0, 2303042);
      for (let l = 0; l < 8; l++) {
        let c = l * si / 4;
        s(Math.sin(c) * 0.47, Math.cos(c) * 0.47, 0, 0.105, 0.235, r, [0, 0, -c], 8), s(Math.sin(c) * 0.593, Math.cos(c) * 0.593, 0, 0.097, 0.065, 16721979, [0, 0, -c], 8, "lit");
      }
      s(0, 0, 0.46, 0.25, 0.17, nt.navy, [me], 16), A(0, 0, 0.56, 0.183, 16718382), A(-0.04, 0.06, 0.588, 0.049, nt.white);
    } else if (t.mode === "dice") {
      i(0, 0, 0, 0.98, 0.98, 0.98, nt.white, 0.14);
      for (let l of [-0.255, 0.255]) for (let c of [-0.255, 0.255]) A(l, c, 0.49, 0.082, nt.indigo), s(0.49, c, l, 0.081, 0.027, nt.indigo, [0, 0, me], 12), s(l, -0.49, c, 0.079, 0.027, nt.indigo, [], 12);
      A(0, 0, 0.49, 0.085, nt.indigo), s(-0.49, 0, 0, 0.081, 0.027, nt.indigo, [0, 0, me], 12), s(0, 0.49, 0, 0.103, 0.029, 15668808, [], 16);
      for (let l of [-0.25, 0.25]) A(l, l, -0.49, 0.08, nt.indigo), s(-0.49, l, l, 0.081, 0.027, nt.indigo, [0, 0, me], 12), s(0, -0.49, l, 0.079, 0.027, nt.indigo, [], 12);
    } else {
      for (let l of [-1, 0, 1]) {
        i(l * 0.56, 0, 0, 0.515, 0.89, 0.54, nt.cream, 0.09), i(l * 0.56, 0.186, 0.28, 0.357, 0.113, 0.05, nt.red, 0.018), i(l * 0.56 + 0.023, -0.043, 0.28, 0.132, 0.47, 0.05, nt.red, 0.018, [0, 0, -0.46]);
        for (let c of [-0.395, 0.395]) i(l * 0.56, c, 0.235, 0.45, 0.057, 0.05, nt.gold);
      }
      for (let l of [-1, 1]) i(0, l * 0.51, 0, 1.62, 0.055, 0.2, nt.yellow, 0.018, [], "lit");
    }
    e.finish();
  }
  function hU(n, t) {
    let { color: e, glow: i, mode: s } = t, a = Ji(n), { box: o, cylinder: r, part: A } = a, l = (h, p, E, u, M, g, m = i) => o(h, p, E, u, M, g, m, 0.016, [], "lit");
    o(0, 0.16, 0.03, 2.62, 0.23, 2.2, nt.black, 0.1), l(0, 0.293, 0.03, 2.48, 0.062, 2.06), o(0, 0.78, 0, 2.21, 0.94, 1.63, e, 0.08), o(0, 0.79, 0.824, 1.74, 0.79, 0.074, nt.navy, 0.063), o(-0.37, 0.8, 0.868, 0.63, 0.54, 0.081, nt.black);
    for (let h = 0; h < 4; h++) o(-0.37, 0.63 + h * 0.104, 0.92, 0.47, 0.044, 0.05, 4477048, 0);
    o(0.46, 0.82, 0.89, 0.43, 0.48, 0.085, 7306398), o(0.46, 0.87, 0.94, 0.29, 0.105, 0.052, nt.black), l(0.46, 0.72, 0.942, 0.17, 0.051, 0.04, nt.yellow), o(0, 2.39, -0.4, 2.29, 2.52, 0.87, nt.black, 0.14), o(0, 2.29, 0.04, 2.12, 1.79, 0.12, 1382464);
    for (let h = -3; h <= 3; h++) o(0, 2.33 + h * 0.19, 0.11, 1.91, 0.02, 0.02, 2699878, 0);
    o(0, 1.28, 0.22, 2.55, 0.31, 1.96, nt.navy, 0.11), l(0, 1.29, 1.205, 2.28, 0.074, 0.049), o(0, 1.445, 0.48, 2.28, 0.085, 1.34, e), r(-0.58, 1.515, 0.95, 0.2, 0.078, nt.black, [], 12), r(-0.58, 1.641, 0.95, 0.046, 0.265, 11846107, [], 10), A(new li(0.13, 10, 7), -0.58, 1.79, 0.95, nt.red);
    for (let h = 0; h < 3; h++) {
      let p = 0.11 + 0.329 * h;
      r(p, 1.5, 0.98, 0.15, 0.066, nt.navy, [], 12), r(p, 1.56, 0.98, 0.117, 0.079, [nt.mint, nt.gold, nt.red][h], [], 12, "lit");
    }
    for (let h of [-1, 1]) {
      o(1.132 * h, 2.34, -0.055, 0.23, 2.07, 1.53, e, 0.094), l(h * 1.115, 2.35, 0.714, 0.085, 1.64, 0.043);
      for (let p = 0; p < 3; p++) o(h * 1.257, 2.66 - p * 0.243, -0.08, 0.034, 0.109, 0.68, i, 0.012, [0.36], "lit");
      for (let p = 0; p <= 4; p++) r(h * 0.946, 1.75 + 0.29 * p, 0.138, 0.047, 0.04, i, [me], 8, "lit");
      l(h * 0.135, 0.093, 1.71, 0.33, 0.025, 0.094, i);
    }
    o(0, 3.53, 0, 2.68, 0.84, 1.74, e, 0.115), o(0, 3.56, 0.83, 2.473, 0.61, 0.102, nt.black, 0.065), l(0, 3.136, 0.747, 2.424, 0.066, 0.24);
    for (let h = -2; h <= 2; h++) r(h * 0.49, 3.98, 0, 0.15, 0.11, e, [], 12);
    s === "slots" && (r(1.34, 1.84, 0.21, 0.066, 1.04, nt.white, [], 10), A(new li(0.167, 10, 7), 1.34, 2.37, 0.21, nt.red)), a.finish(), lU(n, t);
    let c = new ke();
    return c.name = s + " / showcase", n.add(c), cU(c, t), c;
  }
  function ag(n, t) {
    let e = mr.map((i) => {
      let s = new ke();
      return s.name = "Arcade / " + i.mode, s.position.set(i.x, 0, i.z), s.rotation.y = i.yaw, n.add(s), t.shadow(i.x, 0.09, i.z, 4.6, 4.3), { block: s, s: i, icon: hU(s, i) };
    });
    return (i, s, a) => {
      for (let { icon: o, block: r, s: A } of e) {
        if (r.visible = true, s && a) {
          let c = s.x - a.x, h = s.z - a.z, p = jn.clamp(((A.x - a.x) * c + (A.z - a.z) * h) / (c * c + h * h || 1), 0, 1);
          p > 0 && (s.y - 1.9) * p < 2.45 && Math.hypot(a.x + p * c - A.x, a.z + p * h - A.z) < 1.56 && (r.visible = false);
        }
        let l = i * 1.85 + A.x;
        o.position.set(0, 2.33 + 0.066 * Math.sin(l), A.mode === "slots" ? 0.51 : 0.69), o.rotation.set(A.mode === "dice" ? 0.33 : 0.11, A.mode === "dice" ? i * 0.87 + 0.44 : 0.31 * Math.sin(l * 0.61), A.mode === "slots" ? 0 : 0.077 * Math.sin(l));
      }
    };
  }
  var Dl = class {
    constructor(t) {
      this.isFont = true, this.type = "Font", this.data = t;
    }
    generateShapes(t, e = 100) {
      let i = [], s = pU(t, e, this.data);
      for (let a = 0, o = s.length; a < o; a++) i.push(...s[a].toShapes());
      return i;
    }
  };
  function pU(n, t, e) {
    let i = Array.from(n), s = t / e.resolution, a = (e.boundingBox.yMax - e.boundingBox.yMin + e.underlineThickness) * s, o = [], r = 0, A = 0;
    for (let l = 0; l < i.length; l++) {
      let c = i[l];
      if (c === `
`) r = 0, A -= a;
      else {
        let h = EU(c, s, r, A, e);
        r += h.offsetX, o.push(h.path);
      }
    }
    return o;
  }
  function EU(n, t, e, i, s) {
    let a = s.glyphs[n] || s.glyphs["?"];
    if (!a) {
      console.error('THREE.Font: character "' + n + '" does not exists in font family ' + s.familyName + ".");
      return;
    }
    let o = new er(), r, A, l, c, h, p, E, u;
    if (a.o) {
      let M = a._cachedOutline || (a._cachedOutline = a.o.split(" "));
      for (let g = 0, m = M.length; g < m; ) switch (M[g++]) {
        case "m":
          r = M[g++] * t + e, A = M[g++] * t + i, o.moveTo(r, A);
          break;
        case "l":
          r = M[g++] * t + e, A = M[g++] * t + i, o.lineTo(r, A);
          break;
        case "q":
          l = M[g++] * t + e, c = M[g++] * t + i, h = M[g++] * t + e, p = M[g++] * t + i, o.quadraticCurveTo(h, p, l, c);
          break;
        case "b":
          l = M[g++] * t + e, c = M[g++] * t + i, h = M[g++] * t + e, p = M[g++] * t + i, E = M[g++] * t + e, u = M[g++] * t + i, o.bezierCurveTo(h, p, E, u, l, c);
          break;
      }
    }
    return { offsetX: a.ha * t, path: o };
  }
  var Vl = class extends Hi {
    constructor(t, e = {}) {
      let i = e.font;
      if (i === void 0) super();
      else {
        let s = i.generateShapes(t, e.size);
        e.depth === void 0 && (e.depth = 50), e.bevelThickness === void 0 && (e.bevelThickness = 10), e.bevelSize === void 0 && (e.bevelSize = 8), e.bevelEnabled === void 0 && (e.bevelEnabled = false), super(s, e);
      }
      this.type = "TextGeometry";
    }
  };
  var og = { glyphs: { B: { ha: 825, x_min: 85, x_max: 786, o: "m 751 721 l 751 721 q 626 501 751 576 l 626 501 q 740 415 694 476 q 786 242 786 354 q 703 65 786 131 q 467 0 621 0 l 467 0 l 139 0 q 100 16 115 0 q 85 58 85 32 l 85 58 l 85 947 q 90 967 85 963 q 110 972 94 972 l 110 972 l 426 972 q 751 721 751 972 z m 381 747 l 351 747 l 351 565 l 358 565 q 492 654 492 565 l 492 654 q 466 725 492 703 q 381 747 440 747 l 381 747 z m 381 401 l 351 401 l 351 221 l 376 221 q 464 243 436 221 q 492 314 492 265 q 466 382 492 363 q 381 401 440 401 l 381 401 z " }, C: { ha: 779, x_min: 42, x_max: 742, o: "m 467 985 q 645 956 568 985 q 722 879 722 928 q 685 759 722 831 q 624 688 649 688 l 624 688 q 608 695 617 688 q 566 712 599 703 q 510 721 533 721 l 510 721 q 380 664 429 721 q 331 490 331 607 q 381 315 331 372 q 510 258 432 258 l 510 258 q 581 267 542 258 q 638 293 621 276 l 638 293 q 649 296 640 296 q 680 265 657 296 q 722 183 703 233 q 742 104 742 132 l 742 104 q 658 18 742 50 q 461 -14 575 -14 l 461 -14 q 160 115 278 -14 q 42 480 42 244 q 163 850 42 715 q 467 985 285 985 l 467 985 z " }, a: { ha: 718, x_min: 19, x_max: 701, o: "m 150 504 l 150 504 q 111 617 111 574 q 135 674 111 661 l 135 674 q 352 708 214 708 q 547 644 490 708 q 604 453 604 579 l 604 453 l 604 233 l 651 233 q 688 206 675 233 q 701 129 701 178 q 677 33 701 81 q 611 -14 653 -14 l 611 -14 q 490 26 536 -14 l 490 26 q 458 67 469 43 l 458 67 q 260 -14 394 -14 l 260 -14 q 89 58 158 -14 q 19 229 19 131 l 19 229 q 290 456 19 456 l 290 456 l 367 456 l 367 469 q 355 516 367 506 q 300 526 343 526 l 300 526 q 150 504 247 526 z m 261 249 l 261 249 q 278 202 261 218 q 320 186 294 186 q 367 207 346 186 l 367 207 l 367 314 l 328 314 q 261 249 261 314 z " }, h: { ha: 696, x_min: 63, x_max: 640, o: "m 294 460 l 294 10 q 178 -3 294 -3 q 63 17 63 -3 l 63 17 l 63 968 q 106 982 63 978 q 178 986 149 986 l 178 986 q 294 961 294 986 l 294 961 l 294 683 q 413 707 372 707 l 413 707 q 579 651 518 707 q 640 442 640 594 l 640 442 l 640 11 q 532 -1 640 -1 l 532 -1 q 410 13 410 3 l 410 13 l 410 421 q 365 489 410 489 l 365 489 q 294 460 335 489 l 294 460 z " }, i: { ha: 379, x_min: 63, x_max: 317, o: "m 317 690 l 317 8 q 190 -3 317 -3 q 63 7 63 -3 l 63 7 l 63 689 q 190 699 63 699 q 317 690 317 699 l 317 690 z m 317 976 l 317 772 q 190 763 317 763 q 63 771 63 763 l 63 771 l 63 971 q 190 985 63 985 q 317 976 317 985 l 317 976 z " }, n: { ha: 765, x_min: 28, x_max: 710, o: "m 353 454 l 353 8 q 253 -1 353 -1 l 253 -1 q 114 14 114 3 l 114 14 l 114 464 l 78 464 q 31 525 42 464 l 31 525 q 28 561 28 543 l 28 561 q 44 647 28 604 l 44 647 q 122 708 69 708 q 217 683 175 708 q 272 633 258 658 l 272 633 q 481 708 360 708 q 656 643 601 708 q 710 429 710 578 l 710 429 l 710 13 q 591 -4 710 -4 q 472 13 472 -4 l 472 13 l 472 414 q 424 483 472 483 l 424 483 q 385 472 410 483 q 353 454 360 460 l 353 454 z " }, o: { ha: 713, x_min: 36, x_max: 676, o: "m 123 82 q 36 347 36 178 q 123 613 36 517 q 357 708 210 708 q 590 613 504 708 q 676 347 676 517 q 590 82 676 178 q 357 -14 504 -14 q 123 82 210 -14 z m 358 476 q 279 349 279 476 q 358 221 279 221 q 436 349 436 221 q 358 476 436 476 z " }, r: { ha: 550, x_min: 28, x_max: 543, o: "m 367 389 l 367 1 q 240 -8 367 -8 l 240 -8 q 114 3 114 -6 l 114 3 l 114 464 l 76 464 q 41 491 54 464 q 28 558 28 518 l 28 558 q 117 708 28 708 l 117 708 q 221 670 179 708 q 263 583 263 632 l 263 583 q 341 674 292 640 q 442 708 390 708 l 442 708 q 539 667 522 708 l 539 667 q 543 634 543 656 q 530 557 543 613 q 503 476 517 501 q 486 451 489 451 q 460 462 483 451 q 419 472 438 472 l 419 472 q 367 389 367 472 l 367 389 z " }, s: { ha: 625, x_min: 35, x_max: 590, o: "m 92 250 l 92 250 q 269 182 204 182 l 269 182 q 311 211 311 182 l 311 211 q 239 265 311 232 l 239 265 q 65 497 65 336 l 65 497 q 140 654 65 600 q 320 708 215 708 q 498 686 425 708 q 571 628 571 664 l 571 628 q 541 547 571 597 q 500 493 511 497 l 500 493 q 371 526 440 526 l 371 526 q 333 500 333 526 l 333 500 q 348 472 333 483 q 401 442 363 460 q 466 411 440 425 q 524 372 492 397 l 524 372 q 590 235 590 319 l 590 235 q 517 55 590 124 q 294 -14 443 -14 l 294 -14 q 115 19 196 -14 q 35 111 35 53 l 35 111 q 53 193 35 150 q 92 250 72 236 z " }, t: { ha: 511, x_min: 26, x_max: 504, o: "m 382 500 l 382 8 q 265 -8 382 -8 l 265 -8 q 126 10 126 -3 l 126 10 l 126 501 l 56 501 q 28 597 28 501 l 28 597 q 33 658 28 622 q 53 694 38 694 l 53 694 l 126 694 l 126 817 q 244 844 126 844 q 361 822 361 844 l 361 822 l 361 733 l 363 694 l 481 694 q 504 597 504 694 q 481 500 504 500 l 481 500 l 382 500 z " } }, familyName: "Lilita One", ascender: 1282, descender: -306, underlinePosition: -75, underlineThickness: 50, boundingBox: { xMin: -118, xMax: 953, yMin: -220, yMax: 923 }, resolution: 1e3 };
  function gU({ part: n }) {
    let t = new Dl(og), e = 2.62, i = 0, s = [..."BrainrotCrash"].map((o) => {
      let r = t.data.glyphs[o].ha * e / 1e3 + 0.095;
      return i += r, { letter: o, width: r };
    }), a = -i / 2;
    for (let { letter: o, width: r } of s) {
      let A = a + r / 2, l = -A * 0.021, c = 10.92 - 0.0105 * A * A;
      for (let [h, p, E, u, M] of [[0.52, 0.105, nt.indigo, -14.36, -0.09], [0.31, 0.038, 16777214, -13.85, 0]]) {
        let g = new Vl(o, { font: t, size: e, depth: h, curveSegments: 5, bevelSegments: 2, bevelSize: p, bevelThickness: p });
        g.computeBoundingBox(), g.translate(-(g.boundingBox.max.x + g.boundingBox.min.x) / 2, 0, 0), n(g, A * 21 / i, c + M, u, E, [0, 0, l], M ? "plastic" : "lit", [21 / i, 1, 1]);
      }
      a += r;
    }
  }
  function uU() {
    let n = new ke();
    n.name = "Show crown";
    let { part: t, cylinder: e, ring: i, finish: s } = Ji(n), a = 7, o = 16759818;
    function r(h, p, E) {
      return new D(Math.sin(h * vn / a) * p, E, Math.cos(h * vn / a) * p);
    }
    function A(h, p, E, u, M) {
      let g = new ye().setFromPoints([h, p, E, h, E, u]);
      g.computeVertexNormals(), t(g, 0, 0, 0, M, [], "gold");
    }
    let l = new li(0.16, 16, 10), c = new xn(1);
    for (let h = 0; h < a; h++) {
      for (let p = 0; p < 2; p++) {
        let E = h + p * 0.5, u = (g, m) => r(g, (g % 1 ? 1.64 : 2.07) - m, g % 1 ? 0.31 : 1.36), M = (g, m) => r(g, 1.41 - m, -0.67);
        A(M(E, 0), M(E + 0.5, 0), u(E + 0.5, 0), u(E, 0), p ? 16767763 : o), A(M(E + 0.5, 0.13), M(E, 0.13), u(E, 0.13), u(E + 0.5, 0.13), 15560966), A(u(E, 0), u(E + 0.5, 0), u(E + 0.5, 0.13), u(E, 0.13), 16772709);
      }
      t(l, ...r(h, 2.015, 1.36).toArray(), 16768543, [], "gold");
      for (let [p, E, u] of [[1.63, 16773764, 0.43], [1.71, h % 2 ? nt.ice : nt.red, 0.33]]) t(c, ...r(h, p, 0.12).toArray(), E, [-0.32, vn * h / a, 0], "plastic", [u, u * 1.44, u * 0.69]);
    }
    e(0, -0.76, 0, 1.41, 0.47, o, [], 48, "gold", 1.48);
    for (let h of [-0.99, -0.53]) i(0, h, 0, h === -0.99 ? 1.4 : 1.46, 0.106, 16768814, "gold", [me, 0, 0]);
    return s(), n.position.set(0, 6.05, -13.23), n.scale.setScalar(1.2), n;
  }
  function rg(n, t) {
    let { part: e, plate: i, box: s, stud: a, cylinder: o, ring: r, section: A } = n, { shadow: l, glow: c, beam: h } = t;
    A("Main stage"), l(0, 0.025, -15, 35, 11), s(0, 0.58, -15.5, 29, 1.26, 7, nt.dark, 0.1), i(0, 1.38, -15.5, 29, 0.38, 7, nt.blue), s(0, 6.48, -17.55, 27, 10, 1.5, nt.indigo, 0.12), s(0, 6.6, -16.7, 17.5, 10, 0.54, 2495306, 0.05);
    for (let E = -13; E <= 13; E++) {
      let u = 13.5 - Math.floor(E * E / 30) * 0.44;
      s(E, u - 1.95, -15.95, 0.996, 3.9, 3.8, nt.dark, 0.04), s(E, u - 1.74, -14.07, 0.994, 3.36, 0.24, nt.blue, 0.04), i(E, u, -16, 1, 0.26, 4, Math.abs(E) > 10 ? nt.orange : nt.blue);
      for (let M = 0; M < 7; M++) a(E, u - 0.31 - M * 0.45, -13.95, nt.blue, 0.86, true);
    }
    s(0, 6.53, -18.32, 26.7, 9.55, 0.38, nt.dark, 0.1);
    for (let E of [-1, 1]) for (let u = 0; u < 3; u++) {
      let M = E * (4.44 + 3.42 * u);
      s(M, 6, -18.58, 3.22, 7.36, 0.22, nt.indigo);
      for (let g = 0; g < 10; g++) s(M, 3.1 + g * 0.63, -18.78, 2.96, 0.35, 0.28, nt.blue, 0.03, [-0.28]);
      s(M, 10.18, -18.6, 2.78, 0.175, 0.18, nt.orange);
    }
    r(0, 6, -18.66, 2.58, 0.14, nt.mint, "lit");
    let p = new yi([[-0.1, 2], [-1.22, -0.33], [-0.23, -0.33], [-0.75, -2.05], [1.37, 0.34], [0.38, 0.34], [1.13, 2]].map((E) => new ut(...E)));
    e(new Hi(p, { depth: 0.22, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }), 0, 6, -18.67, nt.yellow, [0, si, 0]), A("Letters"), gU(n), A("Main stage"), o(0, 5.89, -16.25, 4.74, 0.44, nt.indigo, [me], 80), o(0, 5.89, -15.99, 4.17, 0.18, 3283795, [me], 80, "lit"), r(0, 5.89, -15.92, 4.32, 0.29, nt.orange), r(0, 5.89, -15.61, 4.28, 0.122, 16772473, "lit"), r(0, 5.89, -15.75, 4.08, 0.05, 16750592, "lit");
    for (let E = 0; E < 48; E++) {
      let u = E * vn / 48;
      o(4.56 * Math.sin(u), 5.89 + 4.56 * Math.cos(u), -15.75, 0.095, 0.16, 16769103, [me], 10, "lit");
    }
    for (let E = -11; E <= 11; E++) for (let u = -11; u <= 11; u++) {
      let M = Math.hypot(E, u);
      if (M > 11.35 || M < 7.18) continue;
      let g = new Gt(16737555).lerp(new Gt(16752142), M / 11.35);
      s(0.35 * E, 5.89 + 0.35 * u, -15.84, 0.195, 0.195, 0.06, g, 0, [], "lit");
    }
    c(0, 5.89, -15.59, 13, 16736516, 0.34);
    for (let E of [-1, 1]) {
      for (let M = 0; M < 8; M++) {
        let g = E * (4.92 + M * 0.415), m = [8, 11, 9, 6, 12, 14, 9, 6][M];
        for (let d = 0; d < 18; d++) {
          let I = d >= m ? 3678041 : d > 10 ? 16723345 : d > 6 ? 16737555 : 16760089;
          s(g, 2.2 + d * 0.375, -16.39, 0.32, 0.25, 0.1, I, 0, [], "lit");
        }
      }
      for (let M of [8.57, 13.84]) {
        for (let g of [-0.38, 0.38]) s(E * M + g, 6.03, -15.1, 0.2, 9.5, 0.28, nt.orange);
        for (let g = 0; g < 10; g++) s(E * M, 2.03 + g * 0.865, -15.08, 0.155, 1.18, 0.19, nt.mango, 0.018, [0, 0, g % 2 ? 0.71 : -0.71]);
        s(E * M, 1.93, -15.04, 1.12, 0.72, 0.8, nt.blue);
      }
      let u = E * 11.18;
      s(u, 5.78, -15.67, 4.4, 8.5, 3.34, nt.dark, 0.16);
      for (let M of [3.64, 7.66]) {
        s(u, M, -13.98, 4.09, 3.99, 0.7, nt.navy, 0.16), s(u, M, -13.6, 3.81, 3.74, 0.14, nt.black, 0.11);
        for (let g of [-1.64, 1.64]) for (let m of [-1.62, 1.62]) o(u + g, M + m, -13.51, 0.063, 0.055, 8426947, [me], 8);
        for (let [g, m, d] of [[1.64, -13.48, 2700902], [1.48, -13.36, 527651], [0.77, -13.28, 2304344], [0.65, -13.18, 987954]]) o(u, M, m, g, 0.2, d, [me], 48);
        r(u, M, -13.19, 1.29, 0.092, nt.mint, "lit"), r(u, M, -13.175, 1.285, 0.034, nt.cyan, "lit"), r(u, M, -13.1, 0.53, 0.045, nt.blue), c(u, M, -13.04, 4.65, 43775, 0.32);
      }
      for (let M = 0; M < 5; M++) s(E * (3.78 + 2.3 * M), 0.89, -11.95, 2.27, 0.36, 0.28, M % 2 ? nt.mango : nt.orange);
      for (let M = 0; M < 6; M++) s(E * (3.25 + M * 2), 0.38, -11.96, 1.96, 0.51, 0.23, nt.blue);
      for (let M of [6.14, 12.94]) {
        let g = E * M;
        s(g, 1.82, -12.65, 1.18, 0.48, 1, nt.navy, 0.09);
        let m = E * (M < 10 ? -0.36 : 0.42);
        o(g, 2.44, -12.58, 0.46, 1, nt.indigo, [0.14, 0, m], 16);
        let d = -Math.sin(m) * 0.5;
        o(g + d, 2.44 + 0.5 * Math.cos(m), -12.51, 0.38, 0.08, nt.cyan, [0.14, 0, m], 24, "lit"), h(g + d, 2.44 + 0.54 * Math.cos(m), -12.51, m), c(g + d, 2.44 + 0.55 * Math.cos(m), -12.38, 2.42, nt.mint, 0.99);
      }
      for (let M of [3, 8]) {
        let g = M === 3 ? 13.68 : 12.86;
        s(M * E, g, -14.69, 0.98, 0.46, 1, nt.indigo), o(M * E, g + 0.36, -14.37, 0.44, 1.08, nt.indigo, [me], 16), o(M * E, g + 0.36, -13.8, 0.34, 0.08, nt.cyan, [me], 16, "lit"), c(M * E, g + 0.36, -13.74, 2.6, nt.ice, 0.98);
      }
      o(12.35 * E, 12.77, -16, 0.074, 4, nt.navy, [], 12), e(new li(0.15, 10, 6), 12.35 * E, 14.79, -16, nt.gold);
      for (let M = 0; M < 4; M++) s((12.67 + 0.562 * M) * E, 14.09 + 0.09 * Math.sin(1.8 * M), -16 + 0.13 * Math.cos(1.8 * M), 0.59, 1.22, 0.24, M < 3 ? nt.orange : nt.mango, 0.03);
    }
    for (let E = 0; E < 6; E++) {
      let u = -9.25 - E * 0.5;
      i(0, E * 0.26 + 0.13, u, 5, 0.26, 0.5, nt.white);
      for (let M of [-1, 1]) s(M * 2.83, E * 0.26 + 0.18, u, 0.64, 0.37, 0.5, nt.orange), s(M * 2.83, E * 0.26 + 0.2, u + 0.26, 0.41, 0.134, 0.05, nt.cream, 0.02, [], "lit");
    }
    s(0, 2.32, -13.72, 9, 1.48, 1.91, nt.navy, 0.16), s(0, 2.28, -12.73, 8.69, 1.16, 0.14, nt.indigo);
    for (let E = -12; E <= 12; E++) {
      let u = 0.19 + 0.59 * Math.abs(Math.cos(E * 0.74) * Math.sin(E * 0.43 + 0.4));
      s(E * 0.32, 2.26, -12.63, 0.2, u, 0.08, Math.abs(E) < 6 ? nt.mint : 11431423, 0.03, [], "lit");
    }
    for (let E of [-1, 1]) {
      let u = E * 2.74;
      o(u, 3.12, -13.72, 0.88, 0.19, 2368044), r(u, 3.24, -13.72, 0.77, 0.066, 12813567, "lit", [me, 0, 0]), o(u, 3.24, -13.72, 0.29, 0.075, nt.pink);
    }
    for (let E = -4; E <= 4; E++) s(E * 0.32, 3.1, -13.72, 0.08, 0.07, 1.31, 4802698), s(E * 0.32, 3.16, -13.72 + 0.31 * Math.sin(E), 0.22, 0.1, 0.18, E % 2 ? nt.mint : nt.white);
    return uU();
  }
  function Ag(n = false) {
    let t = document.createElement("canvas");
    t.width = t.height = 128;
    let e = t.getContext("2d"), i = e.createRadialGradient(64, 64, 0, 64, 64, 64), s = n ? [[0, 1], [0.37, 0.88], [0.63, 0.54], [0.86, 0.1], [1, 0]] : [[0, 1], [0.12, 0.78], [0.27, 0.4], [0.5, 0.16], [0.75, 0.05], [1, 0]];
    for (let [a, o] of s) i.addColorStop(a, "rgba(255,255,255," + o + ")");
    return e.fillStyle = i, e.fillRect(0, 0, 128, 128), new Vn(t);
  }
  function lg(n) {
    let t = [], e = Ag(), i = new Ve({ transparent: true, color: 1581891, opacity: 0.52, map: Ag(true), depthWrite: false }), s = new wn();
    function a(M, g, m, d, I) {
      let S = new Se(s, i);
      S.position.set(M, g, m), S.scale.set(d, I, 1), S.rotation.x = -me, S.renderOrder = -2, n.add(S);
    }
    function o(M, g, m, d, I, S) {
      let C = new qo(new qa({ map: e, color: I, transparent: true, opacity: S, blending: wa, depthWrite: false }));
      C.position.set(M, g, m), C.scale.setScalar(d), n.add(C);
    }
    let r = new gi({ transparent: true, depthWrite: false, blending: wa, side: ii, forceSinglePass: true, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 v;void main(){gl_FragColor=vec4(.09,.81,1.,.36*pow(1.-v.y,2.3));}" }), A = new ui(1.6, 0.33, 13, 24, 1, true).translate(0, 6.5, 0);
    function l(M, g, m, d) {
      let I = new Se(A, r);
      I.position.set(M, g, m), I.rotation.x = 0.14, n.add(I), I.name = "Beam", t.push([I, d]);
    }
    let c = Ps(9), h = 112, p = new Xi(new ei(0.17, 0.35, 0.042), new Ve({ fog: false }), h), E = new Me(), u = Array.from({ length: h }, (M, g) => (p.setColorAt(g, new Gt([16765696, 16728182, 187391, 8934143, 16746530][g % 5])), [c() * 36 - 18, c() * 14, c() * 10 - 15, 0.57 + c() * 0.88]));
    return p.frustumCulled = false, n.add(p), { shadow: a, beam: l, glow: o, update(M) {
      for (let [g, m] of t) g.rotation.z = m + Math.sin(0.8 * M + Math.sign(m)) * 0.12;
      u.forEach(([g, m, d, I], S) => {
        let C = (m + 14 - M * I % 14) % 14;
        E.position.set(g + Math.sin(M * I + S) * 0.8, C + 2.2, d), E.scale.setScalar(I * 0.79 * Math.min(C, 14 - C, 1)), E.rotation.set(M + S, S + M * I, M * 0.8 + S), E.updateMatrix(), p.setMatrixAt(S, E.matrix);
      }), p.instanceMatrix.needsUpdate = true;
    } };
  }
  function cg(n) {
    let t = Ps(1700), e = new fs(Uint8Array.from({ length: 65536 }, () => t() * 256), 256, 256, La);
    e.wrapS = e.wrapT = pn, e.magFilter = e.minFilter = ze, e.needsUpdate = true;
    let i = new gi({ uniforms: { tex: { value: e }, skyColor: { value: new D() }, mixSky: { value: 0 } }, side: Xe, depthWrite: false, vertexShader: `varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position.z=gl_Position.w;
      }`, fragmentShader: `uniform vec3 skyColor;uniform float mixSky;uniform sampler2D tex; varying vec3 ray;
      float noise(vec2 p){return texture2D(tex,(p+.5)/256.).r;}
      float cloud(vec2 p){
        return .52*noise(p)+.26*noise(p*2.03+57.)+.13*noise(p*4.1)+.065*noise(p*8.23)+.032*noise(p*16.53);
      }
      void main(){
        vec3 d=normalize(ray);
        float y=d.y+.205;
        vec3 sky=mix(vec3(1.,.82,.75),vec3(.32,.69,1.),smoothstep(-.03,.175,y));
        sky=mix(sky,vec3(.13,.43,.97),smoothstep(.11,.65,y));
        float r=distance(d,normalize(vec3(.342,-.135,-1.)));
        sky+=vec3(1.,.48,.04)*.65*exp(-r*6.);
        sky=mix(sky,vec3(1.,1.,.89),1.-smoothstep(.054,.057,r));
        vec2 p=d.xz*2.4/(abs(y+.055)+.115);
        float f=cloud(p);
        float alpha=smoothstep(.48,.69,f)*smoothstep(.005,.11,y);
        sky=mix(sky,vec3(1.,.96,.965),alpha*.86);
        float margin=.073-.071*noise(d.xz*15.);
        float v=1.-smoothstep(-.16,margin,y);
        vec3 below=mix(vec3(.45,.53,.96),vec3(1.,.93,.964),smoothstep(.14,.69,f));
        below+=vec3(.07,.052,.02)*smoothstep(.59,.84,f);
        sky=mix(sky,below,v);
        sky=mix(sky,skyColor*(.73+.46*f)+.035*sky,mixSky);gl_FragColor=vec4(sky,1.);
      }` }), s = new Se(new li(1, 32, 20), i);
    s.frustumCulled = false, s.renderOrder = 5, n.add(s), n.fog = new Bs(16772607, 75, 155);
    let a = new ke(), { box: o, plate: r, finish: A } = Ji(a);
    for (let p = 0; p < 16; p++) {
      let E = p * vn / 16, u = 80 + t() * 32, M = Math.sin(E) * u, g = Math.cos(E) * u, m = t() * 21 - 15;
      for (let d = -2; d <= 2; d++) {
        let I = (t() * 4 + 6) * (1 - Math.abs(d) * 0.26);
        o(M + 4.1 * d, m + I * 0.5, g, 4.92, I, 5 + t() * 6, 16776447, 0.57);
      }
    }
    for (let [p, E, u, M] of [[65, -3, -41, 0.86], [-68, -2, -48, 1], [-66, -5, 5, 1.15], [68, -4, 13, 0.86], [32, 2, 61, 0.9], [-31, -3, 54, 0.7]]) {
      for (let g = -2; g <= 2; g++) for (let m = -2; m <= 2; m++) {
        if (Math.abs(g) + Math.abs(m) > 3) continue;
        let d = M * (7 - Math.hypot(g, m) * 2 + t());
        o(p + 2 * g * M, E - d / 2, u + 2 * m * M, 2 * M, d, 2 * M, 9003863), o(p + 2 * g * M, E + 0.3, u + 2 * m * M, 2 * M, 0.76, 2 * M, 8508969);
      }
      for (let g of [-1.7, 1.9]) {
        let m = M * (g < 0 ? 3.1 : 4.5);
        o(p + g, E + m / 2, u, 0.8, m, 0.8, 8340503), o(p + g, E + m, u, 3 * M, 3 * M, 3 * M, 5423893, 0.13), o(p + g, E + m + 1.66 * M, u, 2 * M, 1 * M, 2 * M, 9823022);
      }
    }
    A(), a.children.forEach((p) => p.castShadow = false), n.add(a);
    let l = new $i(16774619, 2.58);
    l.position.set(34, 41, -16), l.castShadow = true, l.shadow.mapSize.setScalar(innerWidth < 800 ? 1024 : 2048), Object.assign(l.shadow.camera, { left: -33, right: 33, top: 32, bottom: -32, near: 1, far: 104 }), l.shadow.bias = -24e-5, l.shadow.normalBias = 0.025, l.shadow.radius = 2.1;
    let c = new $i(16775935, 1.32);
    c.position.set(-8, 4, 18);
    let h = new Fs(16775935, 11184895, 1.33);
    return n.add(l, c, h), { sun: l, rim: c, ambient: h, sky: i.uniforms, props: a };
  }
  function He(n, t) {
    let e = Math.abs(n), i = Math.abs(t);
    return e > 24.53 || i > 18.56 || e > 22.55 && i > 14.56 || e > 20.55 && i > 16.55 || Math.abs(e - 19.5) < 3.19 && Math.abs(i - 13.35) < 3.16 || Math.abs(e - 3.1) < 0.93 && t > 16.58 || ig(n, t) ? null : t < -11.73 && e < 14.75 ? t < -14.34 || e > 8.07 || e < 4.84 && t < -12.47 || Math.abs(e - 6.14) < 0.9 ? null : 1.62 : t < -9 && e < 3.08 ? 0.26 * Math.ceil((-t - 9) * 2) + 0.07 : e >= 15 && e <= 22.22 && i < 7.18 ? i > 6.57 || e > 21.67 ? null : i > 5 ? 0.285 * (1 + Math.floor((e - 15) * 2)) + 0.06 : 0.57 * (1 + Math.floor(e - 15)) + 0.14 : Math.abs(e - 11.5) < 1.88 && Math.abs(i - 9.1) < 1.88 ? 0.75 : Math.max(e, i) < 5.48 && e + i < 7.74 ? 0.81 : e < 2.5 ? 0.14 : 0.075;
  }
  function MU(n, t) {
    let { section: e, plate: i, box: s, stud: a } = n;
    e("Floating base");
    for (let o = -12; o <= 12; o++) for (let r = -9; r <= 9; r++) {
      let A = o * 2, l = r * 2, c = Math.abs(o) + Math.abs(r);
      if (c >= 21) continue;
      let h = 1.6 + Math.floor(t() * 3) * 0.62 + Math.min(3, (20 - c) * 0.31);
      (Math.abs(o) >= 10 || Math.abs(r) >= 7 || c >= 18) && (s(A, -h / 2 - 0.54, l, 2, h, 2, [8013104, 11230762, 10049094, 6633269][t() * 4 | 0], 0), t() < 0.35 && s(A, -0.86, l, 2.02, 0.62, 2.02, 5024301)), s(A, -0.36, l, 2, 0.72, 2, nt.turf, 0);
      for (let p = -0.75; p < 1; p += 0.5) for (let E = -0.75; E < 1; E += 0.5) {
        let u = A + p, M = l + E;
        Math.abs(u) < 2.51 || Math.abs(u) < 5.25 && Math.abs(M) < 5.25 && Math.abs(u) + Math.abs(M) < 7.4 || Math.abs(u) < 14.5 && M < -12 || Math.abs(u) > 15 && Math.abs(u) < 22 && Math.abs(M) < 7 || a(u, 0, M, nt.turf);
      }
    }
    s(0, -1.65, 0, 41, 2.1, 29, 8274476, 0), e("Runway");
    for (let o of [-1, 1]) {
      let r = o > 0 ? 12 : -7, A = o > 0 ? 14 : 4;
      i(0, 0.017, r, 4, 0.12, A, nt.red);
      for (let l of [-1, 1]) i(2.25 * l, 0.018, r, 0.5, 0.12, A, nt.white);
    }
    s(0, 0.01, 0, 5, 0.1, 10, nt.red, 0);
  }
  function SU(n, t) {
    let { section: e, cylinder: i, part: s, stud: a, box: o } = n;
    e("Lightning platform"), t.shadow(0, 0.092, 0, 14.5, 14.5);
    let r = (p, E, u, M, g) => i(0, E, 0, p, u, M, [0, si / 8], 8, g);
    r(5.98, 0.17, 0.34, nt.dark), r(5.94, 0.34, 0.19, 47559), r(5.9, 0.451, 0.09, 1309695, "lit"), r(5.87, 0.52, 0.066, 707294), r(5.47, 0.56, 0.12, nt.blue), r(5.3, 0.632, 0.064, 1528537);
    for (let p = 0; p < 8; p++) {
      let E = p * si / 4;
      for (let u of [-1.56, 0, 1.56]) o(5.22 * Math.sin(E) + u * Math.cos(E), 0.56, 5.22 * Math.cos(E) - u * Math.sin(E), 0.52, 0.03, 0.145, nt.cyan, 0.012, [0, E, 0], "lit");
    }
    for (let p = -4.75; p < 5; p += 0.5) for (let E = -4.75; E < 5; E += 0.5) Math.abs(p) + Math.abs(E) < 6.92 && a(p, 0.664, E, nt.blue);
    let A = new yi();
    for (let [p, E] of [[0.08, 3.94], [2.05, 3.94], [0.59, 0.71], [2.31, 0.71], [-1.49, -4.19], [-0.5, -0.58], [-2.29, -0.58]].entries()) A[p ? "lineTo" : "moveTo"](...E);
    A.closePath();
    let l = new Hi(A, { depth: 0.17, bevelThickness: 0.065, bevelSize: 0.058, bevelSegments: 2 });
    s(l, 0, 0.79, 0, nt.gold, [-me]), s(l, 0, 0.965, 0, nt.yellow, [-me], "plastic", [1, 1, 0.27]);
    let c = A.getPoints(), h = cn.triangulateShape(c, []).map((p) => new zi(...p.map((E) => new D(c[E].x, c[E].y, 0))));
    for (let p = -2; p < 2; p += 0.42) for (let E = -3.6; E < 3.8; E += 0.42) [[-0.16, 0], [0.16, 0], [0, -0.16], [0, 0.16]].every(([M, g]) => h.some((m) => m.containsPoint(new D(p + M, -E + g, 0)))) && a(p, 1.018, E, nt.gold, 0.81);
  }
  function IU(n, t, e) {
    let { section: i, box: s, plate: a } = n;
    i(e > 0 ? "East stand" : "West stand"), t.shadow(18.4 * e, 0.024, 0, 11, 19), s(18.5 * e, 0.19, 0, 7, 0.4, 14, nt.white);
    for (let o = 0; o < 7; o++) {
      let r = (15.5 + o) * e, A = (o + 1) * 0.57;
      for (let l of [-6, 6]) s(r, (A - 0.28) * 0.5, l, 1, A - 0.28, 2, nt.white);
      s(r, A * 0.5, 0, 1, A, 10, o % 2 ? nt.dark : nt.blue), a(r, A - 0.08, 0, 1, 0.39, 10, o % 2 ? nt.dark : nt.blue);
      for (let l of [-6, 6]) {
        for (let c = 0; c < 2; c++) a(r + e * (c - 0.5) * 0.5, A - 0.285 * (1 - c) - 0.1425, l, 0.5, 0.285, 2, nt.white);
        s(r - e * 0.5, A - 0.09, l, 0.05, 0.115, 1.66, nt.ice, 0.015);
      }
    }
    for (let o of [-6.88, 6.88]) {
      for (let r = 0; r <= 7; r++) {
        let A = r * 0.57;
        s((15 + r) * e, 0.72 + A, o, 0.15, 1.42, 0.15, nt.orange), s((15 + r) * e, A + 0.24, o, 0.28, 0.47, 0.27, nt.mango);
      }
      for (let r of [0.81, 1.46]) s(18.5 * e, 1.995 + r, o, 8.17, 0.15, 0.18, nt.orange, 0.04, [0, 0, e * 0.518]);
    }
    for (let o = -3; o <= 3; o++) s(22 * e, 4.69, o * 1.79, 0.15, 1.45, 0.15, nt.orange);
    for (let o of [4.81, 5.43]) s(22 * e, o, 0, 0.19, 0.19, 13.92, nt.orange);
    for (let o of [-5.8, -3, 0, 3, 5.8]) s(22.01 * e, 1.95, o, 0.31, 3.9, 0.38, nt.blue);
    for (let o of [-7, 7]) for (let r = 0; r < 3; r++) s(e * (19.2 + r * 0.69), 1.22, o, 0.47, 1.5, 0.12, r % 2 ? nt.ice : nt.blue, 0.03, [0, 0, -e * 0.32]);
  }
  function dU(n, t, e, i, s) {
    let { box: a, plate: o, cylinder: r, section: A, stud: l } = n;
    A("Corner gardens"), t.shadow(e, 0.04, i, 9.5, 9.5), a(e, 0.27, i, 6, 0.53, 6, 15919577), o(e, 0.6, i, 5, 0.21, 5, 4562711);
    for (let h of [-1, 1]) {
      o(e + h * 2.75, 0.59, i, 0.5, 0.24, 6, nt.white), o(e, 0.59, i + h * 2.75, 5, 0.24, 0.5, nt.white);
      for (let p of [-1, 1]) {
        let E = e + h * 2.67, u = i + p * 2.67;
        a(E, 0.87, u, 0.68, 0.42, 0.68, nt.orange), a(E, 1.33, u, 0.52, 0.65, 0.52, 16776363, 0.05, [], "lit"), a(E, 1.71, u, 0.65, 0.14, 0.65, nt.mango), t.glow(E, 1.33, u, 2.6, 16757265, 0.55);
      }
    }
    let c = i > 0 ? 0 : 0.65;
    a(e, 2.53, i, 1.08, 4.5 + c, 1.08, 8601886, 0.055);
    for (let h of [-1, 1]) a(e + h * 0.87, 3.22 + c, i, 0.63, 2, 0.63, 10375713, 0.04, [0, 0, -h * 0.68]), a(e + h * 0.54, 1.04, i, 0.53, 0.71, 0.96, 11166759);
    for (let [h, p, E, u, M, g, m] of [[0, 5.45, 0, 4, 3, 4, 3581206], [1.7, 4.68, 0.06, 2, 2, 2.5, 6143243], [-1.55, 5.03, -0.51, 2, 2.5, 2.5, 8574481], [-0.71, 4.73, 1.41, 2.5, 2.5, 2, 4700686], [0.62, 6.05, 1.28, 2, 1.5, 2, 7525901], [0.28, 7.19, -0.09, 2.5, 1.5, 2.5, 9625363]]) {
      o(e + h, p + c, i + E, u, M, g, m);
      for (let d = 0.25; d < u; d += 0.5) for (let I = 0.25; I < M; I += 0.5) l(e + h + d - u / 2, p + c + I - M / 2, i + E + g / 2, m, 0.9, true);
    }
    for (let h = 0; h < 12; h++) {
      let p = h * si / 6 + 0.09, E = e + 2 * Math.cos(p), u = i + 2 * Math.sin(p);
      h % 3 === 0 && o(E, 1, u, 0.98, 0.65, 0.99, 7720716);
      let M = 1.25 + s() * 0.48;
      r(E, (M + 0.68) / 2, u, 0.058, M - 0.68, 1275432, [], 6);
      for (let g = 0; g < 5; g++) a(E + Math.sin(g * 1.257) * 0.21, M, u + Math.cos(g * 1.257) * 0.21, 0.245, 0.19, 0.245, [nt.pink, 16769543, nt.white, 16725813][h % 4], 0.045);
      r(E, M + 0.075, u, 0.14, 0.19, 16758537, [], 10);
    }
  }
  function RU(n, t, e, i) {
    let { box: s, section: a } = n;
    a("Jump tiles"), t.shadow(e, 0.021, i, 5.65, 5.65), s(e, 0.21, i, 3.75, 0.43, 3.75, nt.orange, 0.1), s(e, 0.45, i, 3.56, 0.17, 3.56, nt.navy, 0.08), s(e, 0.56, i, 3.4, 0.1, 3.4, nt.mint, 0.043, [], "lit"), s(e, 0.61, i, 3.11, 0.13, 3.11, 1130915);
    for (let o of [-0.322, 0.53]) for (let r of [-1, 1]) s(e + r * 0.44, 0.7, i + o, 1.28, 0.11, 0.34, nt.cyan, 0.046, [0, -r * 0.61, 0], "lit");
    t.glow(e, 0.8, i, 4.25, 51455, 0.46);
  }
  function UU(n, t) {
    let { plate: e, box: i, section: s, stud: a } = n;
    s("Portal");
    let o = 17.65;
    for (let r of [-1, 1]) {
      t.shadow(3.12 * r, 0.09, o, 3.9, 3.9), e(r * 3.1, 0.24, o, 1.95, 0.5, 2, nt.white);
      for (let A = 0; A < 7; A++) {
        let l = r * (3.1 - Math.max(0, A - 4) * 0.4);
        i(l, 0.736 + A * 0.495, o, 1.26, 0.49, 1.49, A % 3 ? nt.orange : 16746752);
        for (let c = -1; c <= 1; c++) a(l + c * 0.39, 0.736 + A * 0.495, o + 0.75, nt.orange, 0.7, true);
      }
      i(r * 2.48, 1.78, o, 0.155, 2.54, 0.46, 16776311, 0.04, [], "lit"), i(r * 2.1, 3.41, o, 0.15, 1.22, 0.46, 16776311, 0.03, [0, 0, r * 0.74], "lit");
      for (let A of [-1, 1]) i(3.1 * r, 1.95, o + A * 0.75, 0.235, 2.35, 0.065, 16764164), i(3.1 * r, 1.98, o + A * 0.79, 0.129, 2.08, 0.046, 16776821, 0.012, [], "lit");
    }
    e(0, 4.21, o, 5.5, 0.5, 1.5, nt.orange), e(0, 4.7, o, 4.5, 0.5, 1.5, 16749056), i(0, 3.945, o, 3.61, 0.18, 0.5, 16772420, 0.03, [], "lit");
    for (let r of [-1, 1]) i(0, 4.35, o + r * 0.751, 3.4, 0.19, 0.045, 16772980, 0.018, [], "lit");
  }
  function xl(n, t = lg(n)) {
    let e = new ke(), i = Ji(e), s = Ps(51);
    e.name = "BrainrotCrash", MU(i, s), SU(i, t);
    for (let l of [-1, 1]) {
      IU(i, t, l);
      for (let c of [-1, 1]) dU(i, t, l * 19.5, c * 13.35, s), RU(i, t, l * 11.5, c * 9.1);
    }
    let a = new ke();
    a.name = "Portal";
    let o = Ji(a);
    UU(o, t), o.finish();
    let r = rg(i, t);
    i.finish();
    let A = ag(e, t);
    return e.add(r, a), n.add(e), { root: e, crown: r, update(l, c, h) {
      A(l, c, h), r.position.y = 6.15 + 0.17 * Math.sin(l * 1.82), r.rotation.set(0.015, 0.225 * Math.sin(l * 0.85), -0.11 + 0.07 * Math.sin(l * 1.03)), t.update(l);
    } };
  }
  var { sin: ne, cos: Bi, PI: Pe, abs: wl, max: rp, min: Ap } = Math, hg = (n) => rp(0, Ap(1, n)), op = (n) => 0.5 - 0.5 * Bi(Pe * hg(n));
  var Fl = () => {
  };
  function pg() {
    let n = new Gs(), t = new we(40, 16 / 9, 0.045, 240), e = new Fs(16772607, 14394858, 1.84), i = new $i(16774367, 2.22), s = new $i(9813503, 2.31);
    i.position.set(-7, 11, 6), s.position.set(2, 5, -6), n.add(e, i, s);
    let a = xl(n, { shadow: Fl, glow: Fl, beam: Fl, update: Fl }), o = a.root.children.filter((W) => W.name.startsWith("Letters")), r = zt(n), A = dn(r, "owner"), l = dn(r, "mouse"), c = Array.from({ length: 19 }, () => dn(r, "bacon")), h = new ui(0.5, 0.5, 0.012, 24), p = Array.from({ length: 21 }, () => bt(r, 0, 0, 0, 1, 1, 1, 3811418, h)), E = zt(r, 80, 0, 0), u = [];
    for (let W = 0; W <= 6; W++) {
      let b = zt(E, 0, 0, W * 4), X = W === 0 ? 6 : 2.1;
      bt(b, 0, -0.42, 0, X, 0.84, X, 8444723), bt(b, 0, -1.13, 0, X - 0.12, 0.74, X - 0.12, 9979173), bt(b, 0, -2, 0, X * 0.59, 1, X * 0.59, 8467793);
      for (let J = -X / 2 + 0.26; J < X / 2; J += 0.51) for (let _ = -X / 2 + 0.26; _ < X / 2; _ += 0.51) bt(b, J, 0.02, _, 0.28, 5, 0.28, 9366329, h);
      u.push(b);
    }
    let M = zt(r);
    for (let W = 0; W < 62; W++) {
      let b = W * 2.4, X = 40 + W % 7 * 3;
      bt(M, Bi(b) * X, 11 * ne(27 * b) - 2, ne(b) * X, 7 + W % 10, 1 + W % 4, 4, 16774395);
    }
    let g = zt(E, 0, 1.9, 25.65);
    for (let W = 0; W < 3; W++) bt(g, 0, 0, W * 0.025, 1.7 + W * 0.27, 2.6 + W * 0.39, 0.35, W === 0 ? 16775679 : W === 1 ? 14981119 : 7808767, new ve(1, 0.075, 6, 48), true);
    Ie(g, 0, 0, 0.1, 3.38, 5.2, 0.14, 14722047, true);
    let m = bt(r, 0, 0.87, 0, 1, 1, 1, 12883711, new ve(1, 0.042, 6, 72), true);
    m.rotation.x = Pe / 2;
    let d = zt(r);
    for (let W = 0; W < 14; W++) Ti(d, [ne(W * 4) * 1.6, W * 1.7, 0], [ne((W + 1) * 4) * 1.6, W * 1.7 + 1.7, 0], 0.34, 16571647, false, true);
    let I = zt(r, 1.48, 3.23, -13.29);
    bt(I, 0, 0.06, 0, 1, 12, 1, 2564676, h);
    let S = bt(I, 0, 0.21, 0, 0.81, 18, 0.81, 16716335, h, true), C = pr(r), Q = zt(r);
    bt(Q, 0, 0, 0, 0.39, 0.67, 0.095, 6773429), bt(Q, 0, 0, -0.05, 0.34, 0.59, 0.02, 7925247, void 0, true), Ie(Q, 0.1, 0.22, 0.044, 0.094, 0.094, 0.04, 4604008), bt(Q, 0, 0, -0.067, 0.3, 0.5, 8e-3, 1974603, void 0, true);
    for (let W = 0; W < 4; W++) bt(Q, W % 2 ? 0.034 : -0.034, 0.179 - 0.11 * W, -0.076, 0.195, 0.07, 0.012, W % 2 ? 3578367 : 15395583, void 0, true);
    let B = zt(r, 70, 0, 0);
    bt(B, 0, -0.26, 0, 10, 0.52, 6, 2366532), bt(B, 0, 1.5, -2, 10, 5, 0.25, 1184563);
    for (let W = -5; W <= 5; W++) bt(B, W * 1.12, 2.3, -1.85, 0.06, 4.6, 0.08, W % 3 === 0 ? 8005874 : 3486568, void 0, true);
    let q = Array.from({ length: 150 }, (W, b) => bt(r, 0, 0, 0, 1, 1, 1, [16724602, 6553598, 9462271, 16763922, 16776651][b % 5], void 0, true)), U = zt(r), R = Array.from({ length: 28 }, () => pr(U)), k = bt(U, 0, 0, 0, 36, 1.42, 2, 13302527), y = Array.from({ length: 25 }, (W, b) => bt(U, b % 5 * 2 - 4, 1, 2 * Math.floor(b / 5) - 4, 1.95, 0.72, 1.95, b % 2 ? 16596038 : 1305257)), V = zt(r);
    for (let W = 0; W < 12; W++) bt(V, 2.33 * ne(W * Pe / 6), 2, 2.33 * Bi(W * Pe / 6), 0.18, 4, 0.18, 16756224);
    for (let W of [0, 4]) bt(V, 0, W, 0, 5, 25, 5, 16767547, h);
    let w = new Gt();
    n.background = w, n.fog = new Bs(w, 33, 103);
    let T = new D();
    function N(W) {
      let b = (v, P) => hg((W - v) / (P - v)), X = (v, P) => op(b(v, P)), J = (v, P) => W >= v && W < P, _ = J(7, 29), H = W >= 153, Rt = J(120, 145), ct = _ ? 1 : W < 5.4 ? 0 : W < 79 ? 2 : W < 142 ? 3 : H ? 5 : 4;
      w.setHex([5556991, 16756619, 5650106, 12592470, 4208301, 853795][ct]), e.color.setHex([16775423, 16773102, 14995455, 16755647, 16768255, 9145855][ct]), s.color.setHex(ct === 3 ? 16725558 : 11896831), i.intensity = H ? 1.05 : 2.25, A.body.rotation.x = 0, g.visible = false, u.forEach((v) => {
        v.position.y = v.rotation.z = 0;
      }), a.root.visible = !_ && !H, a.update(W), a.crown.position.y += 3.5 * X(37, 39) - 15.5 * X(79.2, 81), a.crown.rotation.z -= 2 * X(79.2, 81), a.crown.visible = W < 81;
      for (let v of A.swords) v.visible = !J(39, 85) && !J(138, 153);
      for (let v of a.root.children) v.name.startsWith("Portal") && (v.visible = W < 85 || W >= 100);
      for (let v of o) v.visible = W < 80.35 || W >= 145, v.position.y = W >= 145 ? 0 : 4 * X(79.8, 80.5);
      M.visible = !H, M.position.set(_ ? 80 : 0, _ ? -9 : 0, W * 0.04), E.visible = _, B.visible = H, A.g.visible = l.g.visible = Q.visible = C.visible = false, d.visible = J(30.6, 31.4), m.visible = J(31.25, 32.6), m.scale.setScalar(0.4 + 18 * b(31.25, 32.6)), I.visible = J(39, 100), S.position.y = 0.21 - 0.118 * X(78.84, 79.1), l.glasses.visible = J(145, 153), l.spoon.visible = J(122, 141), U.visible = J(100, 120), k.visible = J(104, 108), V.visible = J(116, 121.4), V.position.set(0, 0.88 + 9 * X(120, 121.4), 0);
      for (let v of p) v.visible = false;
      for (let v of q) v.visible = false;
      function mt(v, P, gt, yt, f, tt, st = 38, x = 0) {
        t.position.set(v, P, gt), t.lookAt(T.set(yt, f, tt)), t.rotateZ(x), t.fov = st, t.updateProjectionMatrix(), t.updateMatrixWorld();
      }
      function O(v, P, gt, yt, f = 0, tt = 1, st = false, x = false, L = v === A ? 0 : 1) {
        let ot = v.g;
        ot.visible = true, ot.position.set(P, gt, yt), ot.rotation.set(0, f, 0), ot.scale.setScalar(tt), v.animate(W + L * 0.37, st, x);
        let rt = p[L];
        rt.visible = true, rt.position.set(P, gt + 0.012, yt), rt.scale.set(1.43 * tt, 1, 0.84 * tt);
      }
      function lt(v, P, gt, yt, f, tt = q.length) {
        for (let st = 0; st < tt; st++) {
          let x = q[st], L = st * 2.4, ot = yt * f * (0.4 + st % 7 * 0.1);
          x.visible = true, x.position.set(v + ne(L) * ot, P + ot * (0.33 + Bi(st * 51)) - 0.65 * yt * ot, gt + Bi(L) * ot), x.rotation.set(L, yt * 5, L + 4 * yt), x.scale.set(0.14, 0.48, 0.14).multiplyScalar(1 - yt * 0.8);
        }
      }
      let Ct = W < 6.2 || J(29, 45) || J(79, 153);
      if (c.forEach((v, P) => {
        if (v.g.visible = false, !Ct) return;
        let gt = 6 + P % 4 * 1.94, yt = P * 2.4 + W * 0.32, f = ne(yt) * gt, tt = Bi(yt) * gt * 0.71 + 1.7, st = true, x = 0, L = yt + Pe * 0.5;
        if (J(29, 45) || J(79, 100) || W >= 120) {
          if (yt = P * 2.4 + 1.6, f = ne(yt) * gt, tt = Bi(yt) * gt * 0.91, W >= 120 && Math.abs(f) < 4 && tt > 0) return;
          st = false, L = Math.atan2(-f, -tt), x = W > 145 ? wl(ne(W * 6 + P)) * 1.1 : 0;
        }
        J(104, 108) && (f = (P % 9 - 4) * 2.4, tt = P < 9 ? 1 : 5, L = Pe, x = rp(0, 1 - ((tt - (W - 106) * 6) / 3) ** 2) * 2.6, st = false), J(108, 112) && (f = (P % 9 - 4) * 2.4, tt = (P < 9 ? 3 : 7) - Ap(2, W - 108) * 2, L = Pe, st = W < 110);
        let ot = He(f, tt) ?? 0.1;
        O(v, f, ot + x, tt, L, 0.95, st, false, P + 2), p[P + 2].position.y = ot + 0.017;
      }), W < 7) {
        let v = X(0, 4.65);
        mt(15 * (1 - v), 22 - 18 * v, 39 - 26 * v, 0, 3.4, -3, 45 - 6 * v, -0.046 * (1 - v)), W > 5.1 && mt(5, 3.4, 9, 0, 2, -1, 39, 0.07);
      } else if (W < 18) {
        let v = -2.2 + 2.65 * X(7, 10);
        O(A, 80, 0.06, v, 0, 1, W < 9.95);
        let P = X(7.5, 10.8);
        mt(81.92 - 1.63 * P, 0.42 + 2.13 * P, v + 2.47 + P, 80, 0.5 + 1.8 * P, v, 36), A.arms[0].rotation.x = -1.33 * X(10.61, 11.45), A.head.rotation.x = 0.31 * X(10.7, 11.55), A.head.rotation.y = -0.33 * X(10.7, 11.55), W >= 12 && W < 15 && mt(79.19, 2.65, v + 1.09, 79.19, 1.74, v + 0.75, 30, -0.18), W >= 15 && (mt(80, 2.31, v + 1.92 - 0.49 * X(15, 15.32), 80, 2.29, v, 38), A.head.rotation.set(0, 0, 0));
      } else if (W < 29) {
        let v = Ap(6, (W - 18) * 0.84), P = 4 * v, gt = 1.53 * wl(ne(Pe * v));
        O(A, 80, 0.08 + gt, P, 0, 1, v < 6), u.forEach((f, tt) => {
          f.position.y = -12 * op((v - tt - 0.4) * 0.75), f.rotation.z = 0.13 * f.position.y;
        }), p[0].position.y = 0.068, mt(89, 4.53, P + 2.5, 80, 1.2, P + 1.45, 44, -0.075), W > 21.6 && mt(82.2, 2.8 + gt, P - 4, 80, 1.78 + gt, P + 1.7, 49, 0.08), W > 24.2 && mt(84.8, 1.47, 26.1, 80, 1.77, 24, 48, -0.1);
        let yt = X(25.1, 26.48);
        A.arms.forEach((f, tt) => {
          f.rotation.x = -1.62 * yt, f.rotation.z = (tt ? 1 : -1) * ne(Pe * yt) * 1.17;
        }), g.visible = W > 25.82, g.scale.x = 0.018 + 0.98 * X(25.82, 26.97), g.rotation.z = ne(W * 3) * 0.12, W > 26.4 && (mt(80, 2.6, 16 + 6 * X(26.4, 28.8), 80, 1.8, 25.6, 47), A.g.position.z += 3 * X(27, 28.61), A.g.position.y += ne(Pe * X(27, 28.61)));
      } else if (W < 39) {
        let v = X(31.38, 36.7) * Pe * 2 + 0.26, P = X(36, 39), gt = 0.82 + 22 * (1 - X(29.4, 31.32));
        O(A, 0, gt, 0, 0, 1 + 0.72 * P), A.body.rotation.x = 0.75 * (1 - X(31.65, 33.25)), A.legs[0].rotation.x = -0.92 * (1 - X(31.65, 33.25)), p[0].position.y = 0.83, W < 31.32 ? mt(3, 2, 10, 0, gt + 1.2, 0, 44, 0.13) : mt(ne(v) * (6 + P * 3), 2.53 + 0.92 * Bi(v) + P * 2, Bi(v) * (6 + P * 3), 0, 2.55 + P, 0, 43), W > 31.24 && W < 32.6 && lt(0, 0.88, 0, b(31.24, 32.6), 9);
      } else if (W < 79) {
        if (O(A, -1.26, 1.61, -14.94, 0.15, 1.53), A.head.rotation.y = 0.28 * ne(W * 2), A.arms[1].rotation.x = -1 + 0.41 * ne(W * 4), mt(2.6 - 4 * X(39, 46), 5.39, -4.39 - 2 * X(39, 46), -0.7, 4.55, -14.6, 36), J(46, 50)) {
          let P = X(46, 46.85);
          mt(0, 4, -6, 16 * P, 4 - 2 * P, -14 + 2 * P, 40 - 23 * P), W >= 47 && mt(11, 1.4, -8, 18.4, 1.33, -12.6, 32);
        }
        if (J(50, 55.6) && (mt(-2.3, 5.32, -9.18, -0.5, 5.14, -14.5, 30), J(51.42, 51.91) && O(l, 1.1, 3.51, -15.04, 0, 1.16)), W >= 53 && W < 55.6 && mt(5, 7, -2, 0, 4, -14, 37, 0.06 * ne(W * 26)), J(55.6, 58) && mt(-0.8, 5.1, -10.92, -1.26, 5.12, -15, 32), W >= 58) {
          let P = X(63.45, 65.44), gt = X(78.05, 79), yt = 0.38, f = 0.35 + 1.13 * gt, tt = 3.26 + 0.29 * gt + ne(Pe * gt) * 1.32;
          O(l, f, tt, -13.3, -0.64 * X(65.5, 66.7) + 0.64 * X(67, 68), yt), l.eyes.forEach((st) => st.scale.y = 1 - 0.96 * rp(0, 1 - wl(W - 61.53) * 9)), mt(0.35 + P * 1.2, 4.01 + P * 1.15, -12.31 + P * 5.13, -0.32 * P + 0.35 * (1 - P), 4.01 + P * 0.51, -13.31, 36), (J(65.5, 67.7) || J(69.2, 71.85)) && (mt(1.14, 4.67, -10.87, -1.12, 5.03, -14.97, 31), A.head.rotation.y = 0.59, A.head.rotation.x = 0.25), (J(67.7, 69.2) || J(71.85, 73.45) || J(76, 79)) && mt(0.09, 4.15, -11.53, 0.35 + 1.1 * gt, 3.89 + 1.19 * ne(Pe * gt), -13.3, 36 + 24 * gt), J(73.45, 76) && (O(A, 7, 0.08, 18.41, 0), O(l, 8.48, 0.09, 18.4, 0, 0.48), mt(12, 5.7, 25.6, 7, 0.5, 18, 39, 0.02));
        }
      } else if (W < 100) {
        let v = X(90.2, 94.45);
        O(A, -2, 1.61, -14.91, 0.5, 1.4), O(l, 1.48 - 1.48 * v, 3.54 - 2.71 * v, -13.29 + 13.29 * v, 0, 0.38 + 5.25 * v), mt(3 + ne(W * 43) * 0.16, 6, 13 + 6 * X(79, 83), 0, 6, -13, 39, 0.1 * ne(14 * W) * (1 - X(79, 82))), W < 81.9 && lt(0, 10, -12.3, b(79, 81.9), 17), W >= 85 && mt(0.14, 4.7, 14 + 10 * v, 0, 3 + 5.1 * v, 0, 49, -0.05), W >= 95 && mt(1, 10.8, 17 - 2.2 * X(95, 99), 0, 11, 0, 41);
      } else if (W < 120) {
        let v = Math.floor((W - 100) / 4), P = W % 4 / 4;
        if (O(l, 0, 2, -12, v === 2 && P < 0.5 ? Pe : 0, 2.7), R.forEach((gt, yt) => {
          gt.visible = v === 0, gt.position.set(ne(yt * 67) * 10, 14 * (1 - (P * 2 + yt / 28) % 1), Bi(yt * 53) * 8), gt.rotation.y = yt + W * 3;
        }), k.position.set(0, 0.97, (W - 106) * 6), y.forEach((gt, yt) => {
          gt.visible = v === 3, gt.position.y = 1 - yt % 2 * 4 * op(3 * P - 1);
        }), v === 3) for (let gt = 0; gt < 5; gt++) O(c[gt], gt * 2 - 4, 1.42 + wl(ne(8 * W)) * 0.88, gt % 2 ? 2 : 0, 0, 1, true, false, gt + 2);
        v === 4 && O(A, 0, 1.14, 0), mt(9 - P * 9, 8 + 3 * P, 16, 0, 2, 0, 46), v === 1 && mt(13, 4.55, 9, 0, 1, 0, 40), v === 3 && mt(6, 15, 5, 0, 0, 0, 50), v === 4 && mt(5 - P * 6, 3.55, 9, 0, 2.67, 0, 38);
      } else if (Rt) {
        let v = X(123.3, 124.4), P = 3.45 - 2.08 * v, gt = X(138, 140.22);
        O(A, -P * X(120, 121.8), 0.85, 0, Pe / 2), O(l, P, 0.85, 0, -Pe / 2, 1.12 - 0.66 * X(140, 142.8));
        let yt = J(123.58, 128);
        A.arms.forEach((tt, st) => {
          tt.rotation.x = yt ? -0.76 + ne(7 * W + st) * 1.14 : st === 0 ? -0.97 * gt : 0;
        }), l.arms[1].rotation.x = yt ? ne(W * 7) * 1.3 : -0.18;
        let f = X(127.52, 128.03);
        l.spoon.rotation.x = (yt ? 0.6 : 1.04) - 1.14 * f, l.spoon.rotation.z = (yt ? -0.46 : -0.18) + f * 1.37, l.spoon.rotation.y = 1.03, W > 128 && (l.head.rotation.z += 0.21 * ne((W - 128) * 2.2), l.head.rotation.x = 0.19 * X(136.6, 137.4), A.head.rotation.y = 0.14 * ne(5 * W) * (1 - gt), A.head.rotation.x = 0.34 * X(139.5, 141)), yt && W > 124.2 && W % 1 < 0.48 && lt(0, 2.53, 0, W % 1 * 2, 3.83, 48), mt(0, 3.3, 12 - 5 * v, 0, 2.48, 0, 42, yt ? 0.11 * ne(W * 7) : 0), J(122, 123.58) && mt(1.73, 2.25, 4.31, 2.66, 2.36, 0, 44, -0.19), J(125, 128) && mt(0.3, 1.35, 4 + 0.51 * ne(W * 7), 0, 2.37, 0, 47, 0.22 * ne(W * 6)), (J(128, 130) || J(132, 136.9)) && mt(-1.87, 3.02, 2.18, 1.31, 2.98, 0, 35), (J(130, 132) || W > 142) && mt(1, 3.04, 1.86, -1.34, 3.11, 0, 38), C.visible = W > 138, C.position.set(-0.8 + 1.72 * gt, 2.03 - 0.59 * X(140, 142), 0.52), C.rotation.z = 0.13 * ne(5 * W);
      } else if (W < 153) {
        O(A, -1.79, 1.61, -14.86, 0, 1.58, false, true), O(l, 1.32, 3.31, -13.73, 0, 0.96, false, true);
        let v = X(145, 152.65);
        mt(2 * ne(W * 2), 5 + 11 * v, -4 + 33 * v, 0, 4.6, -13, 40), q.forEach((P, gt) => {
          let yt = (W * 0.67 + Math.floor(gt / 30) * 0.41) % 1, f = gt * 2.4, tt = 6 * yt;
          P.visible = true, P.position.set(9 * (Math.floor(gt / 30) - 2) + tt * ne(f), 13 + 5 * Bi(Math.floor(gt / 30) * 2) + tt * Bi(f) - 2 * yt * yt, -10 + ne(gt) * tt), P.scale.set(0.15, 0.49, 0.12), P.rotation.z = -f;
        });
      } else {
        let v = X(162, 164.2);
        O(l, 70, 0, 0, -Pe * 0.68 * (1 - v), 1), Q.visible = true, Q.position.set(69.46, 0.98 + 0.16 * ne(W * 2), -0.31 + 0.41 * v), Q.rotation.set(0.23, -0.63 + 0.35 * v, 0.07 * ne(6 * W)), l.arms[1].rotation.x = -1.19 + 0.19 * ne(W * 2), l.arms[0].rotation.x = -0.78 + 0.17 * Bi(3 * W), l.head.rotation.y = 0.15 * ne(3 * W) * (1 - v), mt(66.47 + 3.53 * v, 1.93, 2.71 - 0.06 * v, 69.61 + 0.39 * v, 1.44 + 0.56 * v, 0, 41), J(157.35, 159.95) && mt(69.94, 1.2, -1.48, 69.46, 0.98 + 0.16 * ne(W * 2), -0.31, 41, -0.07);
      }
      return { scene: n, camera: t, mode: ct };
    }
    return N;
  }
  var CU = [[4.8, 6.4, 2, "А где ноль?"], [10, 12, 0, "Так… Который час?"], [12.32, 14.85, 0, "Я уже на 17 минут опоздал?!"], [15.23, 16.55, 0, "БЛЯ."], [39.43, 41.7, 0, "Ну что, соскучились?"], [42.1, 45.9, 0, "Сегодня я приготовил для вас кое-что особенное…"], [46.12, 48.32, 3, "[ тихий топот ]"], [50, 51.56, 0, "Мне показалось?"], [55.64, 57.87, 0, "Я никого не приглашал…"], [62.1, 63.68, 1, "…привет."], [65.62, 67.54, 0, "Ты кто вообще?"], [67.79, 69.06, 1, "Мышь."], [69.31, 71.75, 0, "Я вижу. Ты как сюда попал?"], [71.96, 73.34, 1, "Пешком."], [74.1, 75.65, 0, "…"], [76.11, 77.95, 1, "Сыр есть?"], [78.32, 79.33, 0, "СТОЙ!"], [81.28, 83.87, 0, "Эй! Верни мне пульт!"], [95.31, 98.34, 1, "Теперь моя очередь."], [120.38, 122.48, 0, "Всё, мышь. Доигрался."], [122.62, 124.13, 0, "Это… ложка?!"], [128.14, 129.91, 1, "Слушай…"], [130.14, 131.84, 0, "ЧТО?!"], [132.35, 136.59, 1, "Я вообще-то просто хотел сыр."], [139.05, 140.53, 0, "Держи."], [140.69, 141.92, 1, "Спасибо."], [142.16, 144.96, 0, "Господи… Ладно, оставайся."], [145.58, 148.17, 0, "Ну что, Беконы? Начинаем!"], [154, 155.87, 4, "Получилось?"], [156.08, 157.25, 1, "Да."], [157.57, 159.64, 4, "Он ничего не подозревает?"], [159.98, 162.68, 1, "Он даже дал мне сыр."]], kU = (n, t, e) => n >= t && n < e, Tl = (n) => Math.min(1, Math.max(0, n));
  function Eg(n, t, e = "GLITCH") {
    let i = n, s = i.canvas.width, a = i.canvas.height;
    i.clearRect(0, 0, s, a), i.save(), i.scale(s / 1280, a / 720);
    let o = (c, h = 1, p = 0, E = 0, u = 1280, M = 720) => {
      i.globalAlpha = Tl(h), i.fillStyle = c, i.fillRect(p, E, u, M), i.globalAlpha = 1;
    };
    function r(c, h, p = 43, E = "#fff", u = 640, M = 1, g = true) {
      i.save(), i.textAlign = "center", i.textBaseline = "middle", i.font = p + 'px Russo, "Russo One", "DejaVu Sans",sans-serif', i.fillStyle = E, i.lineJoin = "round", i.lineWidth = p * 0.153, i.strokeStyle = "#0c0821", i.globalAlpha = Tl(M), g && i.strokeText(c, u, h, 1160), i.fillText(c, u, h, 1160), i.restore();
    }
    let A = (c, h) => kU(t, c, h);
    if (A(5.35, 7.3) && o("#05071c", Math.min((t - 5.35) * 1.73, (7.3 - t) * 3.34)), (A(16.56, 18) || A(28.7, 29) || A(152, 154) || t >= 165.7) && o("#03020c", t >= 165.7 ? 1 : A(152, 154) ? Math.min((t - 152) * 2, (154 - t) * 2) : 1), (A(27.9, 28.7) || A(31.21, 31.54) || A(78.96, 79.37) || A(124.25, 124.48)) && o("#fffaff", t < 29 ? (t - 27.9) * 1.5 : t < 32 ? (31.54 - t) * 3 : t < 80 ? (79.37 - t) * 2.5 : (124.48 - t) * 4), A(53, 55.5) || A(79.35, 83.2)) for (let c = 0; c < 12; c++) o(c % 2 ? "#1eefff" : "#ff1235", 0.24, 560 + 780 * Math.sin(c * 6 + t * 43), 360 + 300 * Math.sin(c * 6.7 + t * 15), 480, c % 4 * 5);
    if ((A(53, 55.5) || A(81.06, 85)) && o("#0a0316", 0.55), A(0, 6.3) && (r("ADMIN ABUSE", 105, 27, "#ffe24e"), r("00:0" + Math.max(1, 5 - Math.floor(t)), 174, 91, t < 4 ? "#fff" : "#ff2049")), A(12, 15) && (o("#0b0b20", 0.96, 255, 227, 770, 252), o("#fa2b54", 1, 255, 227, 10, 252), r("ADMIN ABUSE", 294, 38, "#e4eaff"), r("STARTED   00:17   AGO", 390, 60, "#ff3153")), A(34, 38.8)) {
      let c = Math.min((t - 34) * 2, (38.8 - t) * 3);
      r("O W N E R", 432, 25, "#ffca28", 640, c), r(e.toUpperCase(), 503, 74, "#fff", 640, c), r("СОЗДАТЕЛЬ  BRAINROTCRASH", 566, 27, "#a5fcff", 640, c);
    }
    if (A(53, 55.5) && (r("!   UNKNOWN ENTITY   !", 327, 58, "#ff4269"), r("На сервере неизвестное существо", 404, 38)), A(81.06, 85) && (r("OWNER   →   MOUSE", 316, 64, "#ffcb32"), r("Управление шоу передано", 404, 36)), A(84.5, 91.13)) {
      let c = Math.min((t - 84.5) * 2, (91.13 - t) * 1.3), h = Tl((t - 85.65) / 2.85);
      o("#020109", c), i.save(), i.translate(640, 364), i.scale(0.84 + 0.22 * h, 0.84 + 0.22 * h), i.translate(-640, -364);
      let p = i.createRadialGradient(640, 375, 10, 640, 375, 497);
      p.addColorStop(0, "#8335f8"), p.addColorStop(1, "#05011200"), o(p, 0.73 * h * c), r("С Е К Р Е Т Н Ы Й    Г О С Т Ь", 260, 26, "#d9cdff", 640, c * (t - 85) * 2, false), i.shadowColor = "#a660ff", i.shadowBlur = 24, Array.from("ТЕОНИТ").forEach((E, u) => r(E, 388 + 22 * (1 - h), 151, "#fffcff", 640 + (u - 2.5) * (102 + h * 18), c * Tl(h * 2.05 - u * 0.231), false)), i.restore();
    }
    if (A(98.5, 100) && (o("#0a041c", 0.9), r("MOUSE ABUSE", 363, 84, "#ffd32a")), A(100, 120)) {
      let c = Math.floor((t - 100) / 4);
      r("0" + (c + 1) + "   /   05", 95, 25, "#ffe572"), r(["СЫРНЫЙ ДОЖДЬ", "МОЛОЧНОЕ ЦУНАМИ", "МЫШЬ СМОТРИТ", "ХРУПКИЕ ПЛИТЫ", "СПАСИ ВЛАДЕЛЬЦА"][c], 150, 48), r(["Соберите 100 кусочков сыра", "Перепрыгни волну!", "Замри, когда Теонит обернётся", "Уходи с красных плит", "Включите четыре платформы"][c], 605, 35, "#ffffc7");
    }
    A(148.35, 152) && (o("#070123", 0.36), r("BRAINROTCRASH", 267, 85, "#ffcf19"), r("OWNER   ×   ТЕОНИТ", 380, 57), r("LET THE ADMIN ABUSE BEGIN!", 471, 32, "#67f8ff")), t >= 166 && r("ПРОДОЛЖЕНИЕ СЛЕДУЕТ…", 354, 48, "#e7dfff", 640, Math.min((t - 166) * 1.6, (170 - t) * 1.2), false);
    let l = CU.find(([c, h]) => A(c, h));
    if (l) {
      let [, , c, h] = l;
      o("#05041c", 0.72, 0, 553, 1280, 110), r([e, t < 85 ? "???" : "ТЕОНИТ", "БЕКОН", "", "НЕИЗВЕСТНЫЙ КОНТАКТ"][c], 580, 23, ["#ff5f76", "#ffcc42", "#71eaff", "#fff", "#c2aaff"][c]), r(h, 622, 41);
    }
    o("#03020b", 1, 0, 0, 1280, 48), o("#03020b", 1, 0, 672, 1280, 48), i.restore();
  }
  var At = (n) => document.getElementById(n), de = (n) => String(n ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]), lp = '<svg viewBox="0 0 64 64" class="mallet" aria-hidden="true"><g stroke="#321408" stroke-width="3.3" stroke-linejoin="round" transform="rotate(39 32 32)"><rect x="26" y="21" width="12" height="45" rx="4" fill="#89431d"/><path d="M29 32v28" stroke="#ed9851" stroke-width="3"/><rect x="11" y="6" width="42" height="23" rx="6" fill="#ffbd14"/><path d="M14 10H51" stroke="#fff99a" stroke-width="4"/><rect x="7" y="4" width="10" height="27" rx="4" fill="#ffe02c"/><rect x="47" y="4" width="10" height="27" rx="4" fill="#ffde26"/><path d="M22 24H43" stroke="#e48700"/><path d="M11 9v6m40-6v6" stroke="white" stroke-width="2.5"/></g></svg>', yU = '<svg class="verify" viewBox="0 0 24 24" aria-label="Ведущий"><path d="M5 12l5 5 9-11"/></svg>';
  function gr(n) {
    if (n.face) {
      let e = n.face === 1;
      return `<span class="avatar" style="--ava:${e ? "#32caff" : "#ff47b8"}"><svg aria-hidden="true" viewBox="0 0 50 50" style="width:100%;height:100%;stroke:none">
  <path fill="${e ? "#101739" : "#9414ac"}" d="M4 52Q5 37 25 37T46 52Z"/>
  <rect x="10" y="10" width="30" height="30" fill="#ffca1a" rx="7"/>
  <path fill="${e ? "#522622" : "#962358"}" d="M6 25V12L18 5L16 2L33 5L39 3L45 15L42 26L36 17L25 21L27 16L14 20L10 30Z"/>
  <path fill="none" stroke="#221430" stroke-width="3" d="M19 24v3m12-3v3m-11 5q5 5 10 0"/>
  <path fill="#fff" d="M4 19h6v13H4zm36 0h6v13h-6Z"/>
  </svg></span>`;
    }
    let t = String(n.name || "А").split(/ +/).slice(0, 2).map((e) => Array.from(e)[0]).join("").toUpperCase();
    return `<span class="avatar" style="--ava:${n.role === "mouse" ? "#c035ba" : "#007edc"}">${de(t)}${n.photo && /^https:\/\//i.test(n.photo) ? '<img referrerpolicy="no-referrer" alt="" src="' + de(n.photo) + '">' : ""}</span>`;
  }
  document.addEventListener("error", (n) => {
    n.target.matches?.(".avatar img") && n.target.remove();
  }, true);
  var Nl = (n, t, e = "#fff") => `<div class="line">${gr(n)}<b>${de(n.name)}</b>${yU}<span>:</span><strong style="color:${e}">${de(t)}</strong></div>`, gg = `<button id="admin" class="brick gold" title="Панель ведущего" aria-label="Панель ведущего" hidden>${lp}</button>`, mg;
  function Jl(n) {
    let t = At("toast");
    t.hidden = false, t.textContent = n, clearTimeout(mg), mg = setTimeout(() => t.hidden = true, 3100);
  }
  function Zt(n, t) {
    At(n).onclick = t;
  }
  var Be = (n) => At(n).value, Gi = (n) => Number(Be(n)), se = (n, t, e = "blue") => `<button id="${n}" class="brick ${e}">${t}</button>`, ur = (n, t = "", e = 100) => `<input id="${n}" value="${de(t)}" maxlength="${e}" autocomplete="off">`, Rn = (n, t = "duration", e = 3, i = 300) => `<input type="number" id="${t}" min="${e}" max="${i}" value="${n}">`, Ge = (n, t) => `<label class="field"><span>${n}</span>${t}</label>`, _a = (n, t, e = false) => `<label class="toggle"><input type="checkbox" id="${n}" ${e ? "checked" : ""}>${t}</label>`, Un = (n, t, e) => `<select id="${n}">${Object.entries(t).map(([i, s]) => `<option value="${de(i)}" ${i === e ? "selected" : ""}>${de(s)}</option>`).join("")}</select>`, _s = (n) => {
    let t = Math.max(0, Math.ceil(n / 1e3));
    return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
  };
  function ug(n, t, e) {
    let i = document.createElement("button");
    i.id = "openGame", i.className = "brick", i.hidden = true, i.innerHTML = '<kbd>F</kbd><span></span><svg viewBox="0 0 20 20"><path d="m7 4 6 6-6 6"/></svg>', At("feed").insertBefore(i, At("social"));
    let s = document.createElement("dialog");
    s.id = "siteGame", s.setAttribute("aria-labelledby", "siteTitle"), s.innerHTML = '<h2 id="siteTitle"></h2><p></p><button class="brick gold">Вернуться на остров</button>', document.body.append(s);
    let a = s.querySelector("button"), o, r, A = () => {
      let u = t.state;
      return u?.players[t.id] && !u.story && !u.game && !u.poll && !u.fx.bang && !u.fx.collapse && At("gate").hidden && !At("panel").open && !At("community").open && At("flash").hidden;
    }, l = () => !o && n.canUse() && A() && ng(n.pose());
    function c() {
      o && !A() && h();
      let u = l();
      i.hidden = !u, !(!u || u === r) && (r = u, i.querySelector("span").textContent = "Открыть · " + u.title, i.style.setProperty("--a", "#" + u.color.toString(16).padStart(6, "0")));
    }
    function h() {
      if (!o) return;
      let u = o;
      o = null, delete document.body.dataset.site, u.abort(), s.close(), n.block(!At("gate").hidden || At("panel").open || document.body.classList.contains("film") || t.state?.story?.pauseAt != null || document.activeElement?.tagName === "INPUT");
    }
    function p(u, M) {
      At("siteTitle").textContent = u.title, s.querySelector("p").textContent = M, s.showModal(), a.focus();
    }
    async function E() {
      let u = l();
      if (!u) return;
      let M = new AbortController();
      o = M, i.hidden = true, n.block(true), e.sound("arcade"), document.body.dataset.site = "on";
      try {
        let g = window.BrainrotCrash ?? (window.parent !== window && location.origin !== "null" && window.parent.location.origin === location.origin ? window.parent.BrainrotCrash : null);
        if (!g?.openGame) {
          p(u, "Этот режим пока недоступен.");
          return;
        }
        await g.openGame(u.mode, { signal: M.signal }), o === M && h();
      } catch {
        o === M && p(u, "Не удалось открыть режим. Попробуй ещё раз.");
      }
    }
    return i.onclick = E, a.onclick = h, s.oncancel = (u) => {
      u.preventDefault(), h();
    }, window.addEventListener("keydown", (u) => {
      u.code !== "KeyF" || u.repeat || u.altKey || u.ctrlKey || u.metaKey || u.target.matches("input,textarea,select,[contenteditable]") || !l() || (u.preventDefault(), u.stopImmediatePropagation(), E());
    }, true), window.addEventListener("pagehide", h), { update: c, close: h };
  }
  var ls = { disco: ["🪩", "Disco", "Лазеры и танцпол"], volcano: ["🌋", "Volcano", "Извержение и лава"], tsunami: ["🌊", "Tsunami", "Волна через остров"], ufo: ["🛸", "Alien Invasion", "Луч поднимает игроков"], hole: ["⚫", "Black Hole", "Вихрь обломков"], meteors: ["☄️", "Meteor Rain", "Огненный дождь"], storm: ["⚡", "Thunderstorm", "Гроза и молнии"], taco: ["🌮", "Taco Rain", "Ливень из тако"], dino: ["🦖", "Dinosaur", "Гигант на прогулке"], rainbow: ["🌈", "Rainbow", "Радужная арка"], ice: ["❄️", "Ice Age", "Лёд и снег"], galaxy: ["🪐", "Galaxy", "Планеты и звёзды"], zombie: ["🧟", "Zombie", "Нашествие зомби"], fireworks: ["🎆", "Fireworks", "Цветные салюты"], giant: ["👑", "GLITCH × ТЕОНИТ", "Вместе над сценой"], elephant: ["🐘", "Слоник", "Розовый гость на танцполе"], neon: ["🟢", "Неон", "Светящийся гость в костюме"], bang: ["💥", "Big Bang", "Взрыв и сборка арены"], collapse: ["🧱", "LEGO Collapse", "Остров рассыпается"], tornado: ["🌪️", "Tornado", "Воздушный вихрь"], dance: ["🕺", "Dance Party", "Танцуют все"], mystery: ["🎁", "Mystery Box", "Сюрприз над молнией"] }, Cn = { sprint: ["🏁", "Маршрут", "В режиме прогулки пробеги через 4 световых кольца по порядку."], pads: ["🎯", "Цветные углы", "Доберись до подсвеченного батута. Цель меняется каждые 8 секунд."], reaction: ["⚡", "Поймай молнию", "Нажимай только на золотую молнию. Ложный старт отнимает очко."], rhythm: ["🕺", "Танцевальный баттл", "Повторяй стрелки ведущего по порядку. За ошибку серия сбрасывается."], charge: ["🔋", "Заряди сцену", "Нажимайте вместе, чтобы зарядить сцену на 100% и запустить салют."], jump: ["🦘", "Выше волны", "Прыгай на зелёной отметке, когда кольцо дойдёт до тебя."], freeze: ["🚦", "Тише едешь", "Беги от арки к сцене на зелёный. Движение на красный возвращает к старту."], cheese: ["🧀", "Сырный дождь", "Соберите вместе 100 кусочков. Каждый золотой клин даёт 5."], milk: ["🥛", "Молочное цунами", "Перепрыгивай волны кнопкой ↑ или пробелом."], tiles: ["🧱", "Хрупкие плиты", "Встань на зелёную плиту в центре, пока красные не упали!"], rescue: ["🔒", "Спаси владельца", "Активируйте все четыре кольца на батутах."], quiz: ["🧠", "Секрет ведущего", "Выбери один из вариантов ответа до завершения таймера."] }, cs = { Golden: "#ffb500", Diamond: "#69faff", Rainbow: "#ee55ff", Lava: "#ff4607", Frozen: "#90bcff", Radioactive: "#98ff11", Galaxy: "#7c39ff", Blood: "#b80021", Electric: "#009cff", Ghost: "#deeaff", Void: "#231634", Royal: "#bf58ff" }, kn = ["🎁 Подарок", "🍐 Крылатая груша", "🏷 Титул «Легенда»", "👑 Корона", "🎨 Скин «Космос»", "🏆 Значок участника", "✨ Звёздный след", "🕺 Эмоция «Диско»"], Zl = { day: "День", night: "Ночь", sunset: "Закат", moon: "Кровавая луна", space: "Космос", rainbow: "Радуга", storm: "Шторм", heaven: "Небеса" }, Mr = { sky: "day", grass: "#54c82b", stage: "#1255ec", lights: true, beams: true, islands: true, fog: false, gravity: 1, speed: 1, jump: 1 }, hs = [[-11.5, 9.1], [-11.5, -9.1], [11.5, -9.1], [11.5, 9.1]], Sr = ["#ff3b53", "#30c9ff", "#ffcb21", "#44f083"], Mg = ["Красный · слева у входа", "Синий · слева у сцены", "Жёлтый · справа у сцены", "Зелёный · справа у входа"], Ll = [[0, 7], [-7, 2], [0, -7], [7, 2]], cp = ["READY?", "3... 2... 1!", "LET’S GO!", "SURPRISE!"], Ir = { bell: "Звонок", horn: "Сирена", boom: "Взрыв", clap: "Аплодисменты", sproing: "Пружина", arcade: "Автомат", swoop: "Падение" }, $a = { goto: "К игроку", bring: "Ко мне", fly: "Полёт", giant: "Гигант", mini: "Мини", freeze: "Заморозить", dance: "Танец", spectate: "Наблюдать", mute: "Мут чата", reset: "Сброс", kick: "Кик", ban: "Бан" }, hp = [[0, "say", "ВЫ ГОТОВЫ?"], [3, "blackout", ""], [6, "giant", "", 20], [9, "light", ""], [10, "say", "Добро пожаловать в BrainrotCrash!"], [12, "disco", "", 150], [15, "game", "charge", 20], [36, "ufo", "", 10], [46, "meteors", "", 9], [55, "galaxy", "", 20], [60, "mystery", "", 12], [65, "fireworks", "", 120]], ps = { open: "Открыто", closed: "Вход закрыт", maintenance: "Техработы", ended: "Эфир завершён" }, ai = (n, t) => typeof t == "string" && Object.hasOwn(n, t), $s = (n, t) => (Math.floor(Math.max(0, t - n.start) / 8e3) * 3 + n.seed) % 4, dr = (n, t) => (Math.imul(n.seed + 173 + t * 1291, 2654435761) >>> 23) % 4;
  function Xn(n, t) {
    let e = Math.max(0, t - n.start), i = Math.floor(e / 3e3), s = e % 3e3;
    return { round: i, go: s > 1e3 + dr(n, i) * 330 && s < 2860, green: e % 5400 < 3250, jump: s > 1860 && s < 2720, pos: s };
  }
  var nn = { party: { title: "Что включаем?", options: [["Диско", "disco"], ["Салют", "fireworks"]] }, space: { title: "Что летит к нам?", options: [["НЛО", "ufo"], ["Метеоры", "meteors"]] }, duel: { title: "Кого вызываем?", options: [["Слоник", "elephant"], ["Неон", "neon"]] }, hosts: { title: "Чей выход?", options: [["Дуэт", "giant"], ["Дино", "dino"]] } }, Rr = { night: ["Неоновая ночь", "Дуэт, танцы и финал под салют", [[0, "say", "Дайте шума! Встречайте GLITCH и Теонита!", 7], [0, "giant", "", 120], [4, "disco", "", 176], [12, "game", "rhythm", 40], [64, "say", "Кто заряжает сцену вместе со мной?", 7], [72, "game", "charge", 35], [115, "poll", "duel", 20], [149, "fireworks", "", 31], [152, "say", "Вот это зал! Ещё раз!", 7]]], invasion: ["Вторжение", "Выбор зала, прыжки и гроза", [[0, "galaxy", "", 180], [0, "say", "На орбите странный сигнал… Решайте в чате!", 6], [1, "poll", "space", 25], [29, "game", "jump", 40], [80, "storm", "", 55], [88, "game", "pads", 41], [140, "say", "Кажется, мы оторвались!", 6], [145, "rainbow", "", 35], [148, "fireworks", "", 32]]], parade: ["Парад брейнротов", "Два гостя, эстафета и коробка", [[0, "elephant", "", 150], [0, "neon", "", 150], [0, "say", "Слева или справа? Знакомьтесь с нашей парочкой!", 8], [13, "rainbow", "", 140], [18, "game", "sprint", 45], [75, "game", "freeze", 35], [121, "mystery", "", 54], [142, "say", "Всем на молнию!", 6], [152, "fireworks", "", 28]]], flood: ["Большая волна", "Перепрыгни волну и собери сыр", [[0, "say", "Сначала вода… а потом молоко!", 7], [0, "tsunami", "", 16], [16, "game", "milk", 36], [63, "rainbow", "", 117], [64, "game", "cheese", 42], [119, "taco", "", 45], [125, "game", "reaction", 32], [163, "fireworks", "", 17]]], fans: ["Чат рулит", "Три голосования и танцевальный баттл", [[0, "say", "Сегодня шоу ведёте вы. Открывайте Live Chat!", 8], [0, "poll", "party", 20], [35, "game", "rhythm", 34], [79, "poll", "duel", 22], [110, "game", "jump", 29], [148, "poll", "hosts", 20], [171, "say", "Финал выбирает зал!", 7]]], save: ["Спасти GLITCH", "Хрупкие плиты, четыре замка и побег", [[0, "say", "Теонит, это что за клетка?!", 6], [0, "ice", "", 120], [6, "game", "tiles", 38], [52, "game", "rescue", 50], [111, "say", "Спасибо, команда! На сцену!", 6], [114, "giant", "", 66], [121, "dance", "", 59], [135, "fireworks", "", 45]]], delivery: ["Заказ № 404", "Теонит заказал одно тако. Прилетел весь ресторан.", [[0, "say", "Я заказал одно тако. Почему курьер просит освободить остров?", 7], [0, "mystery", "", 11], [8, "say", "ТЕОНИТ, ТЫ СКОЛЬКО НУЛЕЙ ДОПИСАЛ?!", 6], [10, "taco", "", 150], [16, "game", "cheese", 42], [70, "say", "Сыр собрали? Тогда ловите соус!", 6], [74, "tsunami", "", 12], [88, "game", "milk", 32], [132, "say", "Курьер на сцене. Соберите ему чаевые аплодисментами!", 7], [139, "game", "charge", 21], [167, "ending", "delivery", 13]]], blackout: ["Кто выдернул шнур?", "Остров погас. Соберите энергию для последнего трека.", [[0, "disco", "", 14], [0, "say", "Проверка звука. Раз, два…", 6], [12, "storm", "", 35], [14, "blackout", ""], [15, "say", "Теонит! Этот провод шёл к сцене!", 6], [22, "say", "Ловите золотые молнии. Нам нужен ток!", 6], [29, "game", "reaction", 33], [72, "say", "Сейчас дам свет на секунду. Запоминайте порядок!", 6], [76, "light", ""], [77, "neon", "", 40], [80, "game", "rhythm", 31], [117, "blackout", ""], [118, "say", "Остался последний аккумулятор. Жмите все вместе!", 7], [126, "game", "charge", 27], [158, "light", ""], [159, "ending", "blackout", 21]]], courier: ["Посылка с орбиты", "Улетевший груз и погоня за неопознанным курьером", [[0, "galaxy", "", 150], [0, "say", "Кто поставил адрес доставки «третий спутник слева»?", 7], [5, "mystery", "", 22], [11, "poll", "space", 16], [32, "say", "Коробка улетела. Бегите через кольца по следу!", 6], [39, "game", "sprint", 36], [87, "hole", "", 23], [88, "say", "Ой. В коробке была запасная гравитация.", 6], [96, "game", "jump", 27], [131, "say", "Тормозим остров! Все на подсвеченные батуты!", 6], [138, "game", "pads", 24], [169, "ending", "courier", 11]]], glacier: ["Разморозьте диджея", "Слоник, ледяной танцпол и пропавший GLITCH", [[0, "ice", "", 150], [0, "elephant", "", 27], [0, "say", "Слоник, я просил лёд в стакан. В СТАКАН!", 7], [10, "say", "Лёд трещит. Держитесь зелёных плит!", 6], [17, "game", "tiles", 34], [64, "say", "Кто-нибудь видел GLITCH? Осталась одна шапка…", 6], [71, "game", "freeze", 31], [114, "say", "Нашёлся! Откройте все четыре замка, пока лёд не растаял.", 7], [122, "game", "rescue", 36], [165, "ending", "glacier", 15]]], dino: ["Бекон юрского периода", "У Дино первый день на охране. Не попадись на красный!", [[0, "dino", "", 152], [0, "say", "Наняли охранника. Резюме было идеальное. Фото не было.", 8], [10, "say", "Он видит движение на красный. Попробуйте пройти к сцене!", 7], [18, "game", "freeze", 38], [66, "volcano", "", 35], [67, "say", "Дино нажал тревожную кнопку. Кто подключил к ней вулкан?!", 7], [76, "game", "tiles", 29], [115, "say", "Пока он отвлёкся, зайдите через четыре кольца!", 6], [123, "game", "sprint", 36], [166, "ending", "dino", 14]]], encore: ["Петля времени", "Три попытки вырваться из бесконечной репетиции", [[0, "say", "Добро пожаловать на первый и единственный концерт!", 6], [0, "disco", "", 38], [7, "game", "rhythm", 24], [36, "collapse", "", 7], [44, "say", "Добро пожаловать на первый и единственный концерт!", 6], [44, "disco", "", 38], [51, "game", "rhythm", 24], [80, "bang", "", 7], [88, "say", "Добро пожа… СТОП. Я это уже говорил дважды.", 6], [94, "galaxy", "", 62], [96, "say", "В чате выберите того, кто сломает петлю!", 6], [103, "poll", "hosts", 15], [121, "say", "Сейчас! Заряжаем сцену, пока время снова не откатилось!", 7], [128, "game", "charge", 25], [160, "ending", "encore", 20]]] }, pp = { delivery: [["Курьер доволен! Оставил нам сдачу… ЕЩЁ ТАКО?!", "taco", "fireworks"], ["Курьер сказал, что сам заберёт коробку. Прячьтесь!", "ufo", "mystery"]], blackout: [["Контакт! Теперь танцуем, пока аккумулятор горячий!", "disco", "dance"], ["Есть запасной генератор. Он работает на слониках.", "elephant", "rainbow"]], courier: [["Посылка на месте! Внутри два ведущих. Как мы туда влезли?", "giant", "fireworks"], ["Курьер улетел. Зато нам оставили его питомца.", "dino", "rainbow"]], glacier: [["GLITCH свободен! Диджей, растопи этот танцпол!", "giant", "disco"], ["Пока ищем ключ, за пульт встаёт Неон!", "neon", "dance"]], dino: [["Вы прошли мимо охраны. Дино перевели в танцоры!", "dino", "dance"], ["Дино вызвал подмогу. У них тоже нет фото в резюме.", "zombie", "storm"]], encore: [["Петля разорвана! Впервые доходим до салюта!", "fireworks", "dance"], ["Добро пожаловать на первый и единственный концерт!", "disco", "collapse"]] };
  function Sg(n, t) {
    let e = At("community"), i = At("log"), s = n.send, a = false, o = "", r = 0, A, l = "", c = () => {
      e.close(), At("social").setAttribute("aria-expanded", "false");
    };
    Zt("social", () => {
      if (n.state) {
        if (e.open) return c();
        At("flash").hidden = true, document.activeElement?.blur(), e.show(), At("social").setAttribute("aria-expanded", "true"), a = false, A = null, E(true);
      }
    }), Zt("hideChat", c), e.onclose = () => {
      At("social").setAttribute("aria-expanded", "false");
    }, Zt("locker", () => {
      a = !a, E(true);
    }), At("reply").onsubmit = (u) => {
      u.preventDefault();
      let M = At("chatText");
      M.value.trim() && s({ type: "chat", text: M.value }), M.value = "";
    }, At("chatText").onfocus = () => t.block(true), At("chatText").onblur = () => t.block(document.body.classList.contains("film") || !!n.state?.story?.pauseAt || At("panel").open || !At("gate").hidden);
    let h = (u, M) => s({ type: "moderate", key: u, n: M });
    e.onclick = (u) => {
      let M = u.target.closest("button");
      if (!M) return;
      let { toggle: g, action: m } = M.dataset;
      if (g) A = A === +g ? null : +g, E(true);
      else if (m) {
        let d = n.state.chat.find((I) => I.n === A);
        m === "mute" && d ? s({ type: "player", key: "mute", duration: 60, target: d.id }) : h(m, A), A = null, E(true);
      }
    };
    function p(u) {
      let M = u.target.closest("[data-vote]");
      M && s({ type: "vote", choice: +M.dataset.vote });
    }
    At("vote").onclick = At("chatVote").onclick = p;
    function E(u = false) {
      let M = n.state, g = M?.players[n.id];
      if (!g) return;
      let m = Object.keys(M.players).length, d = M.chat.at(-1)?.n || 0;
      e.open && !a && (r = Math.max(r, d));
      let I = M.chat.filter((R) => R.n > r).length, S = I ? "+" + I : m;
      At("online").textContent !== String(S) && (At("online").textContent = S);
      let C = "";
      if (M.poll) {
        let { key: R, votes: k, until: y } = M.poll, V = nn[R];
        C = "<div>" + V.title + " · " + _s(y - n.now()) + '</div><div class="ballot">' + V.options.map(([w], T) => '<button data-vote="' + T + '" aria-pressed="' + (k[n.id] === T) + '">' + w + " · " + Object.values(k).filter((N) => N === T).length + "</button>").join("") + "</div>";
      } else M.verdict && (C = de(M.verdict.text));
      if (C !== l && (l = C, At("vote").innerHTML = At("chatVote").innerHTML = C, At("vote").hidden = At("chatVote").hidden = !C), !e.open) return;
      let Q = [M.chat.length, M.chat[0]?.n, d, a, g.bag.join(), g.mods.mute, M.pinned?.n, m, n.id, A, M.players[M.chat.find((R) => R.n === A)?.id]?.mods.mute].join("/");
      if (o === Q && !u) return;
      o = Q, At("identity").textContent = m + " в зале", At("locker").textContent = a ? "В чат" : "Коллекция", At("reply").hidden = a, At("chatText").disabled = !!g.mods.mute, At("chatText").placeholder = g.mods.mute ? "Чат временно закрыт" : "Напиши в чат…";
      let B = M.pinned;
      At("pinned").hidden = !B || a, B && (At("pinned").innerHTML = "📌 " + de(B.name) + " · " + de(B.text) + (g.admin ? '<button data-action="unpin" aria-label="Открепить">×</button>' : ""));
      let q = i.scrollHeight - i.scrollTop - i.clientHeight < 28, U = i.scrollTop;
      i.innerHTML = a ? g.bag.map((R) => "<p>" + kn[R] + "</p>").join("") || "Здесь появятся подарки и значки за участие." : M.chat.map((R) => {
        let k = M.players[R.id];
        return "<article>" + (g.admin ? '<button class="more" aria-label="Модерация" data-toggle="' + R.n + '">•••</button>' : "") + '<b class="' + (R.admin ? "redName" : "") + '">' + de(R.name) + "</b> " + de(R.text) + (A === R.n && g.admin ? '<div class="mod"><button data-action="pin">Закрепить</button><button data-action="delete">Удалить</button>' + (k && !k.admin ? '<button data-action="mute">' + (k.mods.mute ? "Вернуть чат" : "Мут 1 мин") + "</button>" : "") + "</div>" : "") + "</article>";
      }).join("") || '<p class="empty">Кто на острове? Напиши первым!</p>', i.scrollTop = a ? 0 : q || !U && u && !A ? i.scrollHeight : U;
    }
    return { update: E, close: c };
  }
  var ta = (n, t = 120) => typeof n == "string" ? n.trim().slice(0, t) : "", ci = (n, t, e, i = t) => Number.isFinite(+n) ? Math.max(t, Math.min(+n, e)) : i, mp = (n, t) => /^#[0-9a-f]{6}$/i.test(n) ? n : t, ce = (n, t = "Команда недоступна") => {
    if (!n) throw Error(t);
  };
  function dg(n, t) {
    if (t === "tiles") return [(n % 8 - 3.5) * 1.16, (Math.floor(n / 8) - 3) * 1.35];
    let e = n % 9, i = Math.floor(n / 9), s = Math.ceil(e / 2) * (e % 2 ? 1 : -1) * 2.19;
    if (t === "freeze") {
      let a = n % 13;
      return [Math.ceil(a / 2) * (a % 2 ? 1 : -1) * 2.35, 14.3 + Math.floor(n / 13) * 0.73];
    }
    if (t && i === 2 && e >= 3 && e <= 6) return [Math.sign(s) * (Math.abs(s) < 5 ? 10.9 : 13.5), 12.5];
    if (t === "milk") return [s, 6 + i * 1.72];
    if (!t && n >= 9) {
      let a = n - 9, o = a % 2 ? 1 : -1, r = Math.floor(a / 2);
      return r < 9 ? [o * (5.4 + r % 3 * 3), -5.4 + Math.floor(r / 3) * 5.3] : r < 18 ? [o * (16.35 + Math.floor((r - 9) / 3) * 2.08), (r % 3 - 1) * 3.55] : r === 19 ? [o * 13.86, 12.7] : [o * 13.86, -6 + (r - 18) * 3.55];
    }
    return [s, 14.3 - i * 2.5];
  }
  function to(n, t, e) {
    let [i, s] = dg(t.slot, e);
    bl(n, t, i, s);
  }
  var yr = (n) => ({ name: n.name, photo: n.photo, face: n.face, id: n.id, admin: n.admin, role: n.role });
  function Rg() {
    return { players: {}, fx: {}, world: { ...Mr }, history: [], chat: [], pinned: null, poll: null, verdict: null, phase: "open", sound: null, audioStop: 0, volume: 0.65, story: null, show: null, game: null, result: null, countUntil: 0, notice: null, seq: 0 };
  }
  function zl(n, t) {
    ce(t.admin || n.phase === "open", "Вход временно закрыт");
    let e = new Set(Object.values(n.players).map((r) => r.slot)), i = 0;
    for (; e.has(i); ) i++;
    let [s, a] = dg(i, n.game?.key), o = { ...yr(t), name: t.admin && t.role === "owner" ? "GLITCH" : t.admin && t.role === "mouse" ? "ТЕОНИТ" : t.name, slot: i, x: s, z: a, yaw: !n.game && Math.abs(s) > 15 ? Math.sign(s) * 1.17 : 0, air: 0, warp: 0, mods: {}, bag: [], bot: !!t.bot };
    return n.players[o.id] = o, o;
  }
  function bl(n, t, e, i) {
    Object.assign(t, { x: e, z: i, air: 0, warp: ++n.seq });
  }
  function gp(n, t, e, i) {
    let s = ta(e.text, 180);
    ce(s, "Напиши сообщение");
    let a = { sender: yr(t), text: s, color: mp(e.color, "#ffffff"), style: ["slide", "pop", "fade"].includes(e.style) ? e.style : "pop", bell: e.bell !== false, pin: !!e.pin, until: i + 1e3 * ci(e.duration, 2, 60, 7), n: ++n.seq };
    n.notice = a, n.history.unshift(a), n.history.length = Math.min(20, n.history.length);
  }
  function Cr(n, t, e, i, s) {
    ce(ai(ls, t)), e.stack || (n.fx = {}), ["bang", "collapse"].includes(t) && (delete n.fx.bang, delete n.fx.collapse), ["ufo", "tornado"].includes(t) && (delete n.fx.ufo, delete n.fx.tornado), t === "giant" && (n.revealed = true), n.fx[t] = { seq: ++n.seq, start: i, end: i + 1e3 * ci(e.duration, 3, 300, 150), power: ci(e.power, 1, 3, 2), sender: yr(s) };
  }
  function Mp(n, t, e, i) {
    ce(ai(Cn, t));
    let s = t === "quiz" && Array.isArray(e.options) ? e.options.slice(0, 4).map((o) => ta(o, 42)) : [];
    t === "quiz" && ce(s.length === 4 && s.every(Boolean) && ta(e.question), "Нужны вопрос и четыре ответа"), n.answer = Math.floor(ci(e.answer, 0, 3)), n.game = { key: t, start: i + 3e3, end: i + 3e3 + 1e3 * ci(e.duration, 10, 300, 30), seed: Math.floor(Math.random() * 4), question: ta(e.question), options: s, scores: {}, tries: {}, target: Math.max(20, 15 * Object.values(n.players).filter((o) => !o.bot).length) }, n.result = null;
    let a = n.game;
    if (a.taken = [], t === "cheese" && (a.target = 100), t === "rescue" && (a.target = 4), ["freeze", "cheese", "milk", "tiles", "rescue"].includes(t)) for (let o of Object.values(n.players)) o.bot || (to(n, o, t), o.yaw = 0);
  }
  var Es = (n, t, e) => n.scores[t] = Math.max(0, (n.scores[t] || 0) + e), ms = (n) => Object.values(n.scores).reduce((t, e) => t + e, 0);
  function QU(n, t, e, i) {
    var c, h;
    let s = n.game;
    if (!s || i < s.start || i >= s.end) return;
    let a = (c = s.tries)[h = t.id] ?? (c[h] = { last: 0, round: -1, chain: 0 });
    if (i - a.last < 85) return;
    a.last = i;
    let o = s.key, { round: r, go: A, jump: l } = Xn(s, i);
    if (o === "quiz") {
      if (a.choice != null || ![0, 1, 2, 3].includes(e.choice)) return;
      a.choice = e.choice;
    } else if (o === "charge") Es(s, t.id, 1), ms(s) >= s.target && kr(n, i);
    else if (o === "rhythm") {
      let p = e.choice === dr(s, a.chain);
      a.chain = p ? a.chain + 1 : 0, Es(s, t.id, p ? 1 : -1);
    } else ["reaction", "jump"].includes(o) && a.round !== r && (a.round = r, Es(s, t.id, (o === "jump" ? l : A) ? 1 : -1));
  }
  function YU(n, t, e, i) {
    var A, l;
    let s = +e.x, a = +e.z;
    if (!Number.isFinite(s + a) || He(s, a) === null || t.mods.freeze) return;
    let o = n.game;
    if (n.story && (!o || n.story.pauseAt != null) || o && ["freeze", "tiles", "milk", "cheese", "rescue"].includes(o.key) && i < o.start) return;
    let r = Math.hypot(s - t.x, a - t.z);
    if (o && i >= o.start && i < o.end) {
      let c = (A = o.tries)[l = t.id] ?? (A[l] = { last: 0, round: -1, chain: 0 });
      if (o.key === "cheese" || o.key === "rescue") {
        let p = (o.key === "cheese" ? Er : hs).findIndex(([E, u]) => Math.hypot(E - s, u - a) < (o.key === "cheese" ? 1.56 : 2.1));
        p !== -1 && !o.taken.includes(p) && (o.taken.push(p), Es(o, t.id, o.key === "cheese" ? 5 : 1), ms(o) >= o.target && kr(n, i));
      } else if (o.key === "milk") {
        let { wave: h, pass: p } = As(o, i);
        if (c.round !== p && h >= a - 0.58) if (c.round = p, e.air > 0.59 && Math.abs(a - h) < 2.5) Es(o, t.id, 1);
        else {
          to(n, t, "milk");
          return;
        }
      } else if (o.key === "tiles") {
        let { cycle: h, gone: p } = As(o, i);
        if (p && c.round !== h) if (c.round = h, Wl(eg(s, a), o, h)) Es(o, t.id, 1);
        else {
          to(n, t, "tiles");
          return;
        }
      } else if (o.key === "freeze") {
        if (!Xn(o, i).green && r > 0.06 && (i - o.start) % 5400 > 3500) {
          to(n, t, o.key), o.scores[t.id] = 0;
          return;
        }
        o.scores[t.id] = Math.max(0, Math.min(100, Math.floor((14.3 - a) * 100 / 23.3))), o.scores[t.id] === 100 && kr(n, i);
      } else if (o.key === "sprint") {
        let h = Ll[(o.scores[t.id] || 0) % 4];
        Math.hypot(s - h[0], a - h[1]) < 2 && Es(o, t.id, 1);
      } else if (o.key === "pads") {
        let h = Math.floor((i - o.start) / 8e3), p = hs[$s(o, i)];
        c.round !== h && Math.hypot(s - p[0], a - p[1]) < 2.15 && (c.round = h, Es(o, t.id, 1));
      }
    }
    Object.assign(t, { x: s, z: a, yaw: ci(e.yaw, -1e5, 1e5, 0), air: ci(e.air, 0, 10) });
  }
  function kr(n, t) {
    let e = n.game;
    if (!e) return;
    if (e.key === "quiz") for (let [r, A] of Object.entries(e.tries)) e.scores[r] = +(A.choice === n.answer);
    let i = Object.entries(e.scores).filter(([r, A]) => n.players[r] && A > 0).sort((r, A) => A[1] - r[1]), s = ["charge", "rescue", "cheese"].includes(e.key), a = s ? ms(e) >= e.target : e.key === "freeze" ? i[0]?.[1] === 100 : i.length > 0;
    n.show && (n.show.won = a);
    let o = a ? i.filter(([, r]) => s || r === i[0][1]).map(([r]) => n.players[r]) : [];
    for (let r of o) r.bag.includes(5) || r.bag.push(5);
    n.result = { key: e.key, winners: o.map((r) => r.name), points: s ? ms(e) : i[0]?.[1], answer: e.options[n.answer], end: t + 7500 }, a && !(n.fx.fireworks?.end > t + 6e3) && Cr(n, "fireworks", { duration: 6, stack: true }, t, { name: "Финал", admin: true }), n.game = null, n.story && (n.story.end = t + 3200, n.result.end = n.story.end);
  }
  function Ur(n, t) {
    n.show && (n.world.lights = n.show.lights), Object.assign(n, { fx: {}, poll: null, verdict: null, game: null, story: null, show: null, result: null, countUntil: 0, notice: null, audioStop: ++n.seq });
  }
  function Ig(n, t, e, i) {
    ce(Array.isArray(e.lines) && e.lines.length > 0 && e.lines.length <= 50, "Добавь от 1 до 50 шагов");
    let s = e.lines.map((a) => {
      ce(Array.isArray(a));
      let [o, r, A, l] = a;
      return ce(ai(ls, r) || ["say", "blackout", "light", "game", "poll", "ending"].includes(r)), r === "ending" && ce(ai(pp, A)), r === "poll" && ce(ai(nn, A)), r === "say" && ce(ta(A), "Впиши текст объявления"), r === "game" && ce(ai(Cn, A) && A !== "quiz"), [ci(o, 0, 3600), r, ta(A), ci(l, 3, 300, 15)];
    }).sort((a, o) => a[0] - o[0]);
    n.show = { start: i, actor: yr(t), lines: s, index: 0, lights: n.show?.lights ?? n.world.lights };
  }
  function up(n, t, e, i, s, a = 0) {
    let o = Hs[t];
    if (n.game = null, n.result = null, t >= 1 && (n.revealed = true), !o) {
      n.story = null;
      return;
    }
    let r = e - a * 1e3;
    n.story = { index: t, owner: i, start: r, global: s, end: r + o.length * 1e3 }, o.game && (Mp(n, o.game, { duration: o.length }, e), n.story.end = n.game.end);
  }
  function qU(n, t, e, i) {
    let s = n.story;
    if (e.key === "stop") {
      if (!s) return;
      n.story = null, n.game = null, n.result = null;
      return;
    }
    if (e.key === "start") {
      ce(Number.isInteger(e.index) && Hs[e.index]);
      let a = "GLITCH";
      Ur(n, i), e.index === 0 && (n.revealed = false), up(n, e.index, i, a, !!e.global, e.index === 0 && e.guest ? 53 : 0);
      return;
    }
    if (s) {
      if (e.key === "next") return up(n, s.index + 1, i, s.owner, s.global);
      if (e.key === "pause" && s.pauseAt == null) s.pauseAt = i;
      else if (e.key === "resume" && s.pauseAt != null) {
        let a = i - s.pauseAt;
        s.start += a, s.end += a, n.game && (n.game.start += a, n.game.end += a), n.result && (n.result.end += a), delete s.pauseAt;
      }
    }
  }
  function Ug(n, t, e, i, s) {
    ce(ai(nn, t)), n.poll = { key: t, until: s + ci(e, 10, 90, 25) * 1e3, votes: {}, actor: yr(i) }, n.verdict = null;
  }
  function Cg(n, t) {
    let { key: e, votes: i, actor: s } = n.poll, a = Object.values(i).filter((l) => l === 0).length, o = Object.keys(i).length - a, r = a === o ? a ? [0, 1] : [] : [a > o ? 0 : 1], A = [];
    for (let l of r) {
      let [c, h] = nn[e].options[l];
      A.push(c), n.fx[h]?.end > t + 15e4 || Cr(n, h, { stack: true }, t, s);
    }
    n.verdict = { text: A.length ? A.join(" + ") + " · " + a + " — " + o : "Голосов пока нет", until: t + 6500 }, n.poll = null;
  }
  function jl(n, t = Date.now()) {
    let e = false;
    n.poll && t >= n.poll.until && (Cg(n, t), e = true), n.verdict && t >= n.verdict.until && (n.verdict = null, e = true);
    for (let [s, a] of Object.entries(n.fx)) t >= a.end && (delete n.fx[s], e = true);
    for (let s of Object.values(n.players)) {
      for (let [a, o] of Object.entries(s.mods)) t >= o && (delete s.mods[a], e = true);
      s.mutation?.end <= t && (s.mutation = null, e = true);
    }
    if (n.story?.pauseAt != null) return e;
    if (n.story && !n.game && t >= n.story.end) {
      let { index: s, owner: a, global: o } = n.story;
      up(n, s + 1, t, a, o), e = true;
    }
    n.game?.end <= t && (kr(n, t), e = true), n.notice && !n.notice.pin && n.notice.until <= t && (n.notice = null, e = true), n.result?.end <= t && (n.result = null, e = true), n.countUntil && n.countUntil <= t && (n.countUntil = 0, e = true);
    let i = n.show;
    for (; i && i.index < i.lines.length; ) {
      let [s, a, o, r] = i.lines[i.index];
      if (t < i.start + s * 1e3) break;
      if (e = true, i.index++, a === "ending") {
        let [A, ...l] = pp[o][i.won ? 0 : 1];
        gp(n, i.actor, { text: A, duration: 8 }, t);
        for (let c of l) Cr(n, c, { stack: true, duration: r }, t, i.actor);
      } else a === "poll" ? Ug(n, o, r, i.actor, t) : a === "say" ? gp(n, i.actor, { text: o, duration: r }, t) : a === "game" ? (i.won = false, Mp(n, o, { duration: r }, t)) : a === "light" || a === "blackout" ? n.world.lights = a === "light" : Cr(n, a, { stack: true, duration: r }, t, i.actor);
      i.index === i.lines.length && (n.show = null);
    }
    return e;
  }
  function Ep(n, t, e) {
    let i = Object.values(n.players);
    if (!t || t === "all") return i;
    if (t === "random") return i.length ? [i[Math.floor(Math.random() * i.length)]] : [];
    let s = t === "self" ? e.id : t;
    return ce(ai(n.players, s), "Игрок вышел"), [n.players[s]];
  }
  function kg(n, t, e, i = Date.now()) {
    if (ce(t && e && typeof e == "object"), e.type === "move") return YU(n, t, e, i);
    if (e.type === "answer") return QU(n, t, e, i);
    if (e.type === "vote") {
      ce(n.poll && i < n.poll.until && [0, 1].includes(e.choice) && !t.mods.mute, "Голосование недоступно"), n.poll.votes[t.id] = e.choice;
      return;
    }
    if (e.type === "chat") {
      ce(!t.mods.mute, "Чат временно отключён");
      let s = ta(e.text);
      ce(s), n.chat.push({ id: t.id, admin: !!t.admin, name: t.name, text: s, at: i, n: ++n.seq }), n.chat.length > 80 && n.chat.shift();
      return;
    }
    switch (ce(t.admin, "Нужны права ведущего"), e.type) {
      case "floor":
        ce(!n.story && !n.game, "Дождись конца раунда"), to(n, t), t.yaw = 0;
        break;
      case "stage": {
        ce(!n.story && !n.game, "Дождись конца раунда"), bl(n, t, t.role === "owner" ? -1.56 : 1.56, -12.1), t.yaw = Math.PI;
        break;
      }
      case "auto":
        ce(ai(Rr, e.key)), Ur(n, i), Ig(n, t, { lines: Rr[e.key][2] }, i), jl(n, i);
        break;
      case "moderate": {
        let s = n.chat.find((a) => a.n === e.n);
        if (e.key === "unpin") {
          n.pinned = null;
          break;
        }
        ce(s, "Сообщение уже удалено"), e.key === "pin" ? n.pinned = s : e.key === "delete" ? (n.chat = n.chat.filter((a) => a !== s), n.pinned === s && (n.pinned = null)) : ce(false);
        break;
      }
      case "poll":
        e.key === "finish" ? n.poll && Cg(n, i) : Ug(n, e.key, e.duration, t, i);
        break;
      case "story":
        qU(n, t, e, i);
        break;
      case "say":
        gp(n, t, e, i);
        break;
      case "clear":
        n.notice = null;
        break;
      case "event":
        Cr(n, e.key, e, i, t);
        break;
      case "off":
        ce(ai(ls, e.key)), delete n.fx[e.key];
        break;
      case "stop":
        Ur(n, i);
        break;
      case "game":
        n.story = null, Mp(n, e.key, e, i);
        break;
      case "finish":
        kr(n, i);
        break;
      case "show":
        n.story && Ur(n, i), Ig(n, t, e, i), jl(n, i);
        break;
      case "world": {
        let s = e.world;
        if (!s) {
          n.world = { ...Mr };
          break;
        }
        ce(ai(Zl, s.sky)), n.world = { sky: s.sky, grass: mp(s.grass, Mr.grass), stage: mp(s.stage, Mr.stage) };
        for (let a of ["lights", "beams", "islands", "fog"]) n.world[a] = !!s[a];
        for (let a of ["speed", "gravity", "jump"]) n.world[a] = ci(s[a], 0.25, 3, 1);
        break;
      }
      case "mutation": {
        ce(e.key === "" || ai(cs, e.key));
        for (let s of Ep(n, e.target, t)) s.mutation = e.key ? { key: e.key, end: i + 1e3 * ci(e.duration, 3, 600, 30) } : null;
        break;
      }
      case "give": {
        ce(Number.isInteger(e.key) && kn[e.key]);
        let s = Ep(n, e.target, t);
        for (let a of s) a.bag.includes(e.key) || a.bag.push(e.key), a.gift = { key: e.key, n: ++n.seq };
        break;
      }
      case "player": {
        ce(ai($a, e.key));
        let s = Ep(n, e.target, t)[0];
        if (ce(s && (!s.admin || !["mute", "kick", "ban"].includes(e.key)), "Нельзя ограничить ведущего"), e.key === "goto") bl(n, t, s.x, s.z);
        else if (e.key === "bring") bl(n, s, t.x, t.z);
        else if (e.key === "reset") s.mods = {}, s.mutation = null, to(n, s, n.game?.key);
        else {
          if (["kick", "ban"].includes(e.key)) return delete n.players[s.id], { disconnect: s.id, ban: e.key === "ban" };
          ["fly", "freeze", "dance", "giant", "mini", "mute"].includes(e.key) && (e.key === "giant" && delete s.mods.mini, e.key === "mini" && delete s.mods.giant, s.mods[e.key] ? delete s.mods[e.key] : s.mods[e.key] = i + 1e3 * ci(e.duration, 3, 3600, 30));
        }
        break;
      }
      case "phase":
        ce(ai(ps, e.key)), n.phase = e.key, e.key === "ended" && Ur(n, i);
        break;
      case "count":
        n.countUntil = i + 1e3 * ci(e.duration, 3, 300, 10);
        break;
      case "volume":
        n.volume = ci(e.value, 0, 1);
        break;
      case "sound":
        ce(ai(Ir, e.key)), n.sound = { key: e.key, n: ++n.seq };
        break;
      case "silence":
        n.audioStop = ++n.seq;
        break;
      default:
        throw Error("Неизвестное действие");
    }
  }
  /**
   * [site] The room on BrainrotCrash's server. The page around the island (`window.BrainrotCrash` in the parent) hands out a
   * signed pass for every connection; a broken connection is brought back by itself and the player stands where they stood.
   */
  function yg({ onchange: n, error: t, close: e, onAudio: i }) {
    let o = { offline: false, test: false, room: "main", online: 1, rooms: 1, now: () => Date.now() + A }, A = 0, l = null, tries = 0, done = false, timer = 0;
    const FINAL = { 4001: "Вход недоступен. Вернись на сайт и зайди ещё раз.", 4003: "Вход на остров закрыт.", 4004: "Ведущий отключил вас от арены", 4005: "Остров полон. Попробуй чуть позже.", 4009: "Остров открыт в другом окне." };
    o.send = (c) => {
      l?.readyState === 1 && l.send(JSON.stringify(c));
    }, o.transmit = (c) => {
      l?.readyState === 1 && l.bufferedAmount < 64e3 && l.send(c);
    };
    const stop = (text) => {
      done || (done = true, clearTimeout(timer), e(text));
    };
    function again() {
      if (done) return;
      if (++tries > 12) return stop("Соединение прервано. Вернись на сайт и зайди ещё раз.");
      o.state && tries === 1 && t("Связь пропала, возвращаюсь…"), timer = setTimeout(connect, Math.min(8e3, 400 * 2 ** (tries - 1)) + Math.random() * 300);
    }
    async function connect() {
      let url;
      try {
        let site = window.parent !== window && window.parent.location.origin === location.origin ? window.parent.BrainrotCrash : null;
        if (!site?.arenaSocket) return stop("Остров открывается из BrainrotCrash.");
        url = await site.arenaSocket();
      } catch (err) {
        return err?.final ? stop(err.message) : again();
      }
      if (done) return;
      let c = l = new WebSocket(url);
      c.binaryType = "arraybuffer", c.onmessage = ({ data: h }) => {
        if (c !== l) return;
        if (typeof h != "string") {
          i(h);
          return;
        }
        let p = JSON.parse(h);
        if (p.error) return t(p.error);
        if (p.id) {
          o.id = p.id, o.room = p.name;
          return;
        }
        if (A = p.now - Date.now(), p.s) tries > 0 && o.state && t("Снова на связи"), tries = 0, o.state = p.s;
        else if (o.state && p.changed) {
          Object.assign(o.state, p.changed);
          for (let [E, u] of Object.entries(p.updates)) u ? o.state.players[E] = u : delete o.state.players[E];
        } else return;
        o.online = p.online, n();
      }, c.onclose = (h) => {
        c === l && !done && (FINAL[h.code] ? stop(FINAL[h.code]) : again());
      };
    }
    return window.addEventListener("pagehide", () => {
      done = true, clearTimeout(timer), l?.close();
    }), connect(), o;
  }
  var Qg = { say: ["Global Announcements", "blue"], events: ["Admin Abuse", "orange"], auto: ["Auto Abuse", "red"], audience: ["Зал и чат", "cyan"], story: ["Story Mode", "pink"], games: ["Challenges", "purple"], give: ["Give", "gold"], players: ["Players", "green"], world: ["World", "red"], mutations: ["Mutations", "pink"], audio: ["Audio", "cyan"], show: ["Show Creator", "orange"], settings: ["Settings", "slate"] }, Ip = { say: "Объявление", blackout: "Выключить свет", light: "Включить свет", game: "Челлендж", poll: "Голосование Live Chat", ...Object.fromEntries(Object.entries(ls).map(([n, [t, e]]) => [n, t + " " + e])) }, Yg = Object.fromEntries(Object.entries(Cn).filter(([n]) => n !== "quiz").map(([n, [t, e]]) => [n, t + " " + e])), Qr = (n) => At(n).checked, BU = (n) => Object.fromEntries(n.map((t, e) => [e, t])), dp = (n, [t, e, i]) => `<button class="card" data-key="${n}"><span class="illustration">${t}</span><span><b>${e}</b><small>${i}</small></span><i></i></button>`;
  function qg(n, t, e) {
    document.body.insertAdjacentHTML("beforeend", `${gg}
 <div id="quick" hidden></div>
 <button id="announceKey" class="brick blue" hidden title="Быстрый анонс" aria-label="Быстрый анонс"><svg viewBox="0 0 24 24"><path d="M3 9h5l12-6v17L8 14H3zM6 14l2 7h4l-2-6M8 9v5"/></svg></button>
 <form id="flash" hidden><input id="fastText" enterkeyhint="send" autocomplete="off" placeholder="Глобальный анонс…" maxlength="180"><button class="brick blue" aria-label="Объявить">➤</button><button id="cancelFlash" type="button" aria-label="Свернуть">✕</button></form>
 <dialog id="panel">
 <header class="brick orange">${lp}<strong>ADMIN PANEL</strong><button id="closePanel" aria-label="Закрыть" class="brick red">✕</button></header>
 <div class="inside">
 <nav>${Object.entries(Qg).map(([q, [U, R]]) => `<button data-tab="${q}" class="brick ${R}">${U}</button>`).join("")}</nav>
 <main><div id="top"><h2></h2><small id="attendance"></small></div><section id="sheet"></section></main>
 </div><output hidden id="panelToast"></output>
 </dialog>`);
    let i = At("panel"), s = At("sheet"), a = () => n.state, o = () => a()?.players[n.id], r = "say", A = false, l = hp.map((q) => [...q]), c = "", h = "", p = "", E, u = "sprint";
    try {
      let q = JSON.parse(localStorage.getItem("bc-show-v1"));
      Array.isArray(q) && q.length <= 50 && q.every((U) => Array.isArray(U) && Object.hasOwn(Ip, U[1])) && (l = q);
    } catch {
    }
    let M = n.send;
    function g(q) {
      if (!i.open) return Jl(q);
      let U = At("panelToast");
      U.textContent = q, U.hidden = false, clearTimeout(E), E = setTimeout(() => U.hidden = true, 2300);
    }
    function m() {
      i.close(), t.block(!!a()?.story?.pauseAt || document.body.classList.contains("film")), At("panelToast").hidden = true;
    }
    function d(q = r) {
      o()?.admin && (At("flash").hidden = true, At("community").close(), r = q, At("panelToast").hidden = true, i.open || (t.block(true), i.showModal()), Q(), i.querySelector('[data-tab="' + q + '"]').scrollIntoView({ block: "nearest", inline: "nearest" }));
    }
    Zt("admin", () => d());
    function I() {
      o()?.admin && (i.open && (r === "say" && c.trim() && (At("fastText").value = c, c = ""), m()), At("community").close(), At("flash").hidden = !At("flash").hidden, At("flash").hidden ? At("fastText").blur() : At("fastText").focus());
    }
    Zt("announceKey", I), Zt("cancelFlash", I), At("fastText").onfocus = () => t.block(true), At("fastText").onblur = () => t.block(i.open || !!a()?.story?.pauseAt || document.body.classList.contains("film") || !At("gate").hidden), At("flash").onsubmit = (q) => {
      q.preventDefault();
      let U = At("fastText");
      !U.value.trim() || !o()?.admin || (M({ type: "say", text: U.value, global: true }), U.value = "", U.focus());
    }, At("fastText").onkeydown = (q) => {
      q.key === "Escape" && I();
    }, Zt("closePanel", m), i.oncancel = (q) => {
      q.preventDefault(), m();
    }, i.onpointerdown = (q) => {
      q.target === i && q.clientX < i.getBoundingClientRect().left && m();
    };
    for (let q of i.querySelectorAll("nav button")) q.onclick = () => d(q.dataset.tab);
    function S() {
      let q = At("quick");
      q.hidden = !A || !o()?.admin, q.innerHTML = ["🎤", "📢", "🪩", "⚡", "🎆", "👑", "⏹"].map((U, R) => `<button aria-label="${["Микрофон", "Сообщение", "Диско", "Гроза", "Салют", "Гигант", "Остановить всё"][R]}">${U}</button>`).join(""), [...q.children].forEach((U, R) => U.onclick = () => {
        if (R === 0) {
          if (e.active) {
            e.stop();
            return;
          }
          e.start(null, "normal", n);
          return;
        }
        if (R === 1) return I();
        if (R === 6) {
          e.stop(), M({ type: "stop" });
          return;
        }
        let k = ["", "", "disco", "storm", "fireworks", "giant"][R];
        M({ type: a().fx[k] ? "off" : "event", key: k, stack: true, duration: 150 });
      });
    }
    function C(q = {}) {
      return { ...q, ...Object.fromEntries(Object.values(a().players).map((U) => [U.id, U.name + (U.bot ? " · тест" : "")])) };
    }
    function Q() {
      let q = a(), U = o();
      if (!U?.admin) return m();
      if (i.querySelectorAll("nav button").forEach((R) => R.setAttribute("aria-pressed", R.dataset.tab === r)), i.querySelector("h2").textContent = Qg[r][0], At("attendance").textContent = Object.keys(q.players).length + " в зале", s.scrollTop = 0, r === "story") {
        s.innerHTML = `<div class="row">${se("startFilm", "▶ Весь сюжет", "green")}${se("summon", "Вызвать гостя", "purple")}${se("stopStory", "Стоп", "red")}</div>
      <h3>Незваный гость</h3><div class="grid">${Hs.map(({ title: k, game: y }, V) => se("chapter" + V, V + 1 + " · " + k, y ? "blue" : "orange")).join("")}</div>`;
        let R = (k, y = false) => {
          m(), M({ type: "story", key: "start", index: k, guest: y });
        };
        Zt("startFilm", () => R(0)), Zt("summon", () => R(0, true)), Zt("stopStory", () => {
          M({ type: "story", key: "stop" }), m();
        }), Hs.forEach((k, y) => Zt("chapter" + y, () => R(y)));
      }
      if (r === "say") {
        s.innerHTML = `<div class="row">${se("mini", "↗ Вынести в угол", "blue")}</div><div class="preview" id="sample"></div>
    <div class="compose"><textarea id="words" rows="2" maxlength="180" placeholder="Что сказать игрокам?" aria-label="Текст объявления">${de(c)}</textarea>${se("send", "Отправить", "green")}</div>
    <div class="row chips">${cp.map((y, V) => se("s" + V, y, "slate")).join("")}</div>
    <div class="row">${Ge("Цвет", '<input type="color" id="tint" value="#ffffff">')}${Ge("Секунды", Rn(7, "duration", 2, 60))}${Ge("Появление", Un("anim", { pop: "Пружина", slide: "Сверху", fade: "Плавно" }))}${_a("bell", "Звук", true)}${_a("pin", "Закрепить")}</div>
    <div class="row"><h3>История</h3>${se("clear", "Снять объявление", "red")}</div>
    ${q.history.map((y, V) => `<button class="history" data-i="${V}">${gr(y.sender)}<b>${de(y.sender.name)}</b>${de(y.text)}</button>`).join("") || "<small>Сообщений пока нет</small>"}`, Zt("mini", I);
        let R = () => {
          c = Be("words"), At("sample").innerHTML = Nl(U, c || "Hello world", Be("tint"));
        };
        At("words").oninput = At("tint").oninput = R, R();
        let k = (y) => {
          At("words").value = y, R();
        };
        cp.forEach((y, V) => Zt("s" + V, () => k(y))), s.querySelectorAll(".history").forEach((y) => {
          let V = q.history[y.dataset.i].text;
          y.onclick = () => k(V);
        }), Zt("send", () => {
          if (!c.trim()) return g("Введи текст объявления");
          M({ type: "say", text: c, duration: Gi("duration"), style: Be("anim"), bell: Qr("bell"), color: Be("tint"), pin: Qr("pin") }), c = "", m();
        }), At("words").onkeydown = (y) => {
          y.key === "Enter" && !y.shiftKey && (y.preventDefault(), At("send").click());
        }, Zt("clear", () => {
          M({ type: "clear" }), g("Объявление снято");
        });
      }
      if (r === "events" && (s.innerHTML = `<div class="row sticky">${Ge("Секунды", Rn(150))}${Ge("Сила", Un("power", { 1: "×1", 2: "×2", 3: "×3" }, "2"))}${_a("stack", "Совмещать", true)}${se("stop", "STOP ALL", "red")}</div><div class="cards">${Object.entries(ls).map(([R, k]) => dp(R, k)).join("")}</div>`, s.querySelectorAll(".card").forEach((R) => R.onclick = () => {
        let k = R.dataset.key;
        M({ type: a().fx[k] ? "off" : "event", key: k, power: Gi("power"), duration: Gi("duration"), stack: Qr("stack") }), m();
      }), Zt("stop", () => {
        M({ type: "stop" }), e.stop(), m();
      })), r === "auto") {
        s.innerHTML = `<div class="row sticky">${se("endShow", "Стоп шоу", "red")}<span id="nowPlaying"></span></div>
        <small>Выбери программу для всего зала. Новый запуск завершит текущую программу. В последних шести шоу финал зависит от последнего раунда.</small>
        <div class="cards">${Object.entries(Rr).map(([R, [k, y]], V) => dp(R, [["🪩", "🛸", "🐘", "🌊", "📣", "🔑", "🌮", "🔌", "🛰️", "🧊", "🦖", "⏳"][V], k, y])).join("")}</div>`, Zt("endShow", () => {
          M({ type: "stop" }), m();
        });
        for (let R of s.querySelectorAll(".card")) R.onclick = () => {
          M({ type: "auto", key: R.dataset.key }), m();
        };
      }
      if (r === "audience") {
        s.innerHTML = `<div class="row">${se("toStage", "На сцену", "green")}${se("viewRoom", "Обзор", "blue")}${se("follow", "Наблюдать", "purple")}${se("toFloor", "В зал", "gold")}</div>
      <small>На сцене можно писать анонсы. Микрофон включается отдельно в Audio.</small>
      <h3>Голосование в Live Chat</h3>
      <div class="row">${Ge("Секунды", Rn(25, "pollTime", 10, 90))}${se("endPoll", "Подвести итог", "red")}</div>
      <div class="grid">${Object.entries(nn).map(([R, k]) => se("poll" + R, k.options.map(([y]) => y).join(" / "))).join("")}</div>
      <small>Один голос на человека. При равном числе голосов запускаются оба события.</small>`, Zt("toStage", () => {
          M({ type: "stage" }), m(), t.walk();
        }), Zt("toFloor", () => {
          M({ type: "floor" }), m(), t.walk();
        }), Zt("viewRoom", () => {
          m(), t.orbit();
        }), Zt("follow", () => {
          let R = Object.values(q.players).find((k) => !k.admin) || Object.values(q.players).find((k) => k.id !== U.id);
          if (!R) return g("В зале пока никого");
          m(), t.spectate(R.id);
        });
        for (let R of Object.keys(nn)) Zt("poll" + R, () => {
          M({ type: "poll", key: R, duration: Gi("pollTime") }), m();
        });
        Zt("endPoll", () => {
          M({ type: "poll", key: "finish" }), m();
        });
      }
      if (r === "games") {
        let R = function(k) {
          u = k, s.querySelectorAll(".card").forEach((y) => y.classList.toggle("chosen", y.dataset.key === u)), At("quiz").hidden = u !== "quiz", At("quiz").hidden || At("quiz").scrollIntoView({ block: "nearest" });
        };
        s.innerHTML = `<div class="row sticky">${Ge("Секунды", Rn(30, "duration", 10))}${se("startGame", "Старт", "green")}${se("finish", "Завершить", "red")}</div>
   <div class="cards">${Object.entries(Cn).map(([k, y]) => dp(k, y)).join("")}</div>
   <div id="quiz" hidden>${Ge("Вопрос", ur("question", "Кто парит над сценой?", 120))}
    <div class="row">${["Корона", "Планета", "Груша", "НЛО"].map((k, y) => Ge(String(y + 1), ur("opt" + y, k, 42))).join("")}
    ${Ge("Верный ответ", Un("correct", BU(["1", "2", "3", "4"])))}</div></div>
   <small>Старт через 3 секунды. Победителям достанется значок участника.</small>`, s.querySelectorAll(".card").forEach((k) => k.onclick = () => R(k.dataset.key)), R(u), Zt("startGame", () => {
          let k = [0, 1, 2, 3].map((y) => Be("opt" + y).trim());
          if (u === "quiz" && (!Be("question").trim() || !k.every(Boolean))) return g("Заполни вопрос и ответы");
          M({ type: "game", duration: Gi("duration"), key: u, question: Be("question"), options: k, answer: Gi("correct") }), m();
        }), Zt("finish", () => {
          M({ type: "finish" }), m();
        });
      }
      if (r === "give" || r === "mutations") {
        let R = r === "give";
        s.innerHTML = `<div class="row">${Ge("Получатель", Un("recipient", C({ all: "Все участники", random: "Случайный игрок" }), "all"))}
    ${R ? "" : Ge("Секунды", Rn(30, "duration", 3, 600))}</div>

    <div class="grid">${R ? kn.map((y, V) => se("gift" + V, y, "gold")).join("") : Object.entries(cs).map(([y, V]) => `<button id="mut${y}" class="swatch"><i style="background:${V}"></i>${y}</button>`).join("") + se("mut", "Снять", "red")}</div>
    ${R ? "<small>Коллекция действует в рамках этой сессии.</small>" : ""}`;
        let k = (y) => {
          Be("recipient") === "all" && R && !confirm("Подарить всем участникам «" + kn[y] + "»?") || (M({ type: R ? "give" : "mutation", key: y, target: Be("recipient"), duration: R ? 0 : Gi("duration") }), m());
        };
        R ? kn.forEach((y, V) => Zt("gift" + V, () => k(V))) : [...Object.keys(cs), ""].forEach((y) => Zt("mut" + y, () => k(y)));
      }
      if (r === "players") {
        let k = function() {
          h = Be("search"), s.querySelector(".people").innerHTML = R.filter((y) => y.name.toLowerCase().includes(h.toLowerCase())).map((y) => `<button data-id="${de(y.id)}" class="${y.id === p ? "chosen" : ""}">${gr(y)}${de(y.name)}${y.bot ? " · тест" : ""}</button>`).join(""), s.querySelectorAll("[data-id]").forEach((y) => y.onclick = () => {
            p = y.dataset.id, k();
          }), At("who").textContent = "Выбран игрок " + q.players[p].name;
        }, R = Object.values(q.players);
        q.players[p] || (p = U.id), s.innerHTML = `<div class="row">${Ge("Поиск", ur("search", h))}${Ge("Секунды", Rn(30, "duration", 3, 3600))}${se("refresh", "Обновить", "slate")}</div>
   <div class="people"></div><div id="who"></div><div class="grid">${Object.entries($a).map(([y, V]) => se(y, V, ["kick", "ban"].includes(y) ? "red" : "blue")).join("")}</div>`, k(), At("search").oninput = k, Zt("refresh", Q);
        for (let y of Object.keys($a)) Zt(y, () => {
          ["ban", "kick"].includes(y) && !confirm($a[y] + " · " + q.players[p].name + "?") || (y === "spectate" ? t.spectate(p) : (M({ type: "player", key: y, target: p, duration: Gi("duration") }), y === "goto" && t.walk()), m());
        });
      }
      if (r === "world") {
        let R = q.world;
        s.innerHTML = `<div class="row">${Ge("Небо", Un("sky", Zl, R.sky))}${["grass", "stage"].map((k, y) => Ge(y ? "Сцена" : "Трава", '<input id="' + k + '" type="color" value="' + R[k] + '">')).join("")}</div>
    <div class="row">${["lights", "beams", "islands", "fog"].map((k, y) => _a(k, ["Освещение", "Лучи", "Острова", "Туман"][y], R[k])).join("")}</div>
    ${["gravity", "speed", "jump"].map((k, y) => Ge(["Гравитация", "Скорость", "Прыжок"][y], `<div class="row"><input type="range" min="0.25" max="3" step="0.25" value="${R[k]}" id="${k}"><output>×${R[k]}</output></div>`)).join("")}
    <div class="row actions">${se("apply", "Применить", "green")}${se("restore", "Сбросить", "red")}</div>`, s.querySelectorAll("[type=range]").forEach((k) => k.oninput = () => k.nextElementSibling.textContent = "×" + k.value), Zt("apply", () => {
          M({ type: "world", world: Object.fromEntries(Object.keys(R).map((k) => [k, At(k).type === "checkbox" ? Qr(k) : Be(k)])) }), m();
        }), Zt("restore", () => {
          M({ type: "world" }), m();
        });
      }
      if (r === "audio") {
        s.innerHTML = `<div class="row">${se("mic", "Микрофон", "green")}${Ge("Голос", Un("voice", { normal: "Обычный", radio: "Радио", deep: "Бас" }))}${se("silence", "Стоп звук", "red")}</div>
   <div id="meter"></div>
   ${Ge("Аудио с устройства", '<input type="file" accept="audio/*" id="track">')}
   ${Ge("Громкость эфира", '<input type="range" min="0" max="1" step=".05" id="volume" value="' + q.volume + '">')}
   <div class="grid">${Object.entries(Ir).map(([R, k]) => se("snd" + R, k)).join("")}</div>
   <small>${n.offline ? "Локальный тест. Микрофон показывает уровень без самопрослушивания." : "Микрофон или файл слышит весь зал. Для прослушивания игрокам нужно коснуться экрана."}</small>`, Zt("mic", () => e.active === "Микрофон" ? e.stop() : e.start(null, Be("voice"), n)), At("voice").onchange = () => e.voice(Be("voice")), At("track").onchange = () => {
          At("track").files[0] && e.start(At("track").files[0], Be("voice"), n);
        }, At("volume").onchange = () => M({ type: "volume", value: Gi("volume"), global: true });
        for (let R of Object.keys(Ir)) Zt("snd" + R, () => M({ type: "sound", key: R, global: true }));
        Zt("silence", () => {
          e.stop(), M({ type: "silence", global: true });
        });
      }
      if (r === "show") {
        s.innerHTML = `<div class="row sticky">${se("play", "▶ PLAY SHOW", "green")}${se("stop", "Стоп", "red")}${se("save", "Сохранить", "blue")}</div>
    <small>Каждый шаг запускается через указанное время от начала шоу.</small>
    <div id="lines">${l.map(([k, y, V, w], T) => `<div><b>${_s(k * 1e3)}</b><span>${de(Ip[y])} ${de(y === "say" ? V : y === "game" ? Yg[V] : y === "poll" ? nn[V]?.title : "")} ${w ? " · " + Number(w) + " c" : ""}</span><button data-delete="${T}">✕</button></div>`).join("")}</div>
    <div class="row">${Ge("Старт, с", Rn(0, "at", 0, 3600))}${Ge("Действие", Un("action", Ip))}${Ge("Длительность, с", Rn(10))}</div>
    ${ur("phrase", "Всем привет!", 120)}${Un("contest", Yg)}${Un("ballotKind", Object.fromEntries(Object.entries(nn).map(([k, y]) => [k, y.options.map(([V]) => V).join(" / ")])))}
    <div class="row">${se("add", "+ Шаг", "green")}${se("empty", "Очистить", "slate")}${se("example", "Пример", "slate")}</div>`;
        let R = () => {
          At("phrase").hidden = Be("action") !== "say";
          let k = Be("action");
          At("contest").hidden = k !== "game", At("ballotKind").hidden = k !== "poll", At("duration").value = Object.hasOwn(ls, k) ? 150 : k === "game" ? 30 : k === "poll" ? 25 : 7;
        };
        At("action").onchange = R, R(), s.querySelectorAll("[data-delete]").forEach((k) => k.onclick = () => {
          l.splice(+k.dataset.delete, 1), Q();
        }), Zt("add", () => {
          if (l.length >= 50) return g("До 50 шагов");
          l.push([Gi("at"), Be("action"), Be("action") === "game" ? Be("contest") : Be("action") === "say" ? Be("phrase") : Be("action") === "poll" ? Be("ballotKind") : "", Gi("duration")]), l.sort((k, y) => k[0] - y[0]), Q(), s.scrollTop = s.scrollHeight;
        }), Zt("empty", () => {
          l = [], Q();
        }), Zt("example", () => {
          l = hp.map((k) => [...k]), Q();
        }), Zt("save", () => {
          try {
            localStorage.setItem("bc-show-v1", JSON.stringify(l)), g("Сохранено на устройстве");
          } catch {
            g("Хранилище недоступно");
          }
        }), Zt("play", () => {
          if (!l.length) return g("Добавь шаг");
          M({ type: "show", lines: l }), m();
        }), Zt("stop", () => {
          M({ type: "stop" }), m();
        });
      }
      if (r === "settings") {
        s.innerHTML = `<div class="row">${gr(U)}${de(U.name)} · Telegram</div>
    <p>Онлайн ${n.online} · ${ps[q.phase]}</p>
    
    <div class="row">${_a("quickToggle", "Быстрое меню", A)}</div>
    <div class="row">${Ge("Отсчёт, с", Rn(10))}${se("count", "Запустить", "green")}</div>
    <div class="grid">${Object.entries(ps).map(([R, k]) => se("phase" + R, k, R === "open" ? "green" : "orange")).join("")}</div>`, At("quickToggle").onchange = () => {
          A = Qr("quickToggle"), S();
        }, Zt("count", () => {
          M({ type: "count", duration: Gi("duration") }), m();
        });
        for (let R in ps) Zt("phase" + R, () => {
          R === "ended" && !confirm("Завершить шоу и вернуть игроков на сайт?") || (M({ type: "phase", key: R }), m());
        });
      }
      B();
    }
    function B() {
      let q = o();
      if (At("announceKey").hidden = At("admin").hidden = !q?.admin, !q?.admin) {
        i.open && m(), At("quick").hidden = true;
        return;
      }
      if (!i.open) return;
      let U = a();
      r === "auto" && (At("nowPlaying").textContent = U.show ? "Шаг " + U.show.index + " из " + U.show.lines.length : "Можно запускать"), r === "events" && s.querySelectorAll(".card").forEach((R) => {
        let k = U.fx[R.dataset.key];
        R.classList.toggle("chosen", !!k), R.querySelector("i").textContent = k ? "STOP " + _s(k.end - n.now()) : "▶";
      }), r === "audio" && (At("meter").textContent = e.active ? e.active + " " + "▰".repeat(Math.ceil(e.peak * 18)) : "Эфир выключен");
    }
    return { refresh: B, message: g, close: m };
  }
  var Bg = { disco: "rave", dance: "rave", neon: "rave", taco: "taco", elephant: "taco", ufo: "orbit", galaxy: "orbit", hole: "orbit", meteors: "orbit" }, Gg = { bang: "boom", collapse: "boom", volcano: "boom", storm: "boom", tsunami: "swoop", tornado: "swoop", mystery: "arcade", giant: "horn", elephant: "sproing", neon: "arcade", dino: "sproing", zombie: "horn" };
  function GU(n, t, e) {
    let i;
    for (let [s, a] of Object.entries(n)) !Bg[s] || a.end <= t || a.seq <= e || (!i || a.seq > i.seq) && (i = { ...a, track: Bg[s] });
    return i;
  }
  function Kg(n, t, e) {
    let i = {}, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o, r, A;
    function l(u) {
      if (!s.has(u)) {
        s.set(u, null);
        let M = i[u];
        (M ? Promise.resolve(Uint8Array.from(atob(M), (m) => m.charCodeAt(0)).buffer) : fetch("/arena/" + u + ".mp3").then((m) => m.arrayBuffer())).then((m) => n.decodeAudioData(m)).then((m) => s.set(u, m)).catch(() => console.warn("Не удалось загрузить звук события", u));
      }
      return s.get(u);
    }
    function c(u, M, g, m, d) {
      let I = n.createGain(), S = n.createBufferSource();
      return S.buffer = M, S.loop = d, S.connect(I).connect(t), I.gain.setValueAtTime(0, n.currentTime), I.gain.linearRampToValueAtTime(m, n.currentTime + (d ? 0.24 : 0.014)), S.onended = () => {
        S.disconnect(), I.disconnect();
      }, S.start(0, g % M.duration), { key: u, gain: I, source: S };
    }
    function h(u) {
      if (!u) return;
      let M = u.gain.gain, g = M.value;
      M.cancelScheduledValues(n.currentTime), M.setValueAtTime(g, n.currentTime), M.linearRampToValueAtTime(0, n.currentTime + 0.105), u.source.stop(n.currentTime + 0.11);
    }
    function p() {
      h(o), h(r), o = r = void 0;
    }
    function E(u, M, g) {
      if (!u || document.hidden || n.state !== "running") return p();
      let { fx: m, audioStop: d } = u, I = GU(m, M, d);
      if (o && o.key !== I?.seq && (h(o), o = void 0), I) {
        let C = g ? 0.12 : 0.6;
        if (o) g !== o.duck && o.gain.gain.setTargetAtTime(C, n.currentTime, 0.08);
        else {
          let Q = l(I.track);
          Q && (o = c(I.seq, Q, Math.max(0, M - I.start) / 1e3, C, true));
        }
        o && (o.duck = g);
      }
      for (let [C, Q] of Object.entries(m)) !Gg[C] || Q.seq <= d || a.get(C) === Q.seq || (a.set(C, Q.seq), M - Q.start < 950 && e(Gg[C]));
      let S = m.fireworks;
      if (S && S.seq > d && S.end > M) {
        let C = l("starburst"), Q = (M - S.start) / 1e3, B = 2 / 0.41, q = Math.floor(Q / B), U = S.seq + "-" + q;
        C && A !== U && Q - q * B < 1 && (A = U, r = c(U, C, 0, g ? 0.18 : 0.65, false));
      } else r && (h(r), r = void 0);
    }
    return { update: E, stop: p };
  }
  function fg(n) {
    let t, e = -1 / 0, i, s, a = 1, o = 0.65, r = 0, A, l, c, h, p, E = 0, u = /* @__PURE__ */ new Set(), M = false, g, m = false, d = false, I = -1 / 0, S = document.getElementById("filmSound"), C = () => g || (g = new Audio("/arena/score.mp3"), g.preload = "auto", g.volume = o * a, g);
    function Q() {
      d || m || M || (d = true, C().play().catch((J) => {
        J.name !== "AbortError" && (M = true, S.textContent = "Вкл. звук");
      }).finally(() => {
        d = false;
      }));
    }
    S.onclick = () => {
      M ? (M = false, m = false) : m = !m, m ? C().pause() : Q(), S.textContent = m ? "Вкл. звук" : "Выкл. звук", I = -1 / 0;
    };
    function B(J, _) {
      if (J == null) {
        g && !g.paused && g.pause(), I = -1 / 0;
        return;
      }
      let H = C();
      if (_ || m || document.hidden) {
        H.paused || H.pause(), I = -1 / 0;
        return;
      }
      Math.abs(J - I) < 0.3 || (I = J, H.readyState >= 1 && Math.abs(H.currentTime - J) > 0.26 && (H.currentTime = J), H.paused && Q());
    }
    function q() {
      M && (M = false, S.textContent = "Выкл. звук", document.body.classList.contains("film") && !m && Q()), i || (i = new AudioContext(), s = i.createGain(), s.connect(i.destination), t = Kg(i, s, w), U()), i.state === "suspended" && i.resume();
    }
    function U() {
      g && (g.volume = a * o), s && (s.gain.value = a * o);
    }
    function R(J, _ = false) {
      let H = i.createBufferSource();
      H.buffer = J, H.connect(s), u.add(H), H.onended = () => u.delete(H), _ ? ((r < i.currentTime || r > i.currentTime + 0.55) && (r = i.currentTime + 0.085), H.start(r), r += J.duration) : H.start();
    }
    function k(J) {
      if (!i || i.state !== "running" || J.byteLength < 2) return;
      let _ = new Int16Array(J), H = i.createBuffer(1, _.length, 16e3), Rt = H.getChannelData(0);
      for (let ct = 0; ct < _.length; ct++) Rt[ct] = _[ct] / 32768;
      e = i.currentTime, R(H, true);
    }
    let y = /* @__PURE__ */ new Map(), V = { jump: [0.132, 290, 710, 0.094], land: [0.117, 137, 52, 0.1, 0.53], arcade: [0.24, 520, 1440, 0.14], sproing: [0.59, 190, 570, 0.2], swoop: [0.88, 800, 60, 0.11, 0.68] };
    function w(J) {
      if (!i) return;
      if (V[J]) {
        if (!y.has(J)) {
          let [mt, O, lt, Ct, v = 0] = V[J], P = i.createBuffer(1, Math.floor(i.sampleRate * mt), i.sampleRate), gt = P.getChannelData(0), yt = 0;
          for (let f = 0; f < gt.length; f++) {
            let tt = f / gt.length, st = O + (lt - O) * tt + (J === "sproing" ? 150 * Math.sin(tt * 27) : 0);
            yt += Math.PI * 2 * st / i.sampleRate, gt[f] = Ct * Math.sin(Math.PI * Math.sqrt(tt)) * (Math.sin(yt) * (1 - v) + (2 * Math.random() - 1) * v);
          }
          y.set(J, P);
        }
        R(y.get(J));
        return;
      }
      let _ = i.sampleRate, H = J === "bell" ? 0.48 : 1.15, Rt = i.createBuffer(1, Math.floor(_ * H), _), ct = Rt.getChannelData(0);
      for (let mt = 0; mt < ct.length; mt++) {
        let O = mt / _, lt = Math.random() - 0.5;
        ct[mt] = J === "clap" ? lt * (0.1 + 0.4 * Math.random()) * (1 - O / H) : J === "boom" ? (0.6 * lt + 0.32 * Math.sin(490 * O - 174 * O * O)) * Math.exp(-4 * O) : J === "horn" ? 0.22 * Math.sin(O * 3500 + 48 * Math.sin(12 * O)) * Math.sin(Math.PI * O / H) : 0.32 * Math.sin(6630 * O) * Math.exp(-8 * O);
      }
      R(Rt);
    }
    function T() {
      E++, c?.getTracks().forEach((J) => J.stop()), c = null, h && (h.pause(), URL.revokeObjectURL(h.src), h = null), l?.disconnect(), A?.disconnect(), p?.disconnect(), A = l = p = null, X.active = "";
    }
    function N() {
      T();
      for (let J of u) J.stop();
      r = 0;
    }
    function W(J) {
      p && (p.type = J === "radio" ? "bandpass" : J === "deep" ? "lowshelf" : "allpass", p.frequency.value = J === "radio" ? 1450 : 350, p.gain.value = 12);
    }
    async function b(J, _, H) {
      T();
      let Rt = E;
      try {
        if (q(), J) h = new Audio(URL.createObjectURL(J)), h.onended = T, l = i.createMediaElementSource(h);
        else {
          let ct = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true } });
          if (E !== Rt) {
            ct.getTracks().forEach((mt) => mt.stop());
            return;
          }
          c = ct, l = i.createMediaStreamSource(ct);
        }
        p = i.createBiquadFilter(), W(_), l.connect(p), h && p.connect(s), A = i.createScriptProcessor(4096, 1, 1), A.onaudioprocess = (ct) => {
          if (Rt !== E) return;
          let mt = ct.inputBuffer.getChannelData(0), O = i.sampleRate / 16e3, lt = new Int16Array(Math.floor(mt.length / O)), Ct = 0;
          for (let v = 0; v < lt.length; v++) {
            let P = Math.max(-1, Math.min(1, mt[Math.floor(v * O)]));
            Ct = Math.max(Ct, Math.abs(P)), lt[v] = P * 32767;
          }
          X.peak = Ct, H.transmit(lt.buffer);
        }, p.connect(A), A.connect(i.destination), h && await h.play(), E === Rt && (X.active = J ? "Файл" : "Микрофон");
      } catch {
        Rt === E && (T(), n(J ? "Не удалось открыть аудио" : "Разреши доступ к микрофону в защищённом браузере"));
      }
    }
    let X = { score: B, events(J, _) {
      i && t.update(J, _, !!X.active || i.currentTime - e < 0.45);
    }, unlock: q, receive: k, stop: N, voice: W, sound: w, start: b, peak: 0, active: "", setLocal(J) {
      a = J, U();
    }, setMaster(J) {
      o = J, U();
    } };
    return window.addEventListener("pointerdown", q), window.addEventListener("keydown", q), window.addEventListener("pagehide", () => {
      N(), t?.stop(), B(null);
    }), document.addEventListener("visibilitychange", () => {
      document.hidden && (B(null), t?.stop());
    }), X;
  }
  function Wg(n) {
    document.body.insertAdjacentHTML("beforeend", `
 <button id="launchStory" class="brick purple" hidden>▶ Сюжет</button>
 <button id="filmSound">Выкл. звук</button>
 <div id="director" hidden><button id="pauseFilm" aria-label="Пауза">Пауза</button><button id="nextFilm">Дальше ›</button><button id="stopFilm" aria-label="Остановить сюжет">✕</button></div>
 <div id="paused" hidden>Пауза</div><canvas id="captions" width="1280" height="720" hidden></canvas>
 <output id="toast"  hidden></output><div id="banner" hidden aria-live="polite"></div>
 <div id="counter" hidden></div><div id="round" hidden></div>
 <button id="up" class="brick gold" aria-label="Прыжок"><svg viewBox="0 0 44 44"><path d="M5 22 22 4l17 18-6 6-7-8v19h-8V20l-7 8Z"/></svg></button>
 <div id="feed"><div id="vote" hidden></div>
 <button id="social" class="brick red" aria-expanded="false" aria-controls="community"><i class="rec"></i> LIVE CHAT <span id="online"></span><svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg></button></div>
 <button id="onAir" hidden></button>
 <dialog id="community" aria-label="Live Chat">
 <header><i class="rec"></i> LIVE CHAT <span id="identity"></span><button id="hideChat" aria-label="Закрыть чат">✕</button></header>
 <div id="pinned" hidden></div><div id="log" role="log"></div>
 <div id="chatVote" hidden></div>
 <form id="reply"><input id="chatText" placeholder="Напиши в чат…" maxlength="120" enterkeyhint="send" autocomplete="off"><button class="brick red" aria-label="Отправить">➤</button></form>
 <footer><button id="locker">Коллекция</button><label id="monitor">Звук <input id="listen" type="range" min="0" max="1" step=".05" value="1"></label></footer></dialog>
 <div id="watchBar" hidden><button id="prevCam">‹</button><b id="watchName"></b><button id="nextCam">›</button><button id="backCam">В зал</button></div>
 <div id="gate" hidden></div>`);
    let t = (y) => {
      At("community").open ? At("identity").textContent = y : i?.message(y);
    }, e = fg(t), i, s, a, o, r = "", A, l, c = false, h = 0, p = "", E, u = At("gate"), M = At("community"), g = At("round");
    function m(y) {
      n.block(true), i?.close(), M.close(), u.hidden = false, u.textContent = y, n.block(true);
    }
    let d = yg({ onchange: U, error: t, close(y) {
      c = true, e.stop(), e.events(null), m(y), Q.close();
    }, onAudio: (y) => e.receive(y) });
    i = qg(d, n, e);
    let I = (y) => d.send(y);
    d.offline || m("Подключение к арене…"), d.audio = e;
    let S = (y) => I({ type: "story", key: y, global: d.state.story?.global || false, index: 0 });
    Zt("launchStory", () => S("start")), Zt("pauseFilm", () => S(d.state.story?.pauseAt != null ? "resume" : "pause")), Zt("nextFilm", () => S("next")), Zt("stopFilm", () => S("stop"));
    let C = Sg(d, n), Q = ug(n, d, e);
    function B() {
      let y = window.visualViewport, V = document.activeElement?.matches("#fastText, #chatText");
      document.body.classList.toggle("typing", !!V), !(!V || !y) && (document.body.style.setProperty("--kb-top", y.offsetTop + "px"), document.body.style.setProperty("--kb-h", y.height + "px"));
    }
    window.visualViewport?.addEventListener("resize", B), window.visualViewport?.addEventListener("scroll", B), document.addEventListener("focusin", B), document.addEventListener("focusout", () => setTimeout(B, 0)), At("up").onpointerdown = (y) => {
      y.preventDefault(), !(y.pointerType === "mouse" && y.button !== 0) && (y.currentTarget.setPointerCapture(y.pointerId), n.holdJump(y.pointerId));
    };
    for (let y of ["pointerup", "pointercancel", "lostpointercapture"]) At("up").addEventListener(y, (V) => n.releaseJump(V.pointerId));
    At("up").oncontextmenu = (y) => y.preventDefault(), n.onJump(() => e.sound("jump"), () => e.sound("land")), Zt("up", (y) => {
      y.detail === 0 && n.jump();
    }), At("listen").oninput = (y) => e.setLocal(+y.target.value), Zt("onAir", () => e.stop()), Zt("backCam", n.walk);
    function q(y) {
      let V = Object.keys(d.state.players).filter((w) => w !== d.id);
      if (!V.length) return n.walk();
      n.spectate(V[(V.indexOf(n.watching()) + y + V.length) % V.length]);
    }
    Zt("prevCam", () => q(-1)), Zt("nextCam", () => q(1));
    function U() {
      let y = d.state, V = y?.players[d.id];
      if (!V || c) return;
      let w = fl(y.story, d.now()) != null, T = y.story?.pauseAt != null, N = document.body.classList.contains("film");
      if (document.body.classList.toggle("film", w), At("monitor").hidden = !V.admin, At("filmSound").hidden = !V.admin, At("launchStory").hidden = !V.admin || !!y.story || !!y.game, At("director").hidden = !y.story || !V.admin, At("director").classList.toggle("inGame", !w), At("pauseFilm").textContent = T ? "Играть" : "Пауза", At("paused").hidden = !T, w && !N && (i.close(), C.close(), At("flash").hidden = true, document.activeElement?.blur()), N && !w && n.walk(), (N !== w || d.frozen !== T) && (d.frozen = T, !At("panel").open && u.hidden && n.block(w || T || document.activeElement?.tagName === "INPUT")), n.sync(y, d.id, I, d.now), i.refresh(), !V.admin && ["maintenance", "ended"].includes(y.phase) ? ((u.hidden || l !== y.phase) && m(ps[y.phase]), l !== y.phase && y.phase === "ended" && (window.dispatchEvent(new CustomEvent("brainrot:exit")), window.parent !== window && window.parent.postMessage({ type: "brainrot:exit" }, location.origin))) : u.hidden || (u.hidden = true, n.block(w || T)), Q.update(), l = y.phase, s !== y.notice?.n) {
        s = y.notice?.n;
        let W = At("banner"), b = y.notice;
        W.hidden = !b, b && (W.innerHTML = Nl(b.sender, b.text, b.color), W.className = "", W.offsetWidth, W.className = b.style, b.bell && e.sound("bell"));
      }
      y.sound && y.sound.n !== a && (o !== void 0 && e.sound(y.sound.key), a = y.sound.n), o !== void 0 && y.audioStop !== o && e.stop(), o = y.audioStop, e.setMaster(y.volume), V.gift && V.gift.n !== A && (A = V.gift.n, Jl("Получено · " + kn[V.gift.key])), y.game && r !== y.game.start && (r = y.game.start, ["sprint", "pads", "freeze", "jump", "rescue", "cheese", "milk", "tiles"].includes(y.game.key) && n.walk(), At("tip").hidden = true), k();
    }
    function R(y, V) {
      let w = y.game, T = y.result;
      if (!w) return T ? "<b>" + de(Cn[T.key][1]) + "</b><div>" + (T.winners.length ? "🏆 " + de(T.winners.slice(0, 3).join(", ")) + (T.winners.length > 3 ? " +" + (T.winners.length - 3) : "") + " · " + T.points : "Раунд завершён") + "</div>" + (T.answer ? "Верный ответ — " + de(T.answer) : "") : "";
      let [N, W, b] = w.key === "freeze" && y.story ? ["🐭", "Мышь смотрит", Cn.freeze[2]] : Cn[w.key], X = w.scores[d.id] || 0, J = w.tries[d.id] || {}, _ = Xn(w, V);
      if (V < w.start) return "<b>" + N + " " + W + " · " + Math.ceil((w.start - V) / 1e3) + "</b><div>" + b + "</div>";
      let H = (ct, mt = 0, O = "gold") => '<button class="brick ' + O + '" data-choice="' + mt + '">' + ct + "</button>", Rt = "";
      switch (w.key) {
        case "cheese":
          Rt = "Команда · " + ms(w) + " / 100   🧀";
          break;
        case "rescue":
          Rt = "Кольца · " + w.taken.length + " / 4";
          break;
        case "milk": {
          let ct = n.pose().z - As(w, V).wave;
          Rt = ct < 5.5 && ct > -0.5 ? '<b style="color:#78ff77">↑ ПРЫГАЙ!</b>' : "Следи за волной от сцены";
          break;
        }
        case "tiles":
          Rt = As(w, V).gone ? "Плиты упали!" : "Встань на зелёную плиту!";
          break;
        case "quiz":
          Rt = de(w.question) + (J.choice != null ? " · Ответ принят" : '<div class="row">' + w.options.map((ct, mt) => H(de(ct), mt, ["red", "blue", "gold", "green"][mt])).join("") + "</div>");
          break;
        case "sprint":
          Rt = "Беги в кольцо " + (X % 4 + 1) + " из 4";
          break;
        case "freeze":
          Rt = _.green ? '<b style="color:#78ff77">Беги к сцене!</b>' : '<b style="color:#ff697e">Замри!</b>';
          break;
        case "pads":
          Rt = '<b style="color:' + Sr[$s(w, V)] + '">' + Mg[$s(w, V)] + "</b> · " + Math.ceil((8e3 - (V - w.start) % 8e3) / 1e3) + " с";
          break;
        case "charge":
          Rt = '<progress value="' + ms(w) + '" max="' + w.target + '"></progress>' + H("⚡ Зарядить · " + ms(w) + " / " + w.target);
          break;
        case "jump":
          Rt = H(J.round === _.round ? "Прыжок принят" : _.jump ? "Прыгай!" : "Жди зелёный", 0, _.jump ? "green" : "slate");
          break;
        case "reaction":
          Rt = H(J.round === _.round ? "Следующая попытка" : _.go ? "⚡ ЖМИ!" : "Жди…", 0, J.round !== _.round && _.go ? "gold" : "slate");
          break;
        case "rhythm": {
          let ct = ["←", "↑", "↓", "→"];
          Rt = "Повтори · " + [0, 1, 2, 3].map((mt) => '<b style="color:' + (mt ? "#ddd" : "#ffdb00") + '">' + ct[dr(w, (J.chain || 0) + mt)] + "</b>").join(" ") + '<div class="row">' + ct.map((mt, O) => H(mt, O, "purple")).join("") + "</div>";
        }
      }
      return "<b>" + N + " " + W + " · " + _s(w.end - V) + " · " + X + " очк.</b><div>" + Rt + "</div>";
    }
    g.onclick = (y) => {
      let V = y.target.closest("button");
      V && (d.state.game?.key === "jump" ? n.jump() : I({ type: "answer", choice: +V.dataset.choice }));
    };
    function k() {
      let y = d.state;
      if (!y || c) return;
      let V = y.story?.pauseAt ?? d.now();
      e.events(y.story || !u.hidden ? null : y, V);
      let w = y.players[n.watching()];
      At("watchBar").hidden = !w, w && (At("watchName").textContent = w.name), C.update(), Q.update();
      let T = R(y, V);
      p !== T && (g.innerHTML = T, g.hidden = !T, p = T);
      let N = y.countUntil > V ? Math.ceil((y.countUntil - V) / 1e3) : "";
      N !== E && (At("counter").textContent = N, At("counter").hidden = !N, E = N), At("onAir").hidden = !e.active, e.active && (At("onAir").textContent = "● " + e.active + "  ✕"), V - h > 220 && (i.refresh(), h = V);
    }
    Zt("leave", () => {
      Q.close(), e.stop(), window.parent !== window && window.parent.postMessage({ type: "brainrot:exit", by: "player" }, location.origin);
    });
    return setInterval(k, 90), d;
  }
  function Dg() {
    if (typeof document > "u" || !document.getElementById?.("names")) return () => {
    };
    let n = document.getElementById("names"), t = n.getContext("2d"), e = new D(), i, s, a;
    return (o, r, A, l, c) => {
      (s !== innerWidth || a !== innerHeight || i !== Math.min(devicePixelRatio, 2)) && (s = innerWidth, a = innerHeight, i = Math.min(devicePixelRatio, 2), n.width = s * i, n.height = a * i, t.scale(i, i)), t.clearRect(0, 0, s, a), t.textAlign = "center", t.textBaseline = "middle", t.lineJoin = "round";
      let h = /* @__PURE__ */ new Map();
      for (let u of o.chat) l - u.at < 4200 && h.set(u.id, u.text);
      let p = [];
      A.updateMatrixWorld();
      for (let [u, M] of r) {
        if (!M.g.visible) continue;
        let g = o.players[u], m = h.get(u);
        e.copy(M.g.position), e.y += M.body.position.y + M.body.scale.y * (M.skin === "owner" ? 3.8 : M.skin === "mouse" ? 3.13 : 2.95);
        let d = A.position.distanceTo(e);
        if (d > 34 && !m && !g.admin || u !== c && sg(A.position, e) || (e.project(A), Math.abs(e.z) > 1 || Math.abs(e.x) > 1 || Math.abs(e.y) > 1)) continue;
        let I = (1 + e.x) * s / 2, S = (1 - e.y) * a / 2;
        p.push({ x: I, y: S, distance: d, person: g, text: m, priority: d - (m ? 200 : 0) - (u === c ? 100 : 0) - (g.admin ? 50 : 0) });
      }
      let E = [];
      for (let { x: u, y: M, distance: g, person: m, text: d } of p.sort((I, S) => I.priority - S.priority)) {
        let I = Math.max(10, Math.round(Math.min(18, Math.max(14, a * 0.035)) * Math.min(1, 12 / g))), S = Array.from(m.name).slice(0, 18).join("");
        t.font = "900 " + I + "px Nunito, sans-serif";
        let C = t.measureText(S).width + 8, Q = [];
        if (d) {
          let U = d.trim(), R = Math.min(182, s * 0.34);
          for (let k = 0; k < 2 && U; k++) {
            let y = "", V = k === 1 && t.measureText(U).width > R ? "…" : "";
            for (let w of U) {
              if (t.measureText(y + w + V).width > R) break;
              y += w;
            }
            y.length < U.length && y.lastIndexOf(" ") > 0 && U[y.length] !== " " && k === 0 && (y = y.slice(0, y.lastIndexOf(" "))), U = U.slice(y.length).trimStart(), Q.push(y.trimEnd() + V);
          }
        }
        let B = Q.length ? Math.max(...Q.map((U) => t.measureText(U).width)) + 20 : 0, q = { x: u, y: M, rx: Math.max(C, B) / 2 + 1, top: M - I * 0.65 - (d ? Q.length * (I + 2) + 17 : 0), bottom: M + I * 0.65 };
        if (!E.some((U) => Math.abs(u - U.x) < U.rx + q.rx && q.bottom > U.top && q.top < U.bottom) && (E.push(q), t.lineWidth = I * 0.28, t.strokeStyle = "#0c1025", t.strokeText(S, u, M), t.fillStyle = m.admin ? "#ff3949" : "#44baff", t.fillText(S, u, M), d)) {
          let U = q.top, R = M - I * 0.65 - 6;
          t.fillStyle = "#fffffff5", t.strokeStyle = "#121329", t.lineWidth = 2, t.beginPath(), t.roundRect(u - B / 2, U, B, R - U, 9), t.stroke(), t.fill(), t.beginPath(), t.moveTo(u - 6, R - 1), t.lineTo(u, R + 5), t.lineTo(u + 6, R - 1), t.fill(), t.fillStyle = "#11152d", Q.forEach((k, y) => t.fillText(k, u, U + 6 + (y + 0.5) * (I + 2)));
        }
      }
    };
  }
  function Ol(n, t) {
    let e = new ke();
    n.add(e);
    let i = Ji(e);
    t(i), i.finish();
    for (let s of e.children) s.userData.unique = true, s.castShadow = false;
    return e;
  }
  function Rp(n, t, e = false) {
    let i = t === "elephant", s = i ? -1 : 1, a = zt(n, s * 8.25, 0.09, -10.94), o = zt(a, 0, 0.32, 0), r = 1511723, A = 16775656, l = i ? 16733373 : 9108231;
    e || Ol(a, ({ cylinder: u }) => {
      u(0, 0.085, 0, 1.48, 0.17, r, [], 12), u(0, 0.18, 0, 1.42, 0.072, l, [], 12, "lit"), u(0, 0.26, 0, 1.32, 0.096, 4202879, [], 12);
    });
    let c = [], h = zt(o), p;
    if (i) Ol(h, ({ box: g }) => {
      g(0, 1.37, -0.25, 1.46, 1.32, 1.59, 16141996), g(0, 1.54, 0.66, 1.51, 1.54, 1.08, 16738750), g(0, 2.34, 0.61, 1.33, 0.22, 1, 16327338), g(0, 2.49, 0.48, 0.45, 0.17, 0.43, 16327338), g(0, 2.59, 0.48, 0.22, 0.08, 0.23, 16755930);
      for (let m of [-1, 1]) {
        g(0.85 * m, 1.59, 0.56, 0.76, 1.14, 0.37, 16141996), g(0.95 * m, 1.64, 0.77, 0.48, 0.75, 0.1, 16755930), g(0.95 * m, 1.64, 0.78, 0.61, 0.47, 0.1, 16755930), g(0.33 * m, 1.71, 1.21, 0.17, 0.23, 0.06, r), g(0.33 * m - 0.033, 1.76, 1.247, 0.06, 0.07, 0.019, A, 0), g(0.48 * m, 1.5, 1.21, 0.2, 0.1, 0.06, 15737985), g(0.39 * m, 1.16, 1.33, 0.123, 0.11, 0.55, A), g(0.39 * m, 1.21, 1.59, 0.123, 0.21, 0.153, A);
        for (let d = 0; d < 3; d++) g(m * (0.62 + d * 0.15), 2.37, 0.59, 0.19, 0.12 + d * 0.14, 0.41, 16755930, 0.01, [0, 0, 0.24 * m]);
        for (let d = 0; d < 5; d++) g((d - 2) * 0.3, 2.317, 0.64 + m * 0.46, 0.14, 0.16, 0.13, 16755930, 0.01);
        for (let d of [-0.7, 0.61]) {
          let I = zt(o, m * 0.49, 1, d);
          bt(I, 0, -0.42, 0, 0.44, 0.87, 0.51, 16141996), bt(I, 0, -0.86, 0.049, 0.52, 0.26, 0.63, 16755930), c.push(I);
        }
      }
    }), p = zt(h, 0, 1.6, 1.27), Ol(p, ({ box: g }) => {
      for (let m = 0; m < 7; m++) g(0, -0.18 * m, 0.013 * m * m, 0.31, 0.216, 0.29, m % 2 ? 16141996 : 16741822);
      g(0, -1.04, 0.66, 0.35, 0.32, 0.25, 16755930);
      for (let m of [-1, 1]) g(0.08 * m, -1.04, 0.8, 0.074, 0.09, 0.02, 16141996, 0.01);
    });
    else {
      Ol(h, ({ box: m }) => {
        m(0, 1.51, 0, 1.24, 1.19, 0.7, 554290), m(0, 1.64, 0.364, 0.53, 0.92, 0.057, 3394123), m(0, 1.7, 0.411, 0.15, 0.64, 0.05, 13958954), m(0, 2.51, 0, 1.16, 0.96, 0.86, 11991302, 0.12), m(0, 3, 0, 0.83, 0.11, 0.64, 13958954);
        for (let d of [-1, 1]) {
          m(d * 0.29, 1.81, 0.42, 0.14, 0.72, 0.098, 15662, 0.01, [0, 0, -d * 0.45]), m(d * 0.25, 2.61, 0.454, 0.13, 0.15, 0.065, 1143093), m(d * 0.25, 2.78, 0.448, 0.35, 0.068, 0.073, 554290, 0.01, [0, 0, -0.19 * d]), m(d * 0.29, 2.39, 0.448, 0.1, 0.09, 0.052, 554290);
          for (let I = 0; I < 5; I++) m(d * (0.23 + I * 0.072), 2.94 - I * 0.082, 0.41, 0.15, 0.14, 0.1, 3394123);
        }
        m(0, 2.325, 0.45, 0.52, 0.068, 0.06, 554290);
        for (let d = 0; d < 3; d++) m(0, 1.12 + 0.19 * d, 0.456, 0.07, 0.073, 0.07, 13958954);
      });
      for (let m of [-1, 1]) {
        let d = zt(o, m * 0.86, 1.94, 0);
        bt(d, 0, -0.38, 0, 0.45, 1, 0.64, 554290), bt(d, 0, -0.84, 0, 0.47, 0.18, 0.65, 3394123), bt(d, 0, -1.09, 0, 0.42, 0.36, 0.49, 13958954);
        let I = zt(o, m * 0.339, 1, 0);
        bt(I, 0, -0.4, 0, 0.59, 0.83, 0.61, 3394123), bt(I, 0, -0.86, 0.1, 0.605, 0.28, 0.84, 554290), bt(I, 0, -0.91, 0.522, 0.59, 0.12, 0.06, 13958954), c.push(d, I);
      }
    }
    let E = bt(a, 0, 0.36, 0, 1, 1, 1, l, new ve(1.06, 0.035, 5, 36), true);
    return E.userData.unique = true, E.rotation.x = Math.PI / 2, (u) => {
      e && (a.position.set(s * (7.7 + 2.22 * Math.cos(0.67 * u)), 0.1 + 0.15 * Math.abs(Math.sin(4 * u)), Math.sin(0.67 * u) * 7), o.scale.setScalar(1.58)), o.rotation.y = -s * 0.43 + Math.sin(1.6 * u) * 0.33, h.position.y = 0.083 * Math.sin(4 * u), h.rotation.z = 0.047 * Math.sin(2 * u), p && (p.rotation.z = Math.sin(u * 2) * 0.34), c.forEach((M, g) => {
        M.rotation.x = (g === 1 || g === 2 ? 1 : -1) * Math.sin(u * 4) * (e ? 0.59 : 0.11), !i && g % 2 === 0 && (M.rotation.z = (g ? 1 : -1) * (0.3 + Math.max(0, Math.sin(3 * u + g)) * 1.7));
      }), E.scale.setScalar(1.07 + 0.12 * Math.cos(3 * u));
    };
  }
  function Vg(n) {
    let t = zt(n), e = dn(t, "mouse"), i = zt(t), s = Er.map(([p, E]) => {
      let u = zt(i, p, 0, E), M = bt(u, 0, 0.09, 0, 1, 1, 1, 16767764, new ve(0.74, 0.046, 5, 26), true);
      return M.rotation.x = -Math.PI / 2, pr(u);
    }), a = zt(t);
    bt(a, 0, 0.56, 0, 50, 1.14, 1.98, 14939903);
    for (let p = 0; p < 39; p++) Ie(a, -24.7 + p * 1.3, 1.14, 0, 1.75, 0.78, 1.98, 16777215);
    let o = zt(t), r = ap.map(([p, E]) => bt(o, p, 0.94, E, 2.87, 0.24, 2.87, 1174934)), A = zt(t, 0, 0.9, 0), l = typeof document < "u" ? dn(A, "owner") : null;
    for (let p = 0; p < 12; p++) {
      let E = p * Math.PI / 6;
      bt(A, 2 * Math.cos(E), 1.92, 2 * Math.sin(E), 0.19, 3.84, 0.19, 16763669);
    }
    for (let p of [0, 3.8]) {
      let E = bt(A, 0, p, 0, 1, 1, 1, 16748808, new ve(2, 0.2, 6, 24));
      E.rotation.x = Math.PI / 2;
    }
    let c = zt(t), h = hs.map(([p, E]) => bt(c, p, 2.4, E, 1, 1, 1, 16766754, new ve(1.65, 0.15, 7, 32), true));
    return (p, E, u, M) => {
      let g = p?.key;
      if (t.visible = ["milk", "cheese", "tiles", "rescue"].includes(g) || !!(g === "freeze" && M), !t.visible) return;
      let { wave: m, cycle: d, gone: I } = As(p, E);
      e.g.position.set(0, 1.66, -13.8), e.g.scale.setScalar(2.85), e.g.rotation.y = g === "freeze" && Xn(p, E).green ? Math.PI : 0, e.animate(u, false, g === "cheese"), i.visible = g === "cheese", a.visible = g === "milk", o.visible = g === "tiles", A.visible = c.visible = g === "rescue", i.visible && s.forEach((S, C) => {
        S.parent.visible = !p.taken.includes(C), S.parent.position.y = He(...Er[C]), S.position.y = 1 + 0.19 * Math.sin(u * 3 + C) + Math.max(0, (p.start - E) / 220 - C * 0.18), S.rotation.y = u * 1.3 + C;
      }), a.visible && (a.position.z = m), o.visible && r.forEach((S, C) => {
        let Q = Wl(C, p, d);
        S.material.color.setHex(Q ? 851890 : 16721224), S.position.y = Q ? 0.98 : I ? -1 : 0.96 + 0.045 * Math.sin(u * 30);
      }), A.visible && (l?.animate(u, false, true), h.forEach((S, C) => {
        S.rotation.y = u * 1.6, S.material.color.setHex(p.taken.includes(C) ? 4325266 : 16768536), S.scale.setScalar(p.taken.includes(C) ? 0.5 : 1);
      }));
    };
  }
  var { sin: _t, cos: sn, abs: eo } = Math, yn = [16067919, 1558266, 16760080, 10306303, 1367445, 16738745], hi = 16764454, Ki = 1381674, an = 16777215, Up = /* @__PURE__ */ new Map();
  function xg(n) {
    return Up.has(n) || Up.set(n, { box: () => new ei(), ball: () => new li(0.5, 18, 12), cylinder: () => new ui(0.5, 0.5, 1, 20), ring: () => new ve(1, 0.065, 6, 48), cone: () => new ui(0.14, 0.5, 1, 12), gem: () => new xn(0.65) }[n]()), Up.get(n);
  }
  function Nt(n, t, e, i, s, a, o, r, A = "box", l = false) {
    let c = new Se(xg(A), l ? new Ve({ color: r }) : new Pi({ color: r }));
    return c.position.set(t, e, i), c.scale.set(s, a, o), n.add(c), c;
  }
  function Le(n) {
    let t = new ke();
    return n.add(t), t;
  }
  function Cp(n) {
    n.removeFromParent(), n.traverse((t) => {
      t.userData.unique && t.geometry.dispose(), t.material && (t.material.map?.userData.shared || t.material.map?.dispose(), t.material.dispose());
    });
  }
  function kp(n, t, e = false, i = false) {
    let s = Le(n), a = i ? 6605380 : hi, o = Nt(s, 0, 1.29, 0, 1, 0.93, 0.57, e ? Ki : yn[t % 6]);
    Nt(s, 0, 1.34, 0.299, 0.32, 0.34, 0.035, an).rotation.z = 0.78;
    let r = [];
    for (let h of [-1, 1]) {
      let p = Le(s);
      p.position.set(h * 0.724, 1.69, 0), Nt(p, 0, -0.43, 0, 0.41, 1, 0.48, a);
      let E = Le(s);
      E.position.set(0.26 * h, 0.88, 0), Nt(E, 0, -0.42, 0, 0.47, 0.84, 0.52, Ki), r.push(p, E);
    }
    Nt(s, 0, 2.11, 0, 0.85, 0.8, 0.79, a);
    for (let h of [-1, 1]) Nt(s, 0.17 * h, 2.18, 0.4, 0.075, 0.135, 0.026, Ki);
    Nt(s, 0, 1.995, 0.4, 0.26, 0.064, 0.025, Ki), !e && !i && (Nt(s, 0, 2.52, 0, 0.95, 0.17, 0.9, t % 2 ? Ki : 9584160), Nt(s, -0.21, 2.43, 0.41, 0.46, 0.21, 0.12, t % 2 ? Ki : 9584160));
    let A = Le(s);
    Nt(A, 0, 2.64, 0, 1, 0.23, 1, 16755970);
    for (let h = -1; h <= 1; h++) Nt(A, h * 0.38, 2.82, 0.33, 0.22, 0.34, 0.26, hi);
    A.visible = e;
    let l = Nt(s, 0, 0.08, 0, 0.97, 0.97, 0.97, 16758054, "ring", true);
    l.rotation.x = me, l.visible = false;
    let c = Nt(n, 0, 0.02, 0, 1.76, 0.022, 1.35, 1119785, "cylinder", true);
    return c.material.transparent = true, c.material.opacity = 0.29, { body: s, hat: A, aura: l, shirt: o, animate(h, p, E) {
      r.forEach((u, M) => {
        u.rotation.x = i && M % 2 === 0 ? -me : p ? _t(8 * h) * (M === 0 || M === 3 ? 0.61 : -0.61) : 0, u.rotation.z = E && M % 2 === 0 ? (2.37 + 0.57 * _t(h * 6)) * (M === 0 ? -1 : 1) : 0;
      }), s.rotation.z = E ? 0.18 * _t(h * 6) : 0;
    } };
  }
  function gs(n, t, e, i) {
    let s = new Xi(xg(t), new Ve(), e);
    s.frustumCulled = false;
    let a = new Me(), o = new Gt();
    return n.add(s), (r) => {
      for (let A = 0; A < e; A++) {
        let [l, c, h, p, E, u = p, M = p, g = 0] = i(A, r);
        a.position.set(l, c, h), a.scale.set(p, u, M), a.rotation.set(g * 0.4, g * 0.7, g), a.updateMatrix(), s.setMatrixAt(A, a.matrix), s.setColorAt(A, o.set(E));
      }
      s.instanceMatrix.needsUpdate = s.instanceColor.needsUpdate = true;
    };
  }
  function wg(n) {
    let t = Le(n), e = [];
    for (let [i, s, a] of [[-2.2, 2.9, 0.57], [-1.68, 4.32, 0.57], [-0.64, 5, 1.55], [0.5, 4.48, 0.84], [1.34, 3.62, 0.92], [2.05, 2.7, 0.59], [2.47, 1.7, 0.37]]) Nt(t, 0, i, 0, s, a, s * 0.84, 11594529);
    Nt(t, 0.1, 2.93, 0, 0.42, 1.17, 0.41, 6960147).rotation.z = -0.34, Nt(t, 1.08, 3.37, 0, 1.67, 0.52, 0.83, 5286936).rotation.z = 0.31, Nt(t, 0, 0.72, 2.04, 5.1, 0.34, 0.33, Ki);
    for (let i of [-1, 1]) {
      Nt(t, i * 1.12, 0.36, 2.1, 1.8, 0.79, 0.24, Ki);
      for (let a = 0; a < 3; a++) Nt(t, i * 1.12 + 0.21 * a - 0.27, 0.25 + a * 0.17, 2.255, 0.23, 0.18, 0.09, an);
      Nt(t, i * 1.62, -0.54, 2.14, 0.64, 0.32, 0.14, 16736879), Nt(t, i * 1.16, -2.61, 0, 0.38, 1, 0.38, Ki), Nt(t, i * 1.16, -3.11, 0.24, 1.3, 0.72, 1.65, 16722234), Nt(t, i * 1.16, -3.49, 0.24, 1.38, 0.23, 1.75, an);
      let s = Le(t);
      s.position.set(i * 2, 0.13, 0);
      for (let a = 0; a < 4; a++) Nt(s, i * (0.68 + a * 0.55), a * 0.64, 0, 1.26, 1.46 - 0.18 * a, 0.56, an);
      e.push(s);
    }
    return Nt(t, 0, -1.06, 2.16, 1.05, 0.73, 0.13, Ki), Nt(t, 0, -1.3, 2.25, 0.71, 0.25, 0.15, 16728684), { fruit: t, flap(i) {
      e[0].rotation.z = _t(i * 6) * 0.34, e[1].rotation.z = -e[0].rotation.z;
    } };
  }
  function KU(n, t, e) {
    let i = Ps(1283), s = e * 26, a = Array.from({ length: 500 }, () => [i() * 44 - 22, i() * 28, i() * 31 - 15]);
    if (t === "disco" || t === "dance") {
      let o = Nt(n, 0, 12, 0, 3.3, 3.3, 3.3, 13164031, "gem"), r = gs(n, "box", 128, (l, c) => [(l % 16 - 7.5) * 1.8, 1.1, -6.4 + Math.floor(l / 16) * 1.8, 1.72, yn[(l * 73 + Math.floor(c * 3)) % 6], 0.04, 1.72]);
      n.children.at(-1).material.transparent = true, n.children.at(-1).material.opacity = 0.44;
      let A = Array.from({ length: 6 * e }, (l, c) => Nt(n, 0, 12, 0, 0.085, 20, 0.085, yn[c % 6], "box", true));
      return (l) => {
        o.rotation.y = l * 2, r(l), A.forEach((c, h) => {
          let p = h * vn / A.length + l * 0.63;
          c.position.set(7 * _t(p), 6, 7 * sn(p)), c.rotation.set(-0.87, p, 0, "YXZ");
        });
      };
    }
    if (t === "volcano") {
      let o = Nt(n, -12, 4, -7, 12, 8, 12, 8010801, "cone");
      return Nt(n, -12, 8, -7, 3.32, 0.58, 3.32, 16733440, "cylinder", true), gs(n, "box", s, (r, A) => {
        let l = (A * 0.66 + r * 0.318) % 1;
        return [-12 + _t(r * 4) * l * 9, 8 + _t(l * si) * e * 4 - l ** 5 * 8, -7 + sn(r * 4) * l * 8, 0.43, r % 2 ? 16729879 : hi, 0.53, 0.47, A * 4 + r];
      });
    }
    if (t === "tsunami") {
      let o = Le(n);
      for (let r = -12; r <= 12; r++) {
        let A = e * 2.22 + _t(r * 4), l = Nt(o, r * 2, A / 2, 0, 2, A, 2, 40447);
        l.material.transparent = true, l.material.opacity = 0.76, Nt(o, r * 2, A, 0.52, 2, 1.06, 2.1, 11730943);
      }
      return (r) => {
        o.position.z = r * 8 % 46 - 23, o.position.y = _t(r * 4) * 0.5;
      };
    }
    if (t === "ufo") {
      let o = Array.from({ length: e }, (r, A) => {
        let l = Le(n);
        Nt(l, 0, 10, 0, 7, 0.97, 7, 5722790, "cylinder"), Nt(l, 0, 10.61, 0, 4, 2.61, 4, 1369851, "ball");
        for (let h = 0; h < 10; h++) Nt(l, 3.26 * _t(h * 0.628), 9.6, 3.26 * sn(h * 0.628), 0.55, 0.5, 0.55, 14221107, "ball", true);
        let c = Nt(l, 0, 4.9, 0, 8, 9.8, 8, 9699176, "cone", true);
        return c.material.transparent = true, c.material.opacity = 0.32, c.material.depthWrite = false, l;
      });
      return (r) => o.forEach((A, l) => {
        A.rotation.y = r, A.position.set(l ? l % 2 ? -11 : 11 : 0, 0.55 * _t(r * 2), l ? 4 : 0);
      });
    }
    if (t === "hole" || t === "tornado") {
      let o = t === "hole";
      if (o) {
        Nt(n, 0, 10, 0, 8, 8, 8, 459543, "ball", true);
        for (let r = 0; r < 5; r++) Nt(n, 0, 10, 0, 4 + r * 0.36, 4 + r * 0.36, 4, yn[r], "ring", true).rotation.x = r * 0.22;
      }
      return gs(n, "box", s * 4, (r, A) => {
        let l = (r * 0.647 + A * 0.35) % 1, c = r + A * 3, h = o ? 18 * (1 - l) : 1 + l * 6;
        return [_t(c) * h, o ? 10 + (1 - l) * _t(r * 34) * 6 : l * 16, sn(c) * h, o ? 0.74 * (1 - l) : 1.28, o ? yn[r % 6] : r % 3 ? 11257847 : 16120831, 0.56, 0.73, c];
      });
    }
    if (["meteors", "ice", "storm"].includes(t)) {
      let o = t === "ice", r = t === "storm", A = Le(n);
      if (r) for (let c = 0; c < 5; c++) Nt(A, 0, c * 3 + 2, 0, 0.38, 4, 0.38, 14155007, "box", true).rotation.z = c % 2 ? 0.6 : -0.6;
      let l = gs(n, o ? "ball" : "box", s * (o || r ? 4 : 2), (c, h) => {
        let [p, E, u] = a[c], M = 28 - (E + h * (o ? 2.8 : 15)) % 28;
        return [p + (o ? _t(h + c) : M * 0.24), M, u, r ? 0.045 : o ? 0.18 : 0.51, o ? an : r ? 7981823 : c % 2 ? 16737280 : hi, o ? 0.18 : r ? 1.12 : 1.8, r ? 0.04 : o ? 0.18 : 0.46, o ? 0 : -0.24];
      });
      return (c) => {
        A.position.x = 13 * _t(Math.floor(c / 2) * 67), A.visible = c % 2 < 0.24, l(c);
      };
    }
    if (t === "taco") {
      let o = Array.from({ length: e * 9 }, () => {
        let r = Le(n);
        Nt(r, 0, 0.15, 0, 1.73, 0.82, 0.49, 5817133);
        for (let A of [-1, 1]) Nt(r, 0, 0, A * 0.33, 1.94, 0.45, 1.94, hi, "cylinder").rotation.x = me;
        return Nt(r, 0.25, 0.87, 0, 0.46, 0.42, 0.35, 16069667), r;
      });
      return (r) => o.forEach((A, l) => {
        let [c, h, p] = a[l];
        A.position.set(c, 25 - (h + r * 6) % 26, p), A.rotation.set(0, r + l, r * 0.68 + l);
      });
    }
    if (t === "dino") {
      let o = Le(n);
      for (let [r, A, l, c, h] of [[0, 3, 4, 3, 3], [2, 5, 2, 3, 2], [3.3, 6, 4, 2.6, 2.6], [-2.7, 3, 2, 1.7, 2], [-4, 3.6, 2, 1.3, 1]]) Nt(o, r, A, 0, l, c, h, 5292327);
      for (let r of [-1, 1]) {
        Nt(o, 3.87, 6.4, 1.33 * r, 0.42, 0.52, 0.16, Ki), Nt(o, 0, 1.2, 1.17 * r, 1.5, 2.4, 1.33, 2466868), Nt(o, 4.32, 5.38, 1.33 * r, 1.96, 0.22, 0.15, Ki);
        for (let A = 0; A < 3; A++) Nt(o, 3.78 + A * 0.51, 5.32, 1.42 * r, 0.24, 0.29, 0.11, an);
      }
      for (let r = 0; r < 4; r++) Nt(o, -2.68 + r, 4.41, 0, 0.83, 0.85, 0.7, 16744736).rotation.z = 0.77;
      return (r) => {
        o.position.set(_t(r * 0.46) * 13, 0.66 * eo(_t(r * 6)), 8 * sn(r * 0.46)), o.rotation.y = r * 0.46, o.scale.setScalar(0.86 + e * 0.13);
      };
    }
    if (t === "rainbow") {
      for (let o = 0; o < 7; o++) {
        let r = 19 - o * 0.79, A = Nt(n, 0, 0, -17, r, r, 7, yn[o % 6], "ring", true);
        A.geometry = new ve(1, 0.024, 8, 60, si), A.userData.unique = true;
      }
      return (o) => n.rotation.z = 0.055 * _t(o);
    }
    if (t === "galaxy") {
      let o = [7494907, 13910957, 3455999].map((A, l) => {
        let c = Le(n);
        return Nt(c, 0, 0, 0, 5, 5, 5, A, "ball"), Nt(c, 0, 0, 0, 3.8, 3.8, 3.8, yn[l], "ring", true).rotation.x = 1.1, c;
      }), r = gs(n, "gem", s * 4, (A, l) => {
        let [c, h, p] = a[A];
        return [c * 2, h + 2, p * 2, 0.18 + 0.095 * _t(A + l * 3), an];
      });
      return (A) => {
        r(A), o.forEach((l, c) => l.position.set(23 * _t(A * 0.21 + c * 2), 13 + 3 * _t(c + A * 0.47), 13 * sn(A * 0.21 + c * 2)));
      };
    }
    if (t === "elephant" || t === "neon") return Rp(n, t, true);
    if (t === "giant") {
      let o = ["owner", "mouse"].map((r, A) => {
        let l = Le(n), c = typeof document < "u" ? dn(l, r) : kp(l, A, true);
        return l.scale.setScalar((A ? 2.45 : 2.22) + e * 0.19), { a: l, person: c };
      });
      return (r) => o.forEach(({ a: A, person: l }, c) => {
        let h = c ? 1 : -1;
        A.position.set(h * 4.6, 0.32 + eo(_t(r * 3 + c)) * 0.68, -6.6), A.rotation.y = -h * 0.29 + 0.23 * _t(r * 2), l.animate(r + c, false, true);
      });
    }
    if (t === "zombie") {
      let o = Array.from({ length: e * 4 }, (r, A) => {
        let l = Le(n);
        return l.scale.setScalar(1.13), { a: l, person: kp(l, A, false, true) };
      });
      return (r) => o.forEach(({ a: A, person: l }, c) => {
        A.position.set(_t(r * 0.64 + c * 3) * 12, 0.3, sn(r * 0.64 + c * 3) * 8), A.rotation.y = r * 0.64 + c * 3 + me, l.animate(r, true, false);
      });
    }
    if (t === "fireworks") return gs(n, "box", e * 192, (o, r) => {
      let A = o % 6, l = Math.floor(o / 6), c = 2 * si * (l % 32) / 32, h = r * 0.41 + A / 6, p = h % 1, E = Math.floor(h), u = (A % 2 ? 1 : -1) * (8.6 + 3.6 * (A % 3)), M = -13 + 1.9 * _t(A * 1.6), g = 8.4 + A % 3 * 1.36;
      if (p < 0.27) {
        let Q = Math.max(0, p / 0.27 - l * 0.018);
        return [u, 1 + Q * (g - 1), M, l > 15 ? 0 : 0.16 * (1 - l / 17), 16768359, 0.36, 0.14];
      }
      let m = (p - 0.27) / 0.73, d = 1 - (1 - m) ** 3, I = (l < 32 ? 3.23 : 2.26) * d, S = c + A + E, C = 0.244 * (1 - m * m);
      return [u + I * _t(S), g + I * sn(S) - 1.9 * m * m, M + _t(o * 8) * I * 0.5, C, l % 5 === 0 ? an : yn[(E + A) % 6], C * 1.75, C, S + m * 0.76];
    });
    if (t === "bang" || t === "collapse") {
      let o = t === "collapse";
      return gs(n, "box", e * 138, (r, A) => {
        let l = r % 6, c = (A * 0.61 + l / 6) % 1, h = o ? 1 : c * 25, p = o ? a[r][0] : 0, E = o ? a[r][2] : 0;
        return [p + h * _t(r * 1.76), o ? c * 21 : 2 + eo(_t(r * 2)) * h, E + h * sn(r * 5), o ? 1.45 : 1 - c, yn[(r + Math.floor(A)) % 6], 1, 1, r + A * 4];
      });
    }
    if (t === "mystery") {
      let o = Le(n), { fruit: r, flap: A } = wg(n);
      Nt(o, 0, 0, 0, 5, 5, 5, 11019247);
      for (let c of [-1, 1]) Nt(o, 0, 0, c * 2.51, 0.9, 5.1, 0.13, hi), Nt(o, c * 2.51, 0, 0, 0.13, 5.1, 0.9, hi), Nt(o, c * 0.73, 3.12, 0, 0.95, 0.66, 0.87, hi, "ring").rotation.z = c * 0.47;
      Nt(o, 0, 1.97, 0, 5.4, 1.1, 5.4, 16595341), Nt(o, 0, 1.97, 0, 5.42, 0.34, 5.42, hi);
      let l = gs(n, "gem", s * 2, (c, h) => {
        let p = (h * 0.64 + c * 0.137) % 1, E = p * 12.56 + h * 2 + c * 0.04;
        return [_t(E) * 4.76, p * 12 - 5, sn(E) * 4.76, 0.22 + 0.16 * _t(c), c % 2 ? an : hi];
      });
      return (c, h) => {
        let p = jn.smoothstep(h, 0.19, 0.33);
        n.position.y = 5.9 + _t(c * 2) * 0.53, o.rotation.y = c * 2, o.scale.setScalar(1 - p), o.visible = p < 1, r.rotation.y = 0.46 * _t(c * 1.65), r.scale.setScalar(p * 1.12), A(c), l(c);
      };
    }
    return () => {
    };
  }
  function Fg(n, t, e) {
    let i = Vg(n), s = Dg(), a = ["elephant", "neon"].map((d) => {
      let I = Le(n), S = Rp(I, d);
      return (C, Q, B) => {
        I.visible = !Q[d] && !B, I.visible && S(C);
      };
    }), o = 0, r = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map(), l = Le(n), c = hs.map(([d, I], S) => Nt(l, d, 0.89, I, 3.8, 0.08, 3.8, Sr[S], "box", true)), h = Nt(l, 0, 0, 0, 1.85, 1.85, 1.85, an, "ring", true), p = Nt(l, 0, 0, 0, 2, 2, 2, hi, "ring", true);
    p.rotation.x = me;
    let E = n.children.filter((d) => d.name === "Beam"), u = [];
    for (let d of t.root.children) {
      if (!d.isMesh) continue;
      let I = d.instanceColor || d.geometry.attributes.color;
      for (let [S, C] of [["grass", nt.turf], ["stage", nt.blue]]) {
        if (!d.instanceColor && !d.name.startsWith(S === "grass" ? "Floating base" : "Main stage")) continue;
        let Q = new Gt(C), B = [];
        for (let q = 0; q < I.count; q++) Math.abs(I.getX(q) - Q.r) + eo(I.getY(q) - Q.g) + eo(I.getZ(q) - Q.b) < 1e-4 && B.push(q);
        u.push({ attr: I, ids: B, key: S });
      }
    }
    let M = "", g = { night: 1054778, sunset: 15883577, moon: 9899575, space: 1444920, rainbow: 16720639, storm: 2502981, heaven: 16771789 }, m = new Gt();
    return function(I, S, C, Q, B, q, U) {
      let { world: R, fx: k, game: y } = I, V = k.galaxy ? "space" : k.storm ? "storm" : k.disco ? "night" : k.rainbow ? "rainbow" : R.sky, w = V === "rainbow" ? m.setHSL(C * 0.16 % 1, 0.75, 0.55) : m.set(g[V] || an);
      e.sky.skyColor.value.set(w.r, w.g, w.b), e.sky.mixSky.value = V === "day" ? 0 : 0.93, e.props.visible = R.islands, E.forEach((_) => _.visible = R.beams && R.lights);
      let T = R.lights ? ["space", "night", "storm", "moon"].includes(V) ? 0.36 : 1 : 0.07;
      e.sun.intensity = T * 2.58, e.ambient.intensity = T * 1.33, e.rim.intensity = T * 1.32, e.rim.color.set(16775935), (k.disco || k.dance) && (e.rim.color.setHSL(C * 0.36 % 1, 1, 0.56), e.rim.intensity = R.lights ? 2.58 : 0), n.fog.near = R.fog ? 13 : 75, n.fog.far = R.fog ? 80 : 155;
      let N = R.grass + R.stage + !!k.ice;
      if (N !== M) {
        for (let { attr: _, ids: H, key: Rt } of u) {
          let ct = new Gt(Rt === "grass" && k.ice ? 9497087 : R[Rt]);
          for (let mt of H) _.setXYZ(mt, ct.r, ct.g, ct.b);
          _.needsUpdate = true;
        }
        M = N;
      }
      for (let [_, H] of A) k[_]?.start !== H.start && (H.g.traverse((Rt) => {
        Rt.isInstancedMesh && Rt.dispose();
      }), Cp(H.g), A.delete(_));
      for (let [_, H] of Object.entries(k)) {
        if (!A.has(_)) {
          let Rt = Le(n);
          A.set(_, { g: Rt, start: H.start, animate: KU(Rt, _, H.power) });
        }
        A.get(_).animate(U ? 0.85 : (S - H.start) * 1e-3, (S - H.start) / (H.end - H.start));
      }
      let W = k.bang || k.collapse, b = W && !U ? _t(si * Math.min(1, (S - W.start) / (W.end - W.start))) : 0;
      t.root.children.forEach((_, H) => {
        if (_ !== t.crown) {
          if (_.name === "Portal") {
            let Rt = B.pose();
            _.visible = !(B.following?.() && q.position.z > 16 && Rt.z > 10 && Math.abs(q.position.x) < 9);
          }
          _.position.y = b * (k.bang ? _t(H * 2) * 4 : H % 6 * 1.8), _.rotation.z = b * _t(H) * 0.28;
        }
      }), i(y, S, C, I.story);
      for (let _ of a) _(C, k, I.story);
      let X = Math.max(0, Math.min(0.14, (S - o) / 1e3));
      o = S, t.crown.visible = !I.story && !k.giant && q.position.distanceToSquared(t.crown.position) > 16, k.storm && !U && Math.floor(C * 10) % 20 < 2 && q.rotateZ(7e-3 * _t(C * 75));
      for (let [_, H] of r) I.players[_] || (Cp(H.g), r.delete(_));
      for (let [_, H] of Object.values(I.players).entries()) {
        let Rt = H.admin ? H.role : "bacon";
        if (r.has(H.id) && r.get(H.id).skin !== Rt && (Cp(r.get(H.id).g), r.delete(H.id)), !r.has(H.id)) {
          let ht = Le(n), Vt = kp(ht, _, H.admin), Kt = typeof document < "u" && dn(ht, Rt);
          Kt && (Vt.body.visible = false, Kt.g.add(Vt.hat, Vt.aura), Vt.body = Kt.g, Vt.animate = Kt.animate, Rt === "bacon" && (Vt.shirt = Kt.body.children[0]), Vt.hat.position.y = Rt === "owner" ? 0.89 : Rt === "mouse" ? 0.45 : 0.15), r.set(H.id, { ...Vt, g: ht, index: _, skin: Rt });
        }
        let ct = r.get(H.id), mt = H.id === Q, O = mt ? { ...B.pose() } : { ...H };
        if (H.bot && !H.admin && !H.mods.freeze && !y && Math.abs(H.x) < 10) {
          let ht = C * 0.97 + _ * 2;
          O.x += 2 * Math.sin(ht), O.z += 1.55 * Math.cos(ht), O.yaw = Math.atan2(-2 * Math.cos(ht), 1.55 * Math.sin(ht));
        }
        let lt = ct.warp !== H.warp || ct.mine !== mt, Ct = lt || mt || H.bot ? 1 : 1 - Math.exp(-17 * X), v = ct.g.position, P = v.x + (O.x - v.x) * Ct, gt = v.z + (O.z - v.z) * Ct, yt = lt ? 0 : Math.hypot(P - v.x, gt - v.z);
        ct.warp = H.warp, ct.mine = mt, ct.step = (ct.step || 0) + yt * 1.96, ct.air = (ct.air || 0) + (O.air - (ct.air || 0)) * Ct;
        let f = yt > 7e-4, tt = Math.hypot(P - q.position.x, gt - q.position.z) < 1.33 && Math.abs(q.position.y - ct.air - 1.4 - (He(P, gt) ?? 0)) < 2.3;
        ct.g.position.set(P, He(P, gt) ?? 0, gt);
        let st = si + O.yaw - ct.g.rotation.y;
        ct.g.rotation.y += Math.atan2(_t(st), sn(st)) * Ct, ct.g.visible = !(mt && B.firstPerson()) && (mt || B.watching?.() === H.id || !tt);
        let x = !!(k.dance || H.mods.dance || y?.key === "rhythm" || !f && (H.bag.includes(7) || k.disco));
        ct.animate(C + _, f, x, ct.air, ct.step), ct.body.scale.setScalar(H.mods.giant ? 2.5 : H.mods.mini ? 0.48 : 1);
        let L = k.tornado || k.ufo && Math.hypot(P, gt) < 6;
        ct.body.position.y = (H.mods.fly ? 4 : 0) + (L ? 3 + _t(C * 4 + _) * 1.7 : 0) + (x ? eo(_t(C * 6)) * 0.41 : 0) + ct.air, B.track?.(H.id, P, gt, ct.body.position.y), k.tornado ? ct.body.rotation.y = C * 5 : ct.body.rotation.y = 0, H.bag.includes(1) && (ct.pet || (ct.pet = wg(ct.g)), ct.pet.fruit.position.set(1.3, 1.87 + 0.28 * _t(C * 3), 0.14), ct.pet.fruit.scale.setScalar(0.185), ct.pet.flap(C)), ct.hat.visible = H.bag.includes(3), ct.aura.visible = !!H.mutation || H.bag.includes(6);
        let ot = H.mutation?.key, rt = m.set(cs[ot] || (H.bag.includes(4) ? 9191423 : H.admin ? Ki : yn[ct.index % 6]));
        ot === "Rainbow" && rt.setHSL(C * 0.28 % 1, 1, 0.54), ct.shirt.material.color.copy(rt), !ot && !H.bag.includes(4) && ct.skin === "bacon" && ct.shirt.material.color.set(16777215), ct.aura.material.color.set(ot ? rt : hi), ct.style !== ot && (ct.style = ot, ct.body.traverse((ht) => {
          ht.material?.emissive && (ht.material.transparent = ot === "Ghost", ht.material.opacity = ot === "Ghost" ? 0.38 : 1, ht.material.emissive.set(cs[ot] || 0).multiplyScalar(0.36), ht.material.needsUpdate = true);
        }));
      }
      if (k.giant) {
        let _ = A.get("giant").g;
        for (let H of _.children) H.visible = q.position.y > 13 || Math.hypot(H.position.x - q.position.x, H.position.z - q.position.z) > 3.35;
      }
      s(I, r, q, S, Q);
      let J = y?.key;
      p.material.color.set(hi);
      for (let _ of c) _.visible = J === "pads";
      if (h.visible = p.visible = false, J === "pads" || J === "sprint") {
        let _ = J === "pads" ? $s(y, S) : (y.scores[Q] || 0) % 4, [H, Rt] = (J === "pads" ? hs : Ll)[_];
        h.visible = p.visible = true, h.position.set(H, 2.8 + 0.29 * _t(C * 3), Rt), h.rotation.y = C * 0.81, p.position.set(H, 1.11, Rt), p.scale.setScalar(2.51 + 0.36 * _t(C * 5)), h.material.color.set(J === "pads" ? Sr[_] : hi);
      } else if (J === "jump") {
        let _ = B.pose(), H = Xn(y, S);
        p.visible = true, p.position.set(_.x, 1.14, _.z), p.material.color.set(H.jump ? 5635890 : hi), p.scale.setScalar(1 + Math.max(0, 2200 - H.pos) / 150);
      }
    };
  }
  var { clamp: on, lerp: yp } = jn, di = (n) => document.getElementById(n), fU = [[[0, 24.4, 54], [0, 3.46, 0], 33, 54], [[0, 70, 1.1], [0, 0, 1], 43, 48], [[-21, 6.7, 5.1], [0, 3.7, -6.4], 71, 99], [[0, 4.25, -15.3], [0, 1.45, 2], 59, 105]];
  function vl(n) {
    let [t, e, i, s] = fU[n], a = new D(...t).sub(new D(...e));
    return { target: new D(...e), distance: a.length(), pitch: Math.asin(a.y / a.length()), yaw: Math.atan2(a.x, a.z), fov: i, hfov: s };
  }
  function Tg(n, t) {
    let e = vl(0), i = vl(0), s = false, a, o = null, r = null, A = false, l, c, h = -1, p, E, u, M = 0, g = 0, m, d = 0, I = false, S = Date.now, C = new D(0, 2.03, 14.3), Q = true, B = 6.6, q = 6.6, U = 0, R = 0, k = 0, y = 0, V = 0, w = /* @__PURE__ */ new Map(), T = /* @__PURE__ */ new Set(), N = di("stick"), W = di("views"), b = di("camera"), X = di("tip");
    function J(x) {
      W.hidden = !x || !c?.admin || I, b.setAttribute("aria-expanded", x);
    }
    b.onclick = () => J(W.hidden), document.addEventListener("pointerdown", (x) => {
      !W.contains(x.target) && !b.contains(x.target) && J(false);
    });
    function _() {
      T.clear(), w.clear(), o = r = null, y = V = 0, N.firstElementChild.style.transform = "";
    }
    function H(x, L = 0) {
      if (!x && !c?.admin) return;
      J(false), _(), x || (M = g = 0, c && m({ type: "move", ...gt(), warp: h })), s = x, E = null, u = null, document.body.classList.toggle("walking", x), clearTimeout(a), X.hidden = true;
      let ot = navigator.maxTouchPoints > 0 || matchMedia("(pointer: coarse)").matches;
      N.hidden = !x || !ot, di("orbit").setAttribute("aria-pressed", !x), di("walk").setAttribute("aria-pressed", x), x ? (k = 0.095, R = U, X.textContent = ot ? "Слева — движение, справа — поворот камеры" : "WASD или стрелки — движение · Веди мышью с зажатой кнопкой — обзор", X.hidden = false, a = setTimeout(() => X.hidden = true, 4400)) : (i = vl(L), e = vl(L)), Rt();
    }
    function Rt() {
      let { fov: x, hfov: L } = s || E ? { fov: 68, hfov: 72 } : i, ot = 2 * Math.atan(Math.tan(L * Math.PI / 360) / n.aspect) * 180 / Math.PI;
      n.fov = Math.min(s ? 97 : 130, Math.max(x, ot));
      let rt = !s && i.fov === 33 && innerHeight < 520 ? 10 : 0;
      n.setViewOffset(innerWidth, innerHeight, 0, rt, innerWidth, innerHeight), n.updateProjectionMatrix();
    }
    [...W.children].forEach((x, L) => x.onclick = () => H(false, L)), di("orbit").onclick = () => H(false), di("walk").onclick = () => H(true), di("perspective").onclick = () => {
      Q = !Q, Q && q < 2 && (q = 6.6), di("perspective").textContent = Q ? "1-е лицо" : "3-е лицо", k = 0.095;
    };
    let ct = di("expand");
    document.fullscreenEnabled || (ct.hidden = true), ct.onclick = async () => {
      try {
        document.fullscreenElement ? await document.exitFullscreen() : (await document.documentElement.requestFullscreen(), navigator.maxTouchPoints > 0 && screen.orientation?.lock && await screen.orientation.lock("landscape").catch(() => {
        }));
      } catch {
        ct.hidden = true;
      }
    }, document.addEventListener("fullscreenchange", () => {
      let x = !!document.fullscreenElement;
      ct.title = x ? "Выйти из полного экрана" : "Полный экран", ct.setAttribute("aria-label", ct.title), ct.querySelector("path").setAttribute("d", x ? "M9 3v6H3m12-6v6h6m0 6h-6v6m-6 0v-6H3" : "M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5m0 6v5a1 1 0 0 1-1 1h-5m-6 0H4a1 1 0 0 1-1-1v-5");
    });
    function mt(x) {
      let L = N.getBoundingClientRect(), ot = x.clientX - L.left - L.width / 2, rt = x.clientY - L.top - L.height / 2, ht = L.width * 0.29, Vt = Math.hypot(ot, rt), Kt = Vt < ht * 0.115 ? 1 / 0 : Math.max(ht, Vt);
      y = ot / Kt, V = -rt / Kt, N.firstElementChild.style.transform = "translate(" + y * ht + "px," + -V * ht + "px)";
    }
    N.onpointerdown = (x) => {
      o === null && (I || !s || (x.preventDefault(), o = x.pointerId, N.setPointerCapture(o), mt(x)));
    }, N.onpointermove = (x) => {
      x.pointerId === o && mt(x);
    }, N.onpointercancel = N.onpointerup = N.onlostpointercapture = (x) => {
      o === x.pointerId && (y = V = 0, o = null, N.firstElementChild.style.transform = "");
    }, window.addEventListener("keydown", (x) => {
      if (!(I || x.target.matches("input,select,textarea") || document.querySelector("#panel[open]"))) {
        if (x.code === "Space") {
          x.preventDefault(), !x.repeat && s && (T.add("Space"), tt());
          return;
        }
        if (x.code === "Escape" && di("community")?.open) {
          di("community").close();
          return;
        }
        if (x.code === "Escape") {
          W.hidden ? s && c?.admin && H(false) : J(false);
          return;
        }
        T.add(x.code);
      }
    }), window.addEventListener("keyup", (x) => T.delete(x.code)), window.addEventListener("blur", _), document.addEventListener("visibilitychange", _), t.oncontextmenu = (x) => x.preventDefault(), t.onpointerdown = (x) => {
      I || (t.setPointerCapture(x.pointerId), w.set(x.pointerId, [x.clientX, x.clientY]));
    };
    let O = () => {
      let [x, L] = w.values();
      return Math.max(1, Math.hypot(x[0] - L[0], x[1] - L[1]));
    };
    function lt(x) {
      if (!I) {
        if (E) {
          B = on(B * x, 3, 12);
          return;
        }
        if (!s) {
          i.distance = on(i.distance * x, 5.6, 93);
          return;
        }
        Q ? (q = on(q * x, 1.55, 16), q <= 1.56 && (Q = false)) : x > 1.01 && (Q = true, q = 2.3), di("perspective").textContent = Q ? "1-е лицо" : "3-е лицо";
      }
    }
    t.onwheel = (x) => {
      x.preventDefault(), lt(Math.exp(on(x.deltaY * (x.deltaMode ? 16 : 1) * 13e-4, -0.33, 0.33)));
    }, t.onpointermove = (x) => {
      let L = w.get(x.pointerId);
      if (!L) return;
      let ot = x.clientX - L[0], rt = x.clientY - L[1], ht = w.size > 1, Vt = ht ? O() : 0;
      if (w.set(x.pointerId, [x.clientX, x.clientY]), ht) lt(Vt / O());
      else if (s || E) R -= ot * 5e-3, k = on(k - rt * 45e-4, -1.4, 1.4);
      else if (x.buttons === 2 || x.shiftKey) {
        let Kt = i.distance / innerHeight;
        i.target.x = on(i.target.x - (ot * Math.cos(i.yaw) + rt * Math.sin(i.yaw)) * Kt, -17, 17), i.target.z = on(i.target.z + (ot * Math.sin(i.yaw) - rt * Math.cos(i.yaw)) * Kt, -11, 13);
      } else i.yaw -= ot * 6e-3, i.pitch = on(i.pitch + rt * 5e-3, 0.022, Math.PI / 2 - 1e-3);
    }, t.onpointercancel = t.onpointerup = t.onlostpointercapture = (x) => w.delete(x.pointerId);
    function Ct(x) {
      let L = (...$) => Number($.some((Et) => T.has(Et))), ot = V + L("KeyW", "ArrowUp") - L("KeyS", "ArrowDown"), rt = y + L("KeyD", "ArrowRight") - L("KeyA", "ArrowLeft");
      R += x * 1.9 * (L("KeyQ") - L("KeyE"));
      let ht = l?.story?.pauseAt != null || l?.game && ["freeze", "tiles", "milk", "cheese", "rescue"].includes(l.game.key) && S() < l.game.start, Vt = (c?.mods.freeze || I || ht ? 0 : x * 7 * (l?.world.speed || 1)) / Math.max(1, Math.hypot(ot, rt)), Kt = Vt * (rt * Math.cos(R) - ot * Math.sin(R)), K = -Vt * (rt * Math.sin(R) + ot * Math.cos(R));
      if (!Q) U = R;
      else if (Math.hypot(Kt, K) > 1e-4) {
        let $ = Math.atan2(-Kt, -K) - U;
        U += Math.atan2(Math.sin($), Math.cos($)) * (1 - Math.exp(-19 * x));
      }
      let Y = ($, Et) => {
        let at = He($, Et);
        return at !== null && at - He(C.x, C.z) < 0.94;
      };
      Y(C.x + Kt, C.z) && (C.x += Kt), Y(C.x, C.z + K) && (C.z += K);
      let z = Math.abs(Math.abs(C.x) - 11.5) < 1.86 && Math.abs(Math.abs(C.z) - 9.1) < 1.86;
      if (z && !A && !c?.mods.freeze && l?.game?.key !== "jump" && (g = 13 * Math.sqrt(l?.world.jump || 1)), A = z, !ht && (r !== null || T.has("Space")) && tt(), (M > 0 || g > 0) && (g -= x * 21 * (l?.world.gravity || 1), M = on(M + x * g, 0, 9), M || (g = 0, f?.())), C.y = yp(C.y, 1.9 + He(C.x, C.z), 1 - Math.exp(-14 * x)), n.position.copy(C), n.position.y += M + (c?.mods.fly ? 4 : 0) + (l?.fx.tornado || l?.fx.ufo && Math.hypot(C.x, C.z) < 6 ? 3 : 0), n.rotation.set(k, R, 0, "YXZ"), Q) {
        let $ = l?.game?.key === "tiles", Et = on(k - ($ ? 1.23 : 0.37), -1.42, 0.25);
        B = yp(B, q, 1 - Math.exp(-18 * x));
        let at = $ ? Math.max(6, B * 1.48) : B;
        n.rotation.set(Et, R, 0, "YXZ"), n.translateZ(at), n.position.z < -14.8 && Math.abs(n.position.x) < 14.7 && (n.position.z = -14.8, n.position.y += 0.9, n.lookAt(C.x, C.y + M, C.z));
        let Wt = M + 1.4 + He(C.x, C.z);
        n.position.y < Wt && (n.position.y = Wt, n.lookAt(C.x, Wt + 0.5, C.z));
      }
    }
    function v({ x, z: L, air: ot, mods: rt }) {
      let ht = He(x, L) + 1.45 + (ot || 0) + (rt?.fly ? 4 : 0);
      n.position.set(x, ht, L), n.rotation.set(on(k, -1.32, -0.11), R, 0, "YXZ"), n.translateZ(B), n.position.z < -14.8 && Math.abs(n.position.x) < 14.7 && (n.position.z = -14.8, n.lookAt(x, ht, L));
    }
    function P(x) {
      if (E && !l.players[E] && H(true), E && l?.players[E]) {
        v(u ?? l.players[E]);
        return;
      }
      if (s) {
        Ct(x), c && performance.now() - d >= (l?.game ? 140 : 210) && sendMove();
        return;
      }
      let L = 1 - Math.exp(-17 * x);
      for (let Kt of ["distance", "pitch", "yaw"]) e[Kt] = yp(e[Kt], i[Kt], L);
      e.target.lerp(i.target, L);
      let { target: ot, distance: rt, pitch: ht, yaw: Vt } = e;
      n.position.setFromSphericalCoords(rt, Math.PI / 2 - ht, Vt).add(ot), n.lookAt(ot);
    }
    // [site] rounded and ~5 a second; between challenges only when something changed (40 players share one room). In a
    // challenge always: waves and tiles are judged by where a player stands.
    
    let sent = "", sentAt = 0;
    function sendMove() {
      let x = { type: "move", x: +C.x.toFixed(2), z: +C.z.toFixed(2), air: +M.toFixed(2), yaw: +U.toFixed(2), warp: h }, L = JSON.stringify(x), ot = performance.now();
      L === sent && !l?.game && ot - sentAt < 5e3 || (m(x), sent = L, sentAt = ot), d = ot;
    }
    function gt() {
      return { x: C.x, z: C.z, air: M, yaw: U };
    }
    let yt, f;
    function tt() {
      !s || I || c?.mods.freeze || M > 0 || g > 0 || l?.story?.pauseAt != null || (g = 8.4 * Math.sqrt(l?.world.jump || 1), yt?.(), l?.game?.key === "jump" && m({ type: "answer" }));
    }
    function st(x, L, ot, rt = Date.now) {
      S = rt, l = x, m = ot, c = x.players[L], c && (p !== L || !c.admin && !s) && (document.body.classList.toggle("host", !!c.admin), H(true), X.hidden = true), c && (c.warp !== h || p !== L) && (p = L, h = c.warp, M = g = 0, C.set(c.x, He(c.x, c.z) + 1.9, c.z), R = U = c.yaw, k = 0.095);
    }
    return { resize: Rt, update: P, sync: st, pose: gt, jump: tt, holdJump(x) {
      I || !s || r !== null || (r = x, tt());
    }, releaseJump(x) {
      x === r && (r = null);
    }, onJump(x, L) {
      yt = x, f = L;
    }, canUse: () => s && !I && !!c && !c.mods.freeze, following: () => s && Q, firstPerson: () => s && !Q, watching: () => E, track(x, L, ot, rt) {
      x === E && (u = { x: L, z: ot, air: rt }, v(u));
    }, orbit() {
      c?.admin && H(false);
    }, spectate(x) {
      c?.admin && (H(false), E = x, R = l.players[x]?.x < 0 ? -0.4 : 0.4, k = -0.48, B = 5.6, Rt());
    }, walk() {
      s || H(true), X.hidden = true;
    }, block(x) {
      I = x, _();
    } };
  }
  var ea = (n) => document.getElementById(n);
  async function WU() {
    let n = await (await fetch("/arena/bacon.glb")).arrayBuffer();
    await tg(n);
    let t = new Yl({ canvas: ea("arena"), antialias: true, alpha: false, powerPreference: "high-performance" });
    t.shadowMap.enabled = true, t.shadowMap.type = GA, t.shadowMap.autoUpdate = false, t.shadowMap.needsUpdate = true;
    let e = new Gs(), i = new we(45, 1, 0.08, 250), s = cg(e), a = xl(e), o = Tg(i, t.domElement), r = Fg(e, a, s), A = Wg(o), l = window.Telegram?.WebApp;
    l?.ready?.(), l?.isVersionAtLeast?.("7.7") && l.disableVerticalSwipes?.();
    let c, h = false, p = ea("captions"), E = p.getContext("2d");
    function u() {
      t.setPixelRatio(Math.min(2, devicePixelRatio, Math.sqrt(28e5 / (innerWidth * innerHeight))));
      let I = Math.min(innerWidth, innerHeight * 16 / 9);
      t.setSize(h ? I : innerWidth, h ? I * 9 / 16 : innerHeight, false), i.aspect = innerWidth / innerHeight, o.resize();
    }
    window.addEventListener("resize", u), u();
    let M = performance.now(), g = 0, m = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function d(I) {
      // [site] a game of the site lies over the island: a few frames a second are enough behind it.
      if (document.body.dataset.site && I - M < 180) return void requestAnimationFrame(d);
      let S = Math.min(0.09, (I - M) * 1e-3);
      M = I, !m && A.state?.story?.pauseAt == null && (g += S);
      let C = A.state, Q = A.now(), B = fl(C?.story, Q);
      if (h !== (B !== null) && (h = B !== null, p.hidden = !h, ea("arena").style.filter = "", h || A.audio.score(null), u()), h) {
        c ?? (c = pg());
        let q = c(B);
        t.render(q.scene, q.camera), ea("arena").style.filter = B >= 58 && B < 63.45 ? "grayscale(1)" : "", Eg(E, B, C.story.owner), A.audio.score(B, C.story.pauseAt != null), requestAnimationFrame(d);
        return;
      }
      o.update(C?.story?.pauseAt != null ? 0 : S), a.update(g, i.position, o.following() ? o.pose() : null), A.state && r(A.state, A.state.story?.pauseAt ?? A.now(), g, A.id, o, i, m), t.render(e, i), requestAnimationFrame(d);
    }
    d(M), ea("loader").hidden = true, ea("hud").hidden = false;
  }
  WU().catch((n) => {
    ea("loader").querySelector("span").textContent = "Для просмотра арены нужен браузер с WebGL 2", console.error(n);
  });
})();

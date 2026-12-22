// =============================================================================
// SYNWAVE - src/qr.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The QR encoder. The symbol of the digest was read back by an independent
// decoder when it was recorded, as were all lengths from 1 to 213 bytes.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { checkWords, qrMatrix } from "./qr";

const ADDRESS = "otpauth://totp/SYNWAVE:ana?secret=JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP&issuer=SYNWAVE";
const picture = (matrix: boolean[][]) => matrix.map((row) => row.map(Number).join("")).join("\n");

describe("the QR code", () => {
  it("computes the check codewords of the published example", () => {
    const data = [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17];
    expect(checkWords(data, 10)).toEqual([196, 35, 39, 119, 235, 215, 231, 226, 93, 23]);
  });

  it("draws the address of a secret", () => {
    const matrix = qrMatrix(ADDRESS);
    expect(matrix).toHaveLength(37);
    expect(createHash("sha256").update(picture(matrix)).digest("hex")).toBe("6da907116d395f29efeb96f67b45bfa9e2a4238522aee2b2dce2028e97677fbc");
  });

  it("has its three finder patterns and grows with the text up to its limit", () => {
    for (const length of [1, 60, 213]) {
      const matrix = qrMatrix("a".repeat(length));
      const size = matrix.length;
      for (const [x, y] of [[0, 0], [size - 7, 0], [0, size - 7]] as const) {
        expect(picture(matrix.slice(y, y + 7).map((row) => row.slice(x, x + 7)))).toBe(
          "1111111\n1000001\n1011101\n1011101\n1011101\n1000001\n1111111");
      }
    }
    expect(qrMatrix("a")).toHaveLength(21);
    expect(qrMatrix("a".repeat(213))).toHaveLength(57);
    expect(() => qrMatrix("a".repeat(214))).toThrow(RangeError);
  });
});

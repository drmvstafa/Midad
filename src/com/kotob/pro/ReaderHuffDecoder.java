package com.kotob.pro;

import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.List;

/**
 * Standalone PalmDOC/MOBI HUFF/CDIC Huffman decoder extracted from ReaderActivity.
 */
class HuffDecoder {
    private final int[] dict1CodeLen = new int[256];
    private final int[] dict1Term = new int[256];
    private final int[] dict1Val = new int[256];
    private final long[] minCode = new long[33];
    private final long[] maxCode = new long[33];
    private final byte[][] cdics;
    private final boolean[] cdicUncompressed;
    private int depth = 0;

    HuffDecoder(byte[] data, int[] offsets, int huffOffset, int huffCount) throws Exception {
        int hs = offsets[huffOffset];
        int he = Math.min(data.length, offsets[huffOffset + 1]);
        if (he - hs < 24 || data[hs] != 'H' || data[hs + 1] != 'U') throw new Exception("ترويسة HUFF غير صالحة");
        int off1 = ((data[hs + 8] & 0xFF) << 24) | ((data[hs + 9] & 0xFF) << 16) | ((data[hs + 10] & 0xFF) << 8) | (data[hs + 11] & 0xFF);
        int off2 = ((data[hs + 12] & 0xFF) << 24) | ((data[hs + 13] & 0xFF) << 16) | ((data[hs + 14] & 0xFF) << 8) | (data[hs + 15] & 0xFF);
        for (int i = 0; i < 256; i++) {
            int p = hs + off1 + i * 4;
            if (p + 4 > he) break;
            long v = ((data[p] & 0xFFL) << 24) | ((data[p + 1] & 0xFFL) << 16) | ((data[p + 2] & 0xFFL) << 8) | (data[p + 3] & 0xFFL);
            dict1CodeLen[i] = (int) (v & 0x1F);
            dict1Term[i] = (int) ((v >> 7) & 1);
            dict1Val[i] = (int) (v >> 8);
        }
        for (int i = 1; i <= 32; i++) {
            int p = hs + off2 + (i - 1) * 8;
            if (p + 8 > he) break;
            long mn = ((data[p] & 0xFFL) << 24) | ((data[p + 1] & 0xFFL) << 16) | ((data[p + 2] & 0xFFL) << 8) | (data[p + 3] & 0xFFL);
            long mx = ((data[p + 4] & 0xFFL) << 24) | ((data[p + 5] & 0xFFL) << 16) | ((data[p + 6] & 0xFFL) << 8) | (data[p + 7] & 0xFFL);
            minCode[i] = mn << (32 - i);
            maxCode[i] = ((mx + 1L) << (32 - i)) - 1L;
        }
        int cCount = Math.min(32, huffCount - 1);
        List<byte[]> slices = new ArrayList<>();
        List<Boolean> rawFlags = new ArrayList<>();
        for (int c = 1; c <= cCount; c++) {
            int cs = offsets[huffOffset + c];
            int ce = Math.min(data.length, offsets[huffOffset + c + 1]);
            if (ce - cs < 16 || data[cs] != 'C' || data[cs + 1] != 'D') continue;
            int numPhrases = ((data[cs + 8] & 0xFF) << 24) | ((data[cs + 9] & 0xFF) << 16) | ((data[cs + 10] & 0xFF) << 8) | (data[cs + 11] & 0xFF);
            int cLen = ((data[cs + 12] & 0xFF) << 24) | ((data[cs + 13] & 0xFF) << 16) | ((data[cs + 14] & 0xFF) << 8) | (data[cs + 15] & 0xFF);
            int sliceCount = Math.min(numPhrases, 1 << Math.min(16, cLen));
            for (int j = 0; j < sliceCount; j++) {
                int idxPos = cs + 16 + j * 2;
                if (idxPos + 2 > ce) break;
                int rel = ((data[idxPos] & 0xFF) << 8) | (data[idxPos + 1] & 0xFF);
                int abs = cs + 16 + rel;
                if (abs + 2 > ce) break;
                int bl = ((data[abs] & 0xFF) << 8) | (data[abs + 1] & 0xFF);
                boolean isRaw = (bl & 0x8000) != 0;
                int strLen = bl & 0x7FFF;
                if (abs + 2 + strLen > ce) strLen = Math.max(0, ce - abs - 2);
                byte[] copy = new byte[strLen];
                System.arraycopy(data, abs + 2, copy, 0, strLen);
                slices.add(copy);
                rawFlags.add(isRaw);
            }
        }
        this.cdics = slices.toArray(new byte[0][]);
        this.cdicUncompressed = new boolean[rawFlags.size()];
        for (int i = 0; i < rawFlags.size(); i++) this.cdicUncompressed[i] = rawFlags.get(i);
    }

    void decompress(byte[] buf, int start, int end, ByteArrayOutputStream out) {
        depth = 0;
        decodeBits(buf, start, (end - start) * 8, out);
    }

    private void decodeBits(byte[] buf, int base, int totalBits, ByteArrayOutputStream out) {
        if (depth > 32) return;
        depth++;
        int bitPos = 0;
        while (bitPos < totalBits) {
            long code = 0;
            for (int i = 0; i < 32; i++) {
                int bIdx = base + ((bitPos + i) >> 3);
                int b = bIdx < buf.length ? ((buf[bIdx] >> (7 - ((bitPos + i) & 7))) & 1) : 0;
                code = (code << 1) | b;
            }
            int b8 = (int) ((code >> 24) & 0xFF);
            int cLen = dict1CodeLen[b8];
            int term = dict1Term[b8];
            long maxCd = (((long) dict1Val[b8] + 1L) << (32 - Math.max(1, cLen))) - 1L;
            if (term == 0) {
                int cl = Math.max(1, cLen);
                while (cl <= 32 && code < minCode[cl]) cl++;
                if (cl > 32) { bitPos += 8; continue; }
                cLen = cl;
                maxCd = maxCode[cl];
            }
            if (cLen <= 0) cLen = 1;
            if (bitPos + cLen > totalBits) break;
            bitPos += cLen;
            int sliceIdx = (int) ((maxCd - code) >>> (32 - cLen));
            if (sliceIdx >= 0 && sliceIdx < cdics.length) {
                if (cdicUncompressed[sliceIdx]) {
                    out.write(cdics[sliceIdx], 0, cdics[sliceIdx].length);
                } else {
                    ByteArrayOutputStream sub = new ByteArrayOutputStream();
                    decodeBits(cdics[sliceIdx], 0, cdics[sliceIdx].length * 8, sub);
                    byte[] flat = sub.toByteArray();
                    cdics[sliceIdx] = flat;
                    cdicUncompressed[sliceIdx] = true;
                    out.write(flat, 0, flat.length);
                }
            }
        }
        depth--;
    }
}

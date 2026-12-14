package com.kotob.pro;

import android.graphics.Path;
import java.util.ArrayList;
import java.util.List;

/**
 * Data models extracted from ReaderActivity for clean modular separation.
 */
final class ReaderModels {
    private ReaderModels() {}
}

class TrPageSlice {
    final String title;
    final String sourceText;
    final int chapIdx;

    TrPageSlice(String t, String s, int c) {
        title = t;
        sourceText = s;
        chapIdx = c;
    }
}

class ChapterEntry {
    String title;
    String filePath;

    ChapterEntry(String t, String f) {
        title = t;
        filePath = f;
    }
}

class HighlightStroke {
    String id;
    int page;
    float x1, y1, x2, y2;
    String color;
}

class PenStroke {
    String id;
    int page;
    String tool;
    String color;
    float widthNorm;
    final List<Float> pts = new ArrayList<>();
    transient Path cachedPath;
    transient float cachedW = -1f;
    transient float cachedH = -1f;
    transient float cachedL = 0f;
    transient float cachedT = 0f;
}

class PenOp {
    static final int ADD = 1;
    static final int ERASE = 2;
    static final int CLEAR = 3;
    int type;
    int page;
    final List<PenStroke> strokes = new ArrayList<>();

    PenOp(int t, int p, List<PenStroke> list) {
        type = t;
        page = p;
        if (list != null) strokes.addAll(list);
    }
}

package com.kotob.pro;

import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewParent;
import android.view.animation.LinearInterpolator;
import android.view.animation.PathInterpolator;
import android.widget.FrameLayout;

/**
 * Hardware-layered native splash running once at a moderate 780ms pace on RenderThread,
 * then holding the completed Midad logo steady until WebView signals app readiness.
 */
final class MidadSplashView extends FrameLayout {
    private static final float DRAW_DURATION_MS = 780f;

    private final LogoCanvasView logoView;
    private final PathInterpolator calmEase = new PathInterpolator(0.33f, 0f, 0.2f, 1f);
    private final Handler ui = new Handler(Looper.getMainLooper());
    private ValueAnimator animator;
    private float animMs = 0f;
    private volatile boolean introSettled = false;
    private volatile boolean appReady = false;
    private boolean dismissing = false;
    private boolean stopped = false;

    MidadSplashView(Context ctx, int bgColor, int fgColor) {
        super(ctx);
        setBackgroundColor(bgColor);
        setClickable(true);
        setFocusable(true);

        int logoW = Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 134f, ctx.getResources().getDisplayMetrics()));
        int logoH = Math.round(logoW * (184f / 291f));

        logoView = new LogoCanvasView(ctx, fgColor);
        LayoutParams lp = new LayoutParams(logoW, logoH);
        lp.gravity = Gravity.CENTER;
        addView(logoView, lp);
    }

    void start() {
        if (stopped || animator != null) return;
        animator = ValueAnimator.ofFloat(0f, DRAW_DURATION_MS);
        animator.setDuration((long) DRAW_DURATION_MS);
        animator.setInterpolator(new LinearInterpolator());
        animator.setRepeatCount(0);
        animator.addUpdateListener(va -> {
            animMs = (Float) va.getAnimatedValue();
            logoView.invalidate();
        });
        animator.addListener(new AnimatorListenerAdapter() {
            @Override
            public void onAnimationEnd(Animator a) {
                animMs = DRAW_DURATION_MS;
                logoView.invalidate();
                if (stopped) return;
                ui.postDelayed(() -> {
                    introSettled = true;
                    if (appReady && !dismissing) {
                        triggerFadeOut();
                    }
                }, 180L);
            }
        });
        animator.start();
    }

    void requestDismiss() {
        if (stopped || appReady) return;
        appReady = true;
        if (introSettled && !dismissing) {
            triggerFadeOut();
        }
    }

    private void triggerFadeOut() {
        if (dismissing || stopped) return;
        dismissing = true;
        animate().alpha(0f)
                .setDuration(240L)
                .setListener(new AnimatorListenerAdapter() {
                    @Override
                    public void onAnimationEnd(Animator a) {
                        stopImmediately();
                    }
                })
                .start();
    }

    void stopImmediately() {
        if (stopped) return;
        stopped = true;
        ui.removeCallbacksAndMessages(null);
        if (animator != null) {
            try { animator.cancel(); } catch (Throwable ignored) { }
            animator = null;
        }
        try { animate().cancel(); } catch (Throwable ignored) { }
        ViewParent p = getParent();
        if (p instanceof ViewGroup) {
            try { ((ViewGroup) p).removeView(this); } catch (Throwable ignored) { }
        }
    }

    private float pieceNormOffset(float inStart, float inEnd, float startFrac) {
        if (animMs >= inEnd) return 0f;
        float dur = Math.max(1f, inEnd - inStart);
        float t = Math.max(0f, Math.min(1f, (animMs - inStart) / dur));
        float p = calmEase.getInterpolation(t);
        return startFrac * (1f - p);
    }

    private final class LogoCanvasView extends View {
        private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Path pathArch = new Path();
        private final Path pathAlif = new Path();
        private final Path pathDal1 = new Path();
        private final Path pathMd = new Path();
        private final RectF arcRect1 = new RectF();
        private final RectF arcRect2 = new RectF();
        private final RectF holeRect = new RectF();

        private float sx = 1f;
        private float sy = 1f;
        private float vw = 0f;
        private float vh = 0f;

        LogoCanvasView(Context ctx, int fgColor) {
            super(ctx);
            paint.setColor(fgColor);
            paint.setStyle(Paint.Style.FILL);
            setLayerType(View.LAYER_TYPE_HARDWARE, null);
        }

        @Override
        protected void onSizeChanged(int w, int h, int oldw, int oldh) {
            super.onSizeChanged(w, h, oldw, oldh);
            vw = w;
            vh = h;
            sx = w / 291f;
            sy = h / 184f;

            pathArch.reset();
            pathArch.moveTo(1f * sx, 0f);
            pathArch.lineTo(290f * sx, 0f);
            pathArch.lineTo(290f * sx, 72f * sy);
            pathArch.lineTo(255f * sx, 72f * sy);
            pathArch.lineTo(255f * sx, 37f * sy);
            pathArch.lineTo(34f * sx, 37f * sy);
            pathArch.lineTo(34f * sx, 72f * sy);
            pathArch.lineTo(1f * sx, 72f * sy);
            pathArch.close();

            pathAlif.reset();
            pathAlif.addRect(85f * sx, 45f * sy, 111f * sx, 184f * sy, Path.Direction.CW);

            pathDal1.reset();
            pathDal1.moveTo(0f, 80f * sy);
            pathDal1.lineTo(70f * sx, 80f * sy);
            pathDal1.lineTo(70f * sx, 184f * sy);
            pathDal1.lineTo(0f, 184f * sy);
            pathDal1.lineTo(0f, 130f * sy);
            pathDal1.lineTo(34f * sx, 130f * sy);
            arcRect1.set(18f * sx, 98f * sy, 50f * sx, 130f * sy);
            pathDal1.arcTo(arcRect1, 90f, -270f, false);
            pathDal1.lineTo(0f, 114f * sy);
            pathDal1.close();

            pathMd.reset();
            pathMd.setFillType(Path.FillType.EVEN_ODD);
            pathMd.moveTo(127f * sx, 80f * sy);
            pathMd.lineTo(196f * sx, 80f * sy);
            pathMd.lineTo(196f * sx, 130f * sy);
            pathMd.lineTo(223f * sx, 130f * sy);
            pathMd.lineTo(223f * sx, 80f * sy);
            pathMd.lineTo(290f * sx, 80f * sy);
            pathMd.lineTo(290f * sx, 184f * sy);
            pathMd.lineTo(127f * sx, 184f * sy);
            pathMd.lineTo(127f * sx, 130f * sy);
            pathMd.lineTo(161f * sx, 130f * sy);
            arcRect2.set(145f * sx, 98f * sy, 177f * sx, 130f * sy);
            pathMd.arcTo(arcRect2, 90f, -270f, false);
            pathMd.lineTo(127f * sx, 114f * sy);
            pathMd.close();
            holeRect.set(241f * sx, 113f * sy, 273f * sx, 145f * sy);
            pathMd.addOval(holeRect, Path.Direction.CCW);
        }

        @Override
        protected void onDraw(Canvas canvas) {
            if (vw <= 0f || vh <= 0f) return;

            // 1. Top Arch (slides left-to-right 95..780ms, then stands still)
            float archFrac = pieceNormOffset(95f, 780f, -1f);
            if (Math.abs(archFrac) < 0.999f) {
                canvas.save();
                canvas.clipRect(0f, 0f, vw, 73f * sy);
                canvas.translate(archFrac * vw, 0f);
                canvas.drawPath(pathArch, paint);
                canvas.restore();
            }

            // 2. Alif (rises bottom-to-top 180..780ms, then stands still)
            float alifFrac = pieceNormOffset(180f, 780f, 1f);
            if (Math.abs(alifFrac) < 0.999f) {
                canvas.save();
                canvas.clipRect(85f * sx, 45f * sy, 111f * sx, vh);
                canvas.translate(0f, alifFrac * (139f * sy));
                canvas.drawPath(pathAlif, paint);
                canvas.restore();
            }

            // 3. Left Dal (slides right-to-left 240..780ms, then stands still)
            float dalFrac = pieceNormOffset(240f, 780f, 1f);
            if (Math.abs(dalFrac) < 0.999f) {
                canvas.save();
                canvas.clipRect(0f, 80f * sy, 70f * sx, vh);
                canvas.translate(dalFrac * (70f * sx), 0f);
                canvas.drawPath(pathDal1, paint);
                canvas.restore();
            }

            // 4. Mim + Dal (slides right-to-left 0..760ms, then stands still)
            float mdFrac = pieceNormOffset(0f, 760f, 1f);
            if (Math.abs(mdFrac) < 0.999f) {
                canvas.save();
                canvas.clipRect(127f * sx, 80f * sy, vw, vh);
                canvas.translate(mdFrac * (163f * sx), 0f);
                canvas.drawPath(pathMd, paint);
                canvas.restore();
            }
        }
    }
}

"""Render Midad's exclusive Reading Mascot ('Habbour' - Emerald Ink & Quill Book Spirit)
into crisp high-DPI transparent PNGs for the Duolingo-style Android Home Screen AppWidget."""

import os
from playwright.sync_api import sync_playwright

OUT_DIR = r"D:\mods\kotob_pro\res\drawable-xxhdpi"
PREVIEW_DIR = os.path.dirname(os.path.abspath(__file__))


def mascot_svg(mood: str, svg_id: str = "midad") -> str:
    # Distinct expressive color palettes & poses for the 4 reading habit moods
    palettes = {
        "eager": {
            "bodyTop": "#34D399",
            "bodyMid": "#10B981",
            "bodyBot": "#047857",
            "shade": "#065F46",
            "cheek": "#FB7185",
            "belly": "#FFFBEB",
            "quillTop": "#FDE047",
            "quillBot": "#D97706",
            "cover": "#B45309",
            "coverHi": "#F59E0B",
            "ribbon": "#EF4444",
        },
        "completed": {
            "bodyTop": "#6EE7B7",
            "bodyMid": "#10B981",
            "bodyBot": "#047857",
            "shade": "#064E3B",
            "cheek": "#FB7185",
            "belly": "#FEF3C7",
            "quillTop": "#FEF08A",
            "quillBot": "#CA8A04",
            "cover": "#92400E",
            "coverHi": "#FBBF24",
            "ribbon": "#F59E0B",
        },
        "angry": {
            "bodyTop": "#4ADE80",
            "bodyMid": "#16A34A",
            "bodyBot": "#15803D",
            "shade": "#14532D",
            "cheek": "#F43F5E",
            "belly": "#FEF2F2",
            "quillTop": "#FCA5A5",
            "quillBot": "#DC2626",
            "cover": "#9F1239",
            "coverHi": "#FB7185",
            "ribbon": "#FDE047",
        },
        "frozen": {
            "bodyTop": "#BAE6FD",
            "bodyMid": "#38BDF8",
            "bodyBot": "#0284C7",
            "shade": "#075985",
            "cheek": "#7DD3FC",
            "belly": "#F0F9FF",
            "quillTop": "#E0F2FE",
            "quillBot": "#0369A1",
            "cover": "#0369A1",
            "coverHi": "#7DD3FC",
            "ribbon": "#E0F2FE",
        },
    }
    p = palettes[mood]
    g_body = f"{svg_id}_body_{mood}"
    g_quill = f"{svg_id}_quill_{mood}"
    g_page = f"{svg_id}_page_{mood}"
    g_ice = f"{svg_id}_ice_{mood}"

    # Facial expressions + reading glasses (shifted/tilted when angry!)
    if mood == "completed":
        glasses_group = """
        <g transform="translate(0, 1)">
          <circle cx="72.5" cy="63" r="13.5" fill="rgba(255,255,255,0.22)" stroke="#F59E0B" stroke-width="3.1"/>
          <circle cx="107.5" cy="63" r="13.5" fill="rgba(255,255,255,0.22)" stroke="#F59E0B" stroke-width="3.1"/>
          <path d="M86 63 Q90 60 94 63" fill="none" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
          <!-- Ecstatic happy arched eyes -->
          <path d="M66 64 Q72.5 55 79 64" fill="none" stroke="#064E3B" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M101 64 Q107.5 55 114 64" fill="none" stroke="#064E3B" stroke-width="3.6" stroke-linecap="round"/>
          <!-- Specular glass shine -->
          <path d="M64 55 Q67 52 71 53" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
          <path d="M99 55 Q102 52 106 53" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
          <!-- Big joyful open smile -->
          <path d="M83 75 Q90 84 97 75 Z" fill="#FB7185" stroke="#064E3B" stroke-width="2.2" stroke-linejoin="round"/>
        </g>"""
    elif mood == "angry":
        glasses_group = """
        <g transform="translate(0, 2)">
          <!-- Reading glasses slightly lowered so he glares furiously -->
          <circle cx="72.5" cy="65" r="13.2" fill="rgba(255,255,255,0.24)" stroke="#F59E0B" stroke-width="3.1"/>
          <circle cx="107.5" cy="65" r="13.2" fill="rgba(255,255,255,0.24)" stroke="#F59E0B" stroke-width="3.1"/>
          <path d="M85.7 65 Q90 63 94.3 65" fill="none" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
          <!-- Fierce slanted eyebrows & intense glaring eyes -->
          <ellipse cx="72.5" cy="63.5" rx="6.5" ry="7" fill="#FFFFFF"/>
          <ellipse cx="107.5" cy="63.5" rx="6.5" ry="7" fill="#FFFFFF"/>
          <circle cx="74" cy="63" r="3.9" fill="#0F172A"/>
          <circle cx="106" cy="63" r="3.9" fill="#0F172A"/>
          <circle cx="75.3" cy="61.2" r="1.4" fill="#FFFFFF"/>
          <circle cx="107.3" cy="61.2" r="1.4" fill="#FFFFFF"/>
          <path d="M60 51 L82 57" stroke="#0F172A" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M120 51 L98 57" stroke="#0F172A" stroke-width="4.2" stroke-linecap="round"/>
          <!-- Grumpy frown cleanly between glasses -->
          <path d="M82 79 Q90 73 98 79" fill="none" stroke="#0F172A" stroke-width="3" stroke-linecap="round"/>
        </g>"""
    elif mood == "frozen":
        glasses_group = """
        <g>
          <circle cx="72.5" cy="63" r="13.2" fill="rgba(224,242,254,0.4)" stroke="#BAE6FD" stroke-width="3.1"/>
          <circle cx="107.5" cy="63" r="13.2" fill="rgba(224,242,254,0.4)" stroke="#BAE6FD" stroke-width="3.1"/>
          <path d="M85.7 63 Q90 60 94.3 63" fill="none" stroke="#BAE6FD" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="72.5" cy="63" rx="6.4" ry="6.8" fill="#F8FAFC"/>
          <ellipse cx="107.5" cy="63" rx="6.4" ry="6.8" fill="#F8FAFC"/>
          <circle cx="72.5" cy="64" r="3.4" fill="#0C4A6E"/>
          <circle cx="107.5" cy="64" r="3.4" fill="#0C4A6E"/>
          <circle cx="73.7" cy="62.3" r="1.2" fill="#FFFFFF"/>
          <circle cx="108.7" cy="62.3" r="1.2" fill="#FFFFFF"/>
          <!-- Worried shivering brows & zigzag mouth -->
          <path d="M63 52 Q71 49 79 53" fill="none" stroke="#0C4A6E" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M117 52 Q109 49 101 53" fill="none" stroke="#0C4A6E" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M81 77 L85.5 74 L90 77 L94.5 74 L99 77" fill="none" stroke="#0C4A6E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- Little icicle on glasses rim -->
          <polygon points="62,73 65,82 68,73" fill="#E0F2FE" opacity="0.9"/>
          <polygon points="112,73 115,81 118,73" fill="#E0F2FE" opacity="0.9"/>
        </g>"""
    else:  # eager
        glasses_group = """
        <g>
          <circle cx="72.5" cy="63" r="13.5" fill="rgba(255,255,255,0.22)" stroke="#F59E0B" stroke-width="3.1"/>
          <circle cx="107.5" cy="63" r="13.5" fill="rgba(255,255,255,0.22)" stroke="#F59E0B" stroke-width="3.1"/>
          <path d="M86 63 Q90 60 94 63" fill="none" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
          <!-- Glossy curious eyes -->
          <ellipse cx="72.5" cy="63" rx="6.9" ry="7.3" fill="#FFFFFF"/>
          <ellipse cx="107.5" cy="63" rx="6.9" ry="7.3" fill="#FFFFFF"/>
          <circle class="owl-pupil" cx="73.8" cy="63" r="4.1" fill="#0F172A"/>
          <circle class="owl-pupil" cx="108.8" cy="63" r="4.1" fill="#0F172A"/>
          <circle cx="75.5" cy="60.8" r="1.6" fill="#FFFFFF"/>
          <circle cx="110.5" cy="60.8" r="1.6" fill="#FFFFFF"/>
          <circle cx="71.5" cy="65.2" r="0.9" fill="#FFFFFF" opacity="0.8"/>
          <circle cx="106.5" cy="65.2" r="0.9" fill="#FFFFFF" opacity="0.8"/>
          <!-- Specular glass glint -->
          <path d="M63 55 Q66 51 71 52" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
          <path d="M98 55 Q101 51 106 52" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
          <!-- Gentle warm smile cleanly positioned below glasses bridge -->
          <path d="M84 74.5 Q90 80 96 74.5" fill="none" stroke="#064E3B" stroke-width="2.8" stroke-linecap="round"/>
        </g>"""

    # Mood accessories / props
    extras = ""
    if mood == "completed":
        extras = """
        <!-- Regal Golden Crown + Celebration Sparkles -->
        <g transform="translate(90, 22)">
          <path d="M-15 8 L-18 -6 L-6 1 L0 -10 L6 1 L18 -6 L15 8 Z" fill="#FBBF24" stroke="#B45309" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="0" cy="-10" r="2.4" fill="#FEF08A"/>
          <circle cx="-18" cy="-6" r="2" fill="#FEF08A"/>
          <circle cx="18" cy="-6" r="2" fill="#FEF08A"/>
        </g>
        <g class="celebrate-sparks">
          <path d="M26 42 L30 34 L34 42 L42 46 L34 50 L30 58 L26 50 L18 46 Z" fill="#FDE047"/>
          <path d="M148 34 L151 28 L154 34 L160 37 L154 40 L151 46 L148 40 L142 37 Z" fill="#FDE047"/>
          <circle cx="158" cy="70" r="3.5" fill="#FBBF24"/>
          <circle cx="24" cy="76" r="3" fill="#A7F3D0"/>
        </g>"""
    elif mood == "angry":
        extras = """
        <!-- Impatient steam & exclamation sparks -->
        <g class="angry-steam">
          <path d="M36 46 Q28 34 38 24" fill="none" stroke="#FEF08A" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M144 46 Q152 34 142 24" fill="none" stroke="#FEF08A" stroke-width="3.6" stroke-linecap="round"/>
          <circle cx="29" cy="54" r="3.2" fill="#FDA4AF"/>
          <circle cx="151" cy="54" r="3.2" fill="#FDA4AF"/>
        </g>"""
    elif mood == "frozen":
        extras = f"""
        <!-- Faceted translucent ice crystal shell -->
        <g class="ice-overlay">
          <polygon points="36,34 144,32 152,118 28,120" fill="url(#{g_ice})" stroke="#E0F2FE" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M44 46 L68 62 M132 42 L112 68 M48 110 L82 96" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
          <polygon points="44,34 52,20 60,34" fill="#BAE6FD"/>
          <polygon points="122,32 129,18 136,32" fill="#BAE6FD"/>
          <path d="M22 48 L30 48 M26 44 L26 52" stroke="#E0F2FE" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M152 54 L160 54 M156 50 L156 58" stroke="#E0F2FE" stroke-width="2.4" stroke-linecap="round"/>
        </g>"""
    else:  # eager
        extras = """
        <!-- Small floating golden reading sparkle -->
        <g>
          <path d="M144 36 L146.5 30 L149 36 L155 38.5 L149 41 L146.5 47 L144 41 L138 38.5 Z" fill="#FDE047"/>
          <circle cx="32" cy="48" r="2.8" fill="#A7F3D0" opacity="0.9"/>
        </g>"""

    # Paws pose over the open book
    if mood == "completed":
        paws = f"""
        <!-- Joyful raised paws holding golden bookmark stars -->
        <ellipse cx="48" cy="86" rx="11" ry="8.5" transform="rotate(-28 48 86)" fill="{p['bodyTop']}" stroke="{p['shade']}" stroke-width="2"/>
        <ellipse cx="132" cy="86" rx="11" ry="8.5" transform="rotate(28 132 86)" fill="{p['bodyTop']}" stroke="{p['shade']}" stroke-width="2"/>"""
    else:
        paws = f"""
        <!-- Cozy front paws resting right on top of the open book pages -->
        <ellipse cx="62" cy="100" rx="11.5" ry="7.8" fill="{p['bodyTop']}" stroke="{p['shade']}" stroke-width="2"/>
        <ellipse cx="118" cy="100" rx="11.5" ry="7.8" fill="{p['bodyTop']}" stroke="{p['shade']}" stroke-width="2"/>"""

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 132" width="450" height="330">
  <defs>
    <linearGradient id="{g_body}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="{p['bodyTop']}"/>
      <stop offset="55%" stop-color="{p['bodyMid']}"/>
      <stop offset="100%" stop-color="{p['bodyBot']}"/>
    </linearGradient>
    <linearGradient id="{g_quill}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{p['quillTop']}"/>
      <stop offset="100%" stop-color="{p['quillBot']}"/>
    </linearGradient>
    <linearGradient id="{g_page}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#FEF3C7"/>
    </linearGradient>
    <linearGradient id="{g_ice}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="rgba(224,242,254,0.42)"/>
      <stop offset="100%" stop-color="rgba(125,211,252,0.22)"/>
    </linearGradient>
  </defs>

  <!-- Soft contact shadow under the open book -->
  <ellipse cx="90" cy="123" rx="64" ry="7.5" fill="rgba(0,0,0,0.24)"/>

  <!-- Curled Golden Feather-Quill Tail behind left side -->
  <path d="M46 92 Q15 74 20 48 Q31 59 38 74 Q45 82 51 86 Z" fill="url(#{g_quill})" stroke="{p['shade']}" stroke-width="1.8" stroke-linejoin="round"/>

  <!-- Golden Quill Crest Plume rising from the Ink-Drop Crown (Midad's signature!) -->
  <path d="M88 30 Q90 6 112 8 Q104 24 94 31 Z" fill="url(#{g_quill})" stroke="{p['shade']}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M90 29 Q98 16 107 11" fill="none" stroke="#FFFBEB" stroke-width="1.5" stroke-linecap="round" opacity="0.85"/>

  <!-- Plump Chibi Ink-Drop Body Silhouette (lounging smoothly behind open book) -->
  <path d="M90 24
           C104 24, 114 33, 122 45
           C133 58, 138 77, 132 95
           C126 108, 54 108, 48 95
           C42 77, 47 58, 58 45
           C66 33, 76 24, 90 24 Z"
        fill="url(#{g_body})" stroke="{p['shade']}" stroke-width="2.4" stroke-linejoin="round"/>

  <!-- Subtle glossy crown forehead highlight (velvety ink sheen) -->
  <ellipse cx="78" cy="40" rx="11" ry="5.5" transform="rotate(-18 78 40)" fill="#FFFFFF" opacity="0.22"/>

  <!-- Warm Parchment-Cream Face/Belly Patch -->
  <ellipse cx="90" cy="81" rx="27" ry="19" fill="{p['belly']}" opacity="0.93"/>

  <!-- Cute Cheek Blushes -->
  <ellipse cx="57.5" cy="73.5" rx="6" ry="3.5" fill="{p['cheek']}" opacity="0.78"/>
  <ellipse cx="122.5" cy="73.5" rx="6" ry="3.5" fill="{p['cheek']}" opacity="0.78"/>

  <!-- Round Golden Reading Glasses + Expressive Face -->
  {glasses_group}

  <!-- Thick Open Golden-Leather Book in Foreground -->
  <g>
    <!-- Leather cover bottom -->
    <path d="M28 106 L90 118 L152 106 L154 114 L90 124 L26 114 Z" fill="{p['cover']}" stroke="#451A03" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- Left & Right open cream pages curving smoothly -->
    <path d="M32 98 Q61 92 90 103 L90 116 Q61 106 31 110 Z" fill="url(#{g_page})" stroke="{p['coverHi']}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M148 98 Q119 92 90 103 L90 116 Q119 106 149 110 Z" fill="url(#{g_page})" stroke="{p['coverHi']}" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- Book text line hints on pages -->
    <path d="M44 102 Q58 99 72 103" fill="none" stroke="#D97706" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>
    <path d="M43 106 Q57 104 69 107" fill="none" stroke="#D97706" stroke-width="1.6" stroke-linecap="round" opacity="0.35"/>
    <path d="M136 102 Q122 99 108 103" fill="none" stroke="#D97706" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>
    <path d="M137 106 Q123 104 111 107" fill="none" stroke="#D97706" stroke-width="1.6" stroke-linecap="round" opacity="0.35"/>
    <!-- Spine crease -->
    <line x1="90" y1="103" x2="90" y2="122" stroke="{p['cover']}" stroke-width="2.2" stroke-linecap="round"/>
    <!-- Dangling Bookmark Ribbon -->
    <path d="M98 112 L103 114 L103 128 L99.5 124 L96 128 Z" fill="{p['ribbon']}" stroke="#7F1D1D" stroke-width="1"/>
  </g>

  <!-- Paws resting over / celebrating above the open book -->
  {paws}

  <!-- Mood Crown / Steam / Ice Shell / Sparkles -->
  {extras}
</svg>"""


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 450, "height": 330}, device_scale_factor=1)
        for mood in ["eager", "angry", "frozen", "completed"]:
            svg_code = mascot_svg(mood)
            html = f"""<!doctype html><html><body style="margin:0;padding:0;background:transparent;display:flex;align-items:center;justify-content:center;width:450px;height:330px;">{svg_code}</body></html>"""
            page.set_content(html)
            out_path = os.path.join(OUT_DIR, f"widget_mascot_{mood}.png")
            page.screenshot(path=out_path, omit_background=True)
            print("Saved:", out_path)
        # Render 4-state widget layout preview to scratch
        cards = [
            ("eager", "linear-gradient(135deg,#10B981,#059669)", "1", "هيا نكمل «العادات الذرية»", "5 / 15 صفحة اليوم", "+5 ص"),
            ("angry", "linear-gradient(135deg,#EC1F80,#C8146A)", "14", "ألن تقرأ اليوم؟!", "متبقي 10 ص • «التفكير السريع»", "+5 ص"),
            ("frozen", "linear-gradient(135deg,#0EA5E9,#0284C7)", "7", "تجمدت سلسلتك! أذبها", "اقرأ 5 ص للعودة (0/15)", "أذب +5"),
            ("completed", "linear-gradient(135deg,#0D9488,#047857)", "15", "أحسنت! أتممت ورد اليوم", "15 / 15 ص • «العادات الذرية»", "أكمل"),
        ]
        blocks = []
        for mood, bg, streak, title, sub, cta in cards:
            msvg = mascot_svg(mood, svg_id="prev")
            blocks.append(f'''
            <div style="width:300px;height:184px;border-radius:22px;background:{bg};padding:10px 14px 4px;box-sizing:border-box;position:relative;display:flex;flex-direction:column;align-items:center;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,0.38);">
              <div style="position:absolute;top:10px;left:12px;background:rgba(255,255,255,0.22);border-radius:99px;padding:3px 9px;font-size:10.5px;font-weight:700;">{cta}</div>
              <div style="display:flex;align-items:center;gap:4px;direction:ltr;">
                <span style="font-size:28px;font-weight:800;line-height:1;">{streak}</span>
                <svg width="22" height="22" viewBox="0 0 24 24"><path fill="#fff" d="M13.2,2.2C13.6,5.8 17.5,7.9 18.2,12.4C18.8,16.5 15.8,20.8 11.8,21C7.6,21.2 4.8,18 5.2,13.6C5.5,10.3 7.6,8.2 8.7,6.4C9.2,8.1 10.6,8.7 11.4,7.8C12.2,6.8 11.6,4.1 13.2,2.2Z"/><path fill="#FDE047" d="M12.1,12.2C13.9,13.5 14.5,15.6 13.7,17.4C12.9,19.1 10.9,19.3 9.7,18.2C8.5,17.1 8.6,14.8 10.3,13.3C11.1,12.6 11.6,12.3 12.1,12.2Z"/></svg>
              </div>
              <div style="font-size:14px;font-weight:800;margin-top:2px;">{title}</div>
              <div style="font-size:10.5px;font-weight:700;opacity:0.86;">{sub}</div>
              <div style="flex:1;min-height:0;width:100%;display:flex;align-items:flex-end;justify-content:center;">{msvg.replace('width="450" height="330"', 'style="height:102px;width:auto;"')}</div>
            </div>''')
        p2 = browser.new_page(viewport={"width": 660, "height": 420}, device_scale_factor=2)
        p2.set_content(f'<html dir="rtl"><body style="margin:0;padding:18px;background:#0f172a;font-family:sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:14px;">{"".join(blocks)}</body></html>')
        prev_out = r"C:\Users\DiShA\.gemini\antigravity\brain\01b152cb-5b30-4a6f-b8e0-40aa89326ef3\scratch\widget_preview.png"
        p2.screenshot(path=prev_out)
        print("Saved preview:", prev_out)
        browser.close()


if __name__ == "__main__":
    main()

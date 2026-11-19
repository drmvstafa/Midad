import os
from PIL import Image, ImageChops, ImageDraw

BASE = r"D:\mods\kotob_pro"
BRAND_SRC = os.path.join(BASE, "tools", "brand_logo.png")
SIZES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}


def build_framed_icon(master_size=1024):
    src = Image.open(BRAND_SRC).convert("RGBA")
    rgb = src.convert("RGB")
    bg = Image.new("RGB", rgb.size, (255, 255, 255))
    diff = ImageChops.difference(rgb, bg).point(lambda p: 255 if p > 18 else 0)
    bbox = diff.getbbox()
    cropped = src.crop(bbox) if bbox else src

    # Crisp pure-white rounded squircle badge with subtle emerald rim so launcher masks never clip the feather tip
    S = master_size
    mask = Image.new("L", (S, S), 0)
    corner_r = int(S * 0.225)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, S - 1, S - 1), radius=corner_r, fill=255)

    canvas = Image.new("RGBA", (S, S), (255, 255, 255, 255))
    max_inner = int(S * 0.78)
    cw, ch = cropped.size
    scale = min(max_inner / max(1, cw), max_inner / max(1, ch))
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))
    resized = cropped.resize((nw, nh), Image.LANCZOS)

    ox = (S - nw) // 2
    oy = (S - nh) // 2
    canvas.paste(resized, (ox, oy), resized)

    # Apply subtle inner border ring
    rim_pad = max(2, int(S * 0.008))
    ImageDraw.Draw(canvas).rounded_rectangle(
        (rim_pad, rim_pad, S - 1 - rim_pad, S - 1 - rim_pad),
        radius=max(4, corner_r - rim_pad),
        outline=(209, 250, 229, 255),
        width=max(2, int(S * 0.008)),
    )

    out = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    out.paste(canvas, (0, 0), mask)
    return out


def main():
    master = build_framed_icon(1024)
    os.makedirs(os.path.join(BASE, "assets", "www"), exist_ok=True)
    master.resize((256, 256), Image.LANCZOS).save(os.path.join(BASE, "assets", "www", "icon.png"))
    for folder, px in SIZES.items():
        d = os.path.join(BASE, "res", folder)
        os.makedirs(d, exist_ok=True)
        master.resize((px, px), Image.LANCZOS).save(os.path.join(d, "ic_launcher.png"))
    print("Generated Midad icons from user brand_logo.png successfully.")


if __name__ == "__main__":
    main()

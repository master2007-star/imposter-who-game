#!/usr/bin/env python3
"""Generate lime IMPOSTER WHO? icon/splash PNGs (binary assets are not committed)."""
import os
from PIL import Image, ImageDraw, ImageFont

LIME = (198, 241, 53)
BLACK = (10, 10, 10)

def font(size):
    for path in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
                 "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
                 "/Library/Fonts/Arial Bold.ttf"]:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()

def icon(path, size):
    img = Image.new("RGB", (size, size), LIME)
    d = ImageDraw.Draw(img)
    f1, f2 = font(int(size*0.16)), font(int(size*0.30))
    d.text((size/2, size*0.36), "IMPOSTER", font=f1, fill=BLACK, anchor="mm")
    d.text((size/2, size*0.62), "WHO?", font=f2, fill=BLACK, anchor="mm")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)

def splash(path, w, h):
    img = Image.new("RGB", (w, h), (85, 107, 47))
    d = ImageDraw.Draw(img)
    s = min(w, h)
    d.text((w/2, h/2 - s*0.08), "IMPOSTER", font=font(int(s*0.11)), fill=BLACK, anchor="mm")
    d.text((w/2, h/2 + s*0.08), "WHO?", font=font(int(s*0.20)), fill=BLACK, anchor="mm")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)

if __name__ == "__main__":
    import sys
    root = sys.argv[1] if len(sys.argv) > 1 else "."
    # Android Capacitor icons + splash
    sizes = {"mdpi":48,"hdpi":72,"xhdpi":96,"xxhdpi":144,"xxxhdpi":192}
    for dens, s in sizes.items():
        base = f"{root}/android/app/src/main/res/mipmap-{dens}"
        icon(f"{base}/ic_launcher.png", s)
        icon(f"{base}/ic_launcher_round.png", s)
        icon(f"{base}/ic_launcher_foreground.png", s)
    icon(f"{root}/android-shell/res/mipmap-xxxhdpi/ic_launcher.png", 192)
    icon(f"{root}/resources/icon.png", 1024)
    splash(f"{root}/android/app/src/main/res/drawable/splash.png", 480, 800)
    for dens, (w,h) in {"mdpi":(320,480),"hdpi":(480,800),"xhdpi":(720,1280),
                        "xxhdpi":(960,1600),"xxxhdpi":(1280,1920)}.items():
        splash(f"{root}/android/app/src/main/res/drawable-port-{dens}/splash.png", w, h)
        splash(f"{root}/android/app/src/main/res/drawable-land-{dens}/splash.png", h, w)
    # iOS icon
    icon(f"{root}/ios/Resources/Assets.xcassets/AppIcon.appiconset/icon.png", 1024)
    print("icons generated")

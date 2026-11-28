from PIL import Image, ImageDraw
from pathlib import Path

base = Path("android/app/src/main/res")
origem = Path("resources/icon.png")

imagem = Image.open(origem).convert("RGBA")

tamanhos = {
    "mdpi": 48,
    "hdpi": 72,
    "xhdpi": 96,
    "xxhdpi": 144,
    "xxxhdpi": 192
}

def redimensionar(img, tamanho):
    return img.resize((tamanho, tamanho), Image.Resampling.LANCZOS)

for densidade, tamanho in tamanhos.items():
    pasta = base / f"mipmap-{densidade}"
    pasta.mkdir(parents=True, exist_ok=True)

    icone = redimensionar(imagem, tamanho)
    icone.save(pasta / "ic_launcher.png")

    redondo = Image.new("RGBA", (tamanho, tamanho), (0, 0, 0, 0))
    mascara = Image.new("L", (tamanho, tamanho), 0)
    desenho = ImageDraw.Draw(mascara)
    desenho.ellipse((0, 0, tamanho - 1, tamanho - 1), fill=255)
    redondo.paste(icone, (0, 0), mascara)
    redondo.save(pasta / "ic_launcher_round.png")

    adaptavel = tamanho * 108 // 48
    area_segura = tamanho * 72 // 48

    fundo = Image.new("RGBA", (adaptavel, adaptavel), (0, 0, 0, 0))
    arte = redimensionar(imagem, area_segura)
    posicao = (adaptavel - area_segura) // 2
    fundo.alpha_composite(arte, (posicao, posicao))
    fundo.save(pasta / "ic_launcher_foreground.png")

print("Todos os ícones foram gerados!")

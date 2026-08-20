"""Gera docs/manual-usuario.pdf a partir do Markdown do manual."""

from __future__ import annotations

import re
from pathlib import Path

from fpdf import FPDF
from fpdf.enums import XPos, YPos
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
MD_PATH = ROOT / "docs" / "manual-usuario.md"
PDF_PATH = ROOT / "docs" / "manual-usuario.pdf"
FONT_REG = Path(r"C:\Windows\Fonts\arial.ttf")
FONT_BOLD = Path(r"C:\Windows\Fonts\arialbd.ttf")
EMERALD = (4, 120, 87)
SLATE = (51, 65, 85)
INK = (15, 23, 42)


class ManualPDF(FPDF):
    def footer(self) -> None:
        if self.page_no() == 1:
            return
        self.set_y(-12)
        self.set_font("Body", size=9)
        self.set_text_color(*SLATE)
        self.cell(0, 8, str(self.page_no()), align="C")


def parse_blocks(markdown: str) -> list[tuple[str, str]]:
    body = markdown.split("\n## 1.", 1)[1]
    body = "## 1." + body
    body = re.sub(r"\n---\n", "\n\n", body)
    chunks = re.split(r"\n(?=## )", body)
    blocks: list[tuple[str, str]] = []
    for chunk in chunks:
        chunk = chunk.strip()
        if not chunk.startswith("## "):
            continue
        title, _, rest = chunk.partition("\n")
        title = title[3:].strip()
        if title.startswith("Onde está"):
            continue
        blocks.append((title, rest.strip()))
    return blocks


def add_wrapped(pdf: ManualPDF, text: str, *, size: int = 11, style: str = "") -> None:
    pdf.set_font("Body", style=style, size=size)
    pdf.set_text_color(*INK)
    pdf.multi_cell(0, 6, text)
    pdf.ln(1)


SLICE_DIR = ROOT / "tmp" / "manual-slices"


def slice_tall_image(path: Path) -> list[Path]:
    with Image.open(path) as im:
        rgb = im.convert("RGB")
        iw, ih = rgb.size
        max_ratio = 2.05
        if ih / iw <= max_ratio:
            return [path]
        SLICE_DIR.mkdir(parents=True, exist_ok=True)
        slice_h = int(iw * max_ratio)
        out: list[Path] = []
        y = 0
        n = 0
        while y < ih:
            crop = rgb.crop((0, y, iw, min(y + slice_h, ih)))
            dest = SLICE_DIR / f"{path.stem}-{n}.png"
            crop.save(dest, optimize=True)
            out.append(dest)
            n += 1
            y += slice_h
        return out


def place_image(pdf: ManualPDF, path: Path) -> None:
    with Image.open(path) as im:
        iw, ih = im.size
    mobile = iw <= 640
    max_w = 92.0 if mobile else pdf.epw
    max_h = 148.0
    w_mm = min(max_w, pdf.epw)
    h_mm = ih / iw * w_mm
    if h_mm > max_h:
        h_mm = max_h
        w_mm = iw / ih * h_mm
    if pdf.get_y() + h_mm > pdf.h - 20:
        pdf.add_page()
    x = pdf.l_margin + (pdf.epw - w_mm) / 2
    pdf.image(str(path), x=x, y=pdf.get_y(), w=w_mm, h=h_mm)
    pdf.set_y(pdf.get_y() + h_mm + 5)


def add_image(pdf: ManualPDF, rel: str) -> None:
    path = (ROOT / "docs" / rel.replace("\\", "/")).resolve()
    if not path.exists():
        add_wrapped(pdf, "[Imagem ausente]", size=9)
        return
    for piece in slice_tall_image(path):
        place_image(pdf, piece)


def render_body(pdf: ManualPDF, text: str) -> None:
    lines = text.splitlines()
    i = 0
    while i < len(lines):
        stripped = lines[i].strip()
        if not stripped:
            pdf.ln(1.2)
            i += 1
            continue
        if stripped.startswith("### "):
            pdf.ln(2)
            add_wrapped(pdf, stripped[4:], size=13, style="B")
            i += 1
            continue
        image = re.match(r"!\[([^\]]*)\]\(([^)]+)\)", stripped)
        if image:
            add_image(pdf, image.group(2))
            i += 1
            continue
        if stripped.startswith("- "):
            add_wrapped(pdf, "• " + stripped[2:].replace("**", ""))
            i += 1
            continue
        if re.match(r"^\d+\. ", stripped):
            add_wrapped(pdf, stripped.replace("**", ""))
            i += 1
            continue
        if stripped.startswith("**") and stripped.endswith("**") and stripped.count("**") == 2:
            add_wrapped(pdf, stripped.strip("*"), size=12, style="B")
            i += 1
            continue
        add_wrapped(pdf, stripped.replace("**", "").replace("`", ""))
        i += 1


def write_cover(pdf: ManualPDF) -> None:
    pdf.add_page()
    pdf.set_fill_color(*EMERALD)
    pdf.rect(0, 0, 210, 297, "F")
    pdf.set_text_color(255, 255, 255)
    pdf.set_xy(18, 88)
    pdf.set_font("Body", size=14)
    pdf.cell(0, 10, "Rota Real")
    pdf.set_xy(18, 106)
    pdf.set_font("Body", style="B", size=26)
    pdf.multi_cell(174, 12, "Manual do Usuário — Rota Real")
    pdf.set_xy(18, 158)
    pdf.set_font("Body", size=13)
    pdf.multi_cell(
        174,
        7,
        "Guia para o motorista de aplicativo acompanhar jornadas, faturamento e quanto realmente sobra.",
    )
    pdf.set_xy(18, 248)
    pdf.set_font("Body", size=11)
    pdf.cell(0, 8, "Agosto de 2026")
    pdf.set_xy(18, 260)
    pdf.set_font("Body", size=10)
    pdf.cell(0, 8, "https://rotareal.csaanalytics.com.br")


def write_toc(pdf: ManualPDF, chapters: list[str], pages: list[int] | None) -> None:
    pdf.add_page()
    add_wrapped(pdf, "Sumário", size=18, style="B")
    pdf.ln(3)
    pdf.set_font("Body", size=12)
    pdf.set_text_color(*INK)
    for title in chapters:
        page = ""
        if pages is not None:
            page = str(pages[chapters.index(title)])
        label = title if len(title) < 70 else title[:67] + "..."
        filler = "." * max(3, 64 - len(label))
        pdf.cell(
            0,
            8,
            f"{label} {filler} {page}".rstrip(),
            new_x=XPos.LMARGIN,
            new_y=YPos.NEXT,
        )


def generate(chapters: list[tuple[str, str]], toc_pages: list[int] | None) -> tuple[ManualPDF, list[int]]:
    pdf = ManualPDF(format="A4", unit="mm")
    pdf.set_auto_page_break(auto=True, margin=16)
    pdf.set_margins(16, 16, 16)
    pdf.add_font("Body", fname=str(FONT_REG))
    pdf.add_font("Body", style="B", fname=str(FONT_BOLD))
    write_cover(pdf)
    write_toc(pdf, [c[0] for c in chapters], toc_pages)
    starts: list[int] = []
    for title, body in chapters:
        pdf.add_page()
        starts.append(pdf.page_no())
        add_wrapped(pdf, title, size=16, style="B")
        pdf.ln(1)
        render_body(pdf, body)
    return pdf, starts


def build_pdf() -> None:
    markdown = MD_PATH.read_text(encoding="utf-8")
    chapters = parse_blocks(markdown)
    _, starts = generate(chapters, None)
    pdf, _ = generate(chapters, starts)
    pdf.output(str(PDF_PATH))
    print(f"wrote {PDF_PATH} pages={len(pdf.pages)}")


if __name__ == "__main__":
    build_pdf()

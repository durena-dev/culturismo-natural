"""Extrae texto de .docx (párrafos con estilo, tablas) y .pptx (texto por diapositiva)."""
import re
import sys
import zipfile
import xml.etree.ElementTree as ET

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"


def text_of(el, ns):
    return "".join(t.text or "" for t in el.iter(f"{ns}t"))


def docx(path):
    z = zipfile.ZipFile(path)
    print("== PARTES:", [n for n in z.namelist() if n.startswith("word/") and not n.endswith(".rels")][:40])
    body = ET.fromstring(z.read("word/document.xml")).find(f"{W}body")
    for el in body:
        if el.tag == f"{W}p":
            style = el.find(f"{W}pPr/{W}pStyle")
            s = style.get(f"{W}val") if style is not None else ""
            t = text_of(el, W).strip()
            drawing = "[IMAGEN]" if list(el.iter("{http://schemas.openxmlformats.org/drawingml/2006/main}blip")) else ""
            if t or drawing:
                print(f"<{s}> {t} {drawing}")
        elif el.tag == f"{W}tbl":
            print("[TABLA]")
            for row in el.iter(f"{W}tr"):
                cells = [text_of(c, W).strip() for c in row.iter(f"{W}tc")]
                print("  | " + " | ".join(cells))
            print("[/TABLA]")
        elif el.tag == f"{W}sectPr":
            print("[SECCION]")


def pptx(path):
    z = zipfile.ZipFile(path)
    slides = sorted(
        (n for n in z.namelist() if re.match(r"ppt/slides/slide\d+\.xml$", n)),
        key=lambda n: int(re.search(r"(\d+)", n.split("/")[-1]).group(1)),
    )
    for n in slides:
        root = ET.fromstring(z.read(n))
        print(f"== {n}")
        for p in root.iter(f"{A}p"):
            t = text_of(p, A).strip()
            if t:
                print("  ", t)
        pics = len(list(root.iter("{http://schemas.openxmlformats.org/presentationml/2006/main}pic")))
        if pics:
            print(f"   [{pics} imagen(es)]")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    for p in sys.argv[1:]:
        print("#########", p)
        (docx if p.lower().endswith(".docx") else pptx)(p)

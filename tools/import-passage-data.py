"""Build Passage of the Day data from the publisher archives named in README."""
import argparse
import json
import re
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import Path
from zipfile import ZipFile

OUTPUT = Path(__file__).resolve().parents[1] / "apps/passage-of-the-day/data"
TYNDALE_CODES = """
Gen Exod Lev Num Deut Josh Judg Ruth ISam IISam IKgs IIKgs IChr IIChr Ezra Neh Esth
Job Ps Pr Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jon Mic Nah Hab Zeph
Hagg Zech Mal Matt Mark Luke John Acts Rom ICor IICor Gal Eph Phil Col IThes IIThes
ITim IITim Titus Phlm Heb Jas IPet IIPet IJn IIJn IIIJn Jude Rev
""".split()
HENRY_CHAPTERS = {
    "2KI": ("2-kings", (10, 14)),
    "2CH": ("2-chronicles", (4, 12, 20, 23, 25, 32)),
    "EZR": ("ezra", (7,)),
    "EST": ("esther", (2,)),
}
HENRY_RANGE = re.compile(r"^## Verses? (\d+)(?:[-–, ]+(\d+))? *$", re.MULTILINE)
NOTE_RANGE = re.compile(r"[A-Za-z0-9]+\.(\d+)\.(\d+)[a-z]?(?:-(?:(\d+)\.)?(\d+)[a-z]?)?")


def clean(text):
    return " ".join(text.split())


def section_data(book):
    sections = []
    section = ["", []]
    chapter = 0
    current = None
    block = False

    def walk(element):
        nonlocal section, chapter, current, block
        tag = element.tag
        if tag in {"f", "id", "h", "toc"} or (tag == "d" and element.find("v") is None):
            return
        if tag in {"p", "q"} and element.get("sfm") in {"r", "mt"}:
            return
        if tag == "s":
            if section[1]:
                sections.append(section)
            section = [clean("".join(element.itertext())), []]
            block = True
            return
        if tag == "c":
            chapter = int(element.get("id"))
            block = True
        elif tag == "v":
            current = [chapter, int(element.get("id")), [], block]
            section[1].append(current)
            block = False
        elif tag == "ve":
            current = None
        elif tag in {"p", "q"}:
            if current is None:
                block = True
            elif tag == "q":
                current[2].append("\n")
            else:
                current[2].append(" ")
        if current and element.text:
            current[2].append(element.text.replace("\n", " "))
        for child in element:
            walk(child)
            if current and child.tail:
                current[2].append(child.tail.replace("\n", " "))

    walk(book)
    if section[1]:
        sections.append(section)
    for _, verses in sections:
        for verse in verses:
            verse[2] = "\n".join(filter(None, (clean(line) for line in "".join(verse[2]).split("\n"))))
            if not verse[2]:
                raise ValueError(f"Empty verse in {book.get('id')}: {verse[:2]}")
    source_refs = [verse.get("bcv") for verse in book.iter("v")]
    parsed_refs = [f"{book.get('id')}.{chapter}.{number}" for _, verses in sections
                   for chapter, number, _, _ in verses]
    if source_refs != parsed_refs or len(set(source_refs)) != len(source_refs):
        raise ValueError(f"Verse coverage mismatch in {book.get('id')}")
    return sections


def note_data(root):
    notes = defaultdict(list)
    for item in root.findall("item"):
        name = item.get("name")
        match = NOTE_RANGE.fullmatch(name) or NOTE_RANGE.fullmatch(item.findtext("refs"))
        if not match:
            raise ValueError(f"Unrecognized note reference: {name}")
        start_chapter, start_verse, end_chapter, end_verse = match.groups()
        start = [int(start_chapter), int(start_verse)]
        end = [int(end_chapter or start_chapter), int(end_verse or start_verse)]
        paragraphs = []
        for paragraph in item.findall("body/p"):
            # The reference is displayed separately. Cross-reference labels remain in the prose.
            for child in list(paragraph):
                if child.get("class") == "sn-ref":
                    paragraph.text = (paragraph.text or "") + (child.tail or "")
                    paragraph.remove(child)
            text = clean("".join(paragraph.itertext()))
            if text:
                paragraphs.append(text)
        if paragraphs:
            notes[name.split(".")[0]].append([*start, *end, paragraphs])
    return notes


def henry_notes(archive, slug, chapters):
    for chapter in chapters:
        suffix = f"/{slug}/chapter-{chapter}.md"
        path = next(path for path in archive.namelist() if path.endswith(suffix))
        text = archive.read(path).decode("utf-8")
        headings = list(HENRY_RANGE.finditer(text))
        for index, heading in enumerate(headings):
            start, end = heading.groups()
            limit = headings[index + 1].start() if index + 1 < len(headings) else len(text)
            paragraphs = [clean(part) for part in text[heading.end():limit].strip().split("\n\n") if clean(part)]
            yield [chapter, int(start), chapter, int(end or start), paragraphs, "henry"]


def save(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("bsb_zip", type=Path)
    parser.add_argument("tyndale_zip", type=Path)
    parser.add_argument("henry_zip", type=Path)
    args = parser.parse_args()
    with ZipFile(args.bsb_zip) as archive:
        scripture = ET.fromstring(archive.read("engbsb_usfx.xml"))
        names = {book.get("code"): book.get("short") for book in ET.fromstring(archive.read("BookNames.xml"))}
    with ZipFile(args.tyndale_zip) as archive:
        notes = note_data(ET.fromstring(archive.read("Tyndale Open Study Notes/StudyNotes.xml")))
    with ZipFile(args.henry_zip) as archive:
        fallback = {code: list(henry_notes(archive, *location)) for code, location in HENRY_CHAPTERS.items()}
    OUTPUT.mkdir(parents=True, exist_ok=True)
    index = []
    for book, note_code in zip(scripture.findall("book"), TYNDALE_CODES, strict=True):
        code = book.get("id")
        sections = section_data(book)
        index.append([code, names[code], sum(len(verses) for _, verses in sections)])
        save(OUTPUT / f"{code}.json", sections)
        save(OUTPUT / f"{code}-notes.json", notes[note_code] + fallback.get(code, []))
    save(OUTPUT / "index.json", index)
    print(f"{len(index)} books, {sum(book[2] for book in index):,} verses, {sum(map(len, notes.values())):,} notes")


if __name__ == "__main__":
    main()

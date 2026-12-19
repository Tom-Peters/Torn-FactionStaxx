#!/usr/bin/env python3
"""Build a small, static Word Fixer graph from licensed SCOWL/Hunspell inputs.

Usage: python3 development/build-christmas-dictionary.py /usr/share/hunspell/en_US.dic /usr/share/hunspell/en_US.aff
No network or runtime dependency. Re-run source sync and compact release after generation.
"""
import base64
import hashlib
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
dic, aff = map(Path, sys.argv[1:])
rules = []
# Common inflections only; do not synthesize uncontrolled affix chains.
for line in aff.read_text(encoding="utf-8").splitlines():
    fields = line.split()
    if len(fields) == 5 and fields[0] == "SFX" and fields[1] in "SDGYRTNX":
        _, flag, strip, add, condition = fields
        rules.append((flag, "" if strip == "0" else strip, "" if add == "0" else add, re.compile(condition + "$")))
words = {"a", "i"}
for line in dic.read_text(encoding="utf-8").splitlines()[1:]:
    word, _, flags = line.partition("/")
    if not re.fullmatch(r"[a-z]+", word) or any(flag in flags for flag in "!c"):
        continue
    if 2 <= len(word) <= 12:
        words.add(word)
    for flag, strip, add, condition in rules:
        if flag in flags and condition.search(word) and word.endswith(strip):
            variant = (word[:-len(strip)] if strip else word) + add
            if 2 <= len(variant) <= 12:
                words.add(variant)

# Minimise a trie by sharing identical suffix subtrees (terminal + edges).
trie = {}
for word in sorted(words):
    node = trie
    for ch in word:
        node = node.setdefault(ch, {})
    node[""] = True
states, registry = [], {}

def intern(node):
    signature = (bool(node.get("")), tuple((ch, intern(child)) for ch, child in sorted(node.items()) if ch))
    if signature not in registry:
        registry[signature] = len(states)
        states.append(signature)
    return registry[signature]

root_id = intern(trie)
assert len(states) < 65536
packed = bytearray()
for terminal, edges in states:
    packed.append((128 if terminal else 0) | len(edges))
    for ch, target in edges:
        packed.extend((ord(ch) - 97, target & 255, target >> 8))
encoded = base64.b64encode(packed).decode("ascii")
license_text = (root / "docs/licenses/SCOWL.txt").read_text(encoding="ascii").rstrip()
assert "*/" not in license_text
lines = [
    "// BEGIN GENERATED CHRISTMAS ENGLISH DICTIONARY",
    "/*! FactionStaxx bundled dictionary notices (modified SCOWL word list)",
    license_text,
    "*/",
    "// Source inputs SHA256: dic " + hashlib.sha256(dic.read_bytes()).hexdigest(),
    "// aff " + hashlib.sha256(aff.read_bytes()).hexdigest(),
    f"// {len(words)} lowercase words, maximum 12 letters; shared suffix graph.",
    f"const fsChristmasEnglishGraphCount={len(states)},fsChristmasEnglishGraphRoot={root_id};",
    "const fsChristmasEnglishGraphData=[",
]
lines += [" "+json.dumps(encoded[i:i+1000])+"," for i in range(0, len(encoded), 1000)]
lines += ["].join('');", "// END GENERATED CHRISTMAS ENGLISH DICTIONARY"]
source = root / "src/features/events/word-garland.js"
text = source.read_text(encoding="ascii")
begin = "// BEGIN GENERATED CHRISTMAS ENGLISH DICTIONARY"
end = "// END GENERATED CHRISTMAS ENGLISH DICTIONARY"
region = "\n".join(lines)
if begin in text:
    start, stop = text.index(begin), text.index(end) + len(end)
    text = text[:start] + region + text[stop:]
else:
    anchor = "// BEGIN CHRISTMAS MANUAL WORD GAMES\n"
    assert text.count(anchor) == 1
    text = text.replace(anchor, anchor + region + "\n")
source.write_text(text, encoding="ascii")
print(f"{len(words)} words; {len(states)} states; {len(packed)} bytes; {len(encoded)} encoded characters")

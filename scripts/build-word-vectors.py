#!/usr/bin/env python3
"""
Builds the related-words data for icon search: public/words/words.txt and vectors.bin.

Input: GloVe 6B in gensim form (fse/glove-wiki-gigaword-50 or -100 on Hugging Face):
  glove-wiki-gigaword-<dims>.model.vectors.npy   the 400k x dims float32 matrix
  glove-wiki-gigaword-<dims>.model               a pickle holding the word list

Usage: python3 scripts/build-word-vectors.py <folder with those two files> [words to keep, default 50000]

No dependencies. The pickle is read with a loader that never runs anything from it:
every class it names becomes an empty stand-in, and only the plain word list is used.
Output: the most common plain English words, each vector scaled to length 1 and stored as
signed bytes (-127..127), so 50,000 words come to about 2.5 MB at 50 dimensions, 5 MB at 100.
"""
import array, ast, pickle, re, struct, sys
from pathlib import Path

folder = Path(sys.argv[1])
keep = int(sys.argv[2]) if len(sys.argv) > 2 else 50000
out = Path(__file__).resolve().parent.parent / "public" / "words"

class Stub:
    def __init__(self, *a, **k): pass
    def __setstate__(self, state): self.state = state
    def __call__(self, *a, **k): return Stub()

class Safe(pickle.Unpickler):
    def find_class(self, module, name):
        return Stub

model_path = next(folder.glob("glove-wiki-gigaword-*.model"))
with open(model_path, "rb") as f:
    model = Safe(f).load()
state = getattr(model, "state", None) or model.__dict__
vocab = state.get("index_to_key") or state.get("index2word")
if not vocab: sys.exit("No word list (index_to_key or index2word) in the model: " + ", ".join(state))

with open(Path(str(model_path) + ".vectors.npy"), "rb") as f:
    assert f.read(6) == b"\x93NUMPY"
    major, _ = f.read(2)
    hlen = struct.unpack("<H" if major == 1 else "<I", f.read(2 if major == 1 else 4))[0]
    head = ast.literal_eval(f.read(hlen).decode("latin1"))
    assert head["descr"] == "<f4" and not head["fortran_order"], head
    rows, dims = head["shape"]
    data = array.array("f")
    data.fromfile(f, rows * dims)
assert rows == len(vocab), (rows, len(vocab))

words, blob = [], bytearray()
for i, w in enumerate(vocab):
    if len(words) >= keep: break
    if not re.fullmatch(r"[a-z]{2,}", w): continue
    v = data[i * dims:(i + 1) * dims]
    n = sum(x * x for x in v) ** 0.5 or 1
    blob += bytes(int(round(x / n * 127)) & 255 for x in v)
    words.append(w)

out.mkdir(parents=True, exist_ok=True)
(out / "words.txt").write_text("\n".join(words))
(out / "vectors.bin").write_bytes(bytes(blob))
print(f"{len(words)} words x {dims} dims: {len(blob) / 1e6:.1f} MB vectors, {(out / 'words.txt').stat().st_size / 1e3:.0f} KB words")

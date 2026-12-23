"""Graba las piezas de la voz de Ganita con Kokoro 82M (Apache 2.0) y las empaca en un archivo por voz.

Cada pieza se sintetiza dentro de su frase y se corta con las duraciones que entrega el propio modelo, así
"trescientos" suena como en "trescientos doce" y no como una palabra suelta. Ver README.md.

Uso: python grabar.py piezas.json carpeta-del-modelo carpeta-de-salida [dora alex] [--nuevas]
Con --nuevas solo se graban las piezas que faltan y las demás quedan tal cual (un par de minutos en vez de 15).
"""
import json, os, pickle, re, struct, subprocess, sys
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
import numpy as np

SR = 24000
FRAME = 600  # muestras por unidad de duración del modelo
VOICES = {"dora": 28, "alex": 29}
KBPS = "40k"
# sin silencio antes del habla en el mp3 decodificado no se puede ubicar el inicio: se agrega este margen
LEAD = 1200
# primer sonido: igual que ONSET_LEVEL en src/core/audio.ts
ONSET_LEVEL = 0.03

# Siglas y palabras en inglés, escritas como se dicen en Chile (solo para el sintetizador)
SAY = {
    "uf": "u efe", "iva": "iva", "ebitda": "ebitda", "cac": "cac", "ltv": "ele te uve", "tir": "tir", "lbo": "ele be o",
    "paper": "péiper", "software": "sófuer", "startup": "estartáp", "delivery": "delíveri", "notebook": "nóutbuk", "food truck": "fud trac",
    "online": "onláin", "private equity": "práivet écuiti", "app": "ap", "markup": "márkap", "billion": "bílion", "royalty": "róyalti", "amazon": "ámazon",
}


def respell(t):
    for a, b in SAY.items():
        t = re.sub(rf"\b{a}\b", b, t)
    return t


def init(model_dir):
    global S, V, TOK, BK
    import onnxruntime as ort
    import espeakng_loader
    from phonemizer.backend import EspeakBackend
    from phonemizer.backend.espeak.wrapper import EspeakWrapper

    EspeakWrapper.set_library(espeakng_loader.get_library_path())
    EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
    BK = EspeakBackend("es-419", preserve_punctuation=True, with_stress=True, tie="^", language_switch="remove-flags")
    TOK = {}
    for line in open(f"{model_dir}/tokens.txt", encoding="utf-8"):
        s, i = line.rstrip("\n").rsplit(" ", 1)
        TOK[s or " "] = int(i)
    V = np.fromfile(f"{model_dir}/voices.bin", dtype=np.float32).reshape(-1, 510, 1, 256)
    o = ort.SessionOptions()
    o.intra_op_num_threads = 1
    S = ort.InferenceSession(f"{model_dir}/model-dur.onnx", o, providers=["CPUExecutionProvider"])


def with_durations(model_dir):
    """El modelo ya calcula cuánto dura cada fonema: se agrega como salida."""
    out = f"{model_dir}/model-dur.onnx"
    if os.path.exists(out):
        return
    import onnx

    m = onnx.load(f"{model_dir}/model.onnx")
    m.graph.output.append(onnx.helper.make_tensor_value_info("/Clip_output_0", onnx.TensorProto.FLOAT, None))
    onnx.save(m, out)


def phonemes(t):
    p = BK.phonemize([t], strip=True)[0]
    for a, b in {"t^ʃ": "ʧ", "d^ʒ": "ʤ", "^": ""}.items():
        p = p.replace(a, b)
    return p


def trim_edge(a, left, right):
    """Quita el silencio de los bordes que dan a una pausa; los que van pegados a otra palabra quedan como están."""
    env = np.abs(a)
    loud = np.flatnonzero(env > 0.012)
    if not len(loud):
        raise SystemExit("pieza muda")
    i = max(0, loud[0] - 240) if left else 0
    j = min(len(a), loud[-1] + 1200) if right else len(a)
    return a[i:j]


def sentence(t):
    return " ".join(respell(t[k]) for k in ("pre", "text", "post") if t[k])


def take(args):
    """Sintetiza la frase completa: fonemas, audio y duración de cada ficha."""
    full, voice = args
    p = phonemes(full)
    if len(p.split(" ")) != len(full.split(" ")):
        raise SystemExit(f"palabras y fonemas no calzan: {full!r} {p!r}")
    missing = {c for c in p if c not in TOK}
    if missing:
        raise SystemExit(f"fonemas sin token {missing} en {full!r}")
    ids = [TOK[c] for c in p]
    style = V[VOICES[voice]][min(len(ids), 509)]
    audio, _, dur = S.run(None, {"tokens": [[0, *ids, 0]], "style": style, "speed": np.array([1.0], np.float32)})
    return p, audio.reshape(-1), dur.reshape(-1)


def cut(t, p, audio, dur):
    """La pieza dentro de la frase."""
    pre, text = respell(t["pre"]), respell(t["text"])
    words = p.split(" ")
    i0 = len(pre.split(" ")) if pre else 0
    i1 = i0 + len(text.split(" "))
    c0 = sum(len(w) + 1 for w in words[:i0])  # carácter donde empieza la pieza
    c1 = c0 + len(" ".join(words[i0:i1]))
    at = np.concatenate([[0], np.cumsum(dur)]) * FRAME  # inicio de cada ficha; el carácter c es la ficha c+1
    left_pause = c0 == 0 or p[c0 - 2] in ",.?"
    right_pause = c1 >= len(p) or p[c1 - 1] in ",.?"
    # el comienzo se corta apenas parte el espacio: una "s" inicial ("setecientos") suena antes de su ficha
    start = 0 if c0 == 0 else at[c0 - 1] + (at[c0] - at[c0 - 1]) * 0.6 if left_pause else at[c0] + (at[c0 + 1] - at[c0]) * 0.15
    end = len(audio) if c1 >= len(p) else (at[c1 + 1] + at[c1 + 2]) / 2
    return trim_edge(audio[int(start) : int(end)], left_pause, right_pause).astype(np.float32)


def ff(args, data):
    return subprocess.run(["ffmpeg", "-v", "error", *args], input=data, capture_output=True, check=True).stdout


def encode(item):
    """mp3 mono; guarda dónde aparece el primer sonido, para ubicar la pieza sin depender del retardo del decodificador."""
    key, a = item
    n = 160
    a = a.copy()
    a[:n] *= np.linspace(0, 1, n)
    a[-n:] *= np.linspace(1, 0, n)
    pad = np.concatenate([np.zeros(LEAD, np.float32), a, np.zeros(LEAD, np.float32)])
    mp3 = ff(["-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", KBPS, "-write_xing", "0", "-id3v2_version", "0", "-f", "mp3", "-"], pad.tobytes())
    back = np.frombuffer(ff(["-f", "mp3", "-i", "-", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-"], mp3), np.float32)
    # la correlación dice cuánto corrió este decodificador la pieza; de ahí sale la distancia al primer sonido
    corr = np.fft.irfft(np.fft.rfft(back, 2 * len(back)) * np.conj(np.fft.rfft(pad[: len(back)], 2 * len(back))))
    lag = int(np.argmax(corr[: len(back)]))
    onset = int(np.flatnonzero(np.abs(back) >= ONSET_LEVEL)[0])
    return key, mp3, onset - lag - LEAD, len(a)


def unpack(path):
    """Lo ya grabado: {pieza: (mp3, distancia al primer sonido, largo)}."""
    data = open(path, "rb").read()
    n = struct.unpack("<I", data[:4])[0]
    blob = data[4 + n :]
    return {k: (blob[at : at + size], onset, length) for k, (at, size, onset, length) in json.loads(data[4 : 4 + n]).items()}


def loudness(a):
    a = np.abs(a)
    return float(np.sqrt(np.mean(a[a > 0.01] ** 2)))


def gain_of(raw, packed):
    """Cuánto se amplificó la voz ya grabada: se compara la misma pieza recién sintetizada y como quedó en el archivo."""
    back = lambda mp3: np.frombuffer(ff(["-f", "mp3", "-i", "-", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-"], mp3), np.float32)
    return float(np.median([loudness(back(packed[k][0])) / loudness(a) for k, a in raw if k in packed]))


# piezas ya grabadas que se vuelven a sintetizar con --nuevas, solo para igualar el volumen
CALIBRATE = 40


def main():
    argv = [a for a in sys.argv[1:] if a != "--nuevas"]
    only_new = "--nuevas" in sys.argv
    all_takes = json.load(open(argv[0], encoding="utf-8"))
    model_dir, out = argv[1], argv[2]
    voices = argv[3:] or list(VOICES)
    with_durations(model_dir)
    os.makedirs(out, exist_ok=True)
    with ProcessPoolExecutor(max(1, (os.cpu_count() or 2)), initializer=init, initargs=(model_dir,)) as pool:
        for voice in voices:
            kept = unpack(f"{out}/{voice}.bin") if only_new else {}
            fresh = [t for t in all_takes if t["key"] not in kept]
            if only_new and not fresh:
                print(f"{voice}: no falta ninguna pieza")
                continue
            # al final de la lista van los números, que se graban siempre en la misma frase: sirven para comparar el volumen
            takes = fresh + ([t for t in all_takes if t["key"] in kept][-CALIBRATE:] if only_new else [])
            # lo ya sintetizado queda guardado: cambiar el corte o el mp3 no obliga a grabar de nuevo
            memo = f"{model_dir}/tomas-{voice}.pkl"
            old = pickle.load(open(memo, "rb")) if os.path.exists(memo) else {}
            todo = sorted({sentence(t) for t in takes} - set(old))
            for t, r in zip(todo, pool.map(take, [(t, voice) for t in todo], chunksize=8)):
                old[t] = r
            pickle.dump(old, open(memo, "wb"))
            raw = [(t["key"], cut(t, *old[sentence(t)])) for t in takes]
            # mismo volumen para toda la voz, sin tocar la dinámica de cada frase
            gain = gain_of(raw, kept) if only_new else 0.62 / np.percentile(np.concatenate([np.abs(a) for _, a in raw]), 99.5)
            raw = [(k, a) for k, a in raw if k not in kept]
            with ThreadPoolExecutor(os.cpu_count()) as th:
                done = list(th.map(encode, [(k, np.clip(a * gain, -0.98, 0.98)) for k, a in raw]))
            done += [(k, *v) for k, v in kept.items()]
            index, blob = {}, b""
            for key, mp3, onset, n in sorted(done):
                index[key] = [len(blob), len(mp3), onset, n]
                blob += mp3
            head = json.dumps(index, ensure_ascii=False, separators=(",", ":")).encode()
            with open(f"{out}/{voice}.bin", "wb") as f:
                f.write(struct.pack("<I", len(head)) + head + blob)
            secs = sum(n for *_, n in done) / SR
            print(f"{voice}: {len(done)} piezas, {secs:.0f} s, {(len(head) + len(blob)) / 1e6:.2f} MB")


if __name__ == "__main__":
    main()

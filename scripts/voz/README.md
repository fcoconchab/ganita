# La voz propia (Dora y Alex)

La app habla uniendo piezas grabadas ("trescientos", "doce", "por ciento", "pesos más iva"). Son dos archivos, `src/content/voz/dora.bin` y `alex.bin`, de unos 5 MB cada uno.

**Por qué no la voz del iPhone:** en silencio, iOS calla la voz del sistema y no hay forma de evitarlo desde una página. Un `<audio>` sí suena, como un video.

**Cuándo regrabar:** cuando una lección o escena nueva dice algo que no está grabado. Lo avisa `tests/voz.test.ts`, con la lista de lo que falta. Mientras tanto la app no se cae: esa frase la dice la voz del sistema.

## Cómo

Grabar todo toma unos 15 minutos en 4 núcleos (las tomas quedan guardadas junto al modelo). Agregar lo de una lección nueva, un par de minutos.

```bash
pip install numpy onnx onnxruntime phonemizer-fork espeakng-loader   # y ffmpeg
curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_0.tar.bz2
tar -xjf kokoro-multi-lang-v1_0.tar.bz2

npx vite-node scripts/voz/lista.ts piezas.json
python scripts/voz/grabar.py piezas.json kokoro-multi-lang-v1_0 src/content/voz --nuevas
```

Con `--nuevas` se graban solo las piezas que faltan, al mismo volumen, y las que ya estaban no cambian (un par de minutos). Sin esa opción se graba todo de nuevo.

- `corpus.ts`: todo lo que la app puede decir. Lo usan la lista y el test.
- `lista.ts`: las piezas, cada una dentro de una frase real.
- `grabar.py`: sintetiza la frase, corta la pieza con las duraciones del modelo y empaca los mp3. Las siglas y palabras en inglés se escriben como suenan en `SAY`.

Modelo: [Kokoro 82M](https://huggingface.co/hexgrad/Kokoro-82M), licencia Apache 2.0 (se puede publicar), voces `ef_dora` y `em_alex`, pronunciación latinoamericana (`es-419`).

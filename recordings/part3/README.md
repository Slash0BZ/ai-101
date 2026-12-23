# Part 3: How models see, Making images, video and music, Voice

These scripts ran the models behind the figures of Part 3. They write to an `out/` folder next to each script, and the `build_*.py` files turn that into `src/data/part3/`.

## Models

| Used for | Model | Where it came from |
| --- | --- | --- |
| Vision | Qwen3.5 4B, Q4_K_M, with its `mmproj` file | `ai/qwen3.5:4b-q4_K_M` on Docker Hub |
| Images | Stable Diffusion XL base 1.0, FP16 | `ai/stable-diffusion` on Docker Hub, a zip file that has to be unpacked |
| Notes on photos | CLIP ViT-B/32, the same file as in Part 2, and the font Permanent Marker for the handwriting | See `recordings/part2/README.md`, and Google Fonts |
| Phone answers | Gemma 3 4B, Q4_K_M | `ai/gemma3:4b` on Docker Hub |
| Speech | Kokoro, ZipVoice with the Vocos vocoder, Whisper tiny.en, Parakeet TDT 0.6B v2, WeSpeaker ResNet34 | Releases of [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) |
| Speech activity and end of turn | Silero VAD, Smart Turn 3.2 | Inside the `pipecat-ai` package on PyPI |
| OCR | Tesseract 5 | conda-forge |

Put the models in `recordings/models/`: the GGUF files directly, the image model unpacked in `sdxl/`, and the speech models in `speech/`, together with the `pipecat` folder from the package. Vision and the phone answers run through `llama-server`, which has to be on your path. Build llama.cpp from source, because the conda-forge build is about five times slower. Kokoro skips words that are not in its lexicon without an error, so listen to every new clip. `lexicon-part3.txt` is its US lexicon plus four words: services, Sundays, Siobhan and Nguyen.

## Run

```
pip install torch diffusers transformers accelerate sherpa-onnx onnxruntime soundfile scipy pillow scikit-image PyWavelets opencv-python-headless
pip install --no-deps invisible-watermark

cd vision && python pictures.py && node form.mjs && python scan.py
python vlm.py qwen35-4b size tasks doc box film && python build_see.py ../../../src/data/part3

python note.py ../../models/clip-vit-b-32.pt PermanentMarker-Regular.ttf

cd ../images && python run.py && python mark.py redraw && python build_images.py ../../../src/data/part3

cd ../voice && python asr.py && python turns.py && python sounds.py && python clone.py && python timing.py
python build_voice.py ../../../src/data/part3
```

On four CPU cores, the pictures take about 70 minutes, the vision runs 15 and the speech 5. Run them one after another, because the image model needs 8 GB of memory.

The verdicts on the scanned form, the notes under the pictures and the text of the staged call were written by hand. Read them again after a new recording.

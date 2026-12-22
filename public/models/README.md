# Local toon-stylization model (optional)

Drop a cartoonization model exported to ONNX here as **`cartoonize.onnx`** to
enable the optional AI face-stylization step. It runs fully in the browser via
ONNX Runtime Web — the user's selfie never leaves the device.

The app works without it: when no model is present, the character is built from
the **real detected face** and the UI clearly reports that stylization is
*pending* (it never pretends a placeholder was AI-generated).

## Expected model I/O (default)

Configured in [`src/avatar-pipeline/stylize.js`](../../src/avatar-pipeline/stylize.js)
via `MODEL_SPEC`:

- Input: `float32` NCHW `1 x 3 x 256 x 256`, RGB, normalized to `[-1, 1]`
- Output: same shape/range, RGB image

Good candidates: **AnimeGANv2 (face paint)** or **white-box cartoonization**,
exported to ONNX. If your model uses a different size or normalization, edit
`MODEL_SPEC` to match.

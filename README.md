# Ghost Mode — close reference-style prototype

This project recreates the interaction shown in the supplied screenshots: webcam view, captured background plate, person segmentation, hand landmarks and thumb/index pinch to trigger an invisibility effect.

Run with VS Code Live Server, or:
python -m http.server 8000
then open http://localhost:8000

Camera permission requires localhost or HTTPS. MediaPipe scripts/models are loaded from jsDelivr on first run, so internet is required for the libraries. Camera processing remains in the browser.

This is an original implementation of the interaction concept and does not copy the original creator's source code.
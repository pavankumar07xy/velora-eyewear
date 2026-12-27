# Asset credits and tracking resources

## Photography credits

Photos are saved locally and served by Next.js Image.

- Unsplash campaign: Jimmy Fermin, https://unsplash.com/photos/qm9Zie_xUqI
- Unsplash outdoor portrait: Angelos Michalopoulos, https://unsplash.com/photos/_vCfYU6Pb8Y
- Contact-lens cases: Natallia Photo, https://unsplash.com/photos/rfGnikvI0UI
- Glasses with case: Aarif Sheikh, https://unsplash.com/photos/lzUUWyQlT4E
- Studio frames: GlassesShop GS, https://www.pexels.com/photo/eyeglasses-on-white-25651729/
- Minimal frames: https://www.pexels.com/photo/close-up-photo-of-eyeglasses-773395/
- Colourful frames: https://www.pexels.com/photo/an-eyeglasses-on-white-surface-7357971/
- Existing Unsplash images: IDs `1511499767150-a48a237f0083`, `1574258495973-f010dfbb5371`, `1473496169904-658ba7c44d8a`, `1577803645773-f96470509666`, `1509695507497-903c140c43b0`.

Replace illustrative stock photos with verified catalogue photography for a commercial launch.

### Tracking assets and tests

- MediaPipe model: https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task
- Matching WASM runtime comes from installed @mediapipe/tasks-vision; LICENSE and NOTICE are preserved in public/try-on.
- Test-only portrait fixture: https://storage.googleapis.com/mediapipe-assets/portrait.jpg (official MediaPipe test asset). It is served by Playwright interception and is never shown in the storefront.
- Browser tracking tests use an actual local MediaPipe detector against a canvas stream made from this fixture. They do not mock landmark output. Other tests simulate permissions, unsupported APIs, late camera streams and model failure. These do not replace physical webcam validation.
- Run `node scripts/preview-tryon.mjs` for studio screenshots while the production server is running on port 3005.

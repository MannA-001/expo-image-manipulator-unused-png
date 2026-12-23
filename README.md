# expo-image-manipulator on web: `renderAsync()` encodes a PNG that `saveAsync()` doesn't use

1. `npm install`
2. `npm run web`
3. Click **Rotate a 12 MP photo and save it as JPEG**.

Expected: one canvas encode, `image/jpeg`.

Actual: two canvas encodes. `renderAsync()` first encodes the whole image as `image/png` to fill the `uri` of the image ref, which the app never reads. The app waits for both.

import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';

const encodes = [];

// Record every canvas encode, so the screen can show which ones the library runs.
const originalToBlob = HTMLCanvasElement.prototype.toBlob;
HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
  const start = performance.now();
  originalToBlob.call(
    this,
    (blob) => {
      encodes.push(
        `${type}: ${Math.round(performance.now() - start)} ms, ${(blob.size / 1e6).toFixed(1)} MB`
      );
      callback(blob);
    },
    type,
    quality
  );
};

// A 12 MP JPEG with some noise, which stands in for a phone photo.
async function createPhoto() {
  const canvas = document.createElement('canvas');
  canvas.width = 4000;
  canvas.height = 3000;
  const context = canvas.getContext('2d');
  const image = context.createImageData(canvas.width, canvas.height);
  for (let i = 0; i < image.data.length; i += 4) {
    const x = (i / 4) % canvas.width;
    const y = Math.floor(i / 4 / canvas.width);
    const noise = Math.random() * 12;
    image.data[i] = 90 + 80 * Math.sin(x / 300) + noise;
    image.data[i + 1] = 110 + 80 * Math.sin(y / 200) + noise;
    image.data[i + 2] = 120 + 80 * Math.sin((x + y) / 400) + noise;
    image.data[i + 3] = 255;
  }
  context.putImageData(image, 0, 0);
  const blob = await new Promise((resolve) =>
    originalToBlob.call(canvas, resolve, 'image/jpeg', 0.9)
  );
  return URL.createObjectURL(blob);
}

export default function App() {
  const [lines, setLines] = useState([]);

  const rotate = async () => {
    setLines(['Running...']);
    const uri = await createPhoto();
    const context = ImageManipulator.manipulate(uri).rotate(90);
    encodes.length = 0;

    const start = performance.now();
    const image = await context.renderAsync();
    const rendered = performance.now();
    await image.saveAsync({ format: SaveFormat.JPEG });
    const saved = performance.now();

    setLines([
      `renderAsync(), with loading and rotating: ${Math.round(rendered - start)} ms`,
      `saveAsync(): ${Math.round(saved - rendered)} ms`,
      'Canvas encodes:',
      ...encodes,
    ]);
    image.release();
    context.release();
  };

  return (
    <View style={styles.container}>
      <Button title="Rotate a 12 MP photo and save it as JPEG" onPress={rotate} />
      {lines.map((line) => (
        <Text key={line}>{line}</Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
});

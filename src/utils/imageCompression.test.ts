import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateScaledDimensions,
  estimateDataUrlSizeKB,
  isSupportedImageFile,
} from './imageCompression';

test('calculateScaledDimensions downscales oversized images proportionally', () => {
  assert.deepEqual(calculateScaledDimensions(1200, 900, 600), {
    width: 600,
    height: 450,
  });
  assert.deepEqual(calculateScaledDimensions(480, 640, 600), {
    width: 480,
    height: 640,
  });
  assert.deepEqual(calculateScaledDimensions(1600, 800, 600), {
    width: 600,
    height: 300,
  });
});

test('isSupportedImageFile validates JPG, PNG, and WEBP files', () => {
  assert.equal(isSupportedImageFile({ type: 'image/jpeg', name: 'motul.jpg' }), true);
  assert.equal(isSupportedImageFile({ type: 'image/png', name: 'proper.png' }), true);
  assert.equal(isSupportedImageFile({ type: 'image/webp', name: 'wrc.webp' }), true);
  assert.equal(isSupportedImageFile({ type: 'application/pdf', name: 'doc.pdf' }), false);
  assert.equal(isSupportedImageFile({ type: '', name: 'photo.webp' }), true);
});

test('estimateDataUrlSizeKB estimates Base64 payload size in KB', () => {
  const dummyBase64 = 'A'.repeat(4096); // ~3072 bytes = 3 KB
  assert.equal(estimateDataUrlSizeKB(`data:image/jpeg;base64,${dummyBase64}`), 3);
  assert.equal(estimateDataUrlSizeKB('invalid'), 0);
});

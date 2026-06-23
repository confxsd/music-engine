// 16-bit PCM WAV encoder. Environment-agnostic: takes Float32 channel buffers
// (values in [-1, 1]) and returns a Uint8Array — no fs/Buffer, so the same
// code renders in Node (offline) and in the browser (Blob/AudioBuffer).

/**
 * @param {Float32Array[]} channels  one Float32Array per channel (1 = mono, 2 = stereo)
 * @param {number} sampleRate
 * @returns {Uint8Array}  a complete .wav file
 */
export function encodeWav(channels, sampleRate = 44100) {
  const numChannels = channels.length;
  const numFrames = channels[0].length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;

  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // audio format = PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 8 * bytesPerSample, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  // Interleave + quantize to signed 16-bit.
  let offset = 44;
  for (let frame = 0; frame < numFrames; frame++) {
    for (let ch = 0; ch < numChannels; ch++) {
      let s = channels[ch][frame];
      s = s < -1 ? -1 : s > 1 ? 1 : s;
      // asymmetric scaling so 0 stays 0 and full-scale maps cleanly
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }

  return new Uint8Array(buffer);
}

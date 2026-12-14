// An animated image (a gif, an animated webp or png) shown a frame at a time and played as a video is
// (README.md#which-component): its ref is a player with the part of a video element a timeline needs,
// so a page drives a video and an animated image by the same code (TimelineBar beside it):
//
//   player.currentTime        where it stands, seconds; set: the frame of that time is drawn
//   player.duration           how long it plays, seconds (NaN until it is read)
//   player.paused             whether it is still
//   player.play(), player.pause()
//   player.addEventListener(name, listener)   timeupdate, seeked, play, pause, ended, loadedmetadata
//
//   <AnimatedImage ref src alt? frameStartList? style? onClick? />
//
//   src             where the image is read from
//   frameStartList  when each frame begins, ms, when the caller knows it (else every frame is decoded once
//                   to learn its length)
//
// Drawn on a canvas by the browser's own decoder (ImageDecoder): a frame decoded when it is shown, never
// all of them kept. Where the browser has no ImageDecoder the image is shown as an <img>, playing by
// itself, and the player stands still at 0.
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';

class FramePlayer extends EventTarget {
  constructor() {
    super();
    this.decoder = null;
    this.canvas = null;
    this.startList = [];
    this.durationMs = NaN;
    this.atMs = 0;
    this.isPaused = true;
    this.shownIndex = -1;
    this.frame = 0;
    this.drawing = Promise.resolve();
  }

  get currentTime() { return this.atMs / 1000; }

  set currentTime(seconds) {
    this.atMs = Math.min(Math.max(Number(seconds) * 1000 || 0, 0), Number.isFinite(this.durationMs) ? this.durationMs : 0);
    this.draw().then(() => this.say('seeked'));
    this.say('timeupdate');
  }

  get duration() { return this.durationMs / 1000; }

  get paused() { return this.isPaused; }

  say(name) { this.dispatchEvent(new Event(name)); }

  async load(src, canvas, frameStartList) {
    this.close();
    this.canvas = canvas;
    if (typeof ImageDecoder === 'undefined' || !canvas) return false;
    const response = await fetch(src);
    const type = (response.headers.get('content-type') || 'image/gif').split(';')[0];
    const decoder = new ImageDecoder({ data: await response.arrayBuffer(), type });
    await decoder.tracks.ready;
    const count = decoder.tracks.selectedTrack?.frameCount ?? 1;
    let startList = frameStartList?.length === count ? [...frameStartList] : null;
    let durationMs = NaN;
    if (!startList) {
      startList = [];
      let at = 0;
      for (let index = 0; index < count; index += 1) {
        const { image } = await decoder.decode({ frameIndex: index });
        startList.push(at);
        at += (image.duration ?? 100000) / 1000;
        image.close();
      }
      durationMs = at;
    }
    if (!Number.isFinite(durationMs)) {
      // the last frame lasts as long as the one before it, when the caller told only where frames begin
      const last = startList.length > 1 ? startList[startList.length - 1] - startList[startList.length - 2] : 100;
      durationMs = (startList[startList.length - 1] ?? 0) + last;
    }
    this.decoder = decoder;
    this.startList = startList;
    this.durationMs = durationMs;
    this.atMs = 0;
    await this.draw();
    this.say('loadedmetadata');
    return true;
  }

  // the index of the frame shown at a time
  indexOf(ms) {
    let low = 0;
    let high = this.startList.length - 1;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (this.startList[middle] <= ms) low = middle;
      else high = middle - 1;
    }
    return Math.max(low, 0);
  }

  draw() {
    const index = this.indexOf(this.atMs);
    if (!this.decoder || index === this.shownIndex) return this.drawing;
    this.shownIndex = index;
    this.drawing = this.drawing.then(async () => {
      if (!this.decoder || index !== this.shownIndex) return;
      const { image } = await this.decoder.decode({ frameIndex: index });
      const canvas = this.canvas;
      if (canvas) {
        if (canvas.width !== image.displayWidth || canvas.height !== image.displayHeight) {
          canvas.width = image.displayWidth;
          canvas.height = image.displayHeight;
        }
        canvas.getContext('2d').drawImage(image, 0, 0);
      }
      image.close();
    }).catch(() => {});
    return this.drawing;
  }

  play() {
    if (!this.decoder || !this.isPaused) return Promise.resolve();
    if (this.atMs >= this.durationMs) this.atMs = 0;
    this.isPaused = false;
    this.say('play');
    let last = performance.now();
    const step = (now) => {
      if (this.isPaused) return;
      this.atMs = Math.min(this.atMs + (now - last), this.durationMs);
      last = now;
      this.draw();
      this.say('timeupdate');
      if (this.atMs >= this.durationMs) {
        this.isPaused = true;
        this.say('pause');
        this.say('ended');
        return;
      }
      this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
    return Promise.resolve();
  }

  pause() {
    if (this.isPaused) return;
    this.isPaused = true;
    cancelAnimationFrame(this.frame);
    this.say('pause');
  }

  close() {
    this.pause();
    this.decoder?.close();
    this.decoder = null;
    this.shownIndex = -1;
  }
}

export const AnimatedImage = forwardRef(function AnimatedImage({ src, alt, frameStartList, style, onClick }, ref) {
  const canvas = useRef(null);
  const player = useMemo(() => new FramePlayer(), []);
  const [isDrawn, isDrawnSet] = useState(typeof ImageDecoder !== 'undefined');
  useImperativeHandle(ref, () => player, [player]);
  useEffect(() => {
    let isLive = true;
    player.load(src, canvas.current, frameStartList).then((isLoaded) => { if (isLive && !isLoaded) isDrawnSet(false); }).catch(() => { if (isLive) isDrawnSet(false); });
    return () => { isLive = false; player.close(); };
  }, [src, frameStartList?.length]);
  return isDrawn
    ? <canvas ref={canvas} role="img" aria-label={alt} style={style} onClick={onClick} />
    : <img src={src} alt={alt} style={style} onClick={onClick} />;
});

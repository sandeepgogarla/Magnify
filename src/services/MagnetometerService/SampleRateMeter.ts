const WINDOW_MS = 1000;

/** Measures how often samples really arrive. iOS treats the requested interval as a hint, not a promise. */
export class SampleRateMeter {
  /** `null` until a full window of samples has been seen. */
  hz: number | null = null;
  private windowStart: number | null = null;
  private samples = 0;

  add(timestamp: number) {
    if (this.windowStart === null) {
      this.windowStart = timestamp;
      return;
    }
    this.samples += 1;
    const elapsed = timestamp - this.windowStart;
    if (elapsed >= WINDOW_MS) {
      this.hz = (this.samples * 1000) / elapsed;
      this.windowStart = timestamp;
      this.samples = 0;
    }
  }
}

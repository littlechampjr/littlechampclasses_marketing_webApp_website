/**
 * Counts seconds a video is actually playing (not paused, not buffering) and hands them out in
 * chunks for `POST /api/learn/activity`. Pure and framework-free; `useWatchTime` wires it to React.
 */
export const WATCH_REPORT_EVERY_SEC = 30;
/** The API accepts 1–120 seconds per report. */
export const WATCH_REPORT_MAX_SEC = 120;

export class WatchTimeMeter {
  private banked = 0;
  private since: number | null = null;

  constructor(private readonly now: () => number = () => performance.now()) {}

  get playing(): boolean {
    return this.since !== null;
  }

  play(): void {
    if (this.since === null) this.since = this.now();
  }

  stop(): void {
    if (this.since === null) return;
    this.banked += (this.now() - this.since) / 1000;
    this.since = null;
  }

  /** Seconds counted so far and not yet taken. */
  pending(): number {
    const running = this.since === null ? 0 : (this.now() - this.since) / 1000;
    return this.banked + running;
  }

  /**
   * Takes whole seconds to report, at most WATCH_REPORT_MAX_SEC, when at least `minSec` are ready.
   * Returns 0 when there is nothing to report yet. The fraction left over stays for next time.
   */
  take(minSec: number): number {
    const total = this.pending();
    if (total < Math.max(1, minSec)) return 0;
    const seconds = Math.min(WATCH_REPORT_MAX_SEC, Math.floor(total));
    if (this.since !== null) {
      this.banked = total - seconds;
      this.since = this.now();
    } else {
      this.banked -= seconds;
    }
    return seconds;
  }

  /** Puts seconds back after a report failed, so they go out with the next one. */
  giveBack(seconds: number): void {
    this.banked += seconds;
  }
}

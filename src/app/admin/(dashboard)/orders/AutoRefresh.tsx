"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Reloads the orders every 15 seconds, and chimes when a new one arrives, so
 * the page can stay open on a kitchen or bar screen. Browsers only play sound
 * after someone has clicked the page once.
 */
export function AutoRefresh({ latestNumber }: { latestNumber: number }) {
  const router = useRouter();
  const seen = useRef(latestNumber);

  useEffect(() => {
    const timer = setInterval(() => router.refresh(), 15_000);
    return () => clearInterval(timer);
  }, [router]);

  useEffect(() => {
    if (latestNumber > seen.current) {
      seen.current = latestNumber;
      try {
        const audio = new AudioContext();
        const tone = audio.createOscillator();
        const gain = audio.createGain();
        tone.frequency.value = 880;
        gain.gain.setValueAtTime(0.2, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.8);
        tone.connect(gain).connect(audio.destination);
        tone.start();
        tone.stop(audio.currentTime + 0.8);
      } catch {
        // No sound available; the list still updates.
      }
    }
  }, [latestNumber]);

  return null;
}

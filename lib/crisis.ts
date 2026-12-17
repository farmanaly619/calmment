const patterns = [
  /suicid/i,
  /kill myself/i,
  /end my life/i,
  /want to die/i,
  /don'?t want to live/i,
  /hurt myself/i,
  /self[- ]?harm/i,
  /khud\s?kushi/i,
  /marna chah/i,
  /mar jana chah/i,
  /jaan de/i,
  /zindagi khatam/i,
];

export function isCrisis(text: string): boolean {
  return patterns.some((p) => p.test(text));
}
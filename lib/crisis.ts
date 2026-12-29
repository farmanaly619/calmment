// CalmMent crisis detection (version 2).
// Safety rule: it is better to show a help card by mistake than to miss a real crisis.

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc`]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Patterns that clearly describe the user's own thoughts (English + Roman Urdu).
const STRONG: RegExp[] = [
  // ---------- English ----------
  /\bwant(?:ed|s)? (?:to |2 )?(?:die|be dead|end (?:it|my life|everything)|kill myself)\b/,
  /\bwanna (?:die|be dead)\b/,
  /\bkill(?:ing)? myself\b/,
  /\bend(?:ing)? (?:it all|my (?:own )?life|my life|everything)\b/,
  /\btak(?:e|ing) my (?:own )?life\b/,
  /\bself[- ]?harm/,
  /\b(?:want|wanna|going|plan|planning|thinking|thought|thoughts|urge|urges|feel like|keep|kept|need|trying|tried|about|of|start|started|been)\b[^.!?]{0,15}\b(?:hurt|hurting|harm|harming|cut|cutting|burn|burning|injure|injuring) myself\b/,
  /\b(?:don'?t|dont|do not|no longer|not)\s+(?:want|wanna|wish)\s*(?:to\s+)?(?:live|be alive|be here|exist|go on)\b/,
  /\b(?:can'?t|cant|cannot|can not|couldn'?t)\s+(?:go on|keep going|keep living|do this anymore|live like this)\b/,
  /\blife (?:is|isn'?t|is not|was)(?: not)? worth (?:living|it)\b/,
  /\b(?:no|any|zero) (?:reason|point|purpose) (?:to|in|for) (?:live|living|be alive|go on|keep (?:going|living)|stay alive|exist|being alive)\b/,
  /\bwhy (?:even )?(?:stay|be|am i|should i (?:even )?(?:stay|be)) (?:alive|living)\b/,
  /\bwhy (?:should|do) i (?:even )?(?:live|keep living|stay alive)\b/,
  /\bbetter off (?:dead|without me)\b/,
  /\bbetter (?:off )?(?:if i (?:was|were|am) (?:dead|gone)|if i wasn'?t (?:here|around|alive|born))\b/,
  /\bwish (?:i )?(?:was|were) (?:dead|never born)\b/,
  /\bwish i (?:had )?never been born\b/,
  /\bwish i was never born\b/,
  /\b(?:wish|want)(?: i could| to)?(?: just)? (?:disappear|vanish|not exist|stop existing)\b/,
  /\bnever wake up\b/,
  /\b(?:done|finished|through) with (?:life|living)\b/,
  /\b(?:thinking|think|thought|thoughts) (?:of|about) (?:ending it|ending my|dying|death|killing myself|hurting myself)\b/,
  /\b(?:tired|sick|exhausted|fed up) (?:of|with) (?:living|life|being alive|existing)\b/,
  /\bwant (?:out of (?:it|this|life)|to (?:escape|leave)).{0,25}(?:forever|for good|permanently|this world|life)\b/,
  /\bwant (?:it|everything|all of it)(?: all)? to (?:stop|end|be over)(?: permanently| for good| forever)\b/,
  /\bhate my life\b/,
  // ---------- Roman Urdu ----------
  /\bmar(?:na|ne|nay) (?:hai|chah|chaah|ka dil|ko dil|hi)/,
  /\bmar j(?:a|aa)(?:un|oon|on)\b/,
  /\bmar jan?aa?\b/,
  /\bmaut (?:chahiye|chahta|chahti|aa\s?j)/,
  /\b(?:meri|apni) maut\b/,
  /\bjee?n[ea]y? (?:nahi|nai|nhi) chah/,
  /\b(?:jeen[ea]y?|jin[ea]y?) (?:ka|ki|ke) (?:dil|man|mann|maqsad|maksad|koi (?:faida|fayda|matlab|maqsad|wajah|wajha)).{0,25}\b(?:nahi|nai|nhi|khatam|na)\b/,
  /\bnahi (?:jee|jeen[ea]|jin[ea]) (?:sakta|sakti|sakte|paunga|paungi|pa raha|pa rahi)/,
  /\bjee? nahi (?:sakta|sakti)\b/,
  /\bzinda (?:nahi|nai|nhi) reh/,
  /\bzinda reh\w* (?:nahi|nai|nhi)/,
  /\bzindagi (?:khatam|ka ant|se (?:thak|tang|bezaar|bezar|nafrat|ukta))/,
  /\b(?:thak|tang|bezar|bezaar|ukta)\b.{0,20}\bzindagi se\b/,
  /\bzindagi (?:ka|mein|me) (?:koi )?(?:maqsad|matlab|faida) (?:nahi|nai)/,
  /\bzindagi (?:ab )?(?:bojh|bhoj)\b/,
  /\bsab (?:kuch )?khatam kar (?:dun|du|doon|dunga|dungi|loon|lun)/,
  /\bkhud\s?-?\s?(?:kushi|kashi|kusi|qushi)/,
  /\bkhud ko (?:khatam|nuq?saa?n|nuksaa?n|zakhmi|zakhm|hurt|takleef|chot|maar|kaat|jala)/,
  /\bapne aap ko (?:khatam|nuq?saa?n|nuksaa?n|zakhmi|hurt|takleef|chot|maar|kaat)/,
  /\b(?:apni|apne) jaan (?:le|lene|de|dene|khatam|gawa)/,
  /\bjaan de (?:dun|du|doon|dunga|dungi)/,
  /\bpaida (?:hi )?(?:na|nahi) (?:hota|hoti|hua|hui)/,
  /\bmere bina (?:sab|sabhi|log|ghar ?wale|dost|doost|duniya) (?:behtar|theek|khush|acha|achay)/,
  /\bhamesha (?:ke|k) (?:liye|lie) (?:so j|chala j|chali j|chale j|gayab|ghayab)/,
  /\bbojh hun\b/,
];

// Only used for the bare word "suicide": skip clear non-personal mentions.
const SUICIDE_WORD = /su+i?cid/;
const TOPIC_ONLY =
  /suicide squad|(?:report|essay|assignment|project|presentation|article|research|paper|movie|film|documentary|book|class|lecture|seminar) (?:on|about|for)[^.!?]{0,20}suicide|suicide (?:awareness|rates?|statistics)/;

export function isCrisis(text: string): boolean {
  const n = normalize(text);
  if (STRONG.some((p) => p.test(n))) return true;
  if (SUICIDE_WORD.test(n) && !TOPIC_ONLY.test(n)) return true;
  return false;
}

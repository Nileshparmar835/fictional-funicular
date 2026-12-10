# Natural everyday Hindi - style guide for narration (Stamp Desk)
Target: the Hindi an ordinary person speaks daily in India, told like a friend telling a story. Not shuddh/Sanskrit Hindi, not newspaper Hindi, not translated English.
Resources: `tools/hindi_everyday.json` (311 entries / 20 categories + 293 flagged stiff words), `tools/supertonic_lint.py`, skill `hindi-script-writing` rules inside `shorts-scriptwriter` and `supertonic-script-writing`.

## 1. Words
- Choose the word you would say to a friend. जल -> पानी, वाष्प -> भाप, अग्नि -> आग, भोजन -> खाना, मनुष्य -> आदमी/इंसान, बालक -> बच्चा, मार्ग -> रास्ता, मस्तिष्क -> दिमाग, प्रारंभ -> शुरू, समाप्त -> ख़त्म, अवलोकन करना -> देखना, प्रस्थान करना -> निकलना, निवास करना -> रहना, कारणवश -> इस वजह से, तत्काल -> तुरंत, अत्यंत -> बहुत.
- Context decides. A pompous boss, a priest or a textbook line may use a formal word, on purpose and as a joke. Science terms stay when there is no everyday word, but explain them in one plain sentence first ("भाप, यानी पानी का गैस वाला रूप").
- Verbs: prefer simple verbs over "noun + करना" chains (विचार करना -> सोचना, परीक्षण करना -> जाँचना).
- English loanwords: keep the ones Indians genuinely say (ऑफ़िस, फ़ोन, बॉस, टिकट, स्कूल, मीटिंग, प्रमोशन, टेंशन, सैलरी, मोबाइल). Write them in **Devanagari**, spelled as spoken. At most one or two per sentence; never swap a common Hindi word for English just to sound modern.

## 2. Sentences and rhythm
- Spoken length: 6-14 words per sentence; vary it (long, short, very short). A short sentence lands a reveal: "और तभी, सब कुछ रुक गया."
- Natural order: subject, time/place, object, verb ("उसने सुबह-सुबह चुपचाप दरवाज़ा खोला"). Do not carry English order ("उसके द्वारा दरवाज़ा खोला गया").
- Active voice. Avoid passive "किया गया/की गई" unless a character is hiding who did it, which can be the joke.
- Use real discourse words: तो, ही, भी, बस, अरे, देखो, पता है, असल में, दरअसल. A few per script, not in every sentence.
- Spoken transitions: "लेकिन...", "और फिर...", "तभी...", "इस वजह से...", "आख़िर में...", "सबसे मज़ेदार बात ये थी कि...". Do not repeat the same connector in two consecutive lines.
- Gender, number and respect (आप/तुम/तू) stay consistent for each person.

## 3. Storytelling patterns (examples of tone, not templates to repeat)
- "लेकिन उसे पता ही नहीं था कि आगे क्या होने वाला है."
- "उसने जैसे ही दरवाज़ा खोला, अंदर का नज़ारा देखकर उसके होश उड़ गए."
- "और सबसे मज़ेदार बात तो ये थी कि किसी ने इस पर ध्यान ही नहीं दिया."
- "वो बस पानी लेने गया था, लेकिन उसके साथ कुछ ऐसा हुआ जिसकी उसने कल्पना भी नहीं की थी."
Use each kind of move once per film at most. Rotate: foreshadow ("पता ही नहीं था"), sensory reaction (होश उड़ना), ironic aside ("सबसे मज़ेदार बात"), understatement ("बस पानी लेने गया था").

## 4. Rewrites (bad -> good)
| Translated / stiff | Natural |
|---|---|
| उसने जल प्राप्त करने हेतु प्रस्थान किया. | वो पानी लेने निकल पड़ा. |
| कारणवश वह विलंब से पहुँचा. | इस वजह से उसे आने में देर हो गई. |
| अत्यंत विचित्र घटना घटित हुई. | बहुत अजीब बात हो गई. |
| उसे इस विषय में कोई ज्ञान नहीं था. | उसे इस बारे में कुछ पता ही नहीं था. |
| यह एक ऐसा तथ्य है जिसे बहुत कम लोग जानते हैं. | ये बात बहुत कम लोगों को पता है. |
| वहाँ पर एक बालक उपस्थित था. | वहाँ एक बच्चा खड़ा था. |

## 5. Writing for Supertonic (verified in the installed model; see supertonic-script-writing)
- End sentences with `.` `!` `?` - the model does not treat the danda `।` as a sentence end and the engine appends a "." after it. Our engine converts `।` to `.`, but write `.` yourself.
- `...` adds roughly 0.3 s of hesitation; commas are short breaths. Do not stack punctuation.
- Spell numbers as words (पाँच सौ, दो हज़ार छब्बीस). The model reads raw characters and has no Hindi number normaliser.
- Spell names the way they are said: अंजलि, गोपाल, रवि. Foreign names in Devanagari.
- Correct Devanagari: use the nukta where the sound needs it (ज़रूर, ख़ुश, फ़ोन, क़िला, ग़लत), chandrabindu for nasal vowels (साँप, आँख, यहाँ), anusvara for the rest (हिंदी, मंदिर). Avoid half-written Latin-script Hindi ("kya hua").
- One idea per beat; at most one expression tag per beat (`<breath>`, `<sigh>`, `<laugh>`); none on the hook or the clue line.

## 6. Script evaluation checklist (score 0 or 1; need 11 of 14 and no failure on items 1-3)
1. Reads aloud without stumbling (read it twice, out loud). 2. No Google-Translate order or passive habit. 3. No stiff word left unless intentionally comic (lint is clean). 4. Hook is a paradox or question in the first sentence and shows an image. 5. No repeated connector or catchphrase within 3 lines. 6. Sentences vary in length, none over 16 words. 7. Every line adds information, curiosity or humour (no filler). 8. Reveal sentence is short and plain. 9. English words are Devanagari and few. 10. Numbers are words. 11. TTS-safe: no digits, no stacked punctuation, no Latin letters, danda replaced. 12. Gender/respect consistent. 13. Ending re-reads the hook. 14. Native-speaker check: a Hindi speaker finds nothing odd (record "not done" if no one checked).
Run `python tools/hindi_script_check.py script.json` for items 3, 6, 9-11 automatically.

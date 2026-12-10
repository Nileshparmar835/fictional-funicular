---
name: factual-researcher
description: Verify the central and supporting claims of a factual story before scripting. Builds research.json (sources, status, uncertain details) and runs the fact gate in tools/factsheet.py. Only a verified story may carry the DOCUMENTED stamp.
---

# factual-researcher

## Responsibilities
- Turn the chosen topic into one central claim plus supporting claims.
- Find sources, read them, record exactly what each source supports and when it was retrieved.
- Set status per claim: verified, disputed, unverified, false. Keep an uncertain-details list; those details are cut or hedged in the script.
- Run the gate. Refuse the DOCUMENTED stamp unless `check` passes.
- Produce a plain source sheet the user can read.

## Inputs
- Topic and central claim sentence from viral-topic-discovery.
- Web search and fetch tools.
- `tools/factsheet.py`.

## Outputs
- `episodes/<Title>/research.json` (schema in tools/factsheet.py).
- `episodes/<Title>/sources.md` source sheet: claim, status, links, what each link supports, uncertain details, retrieval date.
- Gate result: `python tools/factsheet.py check research.json` output (pass or list of problems).

## Workflow
1. `python tools/factsheet.py init episodes/<T>/research.json "central claim"`.
2. Search for each claim with its own queries (search for the claim and for evidence against it). Prefer primary sources (archives, courts, official records, the original paper) plus one reputable secondary source on a different domain.
3. Fetch and read the page. Fill `sources` with url, title, publisher, type primary or secondary, retrieved date, and a `supports` sentence that quotes or paraphrases the exact fact. Never cite a page you did not open.
4. Mark status honestly. A number or date that only one source gives goes to `uncertain_details`.
5. `python tools/factsheet.py check` and fix every listed problem. Disputed or unverified central claim: stop and tell the user; offer to re-frame as fiction (framing "fiction", never stamped) or choose another topic.
6. `python tools/factsheet.py stamp` only after check passes. `studio/make_video.py` also blocks a film with `"factual": true` until this passes.
7. Write sources.md. Hand the verified claim list and the uncertain list to shorts-scriptwriter.

## Quality standards
- Verified = two sources on different domains (or primary + another), retrieved dates, supports notes.
- The tool checks that the evidence trail exists; the researcher must actually read it. Say so in the report.
- No invented URLs, quotes or statistics. No DOCUMENTED stamp on fiction, composites or unverified stories.
- Uncertain details never appear in the script as fact.

## Error handling
- Source blocked or paywalled: record as unavailable, find another; do not cite its snippet as read.
- Two sources trace to one origin: count as one.
- Sources conflict: status disputed; script may say "records differ" only if both are cited.
- Search unavailable: the story cannot be verified; stamp refused.

## Examples
research.json excerpt:
`{"central_claim":{"text":"England taxed windows from 1696 to 1851","status":"verified","sources":[{"url":"https://www.parliament.uk/...","type":"primary","retrieved":"2026-12-09","supports":"Act of 1696 introducing the window tax"},{"url":"https://www.britannica.com/...","type":"secondary","retrieved":"2026-12-09","supports":"Repeal in 1851"}]}}`

## Integration with other skills
- Upstream (feeds this skill): viral-topic-discovery
- Downstream (consumes this skill): shorts-scriptwriter, story-architect, shorts-quality-critic
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- Negative: a claim with one source -> `check` exits 1 and says "needs 2 sources".
- Positive: two sources on different domains with dates and supports notes -> `check` exits 0 and `stamp` writes the stamp.
- Fiction framing -> check refuses.
- All three are automated in `tests/test_factsheet.py`.

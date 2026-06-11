# Universalis Import Analysis

## Raw Data Structure Analysis

### Observed Patterns in Raw Universalis Text

Based on analysis of the sample files, here are the consistent structural patterns:

#### 1. **Document Header**
```
Sunday 28 June 2026

Saints Peter and Paul, Apostles - Mass of the Day 
  (see also Vigil Mass)
Liturgical Colour: Red. Year: A(II).
```

#### 2. **Section Structure Pattern**

**Section Headers** - Consistently formatted as:
- Sentence case (not all caps)
- Often with indentation/spacing notes
- Examples:
  - `Entrance Antiphon`
  - `Collect`
  - `First reading   Acts 12:1-11` (with biblical reference)
  - `Responsorial Psalm`
  - `Second reading` / `Second Reading` (inconsistent capitalization)
  - `Gospel Acclamation      Matthew 16:18`
  - `Gospel`
  - `Prayer over the Offerings`
  - `Communion Antiphon`
  - `Prayer after Communion`
  - `Solemn Blessing`

**Section Content** includes:
- Optional subtitle in quotes (e.g., `'Now I am sure that the Lord has rescued me from the hand of Herod.'`)
- Optional attribution line (e.g., `In those days:`, `Beloved:`, `At that time:`)
- Main text content
- Optional Commentary section (introduced by `Commentary` on its own line)

#### 3. **Special Markers**

**Responsorial Psalm Format:**
```
Ps 34(33):2-3. 4-5. 6-7. 8-9. ℟5
From all my terrors the Lord set me free.
[Verse text]
From all my terrors the Lord set me free.
[Next verse text]
From all my terrors the Lord set me free.
```
- Uses `℟` symbol for response marker
- Response repeats after each verse group

**Gospel Acclamation:**
```
Gospel Acclamation      Matthew 16:18
Alleluia, alleluia.
[Text]
Alleluia.
```

#### 4. **Noise/Metadata to Filter Out**

These elements appear in raw text but should be removed during import:
- `Layout Options` section (instructional text about app settings)
- `You can view the readings in a plain, compact form...`
- App menu instructions
- `Commentary` sections (optional - may want to keep or discard)
- `Universalis Podcast` section at end
- Liturgical color and year metadata (could extract separately)

---

## Processed Data Structure (Exported JSON)

### Sections Created from Raw Data

From "Saints Peter and Paul" example:

| Order | Section Title | Raw Source |
|-------|--------------|------------|
| 0 | Collect | Direct match |
| 1 | Entrance Antiphon | Direct match |
| 2 | First reading | Direct match |
| 3 | Responsorial Psalm | Direct match |
| 4 | Second Reading | Direct match (note capital R) |
| 5 | Gospel Acclamation | Direct match |
| 6 | Gospel | Direct match |
| 7 | Prayer over the Offerings | Direct match |
| 8 | Communion Antiphon | Direct match |
| 9 | Prayer after Communion | Direct match |
| 10 | Solemn Blessing | Direct match |

### Content Format (Quill Delta)

Each section contains:
```json
{
  "id": "section_[timestamp]_[random]",
  "title": "Collect",
  "description": "",
  "tags": [],
  "order": 0,
  "heading": "Collect",
  "content": {
    "ops": [
      {
        "attributes": {
          "size": "32px",
          "color": "#000000"
        },
        "insert": "O God, who on the Solemnity..."
      },
      {
        "insert": "\n"
      }
    ]
  }
}
```

**Key observations:**
- Text preserves line breaks from raw source
- Default formatting: `32px`, `#000000` (black)
- No persona assignments in sample (added manually later)
- Commentary sections were NOT included in exports

---

## Import Strategy Recommendations

### Detection Patterns (Priority Order)

1. **Known Section Headers** (exact or close match):
   - Entrance Antiphon
   - Collect / Collect Prayer
   - First reading / First Reading
   - Responsorial Psalm / Psalm
   - Second reading / Second Reading
   - Gospel Acclamation / Alleluia
   - Gospel
   - Prayer over the Offerings / Prayer over the Gifts
   - Communion Antiphon
   - Prayer after Communion
   - Solemn Blessing / Final Blessing

2. **Reading Attribution Lines**:
   - Lines starting with: `A reading from...`
   - `In those days:`
   - `Beloved:`
   - `At that time:`
   - `Brothers and Sisters:`

3. **Noise Patterns to Skip**:
   - `Layout Options` (and following block until next section)
   - `Commentary` (and following block until next section)
   - Lines mentioning "Universalis > Settings"
   - `Universalis Podcast` section
   - Metadata lines: `Liturgical Colour:`, `Year:`

4. **Response Markers**:
   - `℟` or `℟.` for psalm responses
   - `℣` for versicles
   - These could trigger persona changes (Congregation/All)

### Recommended Import Algorithm

```
1. Parse clipboard text into lines
2. Identify and skip document header (first 5-10 lines)
3. Scan for section headers using pattern matching
4. For each detected section:
   a. Extract section title (clean biblical references if present)
   b. Collect content lines until next section or noise block
   c. Filter out noise (Layout Options, Commentary)
   d. Preserve line breaks
   e. Create section with default formatting (32px, black)
5. Show preview modal with detected sections
6. Allow user to:
   - Adjust section boundaries
   - Merge/split sections
   - Include/exclude commentary
   - Set default personas
7. Import to CrossFormat sections
```

### Automatic Persona Suggestions

Based on section type:
- **Readings** (First/Second/Gospel): `Reader` or `Lector`
- **Prayers** (Collect, Offerings, Communion): `Priest`
- **Antiphons**: Could be `Priest` or `All` (user choice)
- **Responses** (℟ lines): `All` or `Congregation`
- **Gospel Acclamation**: `All`
- **Blessing**: `Priest`

---

## Clipboard vs. File Text Comparison

### Key Question: Will clipboard content match file text?

**Likely YES** - The raw text files appear to be direct copies from the Universalis app.

**Evidence:**
1. Formatting artifacts preserved (extra spaces in headers like `Gospel Acclamation      Matthew 16:18`)
2. App-specific messages included (`Layout Options` dialog text)
3. Line wrapping and spacing matches app display
4. Special characters (℟, ℣) preserved

**Recommendation:**
- Build parser using these sample files as reference
- Test with actual clipboard content from app
- Minor variations expected but core structure should be identical
- Parser should be robust to minor formatting differences

---

## Implementation Priority

### Phase 1: Basic Import (MVP - 2-3 hours)
- [x] Detect common section headers
- [x] Split text into sections
- [x] Remove obvious noise (Layout Options, Podcast)
- [x] Create sections with default formatting
- [x] Preview before import

### Phase 2: Smart Parsing (2-3 hours)
- [ ] Handle biblical references (extract from headers)
- [ ] Detect response patterns (℟/℣)
- [ ] Preserve/format subtitle quotes
- [ ] Handle Commentary (optional include)
- [ ] Auto-suggest personas by section type

### Phase 3: Polish (1-2 hours)
- [ ] Manual boundary adjustment in preview
- [ ] Include/exclude toggle for Commentary
- [ ] Custom section title editing
- [ ] Save as template for future imports
- [ ] Bulk persona assignment

---

## Test Cases

### Required Test Scenarios

1. **Full Mass Import**
   - Use "Saints Peter and Paul" sample
   - Verify all 11 sections detected
   - Check Commentary excluded
   - Validate text preservation

2. **Sunday Ordinary Time**
   - Use "11th Sunday" sample
   - Different structure variations
   - Verify consistent parsing

3. **Edge Cases**
   - Empty sections
   - Missing sections
   - Extra noise blocks
   - Malformed headers

4. **Clipboard vs. File**
   - Copy from actual Universalis app
   - Compare with file samples
   - Adjust parser for any differences

---

## Next Steps

1. ✅ **Analyze samples** - Complete
2. **Build section detector** - Core pattern matching
3. **Create preview UI** - Modal to show detected sections
4. **Implement import** - Convert to Quill Delta format
5. **Test with real clipboard** - Validate against app copy
6. **Iterate based on edge cases** - Refine patterns


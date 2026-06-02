# CrossFormat Development Plan

**CrossFormat** is a browser-based webapp that converts formatted text into slide-ready content with dynamic pagination, section management, and PowerPoint integration. It enables creating modular, reusable presentation sections that can be stitched together into complete programs.

---

## 🎯 **Key Use Cases**

### Use Case 1: Modular Presentation Building
Create reusable sections (e.g., "Company Intro", "Product Overview", "Technical Specs") that can be mixed and matched to create custom presentations for different audiences.

**Workflow:**
1. Create Section: "Product Features" with 3 slides
2. Create Section: "Pricing" with 2 slides  
3. Create Section: "Case Studies" with 4 slides
4. **For Sales Meeting:** Combine Features + Pricing
5. **For Technical Demo:** Combine Features + Case Studies
6. Each section maintains its formatting and auto-calculates slides

### Use Case 2: Content Continuation Tracking
Long content under one heading automatically spans multiple slides with clear continuation markers.

**Example:**
- **Slide 1:** "System Architecture" (shows "Continued on next page")
- **Slide 2:** "System Architecture (continued)" OR "System Architecture (2 of 3)" (shows both markers)
- **Slide 3:** "System Architecture (3 of 3)" (shows "Continued from previous page")

### Use Case 3: Multi-Section Presentations
Build presentations with distinct sections, each with its own heading and template.

**Example Document:**
- **Section 1:** "Introduction" → Title slide (1 slide)
- **Section 2:** "Background" → Title + content (3 slides with continuation)
- **Section 3:** "Methodology" → Two-column layout (2 slides)
- **Section 4:** "Results" → Title + bullets (4 slides)

---

## **Phase 1: Core Editor Foundation** ✅ Validatable
**Goal:** Get basic editing and storage working

### Deliverables:
1. Basic HTML page with rich text editor (using Quill or TipTap)
2. Ability to tag text as: Heading, Body, Bullets
3. **Section management:**
   - Define sections with section titles
   - Tag content blocks to belong to specific sections
   - Visual section separators in editor
   - Section metadata (title, description, tags for reusability)
4. Font size and color picker for selected text
5. IndexedDB integration - save/load documents
6. Simple UI layout (editor on left, preview on right)
7. Section navigator/outline view

### Success Criteria:
- Can type, format, and save text
- Can create multiple sections in one document
- Can assign headings and content to sections
- Formats and section structure persist after page reload
- Section outline shows all sections at a glance

### Technical Stack:
- Pure HTML/CSS/JavaScript (no build tools initially)
- Quill.js or TipTap for rich text editing
- IndexedDB API for local storage
- Vanilla JS for state management

---

## **Phase 2: Slide Calculation Engine** 🎯 Critical
**Goal:** Dynamic slide breaking with live recalculation

### Deliverables:
1. Define slide template dimensions (e.g., 1920x1080, 16:9 ratio)
2. Create measurement system:
   - Measure text height in pixels using Canvas API
   - Calculate max lines per slide based on font size
   - Track content overflow
3. Automatic content splitting algorithm:
   - Split at paragraph boundaries (preferred)
   - Split at bullet points
   - Split at word boundaries if needed (last resort)
   - Never orphan single words
   - **Respect section boundaries** (don't split across sections)
4. Live preview of slides updates when:
   - Font size changes
   - Content changes
   - Template changes
   - Window resizes
5. **Section-aware slide grouping:**
   - Group slides by their parent section
   - Visual section dividers in slide preview
6. **Continuation markers for multi-slide content:**
   - Heading duplication on continuation slides
   - Add "(continued)" or "(2 of 3)" to slide titles when content spans multiple slides
   - Footer/header marker: "Continued on next page"
   - Footer/header marker: "Continued from previous page"
   - Customizable continuation text format
7. Visual indicators for:
   - Slide boundaries
   - Section boundaries
   - Continuation status

### Success Criteria:
- Change font from 24pt to 32pt → slide count adjusts automatically
- Add more text → new slides appear dynamically
- Delete text → slides reduce automatically
- Preview accurately reflects what will fit on each slide
- **Section grouping is visible** in slide preview
- **Continuation markers appear** when content spans multiple slides
- Continuation markers update automatically when content changes
- Slides show clear visual indication of which section they belong to

### Technical Approach:
```javascript
// Core algorithm pseudocode with section awareness
function calculateSlides(sections, template, fontSize) {
  const slideHeight = template.contentAreaHeight;
  const allSlides = [];
  
  // Process each section separately
  for (const section of sections) {
    const sectionSlides = [];
    let currentSlide = { title: section.heading, content: [], sectionId: section.id };
    let slideIndexInSection = 0;
    
    for (const block of section.content) {
      const blockHeight = measureTextHeight(block, fontSize);
      
      if (currentSlide.height + blockHeight > slideHeight) {
        // Mark continuation and push slide
        currentSlide.continuationMarker = {
          isMultipart: true,
          partNumber: slideIndexInSection + 1,
          hasNext: true
        };
        sectionSlides.push(currentSlide);
        
        // Start new slide with continuation
        slideIndexInSection++;
        currentSlide = {
          title: `${section.heading} (continued)`,
          content: [block],
          sectionId: section.id,
          continuationMarker: {
            isMultipart: true,
            partNumber: slideIndexInSection + 1,
            hasPrevious: true
          }
        };
      } else {
        currentSlide.content.push(block);
      }
    }
    
    // Push last slide
    if (slideIndexInSection > 0) {
      currentSlide.continuationMarker.hasNext = false;
      currentSlide.continuationMarker.totalParts = slideIndexInSection + 1;
    }
    sectionSlides.push(currentSlide);
    
    // Add section metadata to all slides in this section
    sectionSlides.forEach((slide, idx) => {
      slide.sectionTitle = section.title;
      slide.sectionIndex = sections.indexOf(section);
      if (slide.continuationMarker?.isMultipart) {
        slide.continuationMarker.totalParts = sectionSlides.length;
      }
    });
    
    allSlides.push(...sectionSlides);
  }
  
  return allSlides;
}
```

---

## **Phase 3: Template System** 🎨
**Goal:** PowerPoint-like slide templates with JSON-based definitions

### Deliverables:
1. Create 3-5 basic templates (defined in JSON format):
   - **Title + Content** (standard)
   - **Title + Two Columns**
   - **Title + Bullets**
   - **Section Header** (full-width title)
   - **Blank** (full content area)
2. Template system features:
   - JSON-based template definitions (stored in code initially)
   - Template gallery/selector UI
   - Apply default template to all slides
   - **Per-slide template selection** (mix multiple templates in one presentation)
   - Template preview before applying
   - Template switcher that triggers slide recalculation
3. Template properties:
   - Define content zones (title, body, footer, etc.)
   - Set margins, padding, positioning
   - Background colors and gradients
   - Font defaults per zone
   - Aspect ratio (16:9, 4:3)

### Success Criteria:
- Can switch global template and see all slides reflow
- Can apply different templates to individual slides
- Each template correctly positions content within its zones
- Changing template recalculates slide breaks automatically
- Templates are visually similar to PowerPoint standards
- Template selection is intuitive and visual

### Template JSON Structure:
```javascript
// Single template definition
const template = {
  id: "title-content",
  name: "Title + Content",
  slideWidth: 1920,
  slideHeight: 1080,
  aspectRatio: "16:9",
  zones: {
    title: {
      x: 100, y: 50,
      width: 1720, height: 150,
      fontSize: 44,
      fontFamily: "Arial",
      color: "#000000",
      alignment: "left"
    },
    content: {
      x: 100, y: 220,
      width: 1720, height: 780,
      fontSize: 28,
      fontFamily: "Arial",
      color: "#333333"
    }
  },
  background: "#FFFFFF"
};

// Template library (Phase 3: hardcoded, Phase 7: user-editable)
const TEMPLATE_LIBRARY = {
  "title-content": { /* as above */ },
  "two-column": {
    id: "two-column",
    name: "Two Columns",
    slideWidth: 1920,
    slideHeight: 1080,
    aspectRatio: "16:9",
    zones: {
      title: { x: 100, y: 50, width: 1720, height: 100, fontSize: 40 },
      leftColumn: { x: 100, y: 180, width: 820, height: 800, fontSize: 24 },
      rightColumn: { x: 1000, y: 180, width: 820, height: 800, fontSize: 24 }
    },
    background: "#FFFFFF"
  },
  "section-header": {
    id: "section-header",
    name: "Section Header",
    slideWidth: 1920,
    slideHeight: 1080,
    aspectRatio: "16:9",
    zones: {
      title: { x: 100, y: 400, width: 1720, height: 280, fontSize: 60, alignment: "center" }
    },
    background: "#4472C4"
  }
  // ... more templates
};
```

### Multi-Template Selection Workflow:
1. User selects **default template** for entire presentation
2. All slides initially use the default template
3. User can **override template** for specific slides:
   - Click on slide preview
   - Select different template from dropdown
   - Slide recalculates with new template
4. Different templates can coexist in same presentation
5. Example: Slide 1 (Section Header) → Slides 2-4 (Title+Content) → Slide 5 (Two Column)

---

## **Phase 4A: Basic Copy (MVP)** 📋
**Goal:** Manual copy-paste workflow that works TODAY

### Deliverables:
1. "Copy Title" button for each slide
2. "Copy Content" button for each slide
3. "Copy Entire Slide" (as HTML)
4. Copy as rich HTML (preserves fonts/colors)
5. Plain text fallback
6. Visual feedback when copied

### Success Criteria:
- Copy from webapp → paste in PowerPoint text box preserves formatting
- HTML pasted maintains fonts, sizes, colors, basic structure
- Workflow is tedious but functional (MVP acceptable)

### User Workflow:
1. View slide preview in CrossFormat
2. Click "Copy Title" → paste in PowerPoint title box
3. Click "Copy Content" → paste in PowerPoint content box
4. Repeat for each slide

---

## **Phase 4B: Clipboard Investigation** 🔬 Research Phase
**Goal:** Reverse-engineer PowerPoint clipboard format

### Deliverables:
1. Build clipboard format inspector tool
   - Webpage that dumps all clipboard formats
   - Shows MIME types and raw data
2. Research tasks:
   - Copy PowerPoint slide → inspect what's on clipboard
   - Document all clipboard MIME types
   - Document XML/RTF structure
   - Identify minimum required format
3. Test browser clipboard API capabilities:
   - Can write custom MIME types?
   - Can write Office XML formats?
   - Cross-browser compatibility?
4. Create proof-of-concept:
   - Generate minimal PowerPoint clipboard format
   - Test: browser → clipboard → PowerPoint
   - Verify slide appears correctly

### Success Criteria:
- Complete documentation of PowerPoint clipboard format
- Proof that browser CAN or CANNOT write the format
- **GO/NO-GO decision for Phase 5**

### Technical Investigation:
```javascript
// Clipboard inspector
async function inspectClipboard() {
  const items = await navigator.clipboard.read();
  for (const item of items) {
    console.log('Available types:', item.types);
    for (const type of item.types) {
      const blob = await item.getBlob(type);
      const text = await blob.text();
      console.log(`${type}:`, text);
    }
  }
}

// Test writing custom format
async function testCustomFormat() {
  const clipboardItem = new ClipboardItem({
    'text/html': new Blob([htmlContent], { type: 'text/html' }),
    'application/x-mso-powerpoint': new Blob([xmlContent], { type: 'application/x-mso-powerpoint' })
  });
  
  await navigator.clipboard.write([clipboardItem]);
}
```

### Expected Formats to Investigate:
- `application/x-mso-powerpoint`
- `application/vnd.ms-powerpoint`
- `application/vnd.openxmlformats-officedocument.presentationml.slide`
- Office XML structure
- RTF format
- HTML format (what PowerPoint actually uses)

---

## **Phase 5: Advanced Copy** 🚀
**Goal:** One-click paste entire slides into PowerPoint
**Prerequisite:** Phase 4B must succeed

### Deliverables:
1. Generate PowerPoint-compatible clipboard format in browser
2. "Copy Slide" button that puts complete slide on clipboard
3. "Copy All Slides" option (batch copy)
4. User pastes directly into PowerPoint → new slide appears
5. Formatting, layout, colors all preserved

### Success Criteria:
- Click "Copy Slide" in webapp
- Open PowerPoint, click paste
- New slide appears with exact formatting
- Works for individual slides
- Works for multiple slides at once

### Ideal User Workflow:
1. Edit and preview all slides in CrossFormat
2. Click "Copy All 5 Slides"
3. Open PowerPoint
4. Ctrl+V, Ctrl+V, Ctrl+V, Ctrl+V, Ctrl+V
5. All 5 slides appear perfectly formatted

**NOTE:** This phase only proceeds if Phase 4B proves it's technically possible.

---

## **Phase 6: PPTX Download** 💾
**Goal:** Generate and download actual PowerPoint files
**Status:** Backup solution if Phase 5 fails, or complementary feature

### Deliverables:
1. Integrate PptxGenJS library (https://gitbrent.github.io/PptxGenJS/)
2. Convert internal slide data model to PptxGenJS format
3. Generate .pptx file in memory
4. "Download as PowerPoint" button
5. File downloads with correct extension
6. Template structure translates to PPTX template
7. All formatting preserved (fonts, colors, sizes, alignment)

### Success Criteria:
- Click "Download as PowerPoint"
- .pptx file downloads
- Opens in PowerPoint (Mac/Windows/Online)
- All slides present with correct formatting
- No manual copy-paste needed

### Technical Approach:
```javascript
import pptxgen from 'pptxgenjs';

function exportToPowerPoint(slides, template) {
  const pptx = new pptxgen();
  
  slides.forEach(slide => {
    const pptxSlide = pptx.addSlide();
    
    // Add title
    pptxSlide.addText(slide.title, {
      x: template.zones.title.x / 96, // Convert px to inches
      y: template.zones.title.y / 96,
      w: template.zones.title.width / 96,
      h: template.zones.title.height / 96,
      fontSize: template.zones.title.fontSize,
      color: template.zones.title.color,
      fontFace: template.zones.title.fontFamily
    });
    
    // Add content
    pptxSlide.addText(slide.content, {
      x: template.zones.content.x / 96,
      y: template.zones.content.y / 96,
      w: template.zones.content.width / 96,
      h: template.zones.content.height / 96,
      fontSize: template.zones.content.fontSize
    });
  });
  
  pptx.writeFile({ fileName: 'CrossFormat-Export.pptx' });
}
```

---

## **Phase 7: Polish & UX** ✨
**Goal:** Production-ready application

### Deliverables:

#### 7.1 Editor Enhancements
- Keyboard shortcuts (Ctrl+B, Ctrl+I, Ctrl+S)
- Undo/redo functionality
- Find and replace
- Word count
- Auto-save (every 30 seconds)

#### 7.2 Slide & Section Management
- **Section operations:**
  - Section reordering (drag and drop)
  - Add/remove/rename sections
  - Duplicate entire sections
  - Export individual sections as separate files
  - Import sections from other documents
  - Merge sections
  - Section templates for reuse
  - Tag sections for categorization (e.g., "intro", "technical", "conclusion")
- **Slide operations:**
  - Slide reordering within sections
  - Slide thumbnails view grouped by section
  - Slide notes/speaker notes
  - Slide duplication
  - Delete individual slides
  - Move slides between sections
- **Section assembly:**
  - "Stitch" multiple saved sections into new presentation
  - Reuse sections across different presentations
  - Section library/catalog view

#### 7.3 Import/Export
- **Document-level:**
  - Import plain text
  - Import from Word document (paste)
  - Export to PDF (entire presentation)
  - Export to HTML (entire presentation)
  - Share link (store in cloud)
- **Section-level export/import:**
  - Export individual sections as `.cfsection` JSON files
  - Export multiple selected sections as bundle
  - Import sections from `.cfsection` files into current document
  - Drag-and-drop section files into app
  - Section marketplace/library concept (Phase 8+)
  - Preserve formatting and templates when importing
- **Batch operations:**
  - Export all sections as separate files (zip archive)
  - Import multiple section files at once
  - Merge imported sections with existing content

#### 7.4 UI/UX Improvements
- Dark mode
- Mobile-responsive design
- Touch gestures for mobile
- Slide zoom controls
- Full-screen preview mode
- Print-friendly view

#### 7.5 Advanced Features
- Multiple documents management
- Document templates
- **Custom template creator/editor:**
  - Visual template designer
  - User can create custom templates via UI
  - Save custom templates to IndexedDB
  - Import/export template JSON files
  - Template library management
- Custom color themes
- Font library
- Image insertion support
- Table support
- Chart/graph support

#### 7.6 Performance
- Lazy loading for large documents
- Virtual scrolling for slide list
- Debounced recalculation
- Web Workers for heavy computation

---

## 🎯 **Recommended Execution Order**

```
START
  ↓
Phase 1: Core Editor (Foundation)
  ↓
Phase 2: Slide Calculation (Core Value)
  ↓
Phase 3: Templates (Visual Polish)
  ↓
Phase 4A: Basic Copy (MVP COMPLETE ✅)
  ↓
Phase 4B: Clipboard Research
  ├─ ✅ Success → Phase 5: Advanced Copy
  └─ ❌ Fail → Phase 6: PPTX Download
  ↓
Phase 7: Polish & UX
  ↓
LAUNCH 🚀
```

---

## 📊 **Effort Estimates**

| Phase | Complexity | Time Estimate | Priority |
|-------|-----------|---------------|----------|
| Phase 1 | Low-Medium | 3-5 hours | P0 (Critical) |
| Phase 2 | High | 8-10 hours | P0 (Critical) |
| Phase 3 | Medium | 3-5 hours | P0 (Critical) |
| Phase 4A | Low | 1-2 hours | P0 (MVP) |
| Phase 4B | Unknown | 2-4 hours | P1 (Research) |
| Phase 5 | High | 4-6 hours | P1 (If possible) |
| Phase 6 | Medium | 2-3 hours | P1 (Backup) |
| Phase 7 | Medium-High | 6-8 hours | P2 (Polish) |

**Total MVP Time:** ~15-22 hours (Phases 1-4A)
**Total Full App:** ~29-43 hours (All phases)

*Note: Estimates increased slightly due to section management features*

---

## 🚦 **Milestone Definitions**

### Milestone 1: Editor Works
- Can type and format text
- Can save and reload
- Basic UI functional
- **Can create and manage sections**
- **Section outline view works**

### Milestone 2: Slides Calculate
- Text dynamically breaks into slides
- Font changes trigger recalculation
- Preview shows accurate slide count
- **Slides grouped by sections**
- **Continuation markers appear correctly**
- **Sections don't split across slide boundaries**

### Milestone 3: MVP Launch
- Can copy content to PowerPoint manually
- Templates available
- Core workflow functional
- **Multi-section presentations work**
- **Continuation text is customizable**

### Milestone 4: Advanced Features
- Either clipboard magic works (Phase 5) OR download works (Phase 6)
- User can efficiently transfer all slides
- **Section export/import functional**

### Milestone 5: Production Ready
- All polish features complete
- Cross-browser tested
- Documentation complete
- **Section library/reuse workflow polished**
- **Section stitching/assembly works seamlessly**

---

## 🔧 **Technology Stack**

### Core Technologies:
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Editor:** Quill.js or TipTap (TBD in Phase 1)
- **Storage:** IndexedDB (via idb library for easier API)
- **PPTX Generation:** PptxGenJS (Phase 6)
- **Build Tool:** None initially, Vite if needed later

### Browser Requirements:
- Chrome/Edge 104+ (for advanced clipboard API)
- Firefox 90+
- Safari 15.4+
- Modern browsers with IndexedDB support

### Development Approach:
- Start with vanilla JavaScript (no frameworks)
- Add build tools only when necessary
- Progressive enhancement
- Mobile-first responsive design

---

## 📝 **Data Models**

### Document Structure:
```javascript
{
  id: "uuid",
  name: "My Presentation",
  created: "2026-06-02T10:00:00Z",
  modified: "2026-06-02T11:30:00Z",
  sections: [ // Content organized into sections
    {
      id: "section-1",
      title: "Introduction",
      description: "Overview of the product",
      tags: ["intro", "reusable"],
      order: 0,
      heading: "Product Introduction",
      content: [
        {
          type: "heading",
          text: "Introduction",
          fontSize: 36,
          fontFamily: "Arial",
          color: "#000000",
          bold: true
        },
        {
          type: "body",
          text: "This is the content...",
          fontSize: 24,
          fontFamily: "Arial",
          color: "#333333"
        },
        {
          type: "bullets",
          items: ["Point 1", "Point 2", "Point 3"],
          fontSize: 20
        }
      ]
    },
    {
      id: "section-2",
      title: "Technical Details",
      description: "Deep dive into architecture",
      tags: ["technical"],
      order: 1,
      heading: "System Architecture",
      content: [ /* ... */ ]
    }
  ],
  defaultTemplate: "title-content", // Default for all slides
  slideTemplates: { // Per-slide template overrides
    0: "section-header",
    5: "two-column"
  },
  settings: {
    aspectRatio: "16:9",
    duplicateHeadings: true,
    continuationFormat: "(continued)", // or "(2 of 3)" or custom
    showContinuationMarkers: true
  }
}
```

### Slide Structure (Calculated):
```javascript
{
  slideNumber: 1,
  templateId: "title-content", // Can be different per slide
  template: { /* Full template object from JSON */ },
  
  // Section information
  sectionId: "section-1",
  sectionTitle: "Introduction",
  sectionIndex: 0, // Which section this belongs to
  
  title: {
    text: "Introduction",
    fontSize: 44,
    color: "#000000",
    suffix: "" // or "(continued)" or "(2 of 3)"
  },
  content: [
    { type: "text", text: "...", fontSize: 28 },
    { type: "bullets", items: [...], fontSize: 24 }
  ],
  
  // Continuation tracking
  overflow: false, // Does content fit?
  continuationMarker: {
    isMultipart: true, // Is this part of a multi-slide sequence?
    partNumber: 2, // Which part in the sequence
    totalParts: 3, // Total parts in sequence
    hasPrevious: true, // Is there a previous slide?
    hasNext: true, // Is there a next slide?
    previousSlideNumber: 0,
    nextSlideNumber: 2
  },
  
  // Visual markers
  footerMarkers: [
    "Continued from previous page",
    "Continued on next page"
  ]
}
```

### Section Export Format (.cfsection file):
```javascript
// Standalone section file for import/export
{
  fileVersion: "1.0",
  fileType: "crossformat-section",
  exported: "2026-06-02T12:00:00Z",
  section: {
    id: "section-1", // Will be regenerated on import to avoid conflicts
    title: "Product Introduction",
    description: "Overview of the product features",
    tags: ["intro", "product", "reusable"],
    heading: "Product Introduction",
    content: [
      {
        type: "heading",
        text: "Introduction",
        fontSize: 36,
        fontFamily: "Arial",
        color: "#000000",
        bold: true
      },
      {
        type: "body",
        text: "This is the content...",
        fontSize: 24,
        fontFamily: "Arial",
        color: "#333333"
      },
      {
        type: "bullets",
        items: ["Point 1", "Point 2", "Point 3"],
        fontSize: 20
      }
    ],
    defaultTemplate: "title-content",
    metadata: {
      author: "User Name",
      company: "Company Name",
      version: "1.0",
      keywords: ["product", "features"]
    }
  }
}
```

**Usage:**
- Export: `File → Export Section → "Product Introduction.cfsection"`
- Import: `File → Import Section → Select .cfsection file`
- Section is added to current document and can be reordered
- Enables building libraries of reusable presentation components

---

## ✅ **Success Metrics**

### User Success:
- User can create 10-slide presentation in < 15 minutes
- User can create reusable section in < 5 minutes
- Zero manual slide creation in PowerPoint
- Font size changes recalculate in < 1 second
- No formatting loss during transfer
- Can assemble 3-section presentation in < 2 minutes (using saved sections)
- Continuation markers are clear and accurate
- Section export/import works seamlessly

### Technical Success:
- Page loads in < 2 seconds
- Slide recalculation in < 500ms (including multi-section documents)
- Section boundaries respected (no cross-section slide splits)
- Works offline (PWA)
- No data loss (auto-save)
- Section files are portable and version-independent

### Business Success:
- Saves users 50%+ time vs manual PowerPoint creation
- Enables reuse: Create once, use in multiple presentations
- Reduces errors in slide formatting
- Enables rapid iteration on slide content
- Facilitates modular presentation building workflow

---

## 🎓 **Learning Goals**

This project explores:
1. **Rich text editing** in browsers
2. **Dynamic layout calculations** with canvas measurement
3. **Clipboard API** advanced features
4. **Office file format** reverse engineering
5. **IndexedDB** for client-side persistence
6. **Performance optimization** for real-time recalculation

---

## 📌 **Open Questions**

1. **Editor Choice:** Quill vs TipTap vs ProseMirror vs custom?
   - Decision criteria: Size, customization, semantic markup
   
2. **Measurement Approach:** Canvas vs DOM vs hybrid?
   - Need pixel-perfect accuracy for slide breaking
   
3. **Clipboard Format:** Will PowerPoint accept browser-generated XML?
   - Must research in Phase 4B
   
4. **Template Storage:** JSON-based, hardcoded initially, user-customizable in Phase 7
   - Phase 3: Templates defined as JSON objects in code
   - Phase 7: User can create/edit templates via UI
   - Templates stored in IndexedDB alongside documents
   - Import/export template JSON files for sharing

5. **Image Support:** Phase 1 or defer to Phase 7?
   - Defer to Phase 7 for MVP

6. **Section UI:** How to make section management intuitive?
   - Collapsible sections in editor?
   - Visual section boundaries?
   - Sidebar section navigator?

---

## 🚀 **Next Steps**

Ready to start **Phase 1**?

I will create:
1. Project folder structure
2. Basic HTML page
3. Editor integration (with section support)
4. Section management UI (add/remove/rename sections)
5. IndexedDB setup (with section-based data model)
6. Simple save/load functionality
7. Section outline/navigator view

**Estimated completion: 3-5 hours**

Let's build CrossFormat! 🎉

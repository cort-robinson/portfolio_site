---
name: cort.dev
description: An Oklahoma gig poster with software on the bill.
colors:
  red: "#ff4b1d"
  accent: "#b42a08"
  accent-dark: "#ff7348"
  paper: "#f4efdf"
  ink: "#181712"
  paper-dark: "#1b1917"
  band-dark: "#080806"
  button-ink: "#15130f"
typography:
  display:
    fontFamily: "Anton, Impact, sans-serif"
    fontSize: "min(13.5vw, 206px)"
    fontWeight: 400
    lineHeight: 0.99
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Anton, Impact, sans-serif"
    fontSize: "clamp(56px, 7vw, 106px)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Anton, Impact, sans-serif"
    fontSize: "clamp(48px, 5.7vw, 86px)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.02em"
  lineup:
    fontFamily: "Anton, sans-serif"
    fontSize: "clamp(24px, 2.5vw, 40px)"
    fontWeight: 400
    lineHeight: 1
  body:
    fontFamily: "Public, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.55
  label:
    fontFamily: "Public, sans-serif"
    fontSize: "1rem"
    fontWeight: 800
    lineHeight: 1.55
rounded:
  square: "0px"
  disc: "50%"
spacing:
  compact: "8px"
  row: "12px"
  icon: "16px"
  links: "32px"
  columns: "7%"
components:
  view-work:
    backgroundColor: "{colors.red}"
    textColor: "{colors.button-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: "15px 24px"
  contact:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: "12px 20px"
  theme:
    size: "44px"
    textColor: "{colors.ink}"
  navigation:
    typography: "{typography.label}"
    textColor: "{colors.ink}"
  lineup:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.lineup}"
---

# Design System: cort.dev

## Overview

**Creative North Star: "Oklahoma gig poster"**

Condensed capitals and a grainy portrait give the page the scale of a screen print. Vermilion discs tie the portrait to the project illustrations.

The project names double as navigation. Below the lineup, generous space and mixed-case notes slow the pace for reading.

**Key Characteristics:**
- Black ink on warm, flecked paper
- Halftone cutouts overlapping solid discs
- Full-width bands and fine horizontal rules

## Colors

### Primary

Vermilion marks the artwork, starbursts and wide-screen work link. Brick red carries small accents and the email address on light paper. Coral takes that role in dark mode.

### Neutral

The light theme uses cream paper and near-black ink. Dark mode puts cream type on charcoal and deepens the bands to black. The vermilion button keeps its own dark lettering in both themes.

**The Band Rule.** Keep the lineup and biography cream on dark in both themes.

## Typography

Anton sets the name, section headings, project titles and lineup in capitals. The name grows to 21.5vw on screens up to 760px wide. Public Sans, loaded as Public, carries the notes, smaller subheads and links. Body text drops to 1rem at 620px. Biography lines stop at 57ch.

## Layout

Center the page at 88% width up to 1340px. Project rows alternate a 40% illustration column and a text column with a 7% gap. At 960px the illustration moves left and narrows to 34%. At 760px the portrait moves below the introduction and the biography and professional examples stack. At 620px each project stacks and navigation takes a second row.

## Elevation & Depth

Cutouts overlap the discs. A fixed layer of flecks at 7.3% opacity covers the print. Dividers and changes in background separate sections without shadows.

## Shapes

Use square corners and solid 2px rules. The circular backdrops and eight-spoke starbursts break up the straight edges.

## Components

- **Actions** use square fills. View work switches from vermilion to the contact link’s ink fill at 760px. Both use the theme accent on hover.
- **Navigation** uses underlined text on hover. The theme button shows the sun or moon for the mode it will select. Keyboard focus draws a 3px outline with a 5px gap.
- **Lineup** links turn vermilion on hover. When motion is allowed, the page scrolls smoothly and the selected project title briefly takes the accent color.

## Do's and Don'ts

- **Do** keep project names readable as links at every width.
- **Do** use the theme accent for small arrows on paper.
- **Don't** set reading text in condensed capitals.
- **Don't** add shadows or rounded boxes to project rows.

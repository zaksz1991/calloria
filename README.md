# CALLORIA v8.18.1 — Mobile Keyboard and Assessment Viewport

This focused overlay improves the recruitment assessment experience when a mobile on-screen keyboard is open. It measures the existing assessment action rail and the browser's VisualViewport, then moves the sticky Back / Next / Submit rail above a detected keyboard and reserves matching scroll clearance for questions and focused controls.

The coordinator activates only while CALLORIA's existing `calloria-mobile-assessment-ready` state is active and the viewport is at or below 760px. It clears its CSS measurements outside that state. It does not change assessment scoring, answer state, recruitment progression, navigation, application data, APIs, Supabase or dependencies.

This package is a targeted overlay, not a complete CALLORIA source snapshot.

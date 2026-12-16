1. Workout Preview (Pre-Start)
Purpose: Shows what's about to happen before the user commits — exercise list, estimated duration, equipment needed — and lets them back out with zero penalty. (Validated intent — INT-02: "here's a fifteen minute thing I can do... without changing"; the requirement that nothing here should feel like a trap ties to the brief's no-guilt constraint.)
Inputs captured: None required. Reads from the plan engine: today's assigned workout, the length variant selected in the Home flow (short/medium/long), and any open pain/injury flag from the user's profile.
Validation rules:
Exercise list must not be empty — if the plan engine fails to populate content, this is a system failure state, not a blank screen (same standard as the "Why This Workout" panel).
If a pain/injury flag is on file, the preview must indicate that flagged movements were already excluded (reinforces the AI-transparency requirement, brief item 7) rather than making the user discover this mid-session.
Backing out from this screen must not be logged as a missed or incomplete workout — the session hasn't started yet.
Primary action: "Begin Workout."
Secondary action: "Not now" — exits without penalty.
Destination on success: Primary → Screen 2 (Exercise Player). Secondary → returns to whichever Home state was active, with no change to streak/gap tracking.
2. Exercise Player (Active Session)
Purpose: Guides the user through one exercise at a time with minimal friction — the "big button, start" simplicity both interviewees asked for. (Validated — INT-02: "open the app, here's what you're doing, big button, start"; TRA-01: real-time responsiveness is "the other 40 percent" of coaching.)
Inputs captured: Per-exercise "done" tap to advance. Optional, never required: inline logging of reps/weight/duration for users who want to track that detail.
Validation rules:
Skipping a single exercise must not end or invalidate the session — partial completion is a valid outcome, not a failure state (directly counters the "all-or-nothing" failure pattern TRA-01 names as the #1 cause of routine collapse).
No forced pacing — the user controls advancement; no countdown that auto-advances without an explicit "extend" option, since fatigue/pain can appear mid-exercise.
The "something's wrong" secondary action must be reachable from every exercise, not just between sets.
Primary action: "Next exercise" (or "Finish workout" on the final exercise).
Secondary action: "Something's wrong" — opens Screen 3 (Mid-Session Check-In).
Destination on success: "Next exercise" advances within this screen. "Finish workout" → Screen 5 (Completion). Secondary → Screen 3.
3. Mid-Session Check-In (Pain / Energy Flag)
Purpose: Captures why the user wants to modify or stop, and routes accordingly, without treating any reason as a failure. (Validated — TRA-02 explicitly distinguishes a condition worsening from a motivation problem and calls conflating them harmful; INT-02 wants a flagged injury "remembered forever," not re-asked or re-triggered.)
Inputs captured: Single required selection: "Pain or discomfort" / "Too tired" / "Out of time" / "I just want to stop." If "Pain or discomfort" is selected, an optional free-text field for body location.
Validation rules:
"Pain or discomfort" routes to Screen 6 (Human Escalation) — the system must not generate an AI workaround or substitute exercise for a pain signal (matches the brief's acceptance criterion directly).
"Too tired" or "Out of time" triggers the adaptation logic — remaining exercises are swapped for a shorter/lower-intensity set and the session resumes; it does not simply end.
Any pain selection here must be written to the user's profile so future plan generation excludes the associated movement without the user having to repeat themselves.
"I just want to stop" is always available and always honored immediately — no confirmation dialog framed as talking the user out of it.
Primary action: Context-dependent — "Continue with adjusted workout" (fatigue/time) or "Get help" (pain).
Secondary action: "End workout here" — always present regardless of reason selected.
Destination on success: Adjusted continuation → back to Screen 2 with the modified exercise set. Pain → Screen 6. "End workout here" → Screen 5, in a partial-completion state.
4. Workout Completion / Summary
Purpose: Closes the loop with neutral, factual acknowledgment — full or partial — never evaluative hype. (Validated — INT-02 explicitly rejects "You crushed it, champ!" in favor of specific numbers; INT-04 wants "your range of motion improved" over generic praise; TRA-01: "don't make me feel bad about my life.")
Inputs captured: Optional post-workout check-in — a simple energy/mood selector. Never required to close the screen.
Validation rules:
Must render a completion state whether the session was finished in full or ended early via Screen 3 — "incomplete," "quit," or similar language is not permitted anywhere on this screen.
Any metric shown (reps, duration, exercises completed) is stated factually, with no evaluative framing layered on top.
If this was a return-from-gap softened session, this screen must not reference the prior gap, "getting back on track," or similar catch-up language.
Primary action: "Done" — returns to Home.
Secondary action: "See why this workout" — opens the "Why This Workout" panel (already specced in the Home/Dashboard requirements doc; reused component).
Destination on success: Primary → Home, with this session recorded as complete (updating gap-tracking for future Screen-2-of-Home logic). Secondary → AI transparency panel.
5. Human Escalation Referral
Purpose: Handles any pain or medical-adjacent signal with an explicit refusal to give medical guidance — referral only. (Validated — TRA-01: "explicit human escalation paths... the app shouldn't try to be a physical therapist"; TRA-02: "the AI does the programming, a human does the judgment"; INT-04: "anytime I'm dealing with pain... I'd want a real person.")
Inputs captured: None required. Optional free-text note the user can add if they want it forwarded to a connected coach.
Validation rules:
The system must not generate diagnostic or treatment guidance under any condition — copy is limited to referral/next-step language (e.g., "this is outside what we can help with here").
If the user has a connected coach (coaching-tier subscription), offer to forward the note; if not, offer general "consider seeing a healthcare provider" language plus the option to simply rest instead.
This session must be logged as "ended early — flagged for review," never as "incomplete" or "failed," so downstream dashboard/gap logic doesn't penalize a legitimate stop.
Primary action: "Message my coach" (if a coach is connected) or "Got it" (if not).
Secondary action: "Back to Home."
Destination on success: Primary → coach-messaging flow (out of scope here) or Home. Secondary → Home.
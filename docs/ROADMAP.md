# Product decisions and open questions

Check the [agent guide](AGENT_GUIDE.md) for the implementation and the [change history](../CHANGELOG.md) for evidence. Discussion here does not authorize implementation.

## Muscle artwork completed in 2.0.3

The approved Study 06 is integrated in Progress and the exercise editor. Both, Front and Back share the same 30 group IDs. See docs/ARCHITECTURE.md for runtime ownership. The prototypes remain separate from the offline app.

Hover, hold-and-slide identification, zoom and pan shipped in 2.0.4.

## Already available

- Add, remove, replace or skip for one Duo participant and restore via Add back. An exercise need not have two active participants.
- Copy last set and elapsed rest arrived in 2.0.7. Earlier live changes compare against Previous. Last time compares prior sessions. These are three separate actions.
- Completed cards move down. Progress bars and the elapsed clock open the jump list. Finish offers a choice for eligible unchecked input. Since 2.0.34, Finish lists unlogged exercises per person and Review jumps to the first. The recap compares best sets and shows weighted muscle distribution.
- Workout and Profile share the JSON reminder and seven-day snooze. Weekly volume trends compare the last seven days with up to five prior blocks.
- Muscle totals, period changes, training days, last trained and six weekly bars use the selected counting method. Map taps and touch releases require confirmation in Progress and both exercise forms.
- Search recognizes abbreviations. The built-in catalog has reviewed muscle assignments. Custom exercises can be mapped manually. Optional RPE already exists for eligible set types.
- Exercise rankings for all 30 muscle groups and the expanded built-in catalog arrived in 2.0.31. [Exercise selection](FEATURES.md) is independent of muscle roles and training volume.

## Discussed, outside the reviewed implementation

- A second muscle view with individual target ranges or recovery recommendations. The current view measures logged activity. No personalized thresholds were agreed.
- Automatic muscle suggestions for custom names, copying mappings between exercises and bulk assignment. Search aliases and upgrade deduplication serve different purposes.
- A separate RIR field and comparisons between consecutive sets within a session adjusted for effort or rest.
- A manual Check for updates control. The app already checks when it returns to the foreground and can offer Update. A new app bundle and an installed Android icon or system color can refresh at different times.
- History virtualization for very large logs. The current list expands in batches. Earlier desktop stress results are recorded in [testing](TESTING.md).

## Design constraints

Keep logging simple and usable one-handed on a shared phone. Preserve direct typing alongside gestures. Leave out bulk changes to remaining sets, automatic equipment memory, mandatory effort prompts, server sync and additional translation work. Keep mockups separate from runtime changes and verify the actual checkout before describing a design as implemented.

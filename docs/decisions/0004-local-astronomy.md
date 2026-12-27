# 0004. Local astronomical positions and Tamil calendar rules

**Implemented on the foundation branch · 28 December 2026 · Review before merge**

The [original approach](../research/in-house-astronomy.md) favoured implementing every series locally from published tables. The first short series and mixed coordinate frames produced erroneous month boundaries. The [comparison and alternatives](../research/solar-review.md) support a narrow exception to the dependency decision.

Use the pinned MIT Astronomy Engine package in the pure core. Naazhi owns the mean Lahiri anchor, precession approximation, nutation alignment, nominal horizon, local date, sunset convention, traditional mappings and source status. No network service, accounts or remote birth details are involved. Keep Swiss Ephemeris outside the application. Preserve the upstream notice with distributions.

Use solar-2 for shared readings. Re-evaluate any provider update against the independent fixtures and the close sunset cases. Bump the revision if results change. A future internal implementation can replace the coordinate functions once it passes the same comparison. Reverting requires restoring the previous revision and marking affected calculations for review.

This branch departs from the original dependency preference. Confirm acceptance before merging. The existing UX direction and Nalla Neram hold remain in force.

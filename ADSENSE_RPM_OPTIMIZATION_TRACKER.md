# AdSense RPM Optimization Tracker

## Production Baseline

The initial measurement period uses the current balanced manual placement map:

| Format | Slot | Placement |
|---|---:|---|
| Display | `4404658448` | Homepage after quiz; Blog/category after introduction |
| In-feed | `2662030738` | After four organic archive posts when the feed is long enough |
| In-article | `4213795873` | After the third usable paragraph when at least four exist |
| Multiplex | `1587632539` | Article bottom after sharing and related posts |

There is one homepage Display unit and at most one In-article unit per article.
Search, legal/trust, Contact, admin, and sidebar surfaces remain ad-free.

## Technical Controls

- AdSense settings and publisher activation come from CMS site settings.
- The library script loads once from the root layout.
- Lower placements load with a `300px` IntersectionObserver margin.
- Duplicate pushes are ignored and confirmed unfilled lower units collapse.
- Publisher and slot identifiers remain static in source code.
- Disabling AdSense in CMS removes the script, units, requests, and reserved gaps.

## CMS Guide Block

Keep one CMS-owned `Popular Telenor Guides` section. Its target list is:

1. `/telenor/telenor-number-check-code`
2. `/telenor/telenor-balance-check-code`
3. `/telenor/telenor-balance-save-code`
4. `/telenor/telenor-advance-code`
5. `/telenor/telenor-call-packages`
6. `/telenor/telenor-internet-packages`
7. `/telenor/telenor-esim`
8. `/telenor/telenor-customer-service-number`

Only verified published pages are included. The frontend normalizes first-party
CMS links to root-relative same-tab links. After editing this block in CMS,
revalidate `/` through the existing signed CMS webhook.

Current CMS check on 2026-09-10: links 1-6 are present. Links 7-8 remain CMS
editor actions because this public project intentionally has read-only CMS
credentials. The frontend behavior for all present links is implemented.

## AdSense Dashboard Checklist

These settings are external to this repository and must be verified in AdSense:

- Anchor ads enabled.
- Vignette ads enabled.
- Auto in-page/banner placements disabled.
- Auto Multiplex placements disabled.
- All four manual units active with no policy warning.

Current CMS check on 2026-09-10: AdSense is enabled, a publisher ID is
configured, and `ads.txt` content is configured. Anchor, vignette, Auto Ads,
unit activation, and policy status still require confirmation in the AdSense
dashboard.

## Fourteen-Day Review

Record one uninterrupted 14-day baseline before increasing density.

| Metric | Previous period | Baseline period | Change |
|---|---:|---:|---:|
| Page RPM | | | |
| Revenue | | | |
| Ad impressions per page | | | |
| Viewability | | | |
| CTR | | | |
| CLS | | | |
| Engagement rate | | | |

Do not add a second homepage Display or second article ad if AdSense reports a
policy warning, CLS exceeds `0.1`, or engagement materially declines. Create a
separate Display slot before a future second-placement test so its reporting is
independent from the baseline unit.

## Verification Commands

```powershell
npm.cmd run test
npm.cmd run lint
npm.cmd run build
git diff --check
```

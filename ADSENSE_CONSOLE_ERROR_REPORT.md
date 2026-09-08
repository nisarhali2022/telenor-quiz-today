# AdSense 403 Console Error Report

Last updated: 2026-09-08

## Current Project Status

The current pulled project is Supabase CMS-backed. AdSense is no longer treated
as an always-on frontend feature. It is controlled by CMS site settings:

- `app/layout.jsx` loads the AdSense script only when CMS `adsense.enabled` is
  `true` and a valid `publisherId` exists.
- Display, In-feed, In-article, and Multiplex components render nothing when
  CMS AdSense is disabled.
- `app/ads.txt/route.js` returns CMS-provided `adsTxt` only when AdSense is
  enabled; otherwise it returns `404`.

So, if AdSense is disabled in CMS, the browser should not send
`googleads.g.doubleclick.net/pagead/ads` requests at all.

## Error Observed

When CMS AdSense is enabled during local development on
`http://localhost:3000/`, the browser console can show errors like:

```text
googleads.g.doubleclick.net/pagead/ads?... Failed to load resource: the server responded with a status of 403
```

The request includes the CMS publisher account and one of the static project
slot IDs:

```text
Publisher ID: ca-pub-9444471613078101
Display: 4404658448
In-feed: 2662030738
In-article: 4213795873
Multiplex: 1587632539
Page URL: http://localhost:3000/
Endpoint: googleads.g.doubleclick.net/pagead/ads
Status: 403
```

## What The Error Means

This is a Google AdSense ad-serving response. It means Google rejected the ad request for that page load.

It does not mean:

- Next.js crashed.
- React failed.
- The build is broken.
- The ad component syntax is invalid.

The site is still rendering. The rejected request is coming from Google's ad network after the AdSense script tries to request an ad.

## Why It Happens On Localhost

The failing request contains:

```text
url=http://localhost:3000/
```

Google AdSense commonly does not serve real ads on `localhost` because it is not the approved public site. AdSense can block ad requests from local, unsupported, unapproved, or otherwise non-production origins.

This is why local development can show `403` even when the same code is valid for production.

## Is This A Project Bug?

No, not by itself, when it only happens locally with AdSense enabled.

The project is loading the configured AdSense publisher ID and slot. The `403`
is Google deciding not to fill or authorize the ad request for the current
origin.

This becomes a real production issue only if the same behavior happens on the approved live domain:

```text
https://telenorquiztoday.com.pk
```

## Recommended Fix

### Local Development

Treat the `403` as expected console noise when real AdSense is enabled on
`localhost`.

The current cleaner option is to disable AdSense in CMS while developing
locally. That should stop the AdSense script, `<ins class="adsbygoogle">`
elements, and Google ad requests.

If the local console needs to stay clean while production remains monetized:

```text
CMS AdSense disabled locally
CMS AdSense enabled only for production testing
```

This would keep production ads unchanged while preventing local Google ad requests.

### Production

Test ads only on the approved live domain:

```text
https://telenorquiztoday.com.pk
```

Do not change the publisher ID or ad slot unless Google AdSense provides new values.

## Production Checklist

- Confirm `https://telenorquiztoday.com.pk/ads.txt` is accessible.
- Confirm AdSense shows the site as `Ready` or `Authorized`.
- Confirm testing is done without an ad blocker.
- Confirm the live page source includes the AdSense script.
- Confirm CMS AdSense is enabled and contains the correct publisher ID.
- Confirm CMS `adsTxt` contains the approved seller line.
- Confirm ad containers have enough visible width and height.
- Confirm the page being tested is not blocked by robots or noindex rules.
- Confirm the live domain, not `localhost`, is the URL inside ad requests.

## Optional Development Improvement

A future code improvement can add an explicit local-development guard, but the
CMS enable/disable setting already provides the main switch.

Expected behavior:

- On `localhost`, show a local placeholder instead of loading AdSense units.
- On production, keep the current AdSense script and ad units active.
- Do not change CMS `adsTxt`.
- Do not change the publisher ID.
- Do not change the ad slot unless AdSense requires it.

This would reduce local console noise without affecting live ad serving or RPM.

## Documentation Status

This report was added on June 27, 2026 and updated on July 19, 2026 after the
Supabase CMS migration. It is referenced from the project overview, structure,
SEO, audit, Lighthouse, and deployment notes so future local console checks do
not confuse AdSense localhost `403` responses with Next.js application errors.

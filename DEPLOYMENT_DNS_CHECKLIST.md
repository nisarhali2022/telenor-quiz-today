# Production Deployment and DNS Checklist

## Purpose

Deploy the Supabase-backed Next.js public site to:

```text
https://telenorquiztoday.com.pk
```

WordPress is retained only as a rollback/archive system. It is not a runtime dependency of the deployed frontend.

## 1. Source control and Vercel project

- [ ] Preserve the old test remote as `test-origin`.
- [ ] Set Git `origin` to `https://github.com/nisarhali2022/telenor-quiz-today.git`.
- [ ] Publish the approved migration commit to branch `master`.
- [ ] In Vercel, confirm that repository and `master` are the production source.
- [ ] Keep the previous Vercel deployment available for rollback.

## 2. CMS production website

In Admin CMS, edit the existing tested website and change its primary domain:

```text
test.telenorquiztoday.com.pk
->
telenorquiztoday.com.pk
```

This preserves that website's pages, templates, posts, categories, authors, media, redirects, settings, and global quiz. After saving the domain change, set the local frontend value to the same domain:

```text
CMS_SITE_DOMAIN=telenorquiztoday.com.pk
```

In the selected website's **Settings -> Revalidation webhook**, save:

```text
URL: https://telenorquiztoday.com.pk/api/revalidate
Secret: the exact value of Vercel CMS_REVALIDATION_SECRET
```

Quiz saves notify every active website with a configured webhook and revalidate `/`, `/page-sitemap.xml`, and `/sitemap_index.xml`.

## 3. Vercel production environment variables

Create these values in the **Production** environment before pushing the release commit:

```text
NEXT_PUBLIC_SUPABASE_URL=<Supabase project URL>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<Supabase anon key>
CMS_SITE_DOMAIN=telenorquiztoday.com.pk
CMS_REVALIDATION_SECRET=<strong random secret>
CRON_SECRET=<different strong random secret>
```

- `NEXT_PUBLIC_*` values are intentional browser configuration. Never place a service-role key in them.
- `CMS_REVALIDATION_SECRET` must match the encrypted CMS website setting.
- `CRON_SECRET` protects the scheduled SEO and midnight refresh routes.
- Do not add obsolete frontend runtime variables such as `WORDPRESS_API_URL`, `WP_ADMIN_USER`, `WP_ADMIN_PASS`, or `REVALIDATE_SECRET`.

The local pull verified on 2026-07-19 is commit:

```text
98b388b Migrate public site from WordPress to Supabase CMS
```

## 4. Vercel domains and Hostinger DNS

In Vercel **Settings -> Domains**:

1. Add `telenorquiztoday.com.pk` and `www.telenorquiztoday.com.pk`.
2. Make `telenorquiztoday.com.pk` the primary domain.
3. Configure `www.telenorquiztoday.com.pk` to permanently redirect to the non-`www` primary domain.

DNS is managed in Hostinger while the Domain.pk nameservers remain:

```text
ns1.dns-parking.com
ns2.dns-parking.com
```

In Hostinger, use the exact values shown by Vercel:

- Root `@`: Vercel A record (commonly `76.76.21.21`).
- `www`: Vercel CNAME (commonly `cname.vercel-dns.com`).
- Remove only a conflicting root `AAAA` record that still routes visitors to Hostinger.

Do not change or remove `MX`, `SPF`, `DMARC`, `DKIM`, `autodiscover`, `autoconfig`, or `wp.telenorquiztoday.com.pk` records.

## 5. Release validation

Before pushing, stop local Next.js servers and run:

```powershell
npm.cmd run test
npm.cmd run lint
npm.cmd run build
git diff --check
```

After Vercel reports the `master` deployment ready, verify:

```text
https://telenorquiztoday.com.pk/                  -> 200
https://www.telenorquiztoday.com.pk/              -> one redirect to root
https://telenorquiztoday.com.pk/robots.txt        -> 200
https://telenorquiztoday.com.pk/sitemap_index.xml -> 200
```

Check Home, a post, and a custom Page for one canonical URL beginning with `https://telenorquiztoday.com.pk`, intended robots metadata, and absolute JSON-LD URLs. Save a CMS Page and then the global Quiz to confirm both update the live public site.

## 6. AdSense and ads.txt

AdSense is controlled from CMS site settings.

- If CMS AdSense is enabled and includes a valid publisher ID, the layout loads
  the AdSense script.
- If CMS AdSense is disabled, ad components render nothing and `/ads.txt`
  returns `404`.
- If CMS AdSense is enabled and `adsTxt` is configured, `/ads.txt` returns the
  CMS-provided seller file.

Before enabling AdSense in production, confirm the CMS setting contains the
correct publisher ID and seller line supplied by AdSense.

## Rollback

If the release has a critical fault, redeploy the previous known-good Vercel deployment. Keep the CMS data, DNS email records, WordPress installation, and `wp.` subdomain intact while investigating.

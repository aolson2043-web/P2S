# P2S website update — November 28, 2026

The homepage now leads with strength logging, ruck tracking, and custom workout import. The brand remains veteran-founded, with language welcoming everyone. Apple Watch remains the only advertised watch integration; Garmin is not mentioned.

A dedicated /workout-tracker/ page supports strength logging searches. Existing ruck, calculator, import, program, and legal URLs are preserved. Titles, descriptions, navigation, internal links, application structured data, and the sitemap were updated. Built-in programs and gear have compact homepage sections; their full pages remain available.

Prices: $5.99/month, $59.99/year, $104.99 lifetime. The 7-day in-app trial remains. Subscription renewal wording is explicit. No fabricated ratings or review schema were added.

The live MailerLite form and existing calculator/import scripts are retained. Calculator inputs remain local. App Store outbound events use the actual page placement. Apple App Store campaign attribution still requires the real provider token from App Store Connect; this update does not invent one.

The obsolete P2S-Website-Analytics-Update upload folder was removed from the repository to avoid publishing a second, stale copy of the website.

Validation: 20 HTML pages checked for internal paths/anchors, one H1, JSON-LD parsing, and no Garmin mentions. Desktop and 375px content-width layouts reviewed in Chrome. Mobile navigation and calculator output verified. MailerLite form rendered; no test email signup submitted. No App Store purchase tested. Search ranking improvements are not guaranteed.

After deployment: request indexing for / and /workout-tracker/ in Google Search Console. The sitemap URL remains https://p2sfitness.com/sitemap.xml. Compare query impressions, clicks, and app_store_click events over time. Search Console and Bing submissions were not made by this update.

Manual upload: extract the ZIP and upload its contents to the repository root, replacing existing files. Do not upload the ZIP itself or wrap the site in another directory. GitHub Pages publishes main automatically.

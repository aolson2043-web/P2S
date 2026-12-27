# New Year pricing (through January 31, 2027)

The website shows these offers during December 27, 2026–January 31, 2027 (America/New_York):

| Plan | Offer | After introductory period |
| --- | --- | --- |
| Monthly | $4.99/month for the first 12 months | $5.99/month unless canceled |
| Yearly | $44.99 for the first year | $59.99/year unless canceled |
| Lifetime | $79.99 once, code NEWYEAR25 | No renewal; regular price $104.99 |

Monthly and yearly are introductory offers for eligible new subscribers. No subscription code is needed. Lifetime uses NEWYEAR25. Apple determines eligibility and the final purchase terms.

The existing seven-day in-app trial remains described separately; the website does not promise that the trial and an introductory offer combine.

`assets/pricing.js` reveals the dated offer markup and hides the standard pricing. Regular pricing remains available if JavaScript is unavailable. At February 1, 2027, midnight Eastern, it restores regular prices, including in an open tab, on return to the page, and after browser back/forward restoration. It changes website presentation only; it does not configure or extend Apple offers.

Home pricing, download cards, ruck hero, and pricing FAQs share the same prices and terms. All public pricing is U.S. dollars. The compact homepage teaser points to `/#pro`.

Verify with `node --test tests/newyear-pricing.test.cjs`. Check desktop and mobile layouts before publishing. No app code, purchase configuration, analytics events, or merch prices are changed.

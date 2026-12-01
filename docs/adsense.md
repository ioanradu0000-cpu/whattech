# AdSense bottom anchor setup

## Code in this repository

The shared `index.html` head loads the owner's AdSense client once:

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1521253372438311" data-overlays="collapsed-bottom" crossorigin="anonymous"></script>
```

`data-overlays="collapsed-bottom"` is Google's documented option for regular, non-expanding anchor ads at the bottom. Google supplies the ad, size, timing, and dismiss control. Non-expanding does not mean non-dismissible. No custom fixed container, close button, clipped iframe, duplicate React loader, or refresh loop is added. Do not modify the ad iframe with site CSS.

The existing prerender step copies this head into every generated static page and the dynamic forum/admin fallback shells. Client-side navigation reuses the loaded script rather than injecting another copy. This does not promise a new ad impression on every SPA navigation.

`public/ads.txt` authorizes `pub-1521253372438311` as the direct Google seller. Vite copies it to the site root; after deployment it should be available at `https://www.askwhattech.com/ads.txt`. The publisher ID is public, not a secret API key.

## Required AdSense account settings before release

1. In **Sites**, add `askwhattech.com`, complete verification, and request review if needed. The site must be eligible/approved for ads to serve.
2. In **Ads → your site → Edit → Overlay formats**, select **Anchor ads** and **Bottom only**. Disable **Allow dynamic anchors** to avoid dynamically enlarged variants. The code's bottom-only setting overrides anchor positioning and can enable anchors even when their individual toggle is off; remove the script or use a page exclusion if anchors must be disabled.
3. If this should be the only format, turn off **Vignette ads**, **Side rail ads**, **Ad intents**, and the in-page **Banner** and **Multiplex** formats. The script does not disable these account-controlled formats.
4. Exclude `/admin` from Auto ads. Review other pages for ad eligibility and use Google's preview/page exclusions where an overlay would obstruct a tool or form. This is a dashboard setting, not a fake local exclusion.
5. In **Privacy & messaging**, publish the appropriate consent message and configure a real privacy-policy URL. Google provides a certified CMP there. Personalized ads for EEA/UK/Swiss visitors require a Google-certified TCF-integrated CMP. A home-made closeable banner is not a substitute for consent. No CMP has been configured by this code change.
6. Apply/save the site settings and review both mobile and desktop. Confirm the real Google dismiss control works, page-bottom controls remain reachable, and no other unwanted formats are enabled. Google controls final dimensions; this integration does not guarantee an exact pixel height or zero overlap.

## Verification and release limits

- `npm run build` checks all static sitemap metadata/content, one correctly configured AdSense script in each head (including fallback shells), and the seller record in `ads.txt`.
- `npm run lint` checks the existing frontend/source rules.
- Browser QA intercepts the external script and returns a harmless stub to check loading/navigation without generating real ad impressions. No fake banner is displayed to users.
- Loading the script successfully does not prove account approval, consent compliance, ad fill, dimensions, or the real ad's close behavior. Those require the account setup and Google's real preview/serving environment.
- If a visitor uses an ad blocker or there is no eligible ad, the site should remain usable with no empty, permanently reserved ad strip.
- Do not deploy until the owner requests release and the consent/account settings are ready.

## Official references

- [Supported bottom-only/non-expanding code modification](https://support.google.com/adsense/answer/7478225?hl=en)
- [Auto ads format and dynamic-anchor settings](https://support.google.com/adsense/answer/9305577?hl=en)
- [ads.txt publisher record](https://support.google.com/adsense/answer/12171612?hl=en)
- [Certified CMP requirements](https://support.google.com/adsense/answer/13554116?hl=en)

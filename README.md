# Woodford Methodist Church

The Netlify package contains 23 pages from the authorised Squarespace copy. It includes every main navigation page, the footer pages, all five published blog articles, and the unlinked portfolio and its four projects. The existing public blog paths are canonical. The duplicate Squarespace slugs redirect to those paths.

## Deploy

1. Unzip the package.
2. For a manual deploy, upload the `site` folder through Netlify’s manual deploy interface. For a Git deploy, import the unzipped repository into Netlify. The included configuration publishes `site` without a build command.
3. Enable Netlify Forms detection and redeploy. The contact and newsletter forms collect new submissions in Netlify. Configure contact notifications and connect a mailing service to send the newsletter. Existing mailing lists and old form submissions are outside the page migration.

For a local preview, run `python3 -m http.server --directory site 8000` from the project folder and open `http://localhost:8000`. The Netlify redirects and form processing apply on Netlify.

## Archive documents

The 1927 Reunion Programme and 1960 booklet links returned 404 on the original domain and in the copy. Their URLs are reserved and show an archive notice. To restore them, add the original PDF files at `site/s/1927-reunion-programme.pdf` and `site/s/church-hall-booklet-1960-1.pdf` and redeploy.

## Verification

The package was checked in Chromium at desktop and mobile widths. The home page was compared to the Squarespace preview and all page routes, local assets, the mobile menu, desktop dropdowns and blog carousel were exercised. Squarespace’s parallax and editing runtime are represented with static styling and local interaction code. The videos embed from YouTube. Live Netlify form delivery requires a deployed site.

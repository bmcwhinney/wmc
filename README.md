# Woodford Methodist Church

The Netlify package contains 23 pages from the authorised Squarespace copy. It includes every main navigation page, the footer pages, all five published blog articles, and the unlinked portfolio and its four projects. The existing public blog paths are canonical. The duplicate Squarespace slugs redirect to those paths.

## Deploy

1. Unzip the package.
2. For a manual deploy, upload the `site` folder through Netlify’s manual deploy interface. For a Git deploy, import the unzipped repository into Netlify. The included configuration publishes `site` without a build command.
3. Enable Netlify Forms detection and redeploy. The contact and newsletter forms collect new submissions in Netlify. Configure contact notifications and connect a mailing service to send the newsletter. Existing mailing lists and old form submissions are outside the page migration.

For a local preview, run `python3 -m http.server --directory site 8000` from the project folder and open `http://localhost:8000`. The Netlify redirects and form processing apply on Netlify.

## Archive documents

The 1927 Reunion Programme and 1960 booklet are marked as unavailable on the History page. Their original URLs show an archive notice. To restore the downloads, add the original PDF files at `site/s/1927-reunion-programme.pdf` and `site/s/church-hall-booklet-1960-1.pdf`, link them from `site/history/index.html`, and redeploy.

## Verification

The site was checked in Chromium across 27 routes at widths from 280px to 2560px. The checks covered horizontal overflow, local images, internal links, keyboard navigation, the Activities accordion and contact form validation. The site uses local CSS and JavaScript, with a YouTube embed for Seasonal Hymns. Live form delivery is managed by Netlify.

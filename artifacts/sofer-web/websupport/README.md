# Websupport deployment

This package is intended for Websupport webhosting with PHP 8.1+ and MariaDB.
The website build is a static React site; the PHP endpoint in `api/index.php`
provides the same `/api/...` routes used by the Replit preview.

## Install

1. Build the site with `pnpm --filter @workspace/sofer-web run build`.
2. Copy the contents of `artifacts/sofer-web/dist/public/` into the domain's
   `public_html/` folder.
3. Copy this folder's `api/`, `.htaccess`, and `default-content.json` into that
   same `public_html/` folder. Do not overwrite the frontend build's
   `index.html` with this folder.
4. Create a MariaDB database and user in Websupport, then import
   `database.sql` into that database.
5. Copy `private-config.example.php` to a private folder outside `public_html`
   as `config.php`, and replace its example values with the database details.
   The API looks for `private/config.php` next to the document root's parent.
   Alternatively, set `SITE_CONFIG_PATH` to the full path of that file.
6. Open `/admin`, sign in with the initial password `admin123`, and set a new
   password before editing the website.

The first PHP API request creates the initial translated content and the
administrator row. The MariaDB tables must exist first. The public page is
read-only to visitors; editing requires the administrator session.

## Updating the website

Edit copy, service details, gallery image URLs, contact details, social links,
FAQ answers, and SEO text in `/admin`. Changes are saved to MariaDB and appear
on the public site for every visitor. Use the language selector to update each
of the Slovak, English, German, and Ukrainian versions.

For Google visibility, keep titles and descriptions accurate, use natural
phrasing for the city and services, and add a Google Business Profile when the
business is ready. Hashtags and the old `keywords` meta tag are not Google
ranking shortcuts.

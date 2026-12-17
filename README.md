# Luozhan Lab — Jekyll starter

A responsive first version of the Luozhan Lab website.

## Local preview

1. Install Ruby and Bundler.
2. In this folder run:

   ```bash
   bundle install
   bundle exec jekyll serve
   ```

3. Open the local address printed by Jekyll (usually http://127.0.0.1:4000).

## Publish with GitHub Pages

1. Create a GitHub repository, for example `luozhan-lab`.
2. Upload the contents of this folder to the repository's root.
3. In GitHub, open **Settings → Pages** and choose **GitHub Actions** as the build and deployment source.
4. The included workflow `.github/workflows/pages.yml` will build and publish the site when you push to the `main` branch.
5. In **Settings → Pages → Custom domain**, enter your complete domain name (for example, `www.example.com`). Do not use `luozhanlab` alone unless that is literally the complete domain you purchased.
6. Add the DNS records requested by GitHub at your domain registrar. DNS values depend on whether you use an apex domain or a `www` subdomain.

## First things to personalize

- Replace the abstract CSS textile illustrations with your own photographs when ready.
- Add your public contact email and location in `contact.md`.
- Edit the service descriptions in `development.md`.
- Add real research notes and project case studies over time.
- Update the title and description in `_config.yml` if needed.

The current illustrations are CSS-generated placeholders, not photographs of actual Luozhan Lab work.

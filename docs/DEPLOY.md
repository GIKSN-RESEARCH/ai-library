# Deploy AI Library

The production site is [ailibrary.si](https://ailibrary.si). Start with the [public GitHub repository](https://github.com/GIKSN-RESEARCH/ai-library) and a Cloudflare account that can manage the Pages project and the domain. Build and verify the Pages address before moving traffic from the existing product.

## 1. Connect GitHub to Cloudflare Pages

1. In Cloudflare, open **Workers & Pages > Create application > Pages > Import an existing Git repository**. Connect GitHub, grant the Cloudflare Pages app access to `GIKSN-RESEARCH/ai-library`, select the repository and choose **Begin setup**.
2. Name the Pages project `ai-library` if available. Use these settings.

   | Setting | Value |
   |---|---|
   | Production branch | `main` |
   | Framework preset | **None** |
   | Root directory | Leave blank for the repository root |
   | Build command | `pnpm build` |
   | Build output directory | `apps/web/dist` |
   | Build image | v3 |
   | Build variable `NODE_VERSION` | `26.15.0` from `.nvmrc` |
   | Build variable `PNPM_VERSION` | `12.29.0` from `package.json` |

3. Choose **Save and Deploy**. Open the `.pages.dev` address shown in the successful production deployment. Load the landing page, the catalogue and Dropout before adding the public domain.
4. In **Settings > Build > Branch control**, keep automatic production deployments enabled for `main` and choose **None** for automatic preview deployments. For a paper review that needs a hosted preview, use **Custom branches** and include the branch being reviewed.
5. In **Settings > Build > Build watch paths**, replace the default include rule with the following paths and leave the exclude list empty. Pages matches nested files with a trailing `*`.

   ```text
   apps/*
   packages/*
   content/*
   schemas/*
   scripts/fetch-requests.mjs
   .nvmrc
   package.json
   pnpm-lock.yaml
   pnpm-workspace.yaml
   ```

[Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Build settings](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Build image](https://developers.cloudflare.com/pages/configuration/build-image/) · [Branch controls](https://developers.cloudflare.com/pages/configuration/branch-build-controls/) · [Watch paths](https://developers.cloudflare.com/pages/configuration/build-watch-paths/)

## 2. Configure requests and analytics

In **Settings > Variables and Secrets**, select the production environment and add the following build variables.

| Variable | Value |
|---|---|
| `GITHUB_TOKEN` | Optional fine-grained GitHub personal access token. Select the `GIKSN-RESEARCH` owner and only the `ai-library` repository, grant **Discussions: Read-only** and save the token as a Cloudflare secret. |
| `GITHUB_REPO` | `GIKSN-RESEARCH/ai-library` |
| `REQUEST_CATEGORY` | `paper-requests` |
| `PUBLIC_CF_BEACON` | In Cloudflare **Web Analytics**, choose **Add a site** and enter `ailibrary.si`. Copy the `token` value from the site's JavaScript snippet. AI Library adds the beacon through its page layout. Use one copy of the beacon. |

Redeploy after changing build variables. In the Pages build log, look for `Wrote N paper requests`. An unset token, a GitHub fetch failure or zero open requests leaves the most-requested block hidden. The request links still open GitHub Discussions.

[Cloudflare Web Analytics setup](https://developers.cloudflare.com/web-analytics/get-started/) · [Fine-grained token setup](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#creating-a-fine-grained-personal-access-token)

## 3. Schedule the requests refresh

1. In the Pages project's **Settings > Build > Deploy hooks**, select **Add deploy hook**. Name it `daily-rebuild`, choose `main` as the branch and copy the generated URL.
2. In GitHub, go to the repository's **Settings > Secrets and variables > Actions > New repository secret**. Set the name to `CF_PAGES_DEPLOY_HOOK` and the value to the full hook URL. Keep the URL private.
3. In GitHub **Actions > Daily rebuild > Run workflow**, choose `main` and run it once. Check that a new production build appears in Pages. The workflow sends the same request each day at 03:17 UTC.

[Pages deploy hooks](https://developers.cloudflare.com/pages/configuration/deploy-hooks/)

## 4. Attach `ailibrary.si`

1. In the same Cloudflare account, onboard `ailibrary.si` as a domain on the Free plan. Compare the imported DNS records against the current zone. Carry over records used by mail, verification and subdomains along with the current website records.
2. At the domain registrar, replace the nameservers with the pair Cloudflare assigns. Wait for the Cloudflare zone to show **Active**.
3. When you're ready to send traffic to the new site, return to the Pages project. In **Custom domains > Set up a custom domain**, enter `ailibrary.si` and follow the activation prompts. Allow Pages to create the apex CNAME. Resolve any same-name A or AAAA record conflict for the old site at this step.
4. Wait for the Pages custom domain to show **Active**. Confirm that [ailibrary.si](https://ailibrary.si) serves the new site over HTTPS, then retire the previous application when ready.

[Onboard a domain](https://developers.cloudflare.com/fundamentals/manage-domains/add-site/) · [Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)

## 5. Verify the release

- Open `/`, `/papers/` and `/papers/dropout/` over HTTPS. Confirm that Dropout plays. Check the paper request link opens the Paper requests category.
- Open `/rss.xml` and `/sitemap-index.xml`. Check the feed entries, sitemap URLs and HTML canonical tags use `https://ailibrary.si`. A missing route should show the custom 404 with HTTP status 404.
- In a browser's Network panel, confirm HTML revalidates with `Cache-Control: public, max-age=0, must-revalidate`. Fonts, brand files, media and hashed build assets use `public, max-age=31536000, immutable`. The rules travel with the output as `_headers`. Version a public asset's filename when replacing it.
- Check the Web Analytics dashboard after a visit to the new domain.

The pull request checks run independently of Pages. From the repository root, run `pnpm check`, `pnpm build`, `pnpm test:links` and `pnpm test:lighthouse` with Chrome installed. Lighthouse serves the built files locally and checks the three reference pages on its mobile profile. GitHub Actions attaches the reports to each CI run.

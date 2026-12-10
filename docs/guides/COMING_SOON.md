# Temporary Coming Soon page

The official Production domain, `gurlab.sri.org.il`, shows a temporary Coming Soon page until the full website is launched. The development domain, `gurlab.vercel.app`, continues to show the complete website from the `DEV` branch.

This setting does not change DNS, domain assignments, or the branch deployment strategy:

- `main` deploys to Production and `gurlab.sri.org.il`.
- `DEV` deploys to Development and `gurlab.vercel.app`.

## Environment variable

| Variable | Environment | Value | Result |
| --- | --- | --- | --- |
| `COMING_SOON_ENABLED` | Production | unset or `true` | `gurlab.sri.org.il` shows only the Coming Soon page |
| `COMING_SOON_ENABLED` | Production | `false` | `gurlab.sri.org.il` shows the complete website |

The landing page is enabled by default for the `main` Production deployment and `gurlab.sri.org.il`. The `DEV` branch, Preview, Development, localhost, and `gurlab.vercel.app` keep the complete website.

Set the variable in Vercel under Project Settings → Environment Variables. Scope it to Production only. Do not add it to Preview, Development, or the `DEV` branch.

Next.js reads this server-side variable at build time. Redeploy Production after changing it.

## Deploy the temporary page

1. Deploy the Production branch, `main`, with this Coming Soon implementation.
2. Leave Production `COMING_SOON_ENABLED` unset, or set it to `true`.
3. Redeploy Production if the variable was added after the deployment.
4. Open `https://gurlab.sri.org.il` and an internal path such as `https://gurlab.sri.org.il/projects`. Both should show only the Coming Soon page.
5. Confirm `https://gurlab.vercel.app` still shows the complete `DEV` website.

## Launch the full website

1. In Vercel, set Production `COMING_SOON_ENABLED` to `false`.
2. Redeploy the Production deployment so the new value is included in the build.
3. Confirm `https://gurlab.sri.org.il` shows the complete website.

To restore the temporary page later, remove `COMING_SOON_ENABLED` or set it to `true`, then redeploy Production.

## Local checks

Local development on localhost is not gated.

To simulate Production locally, request the official host:

```bash
curl -H "Host: gurlab.sri.org.il" http://localhost:3000/
curl -H "Host: gurlab.sri.org.il" http://localhost:3000/projects
```

Those requests show the Coming Soon page unless `COMING_SOON_ENABLED=false` was set when the app was started or built.

import 'dotenv/config';

const required = ['WP_SITE_URL', 'WP_USERNAME', 'WP_APP_PASSWORD'] as const;

async function main() {
  // Check Node version
  const [major] = process.versions.node.split('.').map(Number);
  if (major < 18) {
    console.error(`\u274C Node.js 18+ required (you have ${process.versions.node})`);
    process.exit(1);
  }

  // Check env vars
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length > 0) {
    console.error(`\u274C Missing environment variables: ${missing.join(', ')}`);
    console.error('Copy .env.example to .env and fill in your WordPress credentials.');
    process.exit(1);
  }

  const siteUrl = process.env.WP_SITE_URL!.replace(/\/$/, '');
  const username = process.env.WP_USERNAME!;
  const appPassword = process.env.WP_APP_PASSWORD!;
  const authHeader = Buffer.from(`${username}:${appPassword}`).toString('base64');

  console.log(`Testing connection to ${siteUrl}...`);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(`${siteUrl}/wp-json/wp/v2/users/me?context=edit`, {
      headers: { Authorization: `Basic ${authHeader}` },
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (response.status === 401) {
      console.error('\u274C Authentication failed (401)');
      console.error('  - Regenerate your Application Password in WP Admin > Users > Your Profile');
      console.error('  - Application Passwords require HTTPS');
      process.exit(1);
    }

    if (response.status === 403) {
      console.error('\u274C Permission denied (403)');
      console.error('  - Your WordPress user needs the Administrator role');
      console.error('  - A security plugin (Wordfence, Sucuri) may be blocking REST API access');
      process.exit(1);
    }

    if (response.status === 404) {
      console.error('\u274C REST API not found (404)');
      console.error(`  - Check WP_SITE_URL: ${siteUrl}`);
      console.error('  - The Classic Editor plugin may disable the REST API');
      process.exit(1);
    }

    if (!response.ok) {
      console.error(`\u274C Unexpected response: ${response.status} ${response.statusText}`);
      process.exit(1);
    }

    const user = (await response.json()) as {
      name: string;
      slug: string;
      roles: string[];
      capabilities: Record<string, boolean>;
    };

    console.log('\u2705 Connection successful!');
    console.log(`  Site:     ${siteUrl}`);
    console.log(`  User:     ${user.name} (${user.slug})`);
    console.log(`  Role:     ${user.roles?.join(', ') || 'unknown'}`);
    console.log(`  Node:     ${process.versions.node}`);

    if (!user.capabilities?.['unfiltered_html']) {
      console.log('  \u26A0\uFE0F  Your role lacks unfiltered_html — WordPress may strip some block attributes');
    }

    if (!user.roles?.includes('administrator')) {
      console.log('  \u26A0\uFE0F  Non-admin role — some operations may be restricted');
    }
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      console.error(`\u274C Connection timed out after 15 seconds`);
      console.error(`  - Check WP_SITE_URL: ${siteUrl}`);
      console.error('  - Verify the site is reachable from this machine');
    } else {
      console.error(`\u274C Connection failed: ${err instanceof Error ? err.message : String(err)}`);
    }
    process.exit(1);
  }
}

main();

# Studentkjøkkenet

## Getting Started

Install dependencies:

```bash
pnpm i
```

Connect to Convex:

```bash
pnpm dlx convex dev --once
```

Generate a secret for encryption and generating hashes for better-auth. Use the command below if you have openssl installed, otherwise run the second command, and follow the instructions:

```bash
pnpm dlx convex env set BETTER_AUTH_SECRET=$(openssl rand -base64 32)
```

```bash
pnpm dlx @better-auth/cli secret
```

Add site URL environment variable to Convex:

```bash
pnpm dlx convex env set SITE_URL http://localhost:3000
```

Start the local dev server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Testing

To run E2E (End-To-End) tests, run the following command:

```bash
pnpm cypress:open
```

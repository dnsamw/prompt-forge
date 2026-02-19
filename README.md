# Prompt Forge — local scaffold

This folder contains a starter scaffold for the Prompt Forge Next.js app.

Follow these steps to finish setup locally:

1. Create the project using Create Next App (recommended interactive flags):

```bash
npx create-next-app@latest prompt-forge --ts --eslint --tailwind --src-dir --app --import-alias @/*
```

If you prefer to use the exact install commands below instead of the interactive scaffold, run the dependency installs listed under "Install dependencies".

2. Install core runtime dependencies listed in the original spec:

```bash
cd prompt-forge
npm install @supabase/supabase-js @supabase/ssr @reduxjs/toolkit react-redux @radix-ui/react-dialog @radix-ui/react-select @radix-ui/react-tabs @radix-ui/react-toast @radix-ui/react-alert-dialog @radix-ui/react-dropdown-menu @radix-ui/react-separator @radix-ui/react-label @radix-ui/react-slot class-variance-authority clsx tailwind-merge lucide-react tailwindcss-animate sonner
```

3. Dev / types utilities:

```bash
npm install -D @types/node
```

4. Initialize shadcn/ui and add components (interactive):

```bash
npx shadcn@latest init
npx shadcn@latest add button input textarea select dialog alert-dialog tabs badge card separator label dropdown-menu toast sonner
```

5. Create `.env.local` from `.env.local.example` and set your Supabase keys.

6. Run development server:

```bash
npm run dev
```

What I added here: minimal scaffold of project config files, a starter `src/app` layout, basic Supabase client/server helpers, Redux store provider, and middleware placeholder. Run the commands above to finish installation and to let Next.js generate the full config files if you prefer the official generator.

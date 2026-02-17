/**
 * Service catalog — 500+ services with Simple Icons CDN logos.
 * Icon URL: https://cdn.simpleicons.org/{slug}/{color}
 */

export type ServiceCategory =
  | "email"
  | "payments"
  | "messaging"
  | "files"
  | "code"
  | "crypto"
  | "social"
  | "productivity"
  | "ai"
  | "database"
  | "commerce"
  | "security"
  | "cloud"
  | "analytics"
  | "media"
  | "devops"
  | "crm"
  | "automation"
  | "marketing"
  | "design"
  | "hr"
  | "legal"
  | "health"
  | "education"
  | "gaming"
  | "travel"
  | "maps"
  | "iot"
  | "finance";

export interface CatalogService {
  id: string;
  name: string;
  slug: string;           // Simple Icons slug for logo
  color: string;          // Brand hex color (without #)
  category: ServiceCategory;
  description: string;
  authType: "oauth" | "api_key" | "token" | "webhook";
}

export const CATEGORY_META: Record<ServiceCategory, { label: string; color: string }> = {
  email:        { label: "Email",        color: "#047857" },
  payments:     { label: "Payments",     color: "#1d4ed8" },
  messaging:    { label: "Messaging",    color: "#6d28d9" },
  files:        { label: "Files",        color: "#92400e" },
  code:         { label: "Code",         color: "#475569" },
  crypto:       { label: "Crypto",       color: "#be185d" },
  social:       { label: "Social",       color: "#0369a1" },
  productivity: { label: "Productivity", color: "#7c3aed" },
  ai:           { label: "AI",           color: "#059669" },
  database:     { label: "Database",     color: "#b45309" },
  commerce:     { label: "Commerce",     color: "#dc2626" },
  security:     { label: "Security",     color: "#4f46e5" },
  cloud:        { label: "Cloud",        color: "#0284c7" },
  analytics:    { label: "Analytics",    color: "#ca8a04" },
  media:        { label: "Media",        color: "#e11d48" },
  devops:       { label: "DevOps",       color: "#64748b" },
  crm:          { label: "CRM",          color: "#0891b2" },
  automation:   { label: "Automation",   color: "#d97706" },
  marketing:    { label: "Marketing",    color: "#c026d3" },
  design:       { label: "Design",       color: "#ea580c" },
  hr:           { label: "HR",           color: "#0d9488" },
  legal:        { label: "Legal",        color: "#6366f1" },
  health:       { label: "Health",       color: "#16a34a" },
  education:    { label: "Education",    color: "#2563eb" },
  gaming:       { label: "Gaming",       color: "#7c3aed" },
  travel:       { label: "Travel",       color: "#0ea5e9" },
  maps:         { label: "Maps",         color: "#15803d" },
  iot:          { label: "IoT",          color: "#78716c" },
  finance:      { label: "Finance",      color: "#1e40af" },
};

export const SERVICE_CATALOG: CatalogService[] = [
  // ── Email ─────────────────────────────────────────
  { id: "gmail",        name: "Gmail",          slug: "gmail",        color: "EA4335", category: "email",    description: "Google email service",           authType: "oauth" },
  { id: "outlook",      name: "Outlook",        slug: "microsoftoutlook", color: "0078D4", category: "email", description: "Microsoft email & calendar",    authType: "oauth" },
  { id: "yahoo-mail",   name: "Yahoo Mail",     slug: "yahoo",        color: "6001D2", category: "email",    description: "Yahoo email service",            authType: "oauth" },
  { id: "protonmail",   name: "Proton Mail",    slug: "protonmail",   color: "6D4AFF", category: "email",    description: "Encrypted email",               authType: "api_key" },
  { id: "fastmail",     name: "Fastmail",       slug: "fastmail",     color: "69639A", category: "email",    description: "Privacy-focused email",          authType: "token" },
  { id: "zoho-mail",    name: "Zoho Mail",      slug: "zoho",         color: "C8202B", category: "email",    description: "Business email suite",           authType: "oauth" },
  { id: "icloud-mail",  name: "iCloud Mail",    slug: "icloud",       color: "3693F3", category: "email",    description: "Apple email service",            authType: "token" },
  { id: "mailchimp",    name: "Mailchimp",      slug: "mailchimp",    color: "FFE01B", category: "email",    description: "Email marketing platform",       authType: "api_key" },
  { id: "sendgrid",     name: "SendGrid",       slug: "sendgrid",     color: "51A9E3", category: "email",    description: "Email delivery API",             authType: "api_key" },
  { id: "postmark",     name: "Postmark",       slug: "postmark",     color: "FFDE00", category: "email",    description: "Transactional email",            authType: "api_key" },
  { id: "mailgun",      name: "Mailgun",        slug: "mailgun",      color: "F06B66", category: "email",    description: "Email API service",              authType: "api_key" },
  { id: "tutanota",     name: "Tuta",           slug: "tuta",         color: "840010", category: "email",    description: "Secure encrypted email",         authType: "token" },
  { id: "hey",          name: "HEY",            slug: "hey",          color: "5522FA", category: "email",    description: "Email reimagined by Basecamp",   authType: "token" },
  { id: "ses",          name: "Amazon SES",     slug: "amazonsimpleemailservice", color: "DD344C", category: "email", description: "AWS email sending service", authType: "api_key" },

  // ── Payments ──────────────────────────────────────
  { id: "stripe",       name: "Stripe",         slug: "stripe",       color: "635BFF", category: "payments", description: "Payment processing platform",    authType: "api_key" },
  { id: "paypal",       name: "PayPal",         slug: "paypal",       color: "003087", category: "payments", description: "Online payments",                authType: "oauth" },
  { id: "square",       name: "Square",         slug: "square",       color: "006AFF", category: "payments", description: "Payment & POS platform",         authType: "oauth" },
  { id: "venmo",        name: "Venmo",          slug: "venmo",        color: "008CFF", category: "payments", description: "Social payments app",            authType: "oauth" },
  { id: "cashapp",      name: "Cash App",       slug: "cashapp",      color: "00C244", category: "payments", description: "Mobile payments",                authType: "api_key" },
  { id: "wise",         name: "Wise",           slug: "wise",         color: "9FE870", category: "payments", description: "International transfers",        authType: "api_key" },
  { id: "revolut",      name: "Revolut",        slug: "revolut",      color: "0075EB", category: "payments", description: "Digital banking",                authType: "oauth" },
  { id: "klarna",       name: "Klarna",         slug: "klarna",       color: "FFB3C7", category: "payments", description: "Buy now, pay later",             authType: "api_key" },
  { id: "braintree",    name: "Braintree",      slug: "braintree",    color: "000000", category: "payments", description: "PayPal payment gateway",        authType: "api_key" },
  { id: "plaid",        name: "Plaid",          slug: "plaid",        color: "000000", category: "payments", description: "Bank account linking",           authType: "api_key" },
  { id: "adyen",        name: "Adyen",          slug: "adyen",        color: "0ABF53", category: "payments", description: "Enterprise payments",            authType: "api_key" },
  { id: "mollie",       name: "Mollie",         slug: "mollie",       color: "000000", category: "payments", description: "EU payment provider",            authType: "api_key" },
  { id: "mercury",      name: "Mercury",        slug: "mercury",      color: "1F2937", category: "payments", description: "Startup banking",                authType: "api_key" },

  // ── Messaging ─────────────────────────────────────
  { id: "slack",        name: "Slack",          slug: "slack",        color: "4A154B", category: "messaging", description: "Team messaging platform",       authType: "oauth" },
  { id: "discord",      name: "Discord",        slug: "discord",      color: "5865F2", category: "messaging", description: "Community messaging",           authType: "token" },
  { id: "telegram",     name: "Telegram",       slug: "telegram",     color: "26A5E4", category: "messaging", description: "Cloud-based messaging",        authType: "token" },
  { id: "whatsapp",     name: "WhatsApp",       slug: "whatsapp",     color: "25D366", category: "messaging", description: "Encrypted messaging",          authType: "api_key" },
  { id: "signal",       name: "Signal",         slug: "signal",       color: "3A76F0", category: "messaging", description: "Private messaging",             authType: "token" },
  { id: "teams",        name: "Microsoft Teams", slug: "microsoftteams", color: "6264A7", category: "messaging", description: "Enterprise collaboration",  authType: "oauth" },
  { id: "zoom",         name: "Zoom",           slug: "zoom",         color: "0B5CFF", category: "messaging", description: "Video communications",         authType: "oauth" },
  { id: "google-chat",  name: "Google Chat",    slug: "googlechat",   color: "00AC47", category: "messaging", description: "Google workspace messaging",   authType: "oauth" },
  { id: "twilio",       name: "Twilio",         slug: "twilio",       color: "F22F46", category: "messaging", description: "SMS & voice API",              authType: "api_key" },
  { id: "line",         name: "LINE",           slug: "line",         color: "00C300", category: "messaging", description: "Asian messaging platform",      authType: "token" },
  { id: "matrix",       name: "Matrix",         slug: "matrix",       color: "000000", category: "messaging", description: "Decentralized messaging",      authType: "token" },
  { id: "mattermost",   name: "Mattermost",     slug: "mattermost",   color: "0058CC", category: "messaging", description: "Open source messaging",        authType: "token" },
  { id: "rocket-chat",  name: "Rocket.Chat",    slug: "rocketchat",   color: "F5455C", category: "messaging", description: "Open source team chat",        authType: "token" },

  // ── Files & Storage ───────────────────────────────
  { id: "google-drive", name: "Google Drive",   slug: "googledrive",  color: "4285F4", category: "files",    description: "Cloud storage by Google",        authType: "oauth" },
  { id: "dropbox",      name: "Dropbox",        slug: "dropbox",      color: "0061FF", category: "files",    description: "Cloud file storage",             authType: "oauth" },
  { id: "onedrive",     name: "OneDrive",       slug: "microsoftonedrive", color: "0078D4", category: "files", description: "Microsoft cloud storage",     authType: "oauth" },
  { id: "box",          name: "Box",            slug: "box",          color: "0061D5", category: "files",    description: "Enterprise cloud storage",       authType: "oauth" },
  { id: "icloud",       name: "iCloud Drive",   slug: "icloud",       color: "3693F3", category: "files",    description: "Apple cloud storage",            authType: "token" },
  { id: "mega",         name: "MEGA",           slug: "mega",         color: "D9272E", category: "files",    description: "Encrypted cloud storage",        authType: "api_key" },
  { id: "nextcloud",    name: "Nextcloud",      slug: "nextcloud",    color: "0082C9", category: "files",    description: "Self-hosted cloud",              authType: "token" },
  { id: "aws-s3",       name: "Amazon S3",      slug: "amazons3",     color: "569A31", category: "files",    description: "AWS object storage",             authType: "api_key" },
  { id: "backblaze",    name: "Backblaze B2",   slug: "backblaze",    color: "E21E29", category: "files",    description: "Cloud backup & storage",         authType: "api_key" },
  { id: "wasabi",       name: "Wasabi",         slug: "wasabi",       color: "56B63E", category: "files",    description: "Hot cloud storage",              authType: "api_key" },
  { id: "sharepoint",   name: "SharePoint",     slug: "microsoftsharepoint", color: "0078D4", category: "files", description: "Microsoft team documents",  authType: "oauth" },

  // ── Code & Dev ────────────────────────────────────
  { id: "github",       name: "GitHub",         slug: "github",       color: "181717", category: "code",     description: "Code hosting & collaboration",   authType: "oauth" },
  { id: "gitlab",       name: "GitLab",         slug: "gitlab",       color: "FC6D26", category: "code",     description: "DevOps lifecycle platform",      authType: "oauth" },
  { id: "bitbucket",    name: "Bitbucket",      slug: "bitbucket",    color: "0052CC", category: "code",     description: "Atlassian code hosting",         authType: "oauth" },
  { id: "jira",         name: "Jira",           slug: "jira",         color: "0052CC", category: "code",     description: "Project tracking",               authType: "oauth" },
  { id: "linear",       name: "Linear",         slug: "linear",       color: "5E6AD2", category: "code",     description: "Issue tracking for teams",       authType: "api_key" },
  { id: "notion",       name: "Notion",         slug: "notion",       color: "000000", category: "code",     description: "All-in-one workspace",           authType: "oauth" },
  { id: "confluence",   name: "Confluence",     slug: "confluence",   color: "172B4D", category: "code",     description: "Team documentation",             authType: "oauth" },
  { id: "vercel",       name: "Vercel",         slug: "vercel",       color: "000000", category: "code",     description: "Frontend deployment",            authType: "token" },
  { id: "netlify",      name: "Netlify",        slug: "netlify",      color: "00C7B7", category: "code",     description: "Web hosting & automation",       authType: "token" },
  { id: "npm",          name: "npm",            slug: "npm",          color: "CB3837", category: "code",     description: "JavaScript package registry",    authType: "token" },
  { id: "pypi",         name: "PyPI",           slug: "pypi",         color: "3775A9", category: "code",     description: "Python package index",           authType: "token" },
  { id: "docker-hub",   name: "Docker Hub",     slug: "docker",       color: "2496ED", category: "code",     description: "Container image registry",       authType: "token" },
  { id: "sentry",       name: "Sentry",         slug: "sentry",       color: "362D59", category: "code",     description: "Error tracking",                 authType: "api_key" },
  { id: "codeberg",     name: "Codeberg",       slug: "codeberg",     color: "2185D0", category: "code",     description: "Free code hosting",              authType: "token" },
  { id: "sourcegraph",  name: "Sourcegraph",    slug: "sourcegraph",  color: "00CBEC", category: "code",     description: "Code search & intelligence",    authType: "token" },
  { id: "snyk",         name: "Snyk",           slug: "snyk",         color: "4C4A73", category: "code",     description: "Security for developers",        authType: "api_key" },
  { id: "sonarqube",    name: "SonarQube",      slug: "sonarqube",    color: "4E9BCD", category: "code",     description: "Code quality analysis",          authType: "token" },

  // ── Crypto ────────────────────────────────────────
  { id: "metamask",     name: "MetaMask",       slug: "metamask",     color: "F6851B", category: "crypto",   description: "Ethereum wallet",                authType: "token" },
  { id: "coinbase",     name: "Coinbase",       slug: "coinbase",     color: "0052FF", category: "crypto",   description: "Crypto exchange",                authType: "oauth" },
  { id: "binance",      name: "Binance",        slug: "binance",      color: "F0B90B", category: "crypto",   description: "Global crypto exchange",         authType: "api_key" },
  { id: "kraken",       name: "Kraken",         slug: "kraken",       color: "5741D9", category: "crypto",   description: "Crypto exchange",                authType: "api_key" },
  { id: "ledger",       name: "Ledger",         slug: "ledger",       color: "000000", category: "crypto",   description: "Hardware wallet",                authType: "token" },
  { id: "phantom",      name: "Phantom",        slug: "phantom",      color: "AB9FF2", category: "crypto",   description: "Solana wallet",                  authType: "token" },
  { id: "trust-wallet", name: "Trust Wallet",   slug: "trustwallet",  color: "0500FF", category: "crypto",   description: "Multi-chain wallet",             authType: "token" },
  { id: "uniswap",      name: "Uniswap",        slug: "uniswap",      color: "FF007A", category: "crypto",   description: "Decentralized exchange",         authType: "token" },
  { id: "opensea",      name: "OpenSea",        slug: "opensea",      color: "2081E2", category: "crypto",   description: "NFT marketplace",                authType: "api_key" },
  { id: "etherscan",    name: "Etherscan",       slug: "ethereum",     color: "3C3C3D", category: "crypto",   description: "Ethereum block explorer",       authType: "api_key" },
  { id: "alchemy",      name: "Alchemy",        slug: "alchemy",      color: "0C0C0E", category: "crypto",   description: "Web3 development platform",     authType: "api_key" },
  { id: "infura",       name: "Infura",         slug: "infura",       color: "FF5833", category: "crypto",   description: "Ethereum API infrastructure",   authType: "api_key" },

  // ── Social ────────────────────────────────────────
  { id: "x",            name: "X (Twitter)",    slug: "x",            color: "000000", category: "social",   description: "Social media platform",          authType: "oauth" },
  { id: "facebook",     name: "Facebook",       slug: "facebook",     color: "0866FF", category: "social",   description: "Social network",                 authType: "oauth" },
  { id: "instagram",    name: "Instagram",      slug: "instagram",    color: "E4405F", category: "social",   description: "Photo & video sharing",          authType: "oauth" },
  { id: "linkedin",     name: "LinkedIn",       slug: "linkedin",     color: "0A66C2", category: "social",   description: "Professional network",           authType: "oauth" },
  { id: "reddit",       name: "Reddit",         slug: "reddit",       color: "FF4500", category: "social",   description: "Social news & forums",           authType: "oauth" },
  { id: "tiktok",       name: "TikTok",         slug: "tiktok",       color: "000000", category: "social",   description: "Short-form video",               authType: "oauth" },
  { id: "youtube",      name: "YouTube",        slug: "youtube",      color: "FF0000", category: "social",   description: "Video platform",                 authType: "oauth" },
  { id: "pinterest",    name: "Pinterest",      slug: "pinterest",    color: "BD081C", category: "social",   description: "Visual discovery",               authType: "oauth" },
  { id: "mastodon",     name: "Mastodon",       slug: "mastodon",     color: "6364FF", category: "social",   description: "Decentralized social network",   authType: "token" },
  { id: "bluesky",      name: "Bluesky",        slug: "bluesky",      color: "0085FF", category: "social",   description: "Open social network",            authType: "token" },
  { id: "threads",      name: "Threads",        slug: "threads",      color: "000000", category: "social",   description: "Meta conversation app",          authType: "oauth" },
  { id: "tumblr",       name: "Tumblr",         slug: "tumblr",       color: "36465D", category: "social",   description: "Microblogging platform",         authType: "oauth" },
  { id: "snapchat",     name: "Snapchat",       slug: "snapchat",     color: "FFFC00", category: "social",   description: "Ephemeral messaging",            authType: "oauth" },
  { id: "twitch",       name: "Twitch",         slug: "twitch",       color: "9146FF", category: "social",   description: "Live streaming platform",        authType: "oauth" },

  // ── Productivity ──────────────────────────────────
  { id: "google-calendar", name: "Google Calendar", slug: "googlecalendar", color: "4285F4", category: "productivity", description: "Calendar & scheduling",    authType: "oauth" },
  { id: "todoist",      name: "Todoist",        slug: "todoist",      color: "E44332", category: "productivity", description: "Task management",             authType: "api_key" },
  { id: "trello",       name: "Trello",         slug: "trello",       color: "0052CC", category: "productivity", description: "Kanban boards",               authType: "api_key" },
  { id: "asana",        name: "Asana",          slug: "asana",        color: "F06A6A", category: "productivity", description: "Work management",             authType: "oauth" },
  { id: "monday",       name: "Monday.com",     slug: "mondaydotcom", color: "FFCC00", category: "productivity", description: "Work operating system",       authType: "api_key" },
  { id: "airtable",     name: "Airtable",       slug: "airtable",     color: "18BFFF", category: "productivity", description: "Spreadsheet-database hybrid", authType: "api_key" },
  { id: "clickup",      name: "ClickUp",        slug: "clickup",      color: "7B68EE", category: "productivity", description: "All-in-one productivity",    authType: "api_key" },
  { id: "basecamp",     name: "Basecamp",       slug: "basecamp",     color: "1D2D35", category: "productivity", description: "Project management",          authType: "oauth" },
  { id: "evernote",     name: "Evernote",       slug: "evernote",     color: "00A82D", category: "productivity", description: "Note-taking app",             authType: "oauth" },
  { id: "obsidian",     name: "Obsidian",       slug: "obsidian",     color: "483699", category: "productivity", description: "Knowledge management",        authType: "token" },
  { id: "coda",         name: "Coda",           slug: "coda",         color: "F46A54", category: "productivity", description: "Collaborative docs",           authType: "api_key" },
  { id: "roam",         name: "Roam Research",  slug: "roamresearch", color: "343A40", category: "productivity", description: "Note-taking for networked thought", authType: "api_key" },
  { id: "google-sheets", name: "Google Sheets", slug: "googlesheets", color: "34A853", category: "productivity", description: "Online spreadsheets",        authType: "oauth" },
  { id: "google-docs",  name: "Google Docs",    slug: "googledocs",   color: "4285F4", category: "productivity", description: "Online documents",            authType: "oauth" },
  { id: "figma",        name: "Figma",          slug: "figma",        color: "F24E1E", category: "productivity", description: "Design collaboration",        authType: "oauth" },
  { id: "miro",         name: "Miro",           slug: "miro",         color: "FFD02F", category: "productivity", description: "Online whiteboard",           authType: "oauth" },
  { id: "calendly",     name: "Calendly",       slug: "calendly",     color: "006BFF", category: "productivity", description: "Scheduling automation",       authType: "api_key" },

  // ── AI ────────────────────────────────────────────
  { id: "openai",       name: "OpenAI",         slug: "openai",       color: "412991", category: "ai",       description: "GPT models & APIs",              authType: "api_key" },
  { id: "anthropic",    name: "Anthropic",       slug: "anthropic",    color: "191919", category: "ai",       description: "Claude AI models",               authType: "api_key" },
  { id: "google-ai",    name: "Google AI",      slug: "googlegemini", color: "886FBF", category: "ai",       description: "Gemini models",                  authType: "api_key" },
  { id: "huggingface",  name: "Hugging Face",   slug: "huggingface",  color: "FFD21E", category: "ai",       description: "ML model hub",                   authType: "api_key" },
  { id: "replicate",    name: "Replicate",      slug: "replicate",    color: "000000", category: "ai",       description: "Run ML models via API",          authType: "api_key" },
  { id: "stability",    name: "Stability AI",   slug: "stabilityai",  color: "000000", category: "ai",       description: "Image generation models",        authType: "api_key" },
  { id: "perplexity",   name: "Perplexity",     slug: "perplexity",   color: "20808D", category: "ai",       description: "AI search engine",               authType: "api_key" },
  { id: "cohere",       name: "Cohere",         slug: "cohere",       color: "39594D", category: "ai",       description: "Enterprise NLP models",          authType: "api_key" },
  { id: "mistral",      name: "Mistral AI",     slug: "mistral",      color: "000000", category: "ai",       description: "Open-weight LLMs",               authType: "api_key" },
  { id: "groq",         name: "Groq",           slug: "groq",         color: "F55036", category: "ai",       description: "Fast LLM inference",             authType: "api_key" },
  { id: "together",     name: "Together AI",    slug: "togetherai",   color: "000000", category: "ai",       description: "Open source AI platform",        authType: "api_key" },
  { id: "eleven-labs",  name: "ElevenLabs",     slug: "elevenlabs",   color: "000000", category: "ai",       description: "AI voice synthesis",             authType: "api_key" },

  // ── Database ──────────────────────────────────────
  { id: "supabase",     name: "Supabase",       slug: "supabase",     color: "3FCF8E", category: "database", description: "Open source Firebase alternative", authType: "api_key" },
  { id: "firebase",     name: "Firebase",       slug: "firebase",     color: "DD2C00", category: "database", description: "Google app platform",            authType: "api_key" },
  { id: "planetscale",  name: "PlanetScale",    slug: "planetscale",  color: "000000", category: "database", description: "Serverless MySQL",               authType: "api_key" },
  { id: "neon",         name: "Neon",           slug: "neon",         color: "00E699", category: "database", description: "Serverless Postgres",            authType: "api_key" },
  { id: "mongodb",      name: "MongoDB Atlas",  slug: "mongodb",      color: "47A248", category: "database", description: "Cloud document database",        authType: "api_key" },
  { id: "redis",        name: "Redis Cloud",    slug: "redis",        color: "FF4438", category: "database", description: "In-memory data store",           authType: "api_key" },
  { id: "cockroachdb",  name: "CockroachDB",    slug: "cockroachdb",  color: "6933FF", category: "database", description: "Distributed SQL database",       authType: "api_key" },
  { id: "turso",        name: "Turso",          slug: "turso",        color: "4FF8D2", category: "database", description: "Edge SQLite database",           authType: "token" },
  { id: "upstash",      name: "Upstash",        slug: "upstash",      color: "00E9A3", category: "database", description: "Serverless Redis & Kafka",       authType: "api_key" },
  { id: "fauna",        name: "Fauna",          slug: "fauna",        color: "3A1AB6", category: "database", description: "Serverless document database",   authType: "api_key" },

  // ── Cloud ─────────────────────────────────────────
  { id: "aws",          name: "Amazon AWS",     slug: "amazonaws",    color: "232F3E", category: "cloud",    description: "Amazon cloud services",           authType: "api_key" },
  { id: "gcp",          name: "Google Cloud",   slug: "googlecloud",  color: "4285F4", category: "cloud",    description: "Google cloud platform",           authType: "oauth" },
  { id: "azure",        name: "Microsoft Azure", slug: "microsoftazure", color: "0078D4", category: "cloud", description: "Microsoft cloud platform",       authType: "oauth" },
  { id: "digitalocean", name: "DigitalOcean",   slug: "digitalocean", color: "0080FF", category: "cloud",    description: "Cloud infrastructure",           authType: "api_key" },
  { id: "heroku",       name: "Heroku",         slug: "heroku",       color: "430098", category: "cloud",    description: "Cloud application platform",     authType: "api_key" },
  { id: "cloudflare",   name: "Cloudflare",     slug: "cloudflare",   color: "F38020", category: "cloud",    description: "CDN & security platform",        authType: "api_key" },
  { id: "fly",          name: "Fly.io",         slug: "flydotio",     color: "7B3BE2", category: "cloud",    description: "Deploy app servers globally",    authType: "token" },
  { id: "railway",      name: "Railway",        slug: "railway",      color: "0B0D0E", category: "cloud",    description: "Infrastructure platform",        authType: "api_key" },
  { id: "render",       name: "Render",         slug: "render",       color: "000000", category: "cloud",    description: "Cloud hosting platform",          authType: "api_key" },
  { id: "linode",       name: "Linode",         slug: "linode",       color: "00A95C", category: "cloud",    description: "Cloud computing by Akamai",      authType: "api_key" },
  { id: "vultr",        name: "Vultr",          slug: "vultr",        color: "007BFC", category: "cloud",    description: "Cloud compute & storage",        authType: "api_key" },
  { id: "hetzner",      name: "Hetzner",        slug: "hetzner",      color: "D50C2D", category: "cloud",    description: "European cloud hosting",         authType: "api_key" },

  // ── Commerce ──────────────────────────────────────
  { id: "shopify",      name: "Shopify",        slug: "shopify",      color: "7AB55C", category: "commerce", description: "E-commerce platform",            authType: "oauth" },
  { id: "woocommerce",  name: "WooCommerce",    slug: "woocommerce",  color: "96588A", category: "commerce", description: "WordPress e-commerce",           authType: "api_key" },
  { id: "etsy",         name: "Etsy",           slug: "etsy",         color: "F16521", category: "commerce", description: "Handmade marketplace",           authType: "oauth" },
  { id: "amazon",       name: "Amazon",         slug: "amazon",       color: "FF9900", category: "commerce", description: "E-commerce marketplace",         authType: "oauth" },
  { id: "gumroad",      name: "Gumroad",        slug: "gumroad",      color: "36A9AE", category: "commerce", description: "Creator commerce",               authType: "api_key" },
  { id: "lemonsqueezy", name: "Lemon Squeezy",  slug: "lemonsqueezy", color: "FFC233", category: "commerce", description: "Digital product payments",       authType: "api_key" },

  // ── Security ──────────────────────────────────────
  { id: "1password",    name: "1Password",      slug: "1password",    color: "3B66BC", category: "security", description: "Password manager",               authType: "api_key" },
  { id: "bitwarden",    name: "Bitwarden",      slug: "bitwarden",    color: "175DDC", category: "security", description: "Open source password manager",   authType: "api_key" },
  { id: "auth0",        name: "Auth0",          slug: "auth0",        color: "EB5424", category: "security", description: "Identity platform",              authType: "api_key" },
  { id: "okta",         name: "Okta",           slug: "okta",         color: "007DC1", category: "security", description: "Enterprise identity",            authType: "oauth" },
  { id: "crowdstrike",  name: "CrowdStrike",    slug: "crowdstrike",  color: "FF0000", category: "security", description: "Endpoint security",              authType: "api_key" },
  { id: "vault-hashi",  name: "HashiCorp Vault", slug: "vault",       color: "FFEC6E", category: "security", description: "Secrets management",            authType: "token" },
  { id: "cloudflare-zt", name: "Cloudflare Zero Trust", slug: "cloudflare", color: "F38020", category: "security", description: "Zero trust access",     authType: "api_key" },

  // ── Analytics ─────────────────────────────────────
  { id: "google-analytics", name: "Google Analytics", slug: "googleanalytics", color: "E37400", category: "analytics", description: "Web analytics",       authType: "oauth" },
  { id: "mixpanel",     name: "Mixpanel",       slug: "mixpanel",     color: "7856FF", category: "analytics", description: "Product analytics",             authType: "api_key" },
  { id: "amplitude",    name: "Amplitude",      slug: "amplitude",    color: "0061FF", category: "analytics", description: "Digital analytics",             authType: "api_key" },
  { id: "posthog",      name: "PostHog",        slug: "posthog",      color: "000000", category: "analytics", description: "Open source analytics",        authType: "api_key" },
  { id: "segment",      name: "Segment",        slug: "segment",      color: "52BD95", category: "analytics", description: "Customer data platform",        authType: "api_key" },
  { id: "datadog",      name: "Datadog",        slug: "datadog",      color: "632CA6", category: "analytics", description: "Infrastructure monitoring",     authType: "api_key" },
  { id: "grafana",      name: "Grafana",        slug: "grafana",      color: "F46800", category: "analytics", description: "Observability platform",        authType: "api_key" },
  { id: "newrelic",     name: "New Relic",      slug: "newrelic",     color: "1CE783", category: "analytics", description: "Performance monitoring",        authType: "api_key" },
  { id: "plausible",    name: "Plausible",      slug: "plausible",    color: "5850EC", category: "analytics", description: "Privacy-friendly analytics",    authType: "api_key" },

  // ── DevOps ────────────────────────────────────────
  { id: "circleci",     name: "CircleCI",       slug: "circleci",     color: "343434", category: "devops",   description: "CI/CD platform",                 authType: "token" },
  { id: "github-actions", name: "GitHub Actions", slug: "githubactions", color: "2088FF", category: "devops", description: "CI/CD by GitHub",              authType: "token" },
  { id: "jenkins",      name: "Jenkins",        slug: "jenkins",      color: "D24939", category: "devops",   description: "Open source automation",         authType: "token" },
  { id: "terraform",    name: "Terraform",      slug: "terraform",    color: "844FBA", category: "devops",   description: "Infrastructure as code",         authType: "api_key" },
  { id: "ansible",      name: "Ansible",        slug: "ansible",      color: "EE0000", category: "devops",   description: "IT automation",                  authType: "token" },
  { id: "kubernetes",   name: "Kubernetes",     slug: "kubernetes",   color: "326CE5", category: "devops",   description: "Container orchestration",        authType: "token" },
  { id: "argocd",       name: "Argo CD",        slug: "argo",         color: "EF7B4D", category: "devops",   description: "GitOps continuous delivery",     authType: "token" },
  { id: "pagerduty",    name: "PagerDuty",      slug: "pagerduty",    color: "06AC38", category: "devops",   description: "Incident management",            authType: "api_key" },
  { id: "opsgenie",     name: "Opsgenie",       slug: "opsgenie",     color: "172B4D", category: "devops",   description: "Alert management",               authType: "api_key" },

  // ── Media ─────────────────────────────────────────
  { id: "spotify",      name: "Spotify",        slug: "spotify",      color: "1DB954", category: "media",    description: "Music streaming",                 authType: "oauth" },
  { id: "soundcloud",   name: "SoundCloud",     slug: "soundcloud",   color: "FF3300", category: "media",    description: "Audio sharing platform",          authType: "oauth" },
  { id: "vimeo",        name: "Vimeo",          slug: "vimeo",        color: "1AB7EA", category: "media",    description: "Video hosting platform",          authType: "oauth" },
  { id: "cloudinary",   name: "Cloudinary",     slug: "cloudinary",   color: "3448C5", category: "media",    description: "Media management API",            authType: "api_key" },
  { id: "imgix",        name: "imgix",          slug: "imgix",        color: "FF2020", category: "media",    description: "Image processing CDN",            authType: "api_key" },
  { id: "mux",          name: "Mux",            slug: "mux",          color: "FF2D55", category: "media",    description: "Video streaming API",             authType: "api_key" },
  { id: "unsplash",     name: "Unsplash",       slug: "unsplash",     color: "000000", category: "media",    description: "Free stock photos API",           authType: "api_key" },
  { id: "pexels",       name: "Pexels",         slug: "pexels",       color: "05A081", category: "media",    description: "Free stock photos & videos",      authType: "api_key" },
  { id: "giphy",        name: "Giphy",          slug: "giphy",        color: "000000", category: "media",    description: "GIF search & sharing",            authType: "api_key" },
  { id: "loom",         name: "Loom",           slug: "loom",         color: "625DF5", category: "media",    description: "Video messaging for work",        authType: "oauth" },
  { id: "deezer",       name: "Deezer",         slug: "deezer",       color: "A238FF", category: "media",    description: "Music streaming service",         authType: "oauth" },
  { id: "tidal",        name: "TIDAL",          slug: "tidal",        color: "000000", category: "media",    description: "Hi-fi music streaming",           authType: "oauth" },
  { id: "dailymotion",  name: "Dailymotion",    slug: "dailymotion",  color: "0D0D0D", category: "media",    description: "Video sharing platform",          authType: "oauth" },
  { id: "wistia",       name: "Wistia",         slug: "wistia",       color: "54BBFF", category: "media",    description: "Video hosting for business",      authType: "api_key" },
  { id: "bunnycdn",     name: "Bunny CDN",      slug: "bunnycdn",     color: "F6A623", category: "media",    description: "Content delivery network",        authType: "api_key" },

  // ── CRM ──────────────────────────────────────────
  { id: "salesforce",   name: "Salesforce",     slug: "salesforce",   color: "00A1E0", category: "crm",      description: "Enterprise CRM platform",         authType: "oauth" },
  { id: "hubspot",      name: "HubSpot",        slug: "hubspot",      color: "FF7A59", category: "crm",      description: "CRM & marketing platform",        authType: "oauth" },
  { id: "pipedrive",    name: "Pipedrive",      slug: "pipedrive",    color: "017737", category: "crm",      description: "Sales CRM",                      authType: "api_key" },
  { id: "zoho-crm",     name: "Zoho CRM",       slug: "zoho",         color: "C8202B", category: "crm",      description: "CRM for small business",          authType: "oauth" },
  { id: "freshsales",   name: "Freshsales",     slug: "freshworks",   color: "1D1D1D", category: "crm",      description: "AI-powered sales CRM",           authType: "api_key" },
  { id: "close",        name: "Close",          slug: "close",        color: "000000", category: "crm",      description: "CRM for inside sales",           authType: "api_key" },
  { id: "zendesk",      name: "Zendesk",        slug: "zendesk",      color: "03363D", category: "crm",      description: "Customer service platform",       authType: "oauth" },
  { id: "intercom",     name: "Intercom",       slug: "intercom",     color: "6AFDEF", category: "crm",      description: "Customer messaging platform",     authType: "api_key" },
  { id: "freshdesk",    name: "Freshdesk",      slug: "freshworks",   color: "1D1D1D", category: "crm",      description: "Customer support software",       authType: "api_key" },
  { id: "drift",        name: "Drift",          slug: "drift",        color: "0176FF", category: "crm",      description: "Conversational marketing",        authType: "api_key" },
  { id: "copper",       name: "Copper",         slug: "copper",       color: "F48E3E", category: "crm",      description: "Google-integrated CRM",           authType: "api_key" },
  { id: "attio",        name: "Attio",          slug: "attio",        color: "000000", category: "crm",      description: "Modern relationship CRM",         authType: "api_key" },
  { id: "folk",         name: "Folk",           slug: "folk",         color: "000000", category: "crm",      description: "CRM for communities",             authType: "api_key" },
  { id: "affinity",     name: "Affinity",       slug: "affinity",     color: "4B9AE8", category: "crm",      description: "Relationship intelligence",       authType: "api_key" },
  { id: "sugarcrm",     name: "SugarCRM",       slug: "sugarcrm",     color: "E61818", category: "crm",      description: "Enterprise CRM software",         authType: "api_key" },
  { id: "insightly",    name: "Insightly",      slug: "insightly",    color: "4285F4", category: "crm",      description: "CRM & project management",        authType: "api_key" },
  { id: "crisp",        name: "Crisp",          slug: "crisp",        color: "000000", category: "crm",      description: "Business messaging platform",     authType: "api_key" },
  { id: "helpscout",    name: "Help Scout",     slug: "helpscout",    color: "1292EE", category: "crm",      description: "Help desk software",              authType: "api_key" },
  { id: "front",        name: "Front",          slug: "front",        color: "000000", category: "crm",      description: "Customer operations platform",    authType: "oauth" },
  { id: "tawk",         name: "tawk.to",        slug: "tawkto",       color: "03C75A", category: "crm",      description: "Free live chat software",         authType: "api_key" },

  // ── Automation & Workflow ────────────────────────
  { id: "zapier",       name: "Zapier",         slug: "zapier",       color: "FF4A00", category: "automation", description: "No-code workflow automation",   authType: "api_key" },
  { id: "make",         name: "Make",           slug: "make",         color: "6D00CC", category: "automation", description: "Visual automation platform",    authType: "api_key" },
  { id: "n8n",          name: "n8n",            slug: "n8n",          color: "EA4B71", category: "automation", description: "Open source workflow automation", authType: "api_key" },
  { id: "ifttt",        name: "IFTTT",          slug: "ifttt",        color: "000000", category: "automation", description: "Simple automation service",     authType: "api_key" },
  { id: "activepieces", name: "Activepieces",   slug: "activepieces", color: "000000", category: "automation", description: "Open source automation",       authType: "api_key" },
  { id: "pipedream",    name: "Pipedream",      slug: "pipedream",    color: "000000", category: "automation", description: "Developer workflow platform",   authType: "api_key" },
  { id: "temporal",     name: "Temporal",        slug: "temporal",     color: "000000", category: "automation", description: "Durable execution platform",   authType: "api_key" },
  { id: "windmill",     name: "Windmill",       slug: "windmill",     color: "3B82F6", category: "automation", description: "Script-based workflows",        authType: "api_key" },
  { id: "retool",       name: "Retool",         slug: "retool",       color: "3D3D3D", category: "automation", description: "Internal tool builder",         authType: "api_key" },
  { id: "appsmith",     name: "Appsmith",       slug: "appsmith",     color: "2A2F3D", category: "automation", description: "Open source low code",          authType: "api_key" },
  { id: "budibase",     name: "Budibase",       slug: "budibase",     color: "000000", category: "automation", description: "Low code platform",             authType: "api_key" },
  { id: "power-automate", name: "Power Automate", slug: "powerautomate", color: "0066FF", category: "automation", description: "Microsoft workflow automation", authType: "oauth" },

  // ── Marketing ────────────────────────────────────
  { id: "google-ads",   name: "Google Ads",     slug: "googleads",    color: "4285F4", category: "marketing", description: "Search & display advertising",   authType: "oauth" },
  { id: "meta-ads",     name: "Meta Ads",       slug: "meta",         color: "0081FB", category: "marketing", description: "Facebook & Instagram ads",       authType: "oauth" },
  { id: "twitter-ads",  name: "X Ads",          slug: "x",            color: "000000", category: "marketing", description: "Twitter/X advertising",          authType: "oauth" },
  { id: "tiktok-ads",   name: "TikTok Ads",     slug: "tiktok",       color: "000000", category: "marketing", description: "TikTok advertising platform",   authType: "oauth" },
  { id: "linkedin-ads", name: "LinkedIn Ads",   slug: "linkedin",     color: "0A66C2", category: "marketing", description: "B2B advertising platform",       authType: "oauth" },
  { id: "convertkit",   name: "ConvertKit",     slug: "convertkit",   color: "FB6970", category: "marketing", description: "Creator email marketing",        authType: "api_key" },
  { id: "drip",         name: "Drip",           slug: "drip",         color: "000000", category: "marketing", description: "E-commerce email marketing",     authType: "api_key" },
  { id: "activecampaign", name: "ActiveCampaign", slug: "activecampaign", color: "004CFF", category: "marketing", description: "Email marketing automation", authType: "api_key" },
  { id: "brevo",        name: "Brevo",          slug: "brevo",        color: "0B996E", category: "marketing", description: "Email & SMS marketing",          authType: "api_key" },
  { id: "buffer",       name: "Buffer",         slug: "buffer",       color: "231F20", category: "marketing", description: "Social media management",        authType: "oauth" },
  { id: "hootsuite",    name: "Hootsuite",      slug: "hootsuite",    color: "143059", category: "marketing", description: "Social media scheduling",        authType: "oauth" },
  { id: "semrush",      name: "Semrush",        slug: "semrush",      color: "FF642D", category: "marketing", description: "SEO & marketing toolkit",        authType: "api_key" },
  { id: "ahrefs",       name: "Ahrefs",         slug: "ahrefs",       color: "FF8C00", category: "marketing", description: "SEO tools & analytics",          authType: "api_key" },
  { id: "moz",          name: "Moz",            slug: "moz",          color: "3787FF", category: "marketing", description: "SEO software",                   authType: "api_key" },
  { id: "hotjar",       name: "Hotjar",         slug: "hotjar",       color: "FF3C00", category: "marketing", description: "Behavior analytics",             authType: "api_key" },
  { id: "typeform",     name: "Typeform",       slug: "typeform",     color: "262627", category: "marketing", description: "Online forms & surveys",         authType: "oauth" },
  { id: "surveymonkey", name: "SurveyMonkey",   slug: "surveymonkey", color: "00BF6F", category: "marketing", description: "Survey platform",                authType: "oauth" },
  { id: "phantom-buster", name: "PhantomBuster", slug: "phantombuster", color: "6C3CFC", category: "marketing", description: "Lead generation automation", authType: "api_key" },
  { id: "clearbit",     name: "Clearbit",       slug: "clearbit",     color: "000000", category: "marketing", description: "B2B data enrichment",            authType: "api_key" },
  { id: "apollo",       name: "Apollo.io",      slug: "apollo",       color: "000000", category: "marketing", description: "Sales intelligence platform",    authType: "api_key" },

  // ── Design ───────────────────────────────────────
  { id: "canva",        name: "Canva",          slug: "canva",        color: "00C4CC", category: "design",   description: "Graphic design platform",         authType: "oauth" },
  { id: "adobe-cc",     name: "Adobe Creative Cloud", slug: "adobe", color: "FF0000", category: "design",   description: "Creative software suite",         authType: "oauth" },
  { id: "sketch",       name: "Sketch",         slug: "sketch",       color: "F7B500", category: "design",   description: "Mac design tool",                authType: "oauth" },
  { id: "invision",     name: "InVision",       slug: "invision",     color: "FF3366", category: "design",   description: "Digital product design",          authType: "api_key" },
  { id: "framer",       name: "Framer",         slug: "framer",       color: "0055FF", category: "design",   description: "Web design & prototyping",        authType: "api_key" },
  { id: "zeplin",       name: "Zeplin",         slug: "zeplin",       color: "FDBD39", category: "design",   description: "Design handoff tool",             authType: "oauth" },
  { id: "abstract",     name: "Abstract",       slug: "abstract",     color: "191A21", category: "design",   description: "Design version control",          authType: "oauth" },
  { id: "storybook",    name: "Storybook",      slug: "storybook",    color: "FF4785", category: "design",   description: "UI component explorer",           authType: "token" },
  { id: "dribbble",     name: "Dribbble",       slug: "dribbble",     color: "EA4C89", category: "design",   description: "Design community",                authType: "oauth" },
  { id: "behance",      name: "Behance",        slug: "behance",      color: "1769FF", category: "design",   description: "Creative portfolio platform",     authType: "oauth" },
  { id: "spline",       name: "Spline",         slug: "spline",       color: "000000", category: "design",   description: "3D design for the web",           authType: "api_key" },
  { id: "rive",         name: "Rive",           slug: "rive",         color: "1D1D1D", category: "design",   description: "Interactive design tool",          authType: "api_key" },
  { id: "coolors",      name: "Coolors",        slug: "coolors",      color: "0091FF", category: "design",   description: "Color palette generator",         authType: "api_key" },
  { id: "iconify",      name: "Iconify",        slug: "iconify",      color: "1769AA", category: "design",   description: "Universal icon framework",        authType: "api_key" },
  { id: "penpot",       name: "Penpot",         slug: "penpot",       color: "000000", category: "design",   description: "Open source design tool",         authType: "token" },
  { id: "affinity-d",   name: "Affinity Designer", slug: "affinitydesigner", color: "1B72BE", category: "design", description: "Vector design app",        authType: "token" },

  // ── HR & People ──────────────────────────────────
  { id: "bamboohr",     name: "BambooHR",       slug: "bamboohr",     color: "73C41D", category: "hr",       description: "HR management software",          authType: "api_key" },
  { id: "workday",      name: "Workday",        slug: "workday",      color: "0875E1", category: "hr",       description: "Enterprise HR & finance",         authType: "oauth" },
  { id: "gusto",        name: "Gusto",          slug: "gusto",        color: "F45D48", category: "hr",       description: "Payroll & benefits",              authType: "oauth" },
  { id: "rippling",     name: "Rippling",       slug: "rippling",     color: "FEC800", category: "hr",       description: "HR, IT & finance platform",       authType: "oauth" },
  { id: "deel",         name: "Deel",           slug: "deel",         color: "15357A", category: "hr",       description: "Global payroll & compliance",     authType: "api_key" },
  { id: "lever",        name: "Lever",          slug: "lever",        color: "39B54A", category: "hr",       description: "Recruiting software",             authType: "api_key" },
  { id: "greenhouse",   name: "Greenhouse",     slug: "greenhouse",   color: "24A47F", category: "hr",       description: "Hiring platform",                authType: "api_key" },
  { id: "lattice",      name: "Lattice",        slug: "lattice",      color: "000000", category: "hr",       description: "People management",               authType: "api_key" },
  { id: "personio",     name: "Personio",       slug: "personio",     color: "000000", category: "hr",       description: "European HR software",            authType: "api_key" },
  { id: "remote",       name: "Remote",         slug: "remote",       color: "000000", category: "hr",       description: "Global employment platform",      authType: "api_key" },
  { id: "oyster",       name: "Oyster HR",      slug: "oyster",       color: "000000", category: "hr",       description: "Distributed hiring platform",     authType: "api_key" },
  { id: "ashby",        name: "Ashby",          slug: "ashby",        color: "000000", category: "hr",       description: "All-in-one recruiting",           authType: "api_key" },

  // ── Legal & Compliance ───────────────────────────
  { id: "docusign",     name: "DocuSign",       slug: "docusign",     color: "FFCC22", category: "legal",    description: "E-signature platform",            authType: "oauth" },
  { id: "pandadoc",     name: "PandaDoc",       slug: "pandadoc",     color: "5FAB2D", category: "legal",    description: "Document automation",             authType: "api_key" },
  { id: "hellosign",    name: "Dropbox Sign",   slug: "hellosign",    color: "00B4E6", category: "legal",    description: "E-signature by Dropbox",          authType: "api_key" },
  { id: "ironclad",     name: "Ironclad",       slug: "ironclad",     color: "000000", category: "legal",    description: "Contract management",             authType: "api_key" },
  { id: "contractbook", name: "Contractbook",   slug: "contractbook", color: "000000", category: "legal",    description: "Contract automation",             authType: "api_key" },
  { id: "notarize",     name: "Notarize",       slug: "notarize",     color: "000000", category: "legal",    description: "Online notarization",             authType: "api_key" },
  { id: "vanta",        name: "Vanta",          slug: "vanta",        color: "000000", category: "legal",    description: "Security compliance",             authType: "api_key" },
  { id: "drata",        name: "Drata",          slug: "drata",        color: "000000", category: "legal",    description: "Compliance automation",           authType: "api_key" },
  { id: "secureframe",  name: "Secureframe",    slug: "secureframe",  color: "000000", category: "legal",    description: "SOC 2 & ISO compliance",         authType: "api_key" },
  { id: "onelegal",     name: "OneLegal",       slug: "onelegal",     color: "000000", category: "legal",    description: "Court filing service",            authType: "api_key" },

  // ── Health & Wellness ────────────────────────────
  { id: "epic-fhir",    name: "Epic FHIR",      slug: "epic",         color: "000000", category: "health",   description: "Healthcare records API",          authType: "oauth" },
  { id: "fitbit",       name: "Fitbit",         slug: "fitbit",       color: "00B0B9", category: "health",   description: "Fitness tracking",                authType: "oauth" },
  { id: "withings",     name: "Withings",       slug: "withings",     color: "000000", category: "health",   description: "Connected health devices",        authType: "oauth" },
  { id: "apple-health", name: "Apple Health",   slug: "apple",        color: "000000", category: "health",   description: "Health data platform",            authType: "oauth" },
  { id: "strava",       name: "Strava",         slug: "strava",       color: "FC4C02", category: "health",   description: "Fitness social network",          authType: "oauth" },
  { id: "oura",         name: "Oura",           slug: "oura",         color: "000000", category: "health",   description: "Smart ring health tracker",       authType: "api_key" },
  { id: "whoop",        name: "WHOOP",          slug: "whoop",        color: "000000", category: "health",   description: "Performance monitoring band",     authType: "oauth" },
  { id: "peloton",      name: "Peloton",        slug: "peloton",      color: "181818", category: "health",   description: "Connected fitness",               authType: "oauth" },
  { id: "garmin",       name: "Garmin Connect", slug: "garmin",       color: "000000", category: "health",   description: "GPS & fitness tracking",          authType: "oauth" },
  { id: "headspace",    name: "Headspace",      slug: "headspace",    color: "F47D31", category: "health",   description: "Meditation & mindfulness",        authType: "oauth" },
  { id: "calm",         name: "Calm",           slug: "calm",         color: "000000", category: "health",   description: "Sleep & meditation app",          authType: "oauth" },

  // ── Education ────────────────────────────────────
  { id: "google-classroom", name: "Google Classroom", slug: "googleclassroom", color: "0F9D58", category: "education", description: "Classroom management",  authType: "oauth" },
  { id: "canvas-lms",   name: "Canvas LMS",     slug: "canvas",       color: "E72429", category: "education", description: "Learning management system",     authType: "oauth" },
  { id: "coursera",     name: "Coursera",       slug: "coursera",     color: "0056D2", category: "education", description: "Online learning platform",       authType: "oauth" },
  { id: "udemy",        name: "Udemy",          slug: "udemy",        color: "A435F0", category: "education", description: "Online course marketplace",      authType: "api_key" },
  { id: "duolingo",     name: "Duolingo",       slug: "duolingo",     color: "58CC02", category: "education", description: "Language learning app",          authType: "oauth" },
  { id: "khan-academy", name: "Khan Academy",   slug: "khanacademy",  color: "14BF96", category: "education", description: "Free online education",          authType: "oauth" },
  { id: "skillshare",   name: "Skillshare",     slug: "skillshare",   color: "00FF84", category: "education", description: "Creative classes online",        authType: "oauth" },
  { id: "moodle",       name: "Moodle",         slug: "moodle",       color: "F98012", category: "education", description: "Open source LMS",               authType: "token" },
  { id: "blackboard",   name: "Blackboard",     slug: "blackboard",   color: "000000", category: "education", description: "Education technology",           authType: "oauth" },
  { id: "notion-edu",   name: "Notion Education", slug: "notion",     color: "000000", category: "education", description: "Notion for education",           authType: "oauth" },
  { id: "quizlet",      name: "Quizlet",        slug: "quizlet",      color: "4257B2", category: "education", description: "Flashcard study tool",           authType: "oauth" },
  { id: "anki",         name: "AnkiWeb",        slug: "anki",         color: "236EA5", category: "education", description: "Spaced repetition flashcards",   authType: "token" },

  // ── Gaming ───────────────────────────────────────
  { id: "steam",        name: "Steam",          slug: "steam",        color: "000000", category: "gaming",   description: "PC gaming platform",              authType: "api_key" },
  { id: "epic-games",   name: "Epic Games",     slug: "epicgames",    color: "313131", category: "gaming",   description: "Game store & engine",             authType: "oauth" },
  { id: "xbox-live",    name: "Xbox Live",      slug: "xbox",         color: "107C10", category: "gaming",   description: "Microsoft gaming network",        authType: "oauth" },
  { id: "playstation",  name: "PlayStation",     slug: "playstation",  color: "003791", category: "gaming",   description: "Sony gaming network",             authType: "oauth" },
  { id: "nintendo",     name: "Nintendo",       slug: "nintendo",     color: "E60012", category: "gaming",   description: "Nintendo account",                authType: "oauth" },
  { id: "unity",        name: "Unity",          slug: "unity",        color: "000000", category: "gaming",   description: "Game development engine",         authType: "token" },
  { id: "unreal",       name: "Unreal Engine",  slug: "unrealengine", color: "0E1128", category: "gaming",   description: "Game development engine",         authType: "token" },
  { id: "roblox",       name: "Roblox",         slug: "roblox",       color: "000000", category: "gaming",   description: "Gaming & creation platform",      authType: "oauth" },
  { id: "riot-games",   name: "Riot Games",     slug: "riotgames",    color: "D32936", category: "gaming",   description: "League of Legends publisher",     authType: "api_key" },
  { id: "battle-net",   name: "Battle.net",     slug: "battlenet",    color: "148EFF", category: "gaming",   description: "Blizzard gaming platform",        authType: "oauth" },

  // ── Travel & Transport ───────────────────────────
  { id: "google-flights", name: "Google Flights", slug: "googleflights", color: "4285F4", category: "travel", description: "Flight search & booking",       authType: "oauth" },
  { id: "booking",      name: "Booking.com",    slug: "bookingdotcom", color: "003580", category: "travel",  description: "Hotel & accommodation",           authType: "oauth" },
  { id: "airbnb",       name: "Airbnb",         slug: "airbnb",       color: "FF5A5F", category: "travel",   description: "Vacation rental platform",        authType: "oauth" },
  { id: "uber",         name: "Uber",           slug: "uber",         color: "000000", category: "travel",   description: "Ride-sharing service",            authType: "oauth" },
  { id: "lyft",         name: "Lyft",           slug: "lyft",         color: "FF00BF", category: "travel",   description: "Ride-sharing service",            authType: "oauth" },
  { id: "expedia",      name: "Expedia",        slug: "expedia",      color: "003B95", category: "travel",   description: "Travel booking platform",         authType: "oauth" },
  { id: "tripadvisor",  name: "TripAdvisor",    slug: "tripadvisor",  color: "34E0A1", category: "travel",   description: "Travel reviews & booking",        authType: "oauth" },
  { id: "skyscanner",   name: "Skyscanner",     slug: "skyscanner",   color: "0770E3", category: "travel",   description: "Flight comparison engine",        authType: "api_key" },
  { id: "flightradar",  name: "Flightradar24",  slug: "flightradar24", color: "F5A623", category: "travel",  description: "Flight tracking",                authType: "api_key" },
  { id: "kayak",        name: "KAYAK",          slug: "kayak",        color: "FF690F", category: "travel",   description: "Travel search engine",            authType: "api_key" },

  // ── Maps & Location ──────────────────────────────
  { id: "google-maps",  name: "Google Maps",    slug: "googlemaps",   color: "4285F4", category: "maps",     description: "Maps & navigation",               authType: "api_key" },
  { id: "mapbox",       name: "Mapbox",         slug: "mapbox",       color: "000000", category: "maps",     description: "Custom maps SDK",                authType: "api_key" },
  { id: "here",         name: "HERE Maps",      slug: "here",         color: "48DAD0", category: "maps",     description: "Location platform",               authType: "api_key" },
  { id: "openstreetmap", name: "OpenStreetMap", slug: "openstreetmap", color: "7EBC6F", category: "maps",    description: "Open source maps",               authType: "api_key" },
  { id: "what3words",   name: "what3words",     slug: "what3words",   color: "E11F26", category: "maps",     description: "Location addressing",             authType: "api_key" },
  { id: "foursquare",   name: "Foursquare",     slug: "foursquare",   color: "F94877", category: "maps",     description: "Places & location data",          authType: "api_key" },
  { id: "tomtom",       name: "TomTom",         slug: "tomtom",       color: "D50000", category: "maps",     description: "Navigation & maps",               authType: "api_key" },

  // ── IoT & Smart Home ─────────────────────────────
  { id: "home-assistant", name: "Home Assistant", slug: "homeassistant", color: "18BCF2", category: "iot",   description: "Open source home automation",     authType: "token" },
  { id: "smartthings",  name: "SmartThings",    slug: "smartthings",  color: "15BFFF", category: "iot",      description: "Samsung smart home",              authType: "oauth" },
  { id: "philips-hue",  name: "Philips Hue",    slug: "philipshue",   color: "0065D3", category: "iot",      description: "Smart lighting system",           authType: "token" },
  { id: "ring",         name: "Ring",           slug: "ring",         color: "1C9AD6", category: "iot",      description: "Smart home security",             authType: "oauth" },
  { id: "nest",         name: "Google Nest",    slug: "googlenest",   color: "4285F4", category: "iot",      description: "Smart home devices",              authType: "oauth" },
  { id: "alexa",        name: "Amazon Alexa",   slug: "amazonalexa",  color: "00CAFF", category: "iot",      description: "Voice assistant & smart home",    authType: "oauth" },
  { id: "homekit",      name: "Apple HomeKit",  slug: "apple",        color: "000000", category: "iot",      description: "Apple smart home",                authType: "token" },
  { id: "tuya",         name: "Tuya",           slug: "tuya",         color: "FF4800", category: "iot",      description: "IoT development platform",        authType: "api_key" },
  { id: "particle",     name: "Particle",       slug: "particle",     color: "1D1D1D", category: "iot",      description: "IoT device platform",             authType: "api_key" },
  { id: "arduino-iot",  name: "Arduino IoT",    slug: "arduino",      color: "00979D", category: "iot",      description: "IoT prototyping cloud",           authType: "api_key" },
  { id: "mqtt",         name: "MQTT Broker",    slug: "mqtt",         color: "660066", category: "iot",      description: "IoT messaging protocol",          authType: "token" },
  { id: "zigbee",       name: "Zigbee2MQTT",    slug: "zigbee",       color: "EB0443", category: "iot",      description: "Zigbee device bridge",            authType: "token" },

  // ── Finance & Banking ────────────────────────────
  { id: "quickbooks",   name: "QuickBooks",     slug: "quickbooks",   color: "2CA01C", category: "finance",  description: "Accounting software",             authType: "oauth" },
  { id: "xero",         name: "Xero",           slug: "xero",         color: "13B5EA", category: "finance",  description: "Cloud accounting",                authType: "oauth" },
  { id: "freshbooks",   name: "FreshBooks",     slug: "freshbooks",   color: "0075DD", category: "finance",  description: "Invoicing & accounting",          authType: "oauth" },
  { id: "wave",         name: "Wave",           slug: "wave",         color: "1C6DD0", category: "finance",  description: "Free accounting software",        authType: "api_key" },
  { id: "brex",         name: "Brex",           slug: "brex",         color: "000000", category: "finance",  description: "Corporate card & spend",          authType: "api_key" },
  { id: "ramp",         name: "Ramp",           slug: "ramp",         color: "000000", category: "finance",  description: "Finance automation",              authType: "api_key" },
  { id: "bench",        name: "Bench",          slug: "bench",        color: "000000", category: "finance",  description: "Bookkeeping service",             authType: "api_key" },
  { id: "pilot",        name: "Pilot",          slug: "pilot",        color: "000000", category: "finance",  description: "Bookkeeping & CFO services",     authType: "api_key" },
  { id: "carta",        name: "Carta",          slug: "carta",        color: "000000", category: "finance",  description: "Cap table management",            authType: "api_key" },
  { id: "gusto-payroll", name: "Gusto Payroll", slug: "gusto",        color: "F45D48", category: "finance",  description: "Payroll processing",              authType: "oauth" },
  { id: "cointracker",  name: "CoinTracker",    slug: "cointracker",  color: "000000", category: "finance",  description: "Crypto tax tracking",             authType: "api_key" },
  { id: "robinhood",    name: "Robinhood",      slug: "robinhood",    color: "00EC64", category: "finance",  description: "Stock trading platform",          authType: "oauth" },
  { id: "tradingview",  name: "TradingView",    slug: "tradingview",  color: "131722", category: "finance",  description: "Financial charting",              authType: "api_key" },
  { id: "alpaca",       name: "Alpaca",         slug: "alpaca",       color: "FECC2F", category: "finance",  description: "Stock trading API",               authType: "api_key" },
  { id: "polygon",      name: "Polygon.io",     slug: "polygon",      color: "7C3AED", category: "finance",  description: "Financial market data",           authType: "api_key" },

  // ── More Email ───────────────────────────────────
  { id: "sparkpost",    name: "SparkPost",      slug: "sparkpost",    color: "FA6423", category: "email",    description: "Email delivery by MessageBird",   authType: "api_key" },
  { id: "mailtrap",     name: "Mailtrap",       slug: "mailtrap",     color: "22D172", category: "email",    description: "Email testing & sending",         authType: "api_key" },
  { id: "resend",       name: "Resend",         slug: "resend",       color: "000000", category: "email",    description: "Modern email API",                authType: "api_key" },
  { id: "loops",        name: "Loops",          slug: "loops",        color: "5B41FF", category: "email",    description: "Email for SaaS",                 authType: "api_key" },
  { id: "buttondown",   name: "Buttondown",     slug: "buttondown",   color: "0069FF", category: "email",    description: "Newsletter platform",             authType: "api_key" },
  { id: "substack",     name: "Substack",       slug: "substack",     color: "FF6719", category: "email",    description: "Newsletter publishing",           authType: "token" },
  { id: "ghost",        name: "Ghost",          slug: "ghost",        color: "15171A", category: "email",    description: "Publishing platform",             authType: "api_key" },

  // ── More Messaging ───────────────────────────────
  { id: "intercom-msg", name: "Intercom Chat",  slug: "intercom",     color: "6AFDEF", category: "messaging", description: "Business messaging",             authType: "api_key" },
  { id: "webex",        name: "Webex",          slug: "webex",        color: "000000", category: "messaging", description: "Cisco video conferencing",       authType: "oauth" },
  { id: "gotomeeting",  name: "GoTo Meeting",   slug: "gotomeeting",  color: "F68D2E", category: "messaging", description: "Video conferencing",             authType: "oauth" },
  { id: "whereby",      name: "Whereby",        slug: "whereby",      color: "5C75F3", category: "messaging", description: "Simple video meetings",          authType: "api_key" },
  { id: "jitsi",        name: "Jitsi",          slug: "jitsi",        color: "97979A", category: "messaging", description: "Open source video calls",        authType: "token" },
  { id: "vonage",       name: "Vonage",         slug: "vonage",       color: "000000", category: "messaging", description: "Communication APIs",             authType: "api_key" },
  { id: "messagebird",  name: "MessageBird",    slug: "messagebird",  color: "2481D7", category: "messaging", description: "Omnichannel messaging",          authType: "api_key" },
  { id: "element",      name: "Element",        slug: "element",      color: "0DBD8B", category: "messaging", description: "Matrix messaging client",        authType: "token" },

  // ── More Code & Dev ──────────────────────────────
  { id: "replit",       name: "Replit",         slug: "replit",       color: "F26207", category: "code",     description: "Online IDE & hosting",            authType: "api_key" },
  { id: "codepen",      name: "CodePen",        slug: "codepen",      color: "000000", category: "code",     description: "Frontend code playground",        authType: "token" },
  { id: "codesandbox",  name: "CodeSandbox",    slug: "codesandbox",  color: "151515", category: "code",     description: "Cloud development environment",   authType: "token" },
  { id: "stackblitz",   name: "StackBlitz",     slug: "stackblitz",   color: "1389FD", category: "code",     description: "Web-based IDE",                  authType: "token" },
  { id: "gitpod",       name: "Gitpod",         slug: "gitpod",       color: "FFAE33", category: "code",     description: "Cloud dev environments",          authType: "oauth" },
  { id: "crates-io",    name: "Crates.io",      slug: "rust",         color: "000000", category: "code",     description: "Rust package registry",           authType: "token" },
  { id: "rubygems",     name: "RubyGems",       slug: "rubygems",     color: "E9573F", category: "code",     description: "Ruby package manager",            authType: "api_key" },
  { id: "nuget",        name: "NuGet",          slug: "nuget",        color: "004880", category: "code",     description: ".NET package manager",            authType: "api_key" },
  { id: "packagist",    name: "Packagist",      slug: "packagist",    color: "F28D1A", category: "code",     description: "PHP package registry",            authType: "api_key" },
  { id: "hex",          name: "Hex.pm",         slug: "elixir",       color: "4B275F", category: "code",     description: "Erlang/Elixir packages",         authType: "api_key" },
  { id: "hackernews",   name: "Hacker News",    slug: "ycombinator",  color: "F0652F", category: "code",     description: "Tech news & discussion",         authType: "api_key" },
  { id: "stackoverflow", name: "Stack Overflow", slug: "stackoverflow", color: "F58025", category: "code",   description: "Developer Q&A",                  authType: "oauth" },
  { id: "wakatime",     name: "WakaTime",       slug: "wakatime",     color: "000000", category: "code",     description: "Developer time tracking",         authType: "api_key" },
  { id: "ray",          name: "Ray",            slug: "ray",          color: "000000", category: "code",     description: "PHP debugging tool",              authType: "api_key" },
  { id: "launchdarkly", name: "LaunchDarkly",   slug: "launchdarkly", color: "3DD6F5", category: "code",     description: "Feature flag management",         authType: "api_key" },
  { id: "flagsmith",    name: "Flagsmith",      slug: "flagsmith",    color: "000000", category: "code",     description: "Open source feature flags",       authType: "api_key" },

  // ── More Database ────────────────────────────────
  { id: "arangodb",     name: "ArangoDB",       slug: "arangodb",     color: "DDE072", category: "database", description: "Multi-model database",            authType: "api_key" },
  { id: "couchbase",    name: "Couchbase",      slug: "couchbase",    color: "EA2328", category: "database", description: "Distributed NoSQL database",      authType: "api_key" },
  { id: "elasticsearch", name: "Elasticsearch", slug: "elasticsearch", color: "005571", category: "database", description: "Search & analytics engine",     authType: "api_key" },
  { id: "neo4j",        name: "Neo4j",          slug: "neo4j",        color: "4581C3", category: "database", description: "Graph database",                 authType: "api_key" },
  { id: "influxdb",     name: "InfluxDB",       slug: "influxdb",     color: "22ADF6", category: "database", description: "Time series database",            authType: "token" },
  { id: "timescale",    name: "TimescaleDB",    slug: "timescale",    color: "FDB515", category: "database", description: "Time-series PostgreSQL",          authType: "api_key" },
  { id: "questdb",      name: "QuestDB",        slug: "questdb",      color: "D14671", category: "database", description: "Fast time series database",       authType: "api_key" },
  { id: "cassandra",    name: "Cassandra",      slug: "apachecassandra", color: "1287B1", category: "database", description: "Distributed wide-column store", authType: "token" },
  { id: "dgraph",       name: "Dgraph",         slug: "dgraph",       color: "E50695", category: "database", description: "Distributed graph database",      authType: "api_key" },
  { id: "singlestore",  name: "SingleStore",    slug: "singlestore",  color: "AA00FF", category: "database", description: "Real-time distributed SQL",       authType: "api_key" },
  { id: "clickhouse",   name: "ClickHouse",     slug: "clickhouse",   color: "FFCC21", category: "database", description: "OLAP database",                  authType: "api_key" },
  { id: "duckdb",       name: "DuckDB",         slug: "duckdb",       color: "FFF000", category: "database", description: "In-process analytics database",   authType: "token" },

  // ── More Cloud ───────────────────────────────────
  { id: "oracle-cloud", name: "Oracle Cloud",   slug: "oracle",       color: "F80000", category: "cloud",    description: "Oracle cloud infrastructure",     authType: "api_key" },
  { id: "ibm-cloud",    name: "IBM Cloud",      slug: "ibm",          color: "052FAD", category: "cloud",    description: "IBM cloud platform",              authType: "api_key" },
  { id: "alibaba",      name: "Alibaba Cloud",  slug: "alibabacloud", color: "FF6A00", category: "cloud",    description: "Alibaba cloud services",          authType: "api_key" },
  { id: "scaleway",     name: "Scaleway",       slug: "scaleway",     color: "4F0599", category: "cloud",    description: "European cloud provider",         authType: "api_key" },
  { id: "upcloud",      name: "UpCloud",        slug: "upcloud",      color: "7B00FF", category: "cloud",    description: "European cloud hosting",          authType: "api_key" },
  { id: "lambda",       name: "AWS Lambda",     slug: "awslambda",    color: "FF9900", category: "cloud",    description: "Serverless compute",              authType: "api_key" },
  { id: "cloudrun",     name: "Cloud Run",      slug: "googlecloud",  color: "4285F4", category: "cloud",    description: "Google serverless containers",    authType: "oauth" },
  { id: "azure-funcs",  name: "Azure Functions", slug: "azurefunctions", color: "0062AD", category: "cloud", description: "Microsoft serverless compute",    authType: "oauth" },
  { id: "vercel-edge",  name: "Vercel Edge",    slug: "vercel",       color: "000000", category: "cloud",    description: "Edge compute platform",           authType: "token" },
  { id: "deno-deploy",  name: "Deno Deploy",    slug: "deno",         color: "000000", category: "cloud",    description: "Edge JavaScript platform",        authType: "token" },
  { id: "workers",      name: "CF Workers",     slug: "cloudflareworkers", color: "F38020", category: "cloud", description: "Cloudflare edge compute",      authType: "api_key" },

  // ── More DevOps ──────────────────────────────────
  { id: "gitlab-ci",    name: "GitLab CI",      slug: "gitlab",       color: "FC6D26", category: "devops",   description: "GitLab CI/CD pipelines",          authType: "token" },
  { id: "buildkite",    name: "Buildkite",      slug: "buildkite",    color: "14CC80", category: "devops",   description: "CI/CD for scale",                authType: "token" },
  { id: "drone",        name: "Drone CI",       slug: "drone",        color: "212121", category: "devops",   description: "Container-native CI/CD",          authType: "token" },
  { id: "travis",       name: "Travis CI",      slug: "travisci",     color: "3EAAAF", category: "devops",   description: "Open source CI service",          authType: "token" },
  { id: "teamcity",     name: "TeamCity",       slug: "teamcity",     color: "000000", category: "devops",   description: "JetBrains CI/CD server",          authType: "token" },
  { id: "pulumi",       name: "Pulumi",         slug: "pulumi",       color: "8A3391", category: "devops",   description: "Infrastructure as code",          authType: "api_key" },
  { id: "chef",         name: "Chef",           slug: "chef",         color: "E05123", category: "devops",   description: "Configuration management",        authType: "token" },
  { id: "puppet",       name: "Puppet",         slug: "puppet",       color: "FFAE1A", category: "devops",   description: "IT automation",                   authType: "token" },
  { id: "vault-dev",    name: "Vault (Dev)",    slug: "vault",        color: "FFEC6E", category: "devops",   description: "HashiCorp secrets for CI",        authType: "token" },
  { id: "consul",       name: "Consul",         slug: "consul",       color: "F24C53", category: "devops",   description: "Service mesh & discovery",        authType: "token" },
  { id: "nomad",        name: "Nomad",          slug: "nomad",        color: "00CA8E", category: "devops",   description: "Workload orchestration",          authType: "token" },
  { id: "helm",         name: "Helm",           slug: "helm",         color: "0F1689", category: "devops",   description: "Kubernetes package manager",      authType: "token" },
  { id: "istio",        name: "Istio",          slug: "istio",        color: "466BB0", category: "devops",   description: "Service mesh",                    authType: "token" },
  { id: "linkerd",      name: "Linkerd",        slug: "linkerd",      color: "2BEDA7", category: "devops",   description: "Lightweight service mesh",        authType: "token" },
  { id: "prometheus",   name: "Prometheus",     slug: "prometheus",   color: "E6522C", category: "devops",   description: "Monitoring & alerting",           authType: "token" },
  { id: "jaeger",       name: "Jaeger",         slug: "jaeger",       color: "66CFE3", category: "devops",   description: "Distributed tracing",             authType: "token" },
  { id: "statuspage",   name: "Statuspage",     slug: "statuspage",   color: "172B4D", category: "devops",   description: "Incident communication",          authType: "api_key" },
  { id: "betteruptime", name: "Better Uptime",  slug: "betteruptime", color: "000000", category: "devops",   description: "Uptime monitoring",               authType: "api_key" },

  // ── More Analytics ───────────────────────────────
  { id: "heap",         name: "Heap",           slug: "heap",         color: "FF5733", category: "analytics", description: "Auto-capture analytics",         authType: "api_key" },
  { id: "fullstory",    name: "FullStory",      slug: "fullstory",    color: "000000", category: "analytics", description: "Digital experience analytics",   authType: "api_key" },
  { id: "logrocket",    name: "LogRocket",      slug: "logrocket",    color: "764ABC", category: "analytics", description: "Session replay & monitoring",    authType: "api_key" },
  { id: "matomo",       name: "Matomo",         slug: "matomo",       color: "3152A0", category: "analytics", description: "Open source analytics",          authType: "token" },
  { id: "fathom",       name: "Fathom",         slug: "fathom",       color: "9187FF", category: "analytics", description: "Privacy-first analytics",        authType: "api_key" },
  { id: "umami",        name: "Umami",          slug: "umami",        color: "000000", category: "analytics", description: "Simple web analytics",           authType: "api_key" },
  { id: "pirsch",       name: "Pirsch",         slug: "pirsch",       color: "000000", category: "analytics", description: "Cookie-free analytics",          authType: "api_key" },
  { id: "countly",      name: "Countly",        slug: "countly",      color: "000000", category: "analytics", description: "Product analytics",              authType: "api_key" },
  { id: "rudderstack",  name: "RudderStack",    slug: "rudderstack",  color: "4F46E5", category: "analytics", description: "Customer data pipeline",         authType: "api_key" },
  { id: "snowflake",    name: "Snowflake",      slug: "snowflake",    color: "29B5E8", category: "analytics", description: "Cloud data warehouse",           authType: "api_key" },
  { id: "bigquery",     name: "BigQuery",       slug: "googlebigquery", color: "669DF6", category: "analytics", description: "Google data warehouse",       authType: "oauth" },
  { id: "redshift",     name: "Redshift",       slug: "amazonredshift", color: "8C4FFF", category: "analytics", description: "AWS data warehouse",          authType: "api_key" },
  { id: "looker",       name: "Looker",         slug: "looker",       color: "4285F4", category: "analytics", description: "Business intelligence",          authType: "oauth" },
  { id: "metabase",     name: "Metabase",       slug: "metabase",     color: "509EE3", category: "analytics", description: "Open source BI tool",            authType: "api_key" },
  { id: "tableau",      name: "Tableau",        slug: "tableau",      color: "E97627", category: "analytics", description: "Visual analytics platform",      authType: "oauth" },
  { id: "powerbi",      name: "Power BI",       slug: "powerbi",      color: "F2C811", category: "analytics", description: "Microsoft business analytics",   authType: "oauth" },

  // ── More Security ────────────────────────────────
  { id: "lastpass",     name: "LastPass",       slug: "lastpass",     color: "D32D27", category: "security", description: "Password manager",                authType: "api_key" },
  { id: "keeper",       name: "Keeper",         slug: "keeper",       color: "000000", category: "security", description: "Password management",             authType: "api_key" },
  { id: "dashlane",     name: "Dashlane",       slug: "dashlane",     color: "0E353D", category: "security", description: "Password manager & VPN",          authType: "api_key" },
  { id: "nordvpn",      name: "NordVPN",        slug: "nordvpn",      color: "4687FF", category: "security", description: "VPN service",                    authType: "token" },
  { id: "wireguard",    name: "WireGuard",      slug: "wireguard",    color: "88171A", category: "security", description: "VPN tunnel protocol",             authType: "token" },
  { id: "tailscale",    name: "Tailscale",      slug: "tailscale",    color: "000000", category: "security", description: "Zero-config VPN mesh",            authType: "api_key" },
  { id: "zerotier",     name: "ZeroTier",       slug: "zerotier",     color: "FFB441", category: "security", description: "Virtual networking",              authType: "api_key" },
  { id: "sophos",       name: "Sophos",         slug: "sophos",       color: "003366", category: "security", description: "Cybersecurity platform",          authType: "api_key" },
  { id: "sentinelone",  name: "SentinelOne",    slug: "sentinelone",  color: "6C2EB9", category: "security", description: "AI-powered security",             authType: "api_key" },
  { id: "malwarebytes", name: "Malwarebytes",   slug: "malwarebytes", color: "154EEF", category: "security", description: "Anti-malware protection",         authType: "api_key" },
  { id: "letsencrypt",  name: "Let's Encrypt",  slug: "letsencrypt",  color: "003A70", category: "security", description: "Free SSL certificates",           authType: "api_key" },
  { id: "ssl-com",      name: "SSL.com",        slug: "letsencrypt",  color: "000000", category: "security", description: "Digital certificates",            authType: "api_key" },

  // ── More Social ──────────────────────────────────
  { id: "hackernews-s", name: "Hacker News",    slug: "ycombinator",  color: "F0652F", category: "social",   description: "Tech community & news",           authType: "api_key" },
  { id: "producthunt",  name: "Product Hunt",   slug: "producthunt",  color: "DA552F", category: "social",   description: "Product discovery platform",      authType: "oauth" },
  { id: "devto",        name: "DEV Community",  slug: "devdotto",     color: "0A0A0A", category: "social",   description: "Developer social network",        authType: "api_key" },
  { id: "hashnode",     name: "Hashnode",       slug: "hashnode",     color: "2962FF", category: "social",   description: "Developer blogging platform",     authType: "api_key" },
  { id: "medium",       name: "Medium",         slug: "medium",       color: "000000", category: "social",   description: "Publishing platform",             authType: "api_key" },
  { id: "quora",        name: "Quora",          slug: "quora",        color: "B92B27", category: "social",   description: "Q&A platform",                   authType: "api_key" },
  { id: "goodreads",    name: "Goodreads",      slug: "goodreads",    color: "382110", category: "social",   description: "Book social network",             authType: "oauth" },
  { id: "letterboxd",   name: "Letterboxd",     slug: "letterboxd",   color: "00E054", category: "social",   description: "Film social network",             authType: "oauth" },
  { id: "strava-social", name: "Strava Social", slug: "strava",       color: "FC4C02", category: "social",   description: "Athletic social network",         authType: "oauth" },
  { id: "nextdoor",     name: "Nextdoor",       slug: "nextdoor",     color: "00B246", category: "social",   description: "Neighborhood social network",     authType: "oauth" },
  { id: "clubhouse",    name: "Clubhouse",      slug: "clubhouse",    color: "000000", category: "social",   description: "Audio social network",            authType: "oauth" },

  // ── More Productivity ────────────────────────────
  { id: "apple-notes",  name: "Apple Notes",    slug: "apple",        color: "000000", category: "productivity", description: "Apple notes & reminders",     authType: "token" },
  { id: "bear",         name: "Bear",           slug: "bear",         color: "FF3F00", category: "productivity", description: "Markdown notes for Apple",    authType: "token" },
  { id: "craft",        name: "Craft",          slug: "craft",        color: "000000", category: "productivity", description: "Beautiful document editor",   authType: "token" },
  { id: "logseq",       name: "Logseq",         slug: "logseq",       color: "85C8C8", category: "productivity", description: "Privacy-first knowledge base", authType: "token" },
  { id: "anytype",      name: "Anytype",        slug: "anytype",      color: "000000", category: "productivity", description: "Local-first knowledge tool", authType: "token" },
  { id: "apple-reminders", name: "Apple Reminders", slug: "apple",   color: "000000", category: "productivity", description: "Apple task management",       authType: "token" },
  { id: "ticktick",     name: "TickTick",       slug: "ticktick",     color: "4772FA", category: "productivity", description: "Task management & habits",   authType: "api_key" },
  { id: "things",       name: "Things 3",       slug: "things",       color: "3478F6", category: "productivity", description: "Personal task manager",      authType: "token" },
  { id: "fantastical",  name: "Fantastical",    slug: "fantastical",  color: "F42D4D", category: "productivity", description: "Calendar app for Apple",     authType: "token" },
  { id: "reclaim",      name: "Reclaim.ai",     slug: "reclaim",      color: "000000", category: "productivity", description: "AI calendar scheduling",     authType: "oauth" },
  { id: "sunsama",      name: "Sunsama",        slug: "sunsama",      color: "000000", category: "productivity", description: "Daily planner for teams",    authType: "oauth" },
  { id: "clockify",     name: "Clockify",       slug: "clockify",     color: "03A9F4", category: "productivity", description: "Time tracking software",     authType: "api_key" },
  { id: "toggl",        name: "Toggl Track",    slug: "toggl",        color: "E57CD8", category: "productivity", description: "Time tracking tool",         authType: "api_key" },
  { id: "harvest",      name: "Harvest",        slug: "harvest",      color: "FA5D00", category: "productivity", description: "Time tracking & invoicing",  authType: "oauth" },
  { id: "rescuetime",   name: "RescueTime",     slug: "rescuetime",   color: "117AB3", category: "productivity", description: "Automatic time tracking",    authType: "api_key" },
  { id: "grammarly",    name: "Grammarly",      slug: "grammarly",    color: "15C39A", category: "productivity", description: "Writing assistant",           authType: "oauth" },
  { id: "deepl",        name: "DeepL",          slug: "deepl",        color: "0F2B46", category: "productivity", description: "AI translation service",     authType: "api_key" },
  { id: "google-translate", name: "Google Translate", slug: "googletranslate", color: "4285F4", category: "productivity", description: "Translation API", authType: "api_key" },

  // ── More AI ──────────────────────────────────────
  { id: "deepseek",     name: "DeepSeek",       slug: "deepseek",     color: "000000", category: "ai",       description: "Open source AI models",           authType: "api_key" },
  { id: "xai",          name: "xAI (Grok)",     slug: "x",            color: "000000", category: "ai",       description: "Grok AI models",                 authType: "api_key" },
  { id: "claude-api",   name: "Claude API",     slug: "anthropic",    color: "191919", category: "ai",       description: "Anthropic Claude API",            authType: "api_key" },
  { id: "midjourney",   name: "Midjourney",     slug: "midjourney",   color: "000000", category: "ai",       description: "AI image generation",             authType: "token" },
  { id: "runway",       name: "Runway",         slug: "runway",       color: "000000", category: "ai",       description: "AI video generation",             authType: "api_key" },
  { id: "suno",         name: "Suno",           slug: "suno",         color: "000000", category: "ai",       description: "AI music generation",             authType: "api_key" },
  { id: "assembly-ai",  name: "AssemblyAI",     slug: "assemblyai",   color: "000000", category: "ai",       description: "Speech-to-text AI",              authType: "api_key" },
  { id: "deepgram",     name: "Deepgram",       slug: "deepgram",     color: "000000", category: "ai",       description: "Speech recognition API",          authType: "api_key" },
  { id: "whisper",      name: "Whisper API",    slug: "openai",       color: "412991", category: "ai",       description: "OpenAI speech recognition",       authType: "api_key" },
  { id: "langchain",    name: "LangChain",      slug: "langchain",    color: "1C3C3C", category: "ai",       description: "LLM application framework",       authType: "api_key" },
  { id: "llamaindex",   name: "LlamaIndex",     slug: "llamaindex",   color: "000000", category: "ai",       description: "LLM data framework",             authType: "api_key" },
  { id: "pinecone",     name: "Pinecone",       slug: "pinecone",     color: "000000", category: "ai",       description: "Vector database",                authType: "api_key" },
  { id: "weaviate",     name: "Weaviate",       slug: "weaviate",     color: "2DCA73", category: "ai",       description: "AI-native vector database",       authType: "api_key" },
  { id: "qdrant",       name: "Qdrant",         slug: "qdrant",       color: "DC244C", category: "ai",       description: "Vector similarity search",        authType: "api_key" },
  { id: "chroma",       name: "Chroma",         slug: "chroma",       color: "000000", category: "ai",       description: "Open source embeddings DB",       authType: "api_key" },

  // ── More Crypto ──────────────────────────────────
  { id: "robinhood-c",  name: "Robinhood Crypto", slug: "robinhood", color: "00EC64", category: "crypto",   description: "Crypto trading",                 authType: "oauth" },
  { id: "gemini-ex",    name: "Gemini Exchange", slug: "gemini",      color: "00DCFA", category: "crypto",   description: "Crypto exchange",                authType: "api_key" },
  { id: "bitfinex",     name: "Bitfinex",       slug: "bitfinex",     color: "000000", category: "crypto",   description: "Advanced crypto trading",         authType: "api_key" },
  { id: "kucoin",       name: "KuCoin",         slug: "kucoin",       color: "23AF91", category: "crypto",   description: "Global crypto exchange",          authType: "api_key" },
  { id: "bybit",        name: "Bybit",          slug: "bybit",        color: "000000", category: "crypto",   description: "Derivatives exchange",            authType: "api_key" },
  { id: "solana",       name: "Solana",         slug: "solana",       color: "9945FF", category: "crypto",   description: "High-speed blockchain",           authType: "api_key" },
  { id: "polygon-chain", name: "Polygon",       slug: "polygon",      color: "7B3FE4", category: "crypto",   description: "Ethereum scaling solution",       authType: "api_key" },
  { id: "arbitrum",     name: "Arbitrum",        slug: "arbitrum",     color: "213147", category: "crypto",   description: "Ethereum L2 rollup",             authType: "api_key" },
  { id: "optimism",     name: "Optimism",       slug: "optimism",     color: "FF0420", category: "crypto",   description: "Ethereum L2 rollup",             authType: "api_key" },
  { id: "base-chain",   name: "Base",           slug: "coinbase",     color: "0052FF", category: "crypto",   description: "Coinbase L2 chain",              authType: "api_key" },
  { id: "moralis",      name: "Moralis",        slug: "moralis",      color: "000000", category: "crypto",   description: "Web3 data API",                  authType: "api_key" },
  { id: "thegraph",     name: "The Graph",      slug: "thegraph",     color: "6747ED", category: "crypto",   description: "Blockchain data indexing",        authType: "api_key" },

  // ── More Commerce ────────────────────────────────
  { id: "bigcommerce",  name: "BigCommerce",    slug: "bigcommerce",  color: "121118", category: "commerce", description: "E-commerce platform",             authType: "oauth" },
  { id: "magento",      name: "Magento",        slug: "magento",      color: "EE672F", category: "commerce", description: "Adobe e-commerce",                authType: "api_key" },
  { id: "prestashop",   name: "PrestaShop",     slug: "prestashop",   color: "DF0067", category: "commerce", description: "Open source e-commerce",          authType: "api_key" },
  { id: "squarespace",  name: "Squarespace",    slug: "squarespace",  color: "000000", category: "commerce", description: "Website & store builder",         authType: "oauth" },
  { id: "webflow",      name: "Webflow",        slug: "webflow",      color: "4353FF", category: "commerce", description: "Visual web development",          authType: "api_key" },
  { id: "paddle",       name: "Paddle",         slug: "paddle",       color: "000000", category: "commerce", description: "SaaS billing platform",           authType: "api_key" },
  { id: "chargebee",    name: "Chargebee",      slug: "chargebee",    color: "FF6600", category: "commerce", description: "Subscription management",         authType: "api_key" },
  { id: "recurly",      name: "Recurly",        slug: "recurly",      color: "F46900", category: "commerce", description: "Subscription billing",            authType: "api_key" },
  { id: "ebay",         name: "eBay",           slug: "ebay",         color: "E53238", category: "commerce", description: "Online marketplace",              authType: "oauth" },
  { id: "walmart",      name: "Walmart",        slug: "walmart",      color: "0071CE", category: "commerce", description: "Retail marketplace",              authType: "api_key" },
  { id: "aliexpress",   name: "AliExpress",     slug: "aliexpress",   color: "E62E04", category: "commerce", description: "Chinese marketplace",             authType: "api_key" },
  { id: "printful",     name: "Printful",       slug: "printful",     color: "000000", category: "commerce", description: "Print-on-demand service",         authType: "api_key" },
];

/** Icon URL from Simple Icons CDN */
export function iconUrl(slug: string, color?: string): string {
  if (color) {
    return `https://cdn.simpleicons.org/${slug}/${color}`;
  }
  return `https://cdn.simpleicons.org/${slug}`;
}

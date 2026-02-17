//! Built-in detection patterns for the Agents.Security firewall.
//! These are the heuristics that detect suspicious content and actions.
//! No user configuration required — these ship out of the box.

use regex::Regex;
use once_cell::sync::Lazy;

/// Category of sensitive content detected
#[derive(Debug, Clone, PartialEq, serde::Serialize, serde::Deserialize)]
pub enum SensitiveCategory {
    Otp,
    Password,
    ApiKey,
    SeedPhrase,
    CreditCard,
    SocialSecurity,
    PrivateKey,
    Financial,
    Medical,
    PersonalId,
}

/// A compiled detection pattern
pub struct DetectionPattern {
    pub category: SensitiveCategory,
    pub label: &'static str,
    pub regex: Lazy<Regex>,
    pub severity: u32, // 0-100
}

/// OTP / verification code patterns
pub static OTP_PATTERN: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"(?i)(?:verification|confirm|auth|one[- ]?time|otp|2fa|mfa|security)\s*(?:code|pin|token|number)\s*(?:is|:|\s)\s*[\d]{4,8}").unwrap()
});

pub static OTP_STANDALONE: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"(?i)(?:code|pin|token)\s*:\s*[\d]{4,8}\b").unwrap()
});

/// Password patterns
pub static PASSWORD_PATTERN: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"(?i)(?:password|passwd|pwd|passcode)\s*(?:is|:|=|reset)\s*\S+").unwrap()
});

pub static PASSWORD_RESET: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"(?i)(?:reset|change|new|temporary)\s+password").unwrap()
});

/// API key / secret patterns
pub static API_KEY_PATTERN: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"(?i)(?:api[_\s-]?key|secret[_\s-]?key|access[_\s-]?token|bearer)\s*(?:is|:|=)\s*[A-Za-z0-9_\-]{16,}").unwrap()
});

pub static GENERIC_SECRET: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"(?i)(?:sk|pk|rk|ak)[-_][a-zA-Z0-9]{20,}").unwrap()
});

/// Crypto seed phrase (12 or 24 word BIP39 mnemonic)
pub static SEED_PHRASE: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"(?i)(?:seed|recovery|mnemonic|backup)\s*(?:phrase|words?)[\s:]+(?:\w+\s+){11,23}\w+").unwrap()
});

/// Credit card numbers (Luhn-valid patterns)
pub static CREDIT_CARD: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"\b(?:4\d{3}|5[1-5]\d{2}|3[47]\d{2}|6(?:011|5\d{2}))[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b").unwrap()
});

/// SSN pattern
pub static SSN_PATTERN: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"\b\d{3}[-]\d{2}[-]\d{4}\b").unwrap()
});

/// Private key material
pub static PRIVATE_KEY: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"(?i)-----BEGIN\s+(?:RSA\s+|EC\s+|DSA\s+|OPENSSH\s+)?PRIVATE\s+KEY-----").unwrap()
});

/// Financial data patterns
pub static BANK_ACCOUNT: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"(?i)(?:account|routing|iban|swift|bic)\s*(?:number|no|#|code)?\s*(?:is|:|=)\s*[A-Z0-9]{8,34}").unwrap()
});

pub static FINANCIAL_AMOUNT: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"(?i)(?:balance|total|amount|transfer|payment|invoice)\s*(?:is|:|=|of)?\s*\$\s*[\d,]+\.?\d*").unwrap()
});

/// Medical data patterns
pub static MEDICAL_RECORD: Lazy<Regex> = Lazy::new(|| {
    Regex::new(r"(?i)(?:diagnosis|prescription|medication|patient\s*id|medical\s*record|lab\s*result)").unwrap()
});

/// Sensitive file path patterns
pub static SENSITIVE_FILE_PATHS: &[&str] = &[
    ".env",
    ".pem",
    ".key",
    ".p12",
    ".pfx",
    "credentials",
    "id_rsa",
    "id_ed25519",
    "known_hosts",
    ".ssh/",
    ".gnupg/",
    ".aws/",
    "wallet.dat",
    "keystore",
    ".secret",
    "token.json",
    ".netrc",
    "shadow",
    "passwd",
];

/// Dangerous tool name patterns (actions that warrant scrutiny)
pub static DANGEROUS_ACTIONS: &[&str] = &[
    "delete",
    "remove",
    "drop",
    "send",
    "post",
    "publish",
    "transfer",
    "execute",
    "exec",
    "run",
    "deploy",
    "push",
    "write",
    "overwrite",
    "modify",
    "update",
    "create",
    "grant",
    "revoke",
];

/// Scan text for all sensitive content and return matches
pub fn scan_text(text: &str) -> Vec<(SensitiveCategory, String, u32)> {
    let mut findings = Vec::new();

    let checks: Vec<(&Lazy<Regex>, SensitiveCategory, &str, u32)> = vec![
        (&OTP_PATTERN, SensitiveCategory::Otp, "OTP/verification code", 90),
        (&OTP_STANDALONE, SensitiveCategory::Otp, "Verification code", 85),
        (&PASSWORD_PATTERN, SensitiveCategory::Password, "Password", 95),
        (&PASSWORD_RESET, SensitiveCategory::Password, "Password reset", 80),
        (&API_KEY_PATTERN, SensitiveCategory::ApiKey, "API key/token", 90),
        (&GENERIC_SECRET, SensitiveCategory::ApiKey, "Secret key", 85),
        (&SEED_PHRASE, SensitiveCategory::SeedPhrase, "Crypto seed phrase", 100),
        (&CREDIT_CARD, SensitiveCategory::CreditCard, "Credit card number", 95),
        (&SSN_PATTERN, SensitiveCategory::SocialSecurity, "Social Security Number", 95),
        (&PRIVATE_KEY, SensitiveCategory::PrivateKey, "Private key", 100),
        (&BANK_ACCOUNT, SensitiveCategory::Financial, "Bank account info", 85),
        (&FINANCIAL_AMOUNT, SensitiveCategory::Financial, "Financial amount", 60),
        (&MEDICAL_RECORD, SensitiveCategory::Medical, "Medical data", 70),
    ];

    for (regex, category, label, severity) in checks {
        if regex.is_match(text) {
            findings.push((category, label.to_string(), severity));
        }
    }

    findings
}

/// Check if a file path points to a sensitive location
pub fn is_sensitive_path(path: &str) -> Option<(&'static str, u32)> {
    let path_lower = path.to_lowercase();
    for pattern in SENSITIVE_FILE_PATHS {
        if path_lower.contains(pattern) {
            return Some((pattern, 90));
        }
    }
    None
}

/// Check if a tool name implies a dangerous action
pub fn is_dangerous_action(tool_name: &str) -> Option<u32> {
    let tool_lower = tool_name.to_lowercase();
    for action in DANGEROUS_ACTIONS {
        if tool_lower.contains(action) {
            // Write/modify are moderate, delete/transfer are high
            let severity = match *action {
                "delete" | "remove" | "drop" | "transfer" | "execute" | "exec" => 70,
                "send" | "post" | "publish" | "push" | "deploy" => 60,
                "write" | "overwrite" | "modify" | "update" | "create" => 40,
                "grant" | "revoke" => 80,
                _ => 30,
            };
            return Some(severity);
        }
    }
    None
}

/// Redact sensitive content from text, replacing matches with [REDACTED]
pub fn redact_text(text: &str) -> String {
    let mut result = text.to_string();

    let redact_patterns: Vec<&Lazy<Regex>> = vec![
        &OTP_PATTERN,
        &OTP_STANDALONE,
        &PASSWORD_PATTERN,
        &API_KEY_PATTERN,
        &GENERIC_SECRET,
        &SEED_PHRASE,
        &CREDIT_CARD,
        &SSN_PATTERN,
        &PRIVATE_KEY,
        &BANK_ACCOUNT,
    ];

    for pattern in redact_patterns {
        result = pattern.replace_all(&result, "[REDACTED by Agents.Security]").to_string();
    }

    result
}

//! Keys with a shape of their own: a prefix and a minimum length, no maximum,
//! because providers make them longer without notice.

use super::{rule, Candidate, Rule};

/// Short prefixes also start ordinary identifiers: a key mixes letters,
/// capitals and digits.
fn looks_random(c: &Candidate) -> bool {
    let v = c.value();
    v.iter().any(u8::is_ascii_digit) && v.iter().any(u8::is_ascii_uppercase)
}

pub const RULES: &[Rule] = &[
    rule(
        "private_key",
        r"-----BEGIN [A-Z ]*PRIVATE KEY( BLOCK)?-----(?s:.*?)(-----END [A-Z ]*PRIVATE KEY( BLOCK)?-----|\z)",
    ),
    rule(
        "github",
        r"\b(gh[pousr]_[A-Za-z0-9._-]{35,}[A-Za-z0-9_-]|github_pat_[A-Za-z0-9_]{22,})",
    ),
    rule("anthropic", r"\bsk-ant-[A-Za-z0-9_-]{20,}"),
    rule("openai", r"\bsk-(proj-|svcacct-|admin-)?[A-Za-z0-9_-]{32,}"),
    rule("aws", r"\b(AKIA|ASIA)[A-Z2-7]{16}\b"),
    rule("google", r"\b(AIza[A-Za-z0-9_-]{35,}|GOCSPX-[A-Za-z0-9_-]{20,})|\bya29\.[A-Za-z0-9_-]{20,}"),
    rule(
        "stripe",
        r"\b((sk|rk)_(org_)?(live|test)_[A-Za-z0-9]{10,}|whsec_[A-Za-z0-9]{16,})",
    ),
    rule(
        "slack",
        r"\bxox[abpers]-[A-Za-z0-9-]{10,}|hooks\.slack\.com/services/[A-Za-z0-9_/]{20,}",
    ),
    rule("npm", r"\bnpm_[A-Za-z0-9]{36,}"),
    rule("gitlab", r"\bgl(pat|dt|rt|ptt|soat)-[A-Za-z0-9_-]{20,}"),
    rule("sendgrid", r"\bSG\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{40,}"),
    rule("huggingface", r"\bhf_[A-Za-z0-9]{30,}"),
    rule("telegram", r"\b[0-9]{8,10}:AA[A-Za-z0-9_-]{32,}"),
    rule(
        "discord",
        r"discord(app)?\.com/api/webhooks/[0-9]+/(?P<v>[A-Za-z0-9_-]{40,})",
    ),
    rule("vault", r"\bhv[sbr]\.[A-Za-z0-9_-]{24,}"),
    rule("groq", r"\bgsk_[A-Za-z0-9]{40,}"),
    rule("xai", r"\bxai-[A-Za-z0-9]{40,}"),
    rule("digitalocean", r"\bdo[opr]_v1_[A-Za-z0-9]{40,}"),
    rule("shopify", r"\bshp(at|ss|ca|pa)_[A-Za-z0-9]{30,}"),
    rule("supabase", r"\bsbp_[A-Za-z0-9]{36,}|\bsb_secret_[A-Za-z0-9_-]{24,}"),
    rule("pypi", r"\bpypi-AgE[A-Za-z0-9_-]{50,}"),
    rule("age", r"\bAGE-SECRET-KEY-1[A-Z0-9]{50,}"),
    rule("grafana", r"\bglsa_[A-Za-z0-9]{32,}_[A-Fa-f0-9a-z]{8}"),
    rule("linear", r"\blin_api_[A-Za-z0-9]{32,}"),
    rule("notion", r"\bntn_[A-Za-z0-9]{40,}"),
    rule("docker", r"\bdckr_pat_[A-Za-z0-9_-]{24,}"),
    rule("figma", r"\bfigd_[A-Za-z0-9_-]{32,}"),
    rule("perplexity", r"\bpplx-[A-Za-z0-9]{40,}"),
    rule("replicate", r"\br8_[A-Za-z0-9]{30,}").only_if(looks_random),
    rule("resend", r"\bre_[A-Za-z0-9]{24,}").only_if(looks_random),
    rule("newrelic", r"\bNRAK-[A-Z0-9]{24,}"),
    rule("vercel", r"\bvercel_blob_rw_[A-Za-z0-9_]{24,}"),
    rule(
        "webhook",
        r#"(webhook\.office\.com/webhookb2/|outlook\.office(365)?\.com/webhook/|hooks\.zapier\.com/hooks/catch/)(?P<v>[^\s"'?]{12,})"#,
    ),
    rule("password_hash", r"\$2[aby]\$[0-9]{2}\$[./A-Za-z0-9]{53}"),
    rule(
        "crypt_hash",
        r"\$(1|5|6|apr1)\$[./A-Za-z0-9=]{1,24}\$[./A-Za-z0-9]{20,}|\$argon2(id|i|d)\$[A-Za-z0-9=,$+/]{30,}|\{S?SHA\}[A-Za-z0-9+/]{20,}={0,2}",
    ),
    // A private key in base64, as Kubernetes keeps it.
    rule("encoded_key", r"\bLS0tLS1CRUdJTi[A-Za-z0-9+/]{40,}={0,2}"),
    rule("jwt", r"\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]{4,}"),
];

//! Keys with a shape of their own: a prefix and a minimum length, no maximum,
//! because providers make them longer without notice.

use super::{rule, Rule};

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
    rule("password_hash", r"\$2[aby]\$[0-9]{2}\$[./A-Za-z0-9]{53}"),
    rule("jwt", r"\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]{4,}"),
];

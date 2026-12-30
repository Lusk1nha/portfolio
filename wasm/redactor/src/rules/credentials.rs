//! Secrets given away by what surrounds them: an address, a header, a name.

use super::{rule, Candidate, Rule};

/// What fills the place of a secret without being one.
fn is_placeholder(c: &Candidate) -> bool {
    let value = c.value();
    [&b"undefined"[..], b"string", b"redacted", b"<redacted>"]
        .iter()
        .any(|word| value.eq_ignore_ascii_case(word))
        || value.iter().all(|b| matches!(b, b'*' | b'x' | b'X' | b'.'))
}

fn real(c: &Candidate) -> bool {
    !is_placeholder(c)
}

pub const RULES: &[Rule] = &[
    rule("url_password", r#"://[^\s:/@"']*:(?P<v>[^\s/"']+)@"#).only_if(real),
    rule(
        "url_parameter",
        r#"(?i)[?&](access_token|refresh_token|token|api_?key|key|secret|sig|signature|password)=(?P<v>[^&\s"'#]{6,})"#,
    )
    .only_if(real),
    rule(
        "authorization",
        r#"(?i)\b(Authorization["']?\s*[:=]\s*["']?(Bearer|Basic|Token)\s+|X-Api-Key["']?\s*:\s*["']?)(?P<v>[^\s"',]{6,})"#,
    )
    .only_if(real),
    rule("cookie", r#"(?i)\b(Set-)?Cookie\s*:\s*[A-Za-z0-9_.-]+=(?P<v>[^;\s"']{6,})"#).only_if(real),
    rule(
        "session_cookie",
        r#"(?i);\s*(csrftoken|session(id)?|sid|refresh|auth)=(?P<v>[^;\s"']{6,})"#,
    )
    .only_if(real),
    // Between quotes a password may hold spaces and signs: take it whole.
    rule(
        "quoted_secret",
        r#"(?i)(password|passwd|pwd|senha|client_secret|secret_access_key|secret|api_?key|access_token|token)["']?\s*[:=]\s*"(?P<v>(\\.|[^"\\\r\n]){4,})""#,
    )
    .only_if(real)
    .to_check(),
    rule(
        "assigned_secret",
        r#"(?i)(password|passwd|pwd|senha|client_secret|secret_access_key|secret|api_?key|access_token|token)["']?\s*[:=]\s*["']?(?P<v>[^\s"',;&{}\[\]()]{6,})"#,
    )
    .only_if(real)
    .to_check(),
];

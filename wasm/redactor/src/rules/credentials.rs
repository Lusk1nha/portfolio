//! Secrets given away by what surrounds them: an address, a header, a name.

use super::{in_url_userinfo, mentions, rule, Candidate, Rule};

/// Names that say the value beside them is secret. They may be the end of a
/// longer one (`DB_PASSWORD`, `x-auth-token`, `clientSecret`).
macro_rules! secret_names {
    () => {
        r"(?:password|passwd|pwd|(?:_|-|\b)pass|senha|secret(?:_?access)?_?key(?:_?base)?|secret|api[_-]?key|account_?key|access_?key|app_key|encryption_?key|private_?key|token)"
    };
}

/// What fills the place of a secret without being one.
fn is_placeholder(c: &Candidate) -> bool {
    let value = c.value();
    let word = [
        &b"undefined"[..],
        b"string",
        b"redacted",
        b"<redacted>",
        b"required",
        b"missing",
        b"invalid",
        b"expired",
        b"hidden",
        b"boolean",
        b"number",
        b"password",
        b"secret",
        b"token",
    ]
    .iter()
    .any(|word| value.eq_ignore_ascii_case(word));
    word || value.iter().all(|b| matches!(b, b'*' | b'x' | b'X' | b'.')) || is_reference(c)
}

/// Code that reads the secret from somewhere else.
fn is_reference(c: &Candidate) -> bool {
    let value = c.value();
    let variable = value.strip_prefix(b"$").is_some_and(|rest| {
        matches!(rest.first(), Some(b'{' | b'('))
            || rest
                .iter()
                .all(|b| b.is_ascii_uppercase() || b.is_ascii_digit() || *b == b'_')
    });
    let lookup = [
        &b"process.env"[..],
        b"os.environ",
        b"os.getenv",
        b"import.meta",
        b"env.",
        b"config.",
        b"settings.",
        b"this.",
        b"{{",
        b"<%",
    ]
    .iter()
    .any(|start| value.starts_with(start));
    // `getToken(…)` or `vault["x"]`: a call, not a value.
    let call = matches!(c.text.get(c.end), Some(b'(' | b'['));
    // `response.token`: a member of something, in code.
    let member = value.contains(&b'.')
        && value.split(|b| *b == b'.').all(|part| {
            !part.is_empty() && part.iter().all(|b| b.is_ascii_alphabetic() || *b == b'_')
        });
    let blank = value.starts_with(b"<") && value.ends_with(b">");
    variable || lookup || call || member || blank
}

/// A sentence about a password is only one when what follows looks like it.
fn has_a_digit(c: &Candidate) -> bool {
    real(c) && c.value().iter().any(u8::is_ascii_digit)
}

fn real(c: &Candidate) -> bool {
    !is_placeholder(c)
}

/// Inside `scheme://user:…@host` the address rule already takes the password.
fn real_and_free(c: &Candidate) -> bool {
    real(c) && !in_url_userinfo(c)
}

/// `-u 1000:1000` is a user and a group, not a password.
fn not_an_id(c: &Candidate) -> bool {
    real(c) && !c.value().iter().all(u8::is_ascii_digit)
}

/// `-p` means a port or a path almost everywhere but at a login.
fn at_a_login(c: &Candidate) -> bool {
    real(c) && mentions(c.line_before(), "login")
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
        r#"(?i)\b((Proxy-)?Authorization["']?\s*[:=]\s*["']?(Bearer|Basic|Token|ApiKey)\s+|(X-Api-Key|ApiKey|X-Auth-Token|X-Vault-Token|Private-Token)["']?\s*:\s*["']?)(?P<v>[^\s"',]{6,})"#,
    )
    .only_if(real),
    rule(
        "cookie",
        r#"(?i)\b(Set-)?Cookie\s*:\s*[A-Za-z0-9_.-]+=(?P<v>[^;\s"']{6,})"#,
    )
    .only_if(real),
    rule(
        "session_cookie",
        r#"(?i);\s*[A-Za-z0-9_.-]*(sess|sid|token|auth|jwt|csrf|refresh)[A-Za-z0-9_.-]*=(?P<v>[^;\s"']{6,})"#,
    )
    .only_if(real),
    // HAR and friends: {"name": "Authorization", "value": "Bearer …"}
    rule(
        "named_value",
        r#"(?i)"name"\s*:\s*"(?:(?:proxy-)?authorization|(?:set-)?cookie|x-api-key|[^"]{0,40}(?:password|secret|token|api_?key)[^"]{0,40})"\s*,\s*"value"\s*:\s*"(?:(?:Bearer|Basic|Token)\s+)?(?P<v>(?:\\.|[^"\\]){4,})""#,
    )
    .only_if(real),
    // <add key="ApiKey" value="…"/>
    rule(
        "config_pair",
        r#"(?i)\b(?:key|name)\s*=\s*"[^"]{0,60}(?:password|passwd|pwd|secret|token|api_?key)[^"]{0,60}"\s+value\s*=\s*"(?P<v>[^"]{4,})""#,
    )
    .only_if(real),
    rule(
        "xml_secret",
        r"(?i)<(?:password|passwd|pwd|senha|secret|token|api_?key|client_?secret)>(?P<v>[^<\s][^<\r\n]{3,})</",
    )
    .only_if(real),
    // `curl -u name:password`
    rule(
        "command_password",
        r#"\s(-u|--user)[\s=]+["']?[^\s:"'/]+:(?P<v>[^\s"'@]{3,})"#,
    )
    .only_if(not_an_id),
    rule(
        "command_flag",
        r#"(?i)\s--(password|passwd|token|secret|api-key)[ \t]+(?:"(?P<v>[^"\r\n]{4,})"|'(?P<w>[^'\r\n]{4,})'|(?P<x>[^\s"'-][^\s"']{3,}))"#,
    )
    .only_if(real),
    rule("login_flag", r#"\s-p[ \t]+["']?(?P<v>[^\s"']{4,})"#).only_if(at_a_login),
    rule(
        "mysql_flag",
        r#"\b(?:mysql|mysqldump|mariadb)\b[^\r\n|;]*?[ \t]-p(?P<v>[^\s"'-][^\s"']{3,})"#,
    )
    .only_if(real),
    rule(
        "sshpass",
        r#"\bsshpass[ \t]+-p[ \t]*(?:'(?P<v>[^'\r\n]+)'|"(?P<w>[^"\r\n]+)"|(?P<x>[^\s"']+))"#,
    )
    .only_if(real),
    rule(
        "spoken_password",
        r#"(?i)(?:\bpassword is|\bsenha (?:é|e)|\bsenha d[oa] [^\s:]{1,20}:|\bpassword for [^\s:]{1,30}:)[ \t]+(?P<v>[^\s"',;]{6,})"#,
    )
    .only_if(has_a_digit)
    .to_check(),
    rule(
        "netrc",
        r"\bmachine\s+\S+\s+login\s+\S+\s+password\s+(?P<v>\S+)",
    )
    .only_if(real),
    // Between quotes a password may hold spaces and signs: take it whole.
    rule(
        "quoted_secret",
        concat!(
            r"(?i)",
            secret_names!(),
            r#"(?:["']?\s*(?:=>|:=|[:=])\s*|[ \t]+)(?:"(?P<v>(?:\\.|[^"\\\r\n]){4,})"|'(?P<w>[^'\r\n]{4,})')"#
        ),
    )
    .only_if(real)
    .to_check(),
    rule(
        "assigned_secret",
        concat!(
            r"(?i)",
            secret_names!(),
            r#"["']?\s*(?:=>|:=|[:=])\s*["']?(?P<v>[^\s"',;&{}\[\]()]{6,})"#
        ),
    )
    .only_if(real_and_free)
    .to_check(),
];

//! Secrets given away by what surrounds them: an address, a header, a name.

use super::{in_url_userinfo, mentions, rule, Candidate, Rule};

/// Names that say the value beside them is secret. They may be the end of a
/// longer one (`DB_PASSWORD`, `x-auth-token`, `clientSecret`).
macro_rules! secret_names {
    () => {
        r"(?:password|passwd|passphrase|pwd|(?:_|-|\b)pass|senha|secret(?:_?access)?_?key(?:_?base)?|secret|api[_-]?key|account_?key|access_?key|app_key|encryption_?key|private_?key|signing_?key|jwt_?key|master_?key|(?:auth|secure|logged_in|nonce)_salt|client-key-data|token)"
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
        b"senha",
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

/// `secret: KeyObject` declares a type; it holds no value.
fn is_type_name(value: &[u8]) -> bool {
    let known = [&b"buffer"[..], b"option<", b"string", b"secretstr", b"bytes"]
        .iter()
        .any(|word| {
            value.len() >= word.len() && value[..word.len()].eq_ignore_ascii_case(word)
        });
    let humps = value.first().is_some_and(u8::is_ascii_uppercase)
        && value.iter().all(u8::is_ascii_alphabetic)
        && value.windows(2).filter(|w| w[0].is_ascii_lowercase() && w[1].is_ascii_uppercase()).count() > 0;
    (known && !value.iter().any(u8::is_ascii_digit)) || humps
}

/// `pwd=/var/lib/app` is where a shell stands.
fn is_path(value: &[u8]) -> bool {
    value.starts_with(b"/") && value.iter().filter(|b| **b == b'/').count() > 1
}

/// `invalid token: signature mismatch` is a sentence.
fn is_prose(c: &Candidate) -> bool {
    c.before(2) == b": "
        && c.value().iter().all(u8::is_ascii_lowercase)
        && matches!(c.text.get(c.end..c.end + 2), Some([b' ', next]) if next.is_ascii_alphabetic())
}

/// A value written after a name, without quotes.
fn assigned(c: &Candidate) -> bool {
    let value = c.value();
    let short = value.len() < 6 && !value.iter().any(u8::is_ascii_digit);
    // A quoted sentence belongs to the rule for quotes.
    let sentence = matches!(c.before(1), [b'"' | b'\'']) && c.text.get(c.end) == Some(&b' ');
    real_and_free(c) && !sentence && !short && !is_type_name(value) && !is_path(value) && !is_prose(c)
}

fn quoted(c: &Candidate) -> bool {
    let value = c.value();
    let asks = value.contains(&b' ')
        && ["password", "senha", "contrase"].iter().any(|word| mentions(value, word));
    real(c) && !asks
}

/// `session: ClientHttp2Session` is a type, though it has a digit.
fn a_session(c: &Candidate) -> bool {
    generated(c) && c.value().iter().filter(|b| b.is_ascii_digit()).count() > 1
}

/// Long and mixed enough to be a generated value, not a word or a counter.
fn generated(c: &Candidate) -> bool {
    let value = c.value();
    real(c) && value.len() >= 16 && value.iter().any(u8::is_ascii_digit)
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
        r#"(?i)[?&]([a-z_-]{0,20}token|api_?key|key|secret|sig|(x-amz-|x-goog-)?signature|password|auth|j?sessionid)=(?P<v>[^&\s"'#<>\]\)]{6,})"#,
    )
    .only_if(real),
    // `code` is also an error number: only a long, mixed one.
    rule("url_code", r#"(?i)[?&]code=(?P<v>[^&\s"'#<>]{16,})"#).only_if(generated),
    rule(
        "url_user",
        r#"://(?P<v>[A-Za-z0-9_-]{30,})@"#,
    )
    .only_if(generated),
    rule(
        "session_id",
        r#"(?i)\b(session_?id|session|sid|jsessionid)["']?\s*[:=]\s*["']?(?P<v>[A-Za-z0-9_.%-]{16,})"#,
    )
    .only_if(a_session)
    .to_check(),
    rule(
        "authorization",
        r#"(?i)(?:\b|\x1b\[[0-9;]*m)((Proxy-)?Authorization(\x1b\[[0-9;]*m)*["']?\s*[:=]\s*["']?(Bearer|Basic|Token|ApiKey|SSWS)\s+|(X-Api-Key|ApiKey|X-Auth-Token|X-Vault-Token|Private-Token)["']?\s*:\s*["']?)(?P<v>[^\s"',]{6,})"#,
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
    rule("cookie_flag", r#"\s(-b|--cookie)[ \t]+["'][A-Za-z0-9_.-]+=(?P<v>[^;\s"']{8,})"#).only_if(real),
    rule(
        "aws_signature",
        r"\bAWS4-HMAC-SHA256[^\r\n]*?Signature=(?P<v>[0-9A-Za-z]{32,})",
    ),
    rule("docker_auth", r#""auth"\s*:\s*"(?P<v>[A-Za-z0-9+/]{16,}={0,2})""#),
    // Kubernetes: the name on one line, the value on the next.
    rule(
        "env_entry",
        r#"(?i)\bname:[ \t]*["']?[A-Za-z0-9_.-]*(password|passwd|secret|token|api_?key)[A-Za-z0-9_.-]*["']?[ \t]*\r?\n[ \t]*value:[ \t]*["']?(?P<v>[^\s"']{4,})"#,
    )
    .only_if(real),
    // JSON inside a JSON string, and the same in an address.
    rule(
        "escaped_secret",
        concat!(r"(?i)", secret_names!(), r#"\\"\s*:\s*\\"(?P<v>[^"\\\r\n]{4,})\\""#),
    )
    .only_if(real),
    rule(
        "encoded_secret",
        concat!(r"(?i)", secret_names!(), r"%22%3A%22(?P<v>[^%&\s]{4,})"),
    )
    .only_if(real),
    rule(
        "python_auth",
        r#"\bauth\s*[=:]\s*\(\s*["'][^"'\r\n]*["']\s*,\s*["'](?P<v>[^"'\r\n]{4,})["']"#,
    )
    .only_if(real),
    rule("sql_password", r"(?i)\bIDENTIFIED\s+BY\s+'(?P<v>[^'\r\n]{4,})'").only_if(real),
    rule("requirepass", r"(?m)^[ \t]*(requirepass|masterauth)[ \t]+(?P<v>\S{4,})").only_if(real),
    rule(
        "tool_password",
        r#"\b(redis-cli\b[^\r\n|;]*?[ \t]-a|zip\b[^\r\n|;]*?[ \t]-P|vault[ \t]+login|htpasswd[ \t]+-[a-zA-Z]*b[a-zA-Z]*[ \t]+\S+[ \t]+\S+|--[a-z]+-password=)[ \t]*["']?(?P<v>[^\s"'-][^\s"']{5,})"#,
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
        r"(?i)<(?:[a-z0-9]+:)?(?:password|passwd|pwd|senha|secret|token|api_?key|client_?secret)(?:\s[^<>\r\n]*)?>(?P<v>[^<\s][^<\r\n]{3,})</",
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
    .only_if(quoted)
    .to_check(),
    rule(
        "assigned_secret",
        concat!(
            r"(?i)",
            secret_names!(),
            r#"(?:\x1b\[[0-9;]*m)*["']?\s*(?:=>|:=|[:=])\s*["']?(?P<v>[^\s"',;&{}\[\]()\x1b]{4,})"#
        ),
    )
    .only_if(assigned)
    .to_check(),
];

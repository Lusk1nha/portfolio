//! Cards, e-mail addresses, telephones and IP addresses.

use super::{in_url_userinfo, mentions, rule, Candidate, Rule};

fn luhn(c: &Candidate) -> bool {
    let d: Vec<u32> = c
        .value()
        .iter()
        .filter(|b| b.is_ascii_digit())
        .map(|b| u32::from(b - b'0'))
        .collect();
    if !(13..=19).contains(&d.len()) || !(3..=6).contains(&d[0]) {
        return false;
    }
    let sum: u32 = d
        .iter()
        .rev()
        .enumerate()
        .map(|(i, &n)| match i % 2 {
            0 => n,
            _ if n > 4 => n * 2 - 9,
            _ => n * 2,
        })
        .sum();
    sum % 10 == 0
}

/// `user:password@host` in an address is a credential, not an e-mail, and
/// `icon@2x.png` is a file.
fn an_address_of_someone(c: &Candidate) -> bool {
    let value = c.value();
    let file = [&b".png"[..], b".jpg", b".jpeg", b".gif", b".svg", b".webp"]
        .iter()
        .any(|end| value.len() > end.len() && value[value.len() - end.len()..].eq_ignore_ascii_case(end));
    !file && !in_url_userinfo(c)
}

/// Not a private address, and not a piece of a longer dotted number.
fn public_ip(c: &Candidate) -> bool {
    let after = &c.text[c.end..];
    let longer = matches!(c.before(1), [b'.' | b'0'..=b'9'])
        || matches!(after, [b'0'..=b'9', ..] | [b'.', b'0'..=b'9', ..]);
    // `build=1.2.3.4-rc1` is a version.
    let version = matches!(after, [b'-', next, ..] if next.is_ascii_alphabetic())
        || ["version", "build", "versao"]
            .iter()
            .any(|word| mentions(c.before(10), word));
    let octets: Vec<u8> = std::str::from_utf8(c.value())
        .ok()
        .map(|s| s.split('.').filter_map(|o| o.parse().ok()).collect())
        .unwrap_or_default();
    let private = matches!(
        octets[..],
        [0 | 10 | 127, ..] | [192, 168, ..] | [172, 16..=31, ..]
    );
    !longer && !version && octets.len() == 4 && !private
}

pub const RULES: &[Rule] = &[
    rule("card", r"\b[0-9]([ -]?[0-9]){12,18}\b")
        .only_if(luhn)
        .to_check(),
    rule(
        "email",
        r"\b[A-Za-z0-9_.+-]+@[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*\.[A-Za-z]{2,}\b",
    )
    .only_if(an_address_of_someone),
    rule(
        "phone",
        r"((\+55\s?\(?[0-9]{2}\)?|\([0-9]{2}\))\s?9?[0-9]{4}-?[0-9]{4}|\b[1-9]{2} 9[0-9]{4}-[0-9]{4})\b",
    )
    .to_check(),
    rule(
        "ipv4",
        r"((25[0-5]|2[0-4][0-9]|1?[0-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1?[0-9]?[0-9])",
    )
    .only_if(public_ip)
    .to_check(),
];

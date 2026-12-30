//! Cards, e-mail addresses, telephones and IP addresses.

use super::{rule, Candidate, Rule};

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

/// `user:password@host` in an address is a credential, not an e-mail.
fn not_in_an_address(c: &Candidate) -> bool {
    let before = c.before(256);
    let authority = before
        .iter()
        .rposition(|b| b.is_ascii_whitespace() || *b == b'/')
        .map_or(0, |i| i + 1);
    !(before[..authority].ends_with(b"://"))
}

/// Not a private address, and not a piece of a longer dotted number.
fn public_ip(c: &Candidate) -> bool {
    let after = &c.text[c.end..];
    let longer = matches!(c.before(1), [b'.' | b'0'..=b'9'])
        || matches!(after, [b'0'..=b'9', ..] | [b'.', b'0'..=b'9', ..]);
    let octets: Vec<u8> = std::str::from_utf8(c.value())
        .ok()
        .map(|s| s.split('.').filter_map(|o| o.parse().ok()).collect())
        .unwrap_or_default();
    let private = matches!(
        octets[..],
        [0 | 10 | 127, ..] | [192, 168, ..] | [172, 16..=31, ..]
    );
    !longer && octets.len() == 4 && !private
}

pub const RULES: &[Rule] = &[
    rule("card", r"\b[0-9]([ -]?[0-9]){12,18}\b")
        .only_if(luhn)
        .to_check(),
    rule("email", r"\b[A-Za-z0-9_.+-]+@[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)+\b")
        .only_if(not_in_an_address),
    rule(
        "phone",
        r"(\+55\s?\(?[0-9]{2}\)?|\([0-9]{2}\))\s?9?[0-9]{4}-?[0-9]{4}\b",
    )
    .to_check(),
    rule(
        "ipv4",
        r"((25[0-5]|2[0-4][0-9]|1?[0-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1?[0-9]?[0-9])",
    )
    .only_if(public_ip)
    .to_check(),
];

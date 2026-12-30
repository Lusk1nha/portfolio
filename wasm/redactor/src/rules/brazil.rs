//! CPF and CNPJ, confirmed by their check digits.

use super::{mentions, rule, Candidate, Rule};

fn letters_and_digits(value: &[u8]) -> Vec<u8> {
    value
        .iter()
        .copied()
        .filter(u8::is_ascii_alphanumeric)
        .collect()
}

fn all_the_same(value: &[u8]) -> bool {
    value.iter().all(|b| *b == value[0])
}

fn valid_cpf(c: &Candidate) -> bool {
    let d = letters_and_digits(c.value());
    if d.len() != 11 || all_the_same(&d) {
        return false;
    }
    [9, 10].iter().all(|&n| {
        let sum: u32 = (0..n).map(|i| u32::from(d[i] - b'0') * (n + 1 - i) as u32).sum();
        (sum * 10) % 11 % 10 == u32::from(d[n] - b'0')
    })
}

/// SERPRO's rule, letters included: each value is ASCII minus 48, weights run
/// from 2 to 9 from the right, and a remainder of 0 or 1 gives 0.
fn valid_cnpj(c: &Candidate) -> bool {
    let d = letters_and_digits(c.value());
    if d.len() != 14 || all_the_same(&d) || !d[12..].iter().all(u8::is_ascii_digit) {
        return false;
    }
    [12, 13].iter().all(|&n| {
        let sum: u32 = (0..n)
            .map(|i| u32::from(d[i] - b'0') * (2 + (n - 1 - i) % 8) as u32)
            .sum();
        let rest = sum % 11;
        let digit = if rest < 2 { 0 } else { 11 - rest };
        digit == u32::from(d[n] - b'0')
    })
}

/// A word with letters only is not a number someone registered.
fn bare_cnpj(c: &Candidate) -> bool {
    c.value().iter().filter(|b| b.is_ascii_digit()).count() >= 4 && valid_cnpj(c)
}

pub const RULES: &[Rule] = &[
    rule("cnpj", r"\b[0-9A-Z]{2}\.[0-9A-Z]{3}\.[0-9A-Z]{3}/[0-9A-Z]{4}-[0-9]{2}\b")
        .only_if(valid_cnpj),
    rule("cnpj_bare", r"\b[0-9A-Z]{12}[0-9]{2}\b")
        .only_if(bare_cnpj)
        .sure_if(|c| mentions(c.before(40), "cnpj")),
    rule("cpf", r"\b[0-9]{3}\.[0-9]{3}\.[0-9]{3}-[0-9]{2}\b").only_if(valid_cpf),
    rule("cpf_bare", r"(\b|_)(?P<v>[0-9]{11})\b")
        .only_if(valid_cpf)
        .sure_if(|c| mentions(c.before(40), "cpf")),
];

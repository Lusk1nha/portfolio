//! Runs every rule over a text and settles what overlaps.

use crate::rules::{self, Candidate};
use regex::bytes::{Regex, RegexBuilder};
use std::borrow::Cow;

pub struct Found {
    pub start: usize,
    pub end: usize,
    /// 0 is a term of the visitor's; rule `i` is `i + 1`.
    pub detector: usize,
    pub sure: bool,
}

fn compile(pattern: &str) -> Regex {
    RegexBuilder::new(pattern)
        .unicode(false)
        .build()
        .expect("a rule with a broken pattern")
}

/// In a JSON string a line break is written `\n`, and its letter would glue
/// to the key that follows. The rules see two spaces there instead: same
/// length, so what they find still points into the real text.
fn unescaped_breaks(text: &[u8]) -> Cow<'_, [u8]> {
    let mut seen = Cow::Borrowed(text);
    let mut i = 0;
    while i + 1 < text.len() {
        if text[i] != b'\\' {
            i += 1;
            continue;
        }
        // `\\n` is a backslash and a letter, as in a Windows path.
        if matches!(text[i + 1], b'n' | b'r' | b't') {
            seen.to_mut()[i..i + 2].fill(b' ');
        }
        i += 2;
    }
    seen
}

/// A marker left by an earlier cleaning is not a secret.
fn is_marker(value: &[u8]) -> bool {
    let inner = value.strip_prefix(b"[").unwrap_or(value);
    let inner = inner.strip_suffix(b"]").unwrap_or(inner);
    let digits = inner.iter().rev().take_while(|b| b.is_ascii_digit()).count();
    let name = &inner[..inner.len() - digits];
    digits > 0
        && name.len() > 1
        && name.ends_with(b"_")
        && name.iter().all(|b| b.is_ascii_uppercase() || *b == b'_')
}

pub struct Engine {
    rules: Vec<(&'static rules::Rule, Regex)>,
}

impl Engine {
    pub fn new() -> Self {
        Self {
            rules: rules::all().map(|r| (r, compile(r.pattern))).collect(),
        }
    }

    /// Sorted by start and never overlapping. `terms` come one per line.
    pub fn scan(&self, text: &[u8], terms: &str) -> Vec<Found> {
        let seen = unescaped_breaks(text);
        let text = seen.as_ref();
        let mut found = Vec::new();
        for term in terms.lines().filter(|t| !t.is_empty()) {
            let pattern = compile(&format!("(?i){}", regex::escape(term)));
            found.extend(pattern.find_iter(text).map(|m| Found {
                start: m.start(),
                end: m.end(),
                detector: 0,
                sure: true,
            }));
        }
        for (index, (rule, pattern)) in self.rules.iter().enumerate() {
            // Captures cost more than finding: only rules with a group pay.
            let grouped = pattern.capture_names().flatten().next().is_some();
            let mut push = |start: usize, end: usize| {
                let candidate = Candidate { text, start, end };
                if !is_marker(candidate.value()) && (rule.accept)(&candidate) {
                    found.push(Found {
                        start,
                        end,
                        detector: index + 1,
                        sure: (rule.sure)(&candidate),
                    });
                }
            };
            if grouped {
                for captures in pattern.captures_iter(text) {
                    let secret = ["v", "w", "x"].iter().find_map(|g| captures.name(g));
                    if let Some(v) = secret {
                        push(v.start(), v.end());
                    }
                }
            } else {
                for m in pattern.find_iter(text) {
                    push(m.start(), m.end());
                }
            }
        }
        settle(found)
    }
}

/// Of those that overlap: the one that starts first, then the longest, then the
/// rule that comes first. What a later one reaches beyond it is kept as a finding
/// of its own, so no tail of a secret is ever left in the text.
fn settle(mut found: Vec<Found>) -> Vec<Found> {
    found.sort_by_key(|f| (f.start, usize::MAX - f.end, f.detector));
    let mut end = 0;
    found.retain_mut(|f| {
        let reaches_further = f.end > end;
        if reaches_further {
            f.start = f.start.max(end);
            end = f.end;
        }
        reaches_further
    });
    found
}

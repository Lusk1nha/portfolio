//! One rule, one detector. A new one goes in the file of its family and gets a
//! line in `src/domain/redaction/catalog.ts`; a test keeps the two equal.

mod brazil;
mod credentials;
mod keys;
mod personal;

/// What a rule found, for the checks a pattern cannot express.
pub struct Candidate<'a> {
    pub text: &'a [u8],
    pub start: usize,
    pub end: usize,
}

impl Candidate<'_> {
    pub fn value(&self) -> &[u8] {
        &self.text[self.start..self.end]
    }

    /// Up to `bytes` of what comes before, to look for a word that names it.
    pub fn before(&self, bytes: usize) -> &[u8] {
        &self.text[self.start.saturating_sub(bytes)..self.start]
    }
}

pub struct Rule {
    pub name: &'static str,
    /// A group called `v` marks the secret when the pattern needs what is around.
    pub pattern: &'static str,
    pub accept: fn(&Candidate) -> bool,
    pub sure: fn(&Candidate) -> bool,
}

pub const fn rule(name: &'static str, pattern: &'static str) -> Rule {
    Rule {
        name,
        pattern,
        accept: |_| true,
        sure: |_| true,
    }
}

impl Rule {
    pub const fn only_if(mut self, accept: fn(&Candidate) -> bool) -> Self {
        self.accept = accept;
        self
    }

    pub const fn sure_if(mut self, sure: fn(&Candidate) -> bool) -> Self {
        self.sure = sure;
        self
    }

    /// Right shape, but it may be an ordinary number or word.
    pub const fn to_check(self) -> Self {
        self.sure_if(|_| false)
    }
}

/// In order of precedence: on a tie for the same stretch, the first wins.
pub fn all() -> impl Iterator<Item = &'static Rule> {
    keys::RULES
        .iter()
        .chain(credentials::RULES)
        .chain(brazil::RULES)
        .chain(personal::RULES)
}

/// Whether `word`, lowercase ASCII, appears in `text` whatever its case.
pub fn mentions(text: &[u8], word: &str) -> bool {
    text.windows(word.len())
        .any(|window| window.eq_ignore_ascii_case(word.as_bytes()))
}

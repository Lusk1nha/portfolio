//! One disguise, one file, and one line in `ALL`. A new one also gets a line in
//! `src/domain/trace/trail.ts`; a test keeps the two equal.

mod base64;
mod compressed;
mod escaped;
mod hex;
mod url;

/// What was under a layer.
pub struct Piece {
    pub bytes: Vec<u8>,
    /// How much of the disguised bytes it accounts for.
    pub covers: usize,
    /// False when the end is missing: broken, or longer than the limit.
    pub whole: bool,
}

/// Hands over every stretch that has this disguise, without it. No piece may be
/// longer than the limit, the second argument.
type Peel = fn(&[u8], usize, &mut dyn FnMut(Piece));

#[derive(Clone, Copy, PartialEq)]
pub enum Kind {
    /// Rewrites a character here and there; the rest was readable already.
    Rewrites,
    /// Ordinary text can look like it, and come out as noise.
    Guesses,
    /// Has a header of its own: opening it explains what the bytes were.
    Opens,
}

pub struct Layer {
    pub name: &'static str,
    pub kind: Kind,
    pub peel: Peel,
}

const fn layer(name: &'static str, kind: Kind, peel: Peel) -> Layer {
    Layer { name, kind, peel }
}

pub const ALL: &[Layer] = &[
    layer("url", Kind::Rewrites, url::peel),
    layer("escaped", Kind::Rewrites, escaped::peel),
    layer("base64", Kind::Guesses, base64::peel),
    layer("hex", Kind::Guesses, hex::peel),
    layer("gzip", Kind::Opens, compressed::gzip),
    layer("zlib", Kind::Opens, compressed::zlib),
];

/// The stretches of at least `shortest` bytes that `belongs` accepts.
fn runs(bytes: &[u8], shortest: usize, belongs: fn(&u8) -> bool) -> impl Iterator<Item = &[u8]> {
    bytes
        .split(move |b| !belongs(b))
        .filter(move |run| run.len() >= shortest)
}

/// The value of two hexadecimal digits.
fn hex_byte(pair: &[u8]) -> Option<u8> {
    let digit = |b: u8| (b as char).to_digit(16);
    match pair {
        [high, low] => Some((digit(*high)? * 16 + digit(*low)?) as u8),
        _ => None,
    }
}

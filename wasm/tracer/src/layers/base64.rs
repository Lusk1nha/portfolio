//! Base64, in its usual alphabet or in the one made for addresses.

use super::{runs, Piece};

/// The shortest thing worth finding, an MD5, takes 22.
const SHORTEST: usize = 20;

fn value(byte: u8) -> Option<u32> {
    let value = match byte {
        b'A'..=b'Z' => byte - b'A',
        b'a'..=b'z' => byte - b'a' + 26,
        b'0'..=b'9' => byte - b'0' + 52,
        b'+' | b'-' => 62,
        b'/' | b'_' => 63,
        _ => return None,
    };
    Some(u32::from(value))
}

fn decode(run: &[u8]) -> Vec<u8> {
    let mut out = Vec::with_capacity(run.len() / 4 * 3 + 2);
    for group in run.chunks(4) {
        let bits = (0..4).fold(0, |bits, i| {
            bits << 6 | group.get(i).and_then(|b| value(*b)).unwrap_or(0)
        });
        // Two characters make one byte, three make two, four make three.
        out.extend(&bits.to_be_bytes()[1..group.len()]);
    }
    out
}

/// A slug or a path has the same alphabet, but not the same mixture.
fn looks_random(run: &[u8]) -> bool {
    let share = |is: fn(&u8) -> bool| run.iter().filter(|b| is(b)).count() * 100 / run.len();
    share(u8::is_ascii_uppercase) >= 15
        && share(u8::is_ascii_lowercase) >= 15
        && share(u8::is_ascii_digit) >= 3
}

pub fn peel(bytes: &[u8], _limit: usize, emit: &mut dyn FnMut(Piece)) {
    for run in runs(bytes, SHORTEST, |b| value(*b).is_some()) {
        let covers = if looks_random(run) { run.len() } else { 0 };
        // What comes before may be glued to it, and shift every group.
        for shift in 0..4 {
            emit(Piece {
                bytes: decode(&run[shift..]),
                covers: if shift == 0 { covers } else { 0 },
                whole: true,
            });
        }
    }
}

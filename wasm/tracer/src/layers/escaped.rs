//! `\u0040` and `\/`, as in a JSON written inside another.

use super::{hex_byte, Piece};

/// What an escape stands for, and how many bytes it takes after the backslash.
fn escape(after: &[u8]) -> Option<(char, usize)> {
    match after.first()? {
        b'u' => {
            let high = hex_byte(after.get(1..3)?)?;
            let low = hex_byte(after.get(3..5)?)?;
            // Half of a pair is no character; the marker never needs one.
            let code = u32::from(high) << 8 | u32::from(low);
            Some((char::from_u32(code).unwrap_or('\u{fffd}'), 5))
        }
        b'x' => Some((char::from(hex_byte(after.get(1..3)?)?), 3)),
        b'n' | b'r' | b't' => Some(('\n', 1)),
        mark @ (b'"' | b'\'' | b'\\' | b'/') => Some((char::from(*mark), 1)),
        _ => None,
    }
}

pub fn peel(bytes: &[u8], _limit: usize, emit: &mut dyn FnMut(Piece)) {
    if !bytes.contains(&b'\\') {
        return;
    }
    let mut out = Vec::with_capacity(bytes.len());
    let mut at = 0;
    let mut changed = false;
    while at < bytes.len() {
        let found = (bytes[at] == b'\\')
            .then(|| escape(&bytes[at + 1..]))
            .flatten();
        if let Some((character, length)) = found {
            out.extend(character.encode_utf8(&mut [0; 4]).bytes());
            at += 1 + length;
            changed = true;
        } else {
            out.push(bytes[at]);
            at += 1;
        }
    }
    if changed {
        emit(Piece {
            bytes: out,
            covers: bytes.len(),
            whole: true,
        });
    }
}

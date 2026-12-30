//! `%40`, as in an address or a form.

use super::{hex_byte, Piece};

pub fn peel(bytes: &[u8], _limit: usize, emit: &mut dyn FnMut(Piece)) {
    let mut out = Vec::new();
    let mut at = 0;
    let mut changed = false;
    while at < bytes.len() {
        let decoded = (bytes[at] == b'%')
            .then(|| bytes.get(at + 1..at + 3).and_then(hex_byte))
            .flatten();
        out.push(decoded.unwrap_or(bytes[at]));
        at += if decoded.is_some() { 3 } else { 1 };
        changed |= decoded.is_some();
    }
    if changed {
        emit(Piece {
            bytes: out,
            covers: bytes.len(),
            whole: true,
        });
    }
}

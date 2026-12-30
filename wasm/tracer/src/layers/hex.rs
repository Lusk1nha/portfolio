//! Two hexadecimal digits per byte.

use super::{hex_byte, runs, Piece};

const SHORTEST: usize = 32;

pub fn peel(bytes: &[u8], _limit: usize, emit: &mut dyn FnMut(Piece)) {
    for run in runs(bytes, SHORTEST, u8::is_ascii_hexdigit) {
        // A digit before it may be glued, and shift every pair.
        for shift in 0..2 {
            emit(Piece {
                bytes: run[shift..].chunks_exact(2).filter_map(hex_byte).collect(),
                covers: if shift == 0 { run.len() } else { 0 },
                whole: true,
            });
        }
    }
}

//! Gzip and zlib: the same compression under two headers.

use super::Piece;
use miniz_oxide::inflate::decompress_to_vec_with_limit;

const GZIP: [u8; 3] = [0x1f, 0x8b, 8];
/// A form may carry more than one compressed file.
const MOST: usize = 16;

fn inflate(data: &[u8], limit: usize, covers: usize, emit: &mut dyn FnMut(Piece)) {
    let (bytes, whole) = match decompress_to_vec_with_limit(data, limit) {
        Ok(bytes) => (bytes, true),
        // What came out before it broke is as good as the rest.
        Err(error) => (error.output, false),
    };
    if !bytes.is_empty() {
        emit(Piece {
            bytes,
            covers,
            whole,
        });
    }
}

/// Where the compressed data starts, after the optional fields of the header.
fn gzip_data(member: &[u8]) -> Option<&[u8]> {
    let flags = member.get(3)?;
    // The mark is only three bytes: noise has it by chance, but hardly with
    // flags, a level and a system that exist.
    let exists = flags >> 5 == 0
        && matches!(member.get(8)?, 0 | 2 | 4)
        && matches!(member.get(9)?, 0..=13 | 255);
    if !exists {
        return None;
    }
    let mut rest = member.get(10..)?;
    if flags & 4 != 0 {
        let length = u16::from_le_bytes([*rest.first()?, *rest.get(1)?]);
        rest = rest.get(2 + usize::from(length)..)?;
    }
    for field in [8, 16] {
        if flags & field != 0 {
            let end = rest.iter().position(|b| *b == 0)?;
            rest = &rest[end + 1..];
        }
    }
    if flags & 2 != 0 {
        rest = rest.get(2..)?;
    }
    Some(rest)
}

pub fn gzip(bytes: &[u8], limit: usize, emit: &mut dyn FnMut(Piece)) {
    let starts = bytes
        .windows(GZIP.len())
        .enumerate()
        .filter(|(_, window)| *window == GZIP);
    for (start, _) in starts.take(MOST) {
        if let Some(data) = gzip_data(&bytes[start..]) {
            inflate(data, limit, bytes.len() - start, emit);
        }
    }
}

/// Its header is too short to be looked for anywhere but at the start.
pub fn zlib(bytes: &[u8], limit: usize, emit: &mut dyn FnMut(Piece)) {
    if let [method @ 0x78, flags, data @ ..] = bytes {
        if u16::from_be_bytes([*method, *flags]) % 31 == 0 {
            inflate(data, limit, bytes.len(), emit);
        }
    }
}

//! What is being looked for: the marker itself, and its fingerprints. A hash
//! cannot be undone, so each one is worked out beforehand and compared.

use md5::Md5;
use sha1::Sha1;
use sha2::{Digest, Sha256};

/// In the order of their numbers, after the layers.
pub const FORMS: [&str; 4] = ["plain", "md5", "sha1", "sha256"];

struct Fingerprint {
    raw: Vec<u8>,
    hex: Vec<u8>,
}

impl Fingerprint {
    fn new(raw: &[u8]) -> Self {
        let hex = raw.iter().flat_map(|b| format!("{b:02x}").into_bytes());
        Self {
            hex: hex.collect(),
            raw: raw.to_vec(),
        }
    }
}

pub struct Marker {
    /// Lowercase, as trackers write an address before hashing it.
    plain: Vec<u8>,
    fingerprints: [Fingerprint; 3],
}

impl Marker {
    pub fn new(marker: &[u8]) -> Self {
        let plain = marker.to_ascii_lowercase();
        let fingerprints = [
            Fingerprint::new(&Md5::digest(&plain)),
            Fingerprint::new(&Sha1::digest(&plain)),
            Fingerprint::new(&Sha256::digest(&plain)),
        ];
        Self {
            plain,
            fingerprints,
        }
    }

    /// Which of `FORMS` are in the text, by their position there.
    pub fn forms_in(&self, bytes: &[u8]) -> impl Iterator<Item = usize> {
        let plain = contains(bytes, &self.plain, u8::to_ascii_lowercase);
        let hashed = self.fingerprints.each_ref().map(|f| {
            contains(bytes, &f.hex, u8::to_ascii_lowercase) || contains(bytes, &f.raw, |b| *b)
        });
        std::iter::once(plain)
            .chain(hashed)
            .enumerate()
            .filter_map(|(form, found)| found.then_some(form))
    }
}

fn contains(bytes: &[u8], needle: &[u8], fold: fn(&u8) -> u8) -> bool {
    let Some((first, rest)) = needle.split_first() else {
        return false;
    };
    bytes.windows(needle.len()).any(|window| {
        fold(&window[0]) == *first && window[1..].iter().map(fold).eq(rest.iter().copied())
    })
}

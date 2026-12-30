//! Takes the layers off, one inside the other, and looks under each.

use crate::layers::{self, Kind, Layer};
use crate::marker::Marker;

/// Layers one inside the other. Nobody was seen using more than three.
const DEEPEST: usize = 6;
/// What one piece may grow to, however small it was when compressed.
const LARGEST: usize = 32 << 20;
/// Bytes to look at in total: this many, and more for each byte that came in.
const BASE_WORK: usize = 64 << 20;
const WORK_PER_BYTE: usize = 24;
/// An address takes at least this much once encrypted. What is shorter and
/// cannot be read is an identifier.
const SMALLEST_CONTENT: usize = 48;

/// The layers taken off, in order, and then the form of the marker.
pub type Trail = Vec<usize>;

/// Whether the absence of a trail means anything.
#[derive(Clone, Copy)]
pub enum Outcome {
    /// Everything was understood.
    Read = 0,
    /// Most of it is encrypted, or in a format that is not known here.
    Opaque = 1,
    /// It was too much, or broken, and a part was not looked at.
    Cut = 2,
}

pub struct Found {
    pub outcome: Outcome,
    pub trails: Vec<Trail>,
}

struct Search<'a> {
    marker: &'a Marker,
    path: Vec<usize>,
    trails: Vec<Trail>,
    work: usize,
    opaque: bool,
    cut: bool,
}

/// Binary data nearly never happens to be valid UTF-8 without controls.
fn is_text(bytes: &[u8]) -> bool {
    let controls = bytes
        .iter()
        .filter(|b| b.is_ascii_control() && !b.is_ascii_whitespace())
        .count();
    controls * 100 <= bytes.len() && std::str::from_utf8(bytes).is_ok()
}

impl Search<'_> {
    fn look(&mut self, bytes: &[u8]) {
        for form in self.marker.forms_in(bytes) {
            let mut trail = self.path.clone();
            trail.push(layers::ALL.len() + form);
            self.trails.push(trail);
        }
    }

    /// `share` is how much of the whole these bytes stand for, from 0 to 1.
    fn visit(&mut self, bytes: &[u8], share: f32, guessed: bool) {
        if bytes.len() > self.work {
            self.cut = true;
            return;
        }
        self.work -= bytes.len();

        let trails_before = self.trails.len();
        self.look(bytes);

        let text = is_text(bytes);
        let mut opened = false;
        for (index, layer) in layers::ALL.iter().enumerate() {
            // Noise has runs that look like anything: only what has a header of
            // its own is worth opening there.
            if guessed && !text && layer.kind != Kind::Opens {
                continue;
            }
            opened |= self.peel(index, layer, bytes, share, text);
        }

        let understood = text || opened || self.trails.len() > trails_before;
        if !understood && share >= 0.5 && bytes.len() >= SMALLEST_CONTENT {
            self.opaque = true;
        }
    }

    /// Whether a compressed content was opened, which explains the bytes.
    fn peel(&mut self, index: usize, layer: &Layer, bytes: &[u8], share: f32, text: bool) -> bool {
        let mut opened = false;
        let limit = LARGEST.min(self.work);
        (layer.peel)(bytes, limit, &mut |piece| {
            if self.path.len() == DEEPEST {
                // Guesses go on forever; the others mean something was left.
                self.cut |= layer.kind != Kind::Guesses;
                return;
            }
            self.cut |= !piece.whole;
            opened |= layer.kind == Kind::Opens;
            let covered = piece.covers as f32 / bytes.len() as f32;
            self.path.push(index);
            if !text && layer.kind == Kind::Rewrites {
                // A form may have text next to an image. The rest only got
                // spoiled: nothing in it can be opened any more.
                self.look(&piece.bytes);
            } else {
                self.visit(&piece.bytes, share * covered, layer.kind == Kind::Guesses);
            }
            self.path.pop();
        });
        opened
    }
}

/// Whether every step of `shorter` is in `longer`, in the same order.
fn within(shorter: &Trail, longer: &Trail) -> bool {
    let mut steps = longer.iter();
    shorter.iter().all(|step| steps.any(|other| other == step))
}

/// The same marker is reached by more than one way, as when undoing `%2B` comes
/// first or last. Only the shortest explanation of each stays.
fn simplest(mut trails: Vec<Trail>) -> Vec<Trail> {
    trails.sort_by_key(Vec::len);
    let mut kept: Vec<Trail> = Vec::new();
    for trail in trails {
        if !kept.iter().any(|shorter| within(shorter, &trail)) {
            kept.push(trail);
        }
    }
    kept
}

pub fn search(bytes: &[u8], marker: &Marker) -> Found {
    let mut search = Search {
        marker,
        path: Vec::new(),
        trails: Vec::new(),
        work: BASE_WORK.saturating_add(bytes.len().saturating_mul(WORK_PER_BYTE)),
        opaque: false,
        cut: false,
    };
    search.visit(bytes, 1.0, false);
    let outcome = if search.cut {
        Outcome::Cut
    } else if search.opaque {
        Outcome::Opaque
    } else {
        Outcome::Read
    };
    Found {
        outcome,
        trails: simplest(search.trails),
    }
}

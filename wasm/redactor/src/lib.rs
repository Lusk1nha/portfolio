//! The detection engine of limpa-log.
//!
//! The page writes a text into memory and reads back where the sensitive
//! stretches are. Nothing else crosses: no text is built here, and there is
//! nothing this module can call.

mod engine;
mod rules;

use std::cell::RefCell;

thread_local! {
    static ENGINE: engine::Engine = engine::Engine::new();
    /// The last answer, kept alive while the page reads it.
    static ANSWER: RefCell<Vec<u32>> = const { RefCell::new(Vec::new()) };
    static NAMES: String = std::iter::once("term")
        .chain(rules::all().map(|rule| rule.name))
        .collect::<Vec<_>>()
        .join("\n");
}

/// Room for `length` bytes of input.
#[no_mangle]
pub extern "C" fn alloc(length: usize) -> *mut u8 {
    Box::into_raw(vec![0u8; length].into_boxed_slice()).cast()
}

/// # Safety
/// `pointer` and `length` must come from one call to `alloc`.
#[no_mangle]
pub unsafe extern "C" fn dealloc(pointer: *mut u8, length: usize) {
    drop(Box::from_raw(std::ptr::slice_from_raw_parts_mut(pointer, length)));
}

/// The names of the detectors, one per line, in the order of their numbers.
#[no_mangle]
pub extern "C" fn names_pointer() -> *const u8 {
    NAMES.with(|names| names.as_ptr())
}

#[no_mangle]
pub extern "C" fn names_length() -> usize {
    NAMES.with(String::len)
}

/// Scans UTF-8 text. Answers how many findings there are; `answer_pointer` then
/// gives three numbers for each: start, end and `detector * 2 + unsure`, the
/// offsets counted in UTF-16 units as JavaScript does.
///
/// # Safety
/// Both pairs must describe memory from `alloc` that was filled with UTF-8.
#[no_mangle]
pub unsafe extern "C" fn scan(
    text: *const u8,
    text_length: usize,
    terms: *const u8,
    terms_length: usize,
) -> usize {
    let text = std::slice::from_raw_parts(text, text_length);
    let terms = std::str::from_utf8(std::slice::from_raw_parts(terms, terms_length)).unwrap_or("");
    let found = ENGINE.with(|engine| engine.scan(text, terms));

    let mut counted = (0usize, 0u32);
    let mut utf16 = |byte: usize| {
        // Each character counts once where it starts; four bytes make two units.
        for &b in &text[counted.0..byte] {
            counted.1 += u32::from(b & 0xC0 != 0x80) + u32::from(b >= 0xF0);
        }
        counted.0 = byte;
        counted.1
    };
    let answer: Vec<u32> = found
        .iter()
        .flat_map(|f| {
            [
                utf16(f.start),
                utf16(f.end),
                f.detector as u32 * 2 + u32::from(!f.sure),
            ]
        })
        .collect();
    ANSWER.with(|a| *a.borrow_mut() = answer);
    found.len()
}

#[no_mangle]
pub extern "C" fn answer_pointer() -> *const u32 {
    ANSWER.with(|a| a.borrow().as_ptr())
}

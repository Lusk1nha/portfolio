//! The search engine of Rastro.
//!
//! The page writes some bytes and a marker into memory, and reads back whether
//! the marker is in there and under which disguises. The engine knows nothing
//! of sites or recordings, and there is nothing this module can call.

mod layers;
mod marker;
mod search;

use std::cell::RefCell;

thread_local! {
    /// The last answer, kept alive while the page reads it.
    static ANSWER: RefCell<Vec<u32>> = const { RefCell::new(Vec::new()) };
    static NAMES: String = layers::ALL
        .iter()
        .map(|layer| layer.name)
        .chain(marker::FORMS)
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
    drop(Box::from_raw(std::ptr::slice_from_raw_parts_mut(
        pointer, length,
    )));
}

/// The names of the steps of a trail, one per line, in the order of their
/// numbers: the layers, then the forms the marker may have under them.
#[no_mangle]
pub extern "C" fn names_pointer() -> *const u8 {
    NAMES.with(|names| names.as_ptr())
}

#[no_mangle]
pub extern "C" fn names_length() -> usize {
    NAMES.with(String::len)
}

/// Looks for the marker. Answers how many numbers `answer_pointer` then gives:
/// the outcome, and for each trail how many steps it has and which.
///
/// # Safety
/// Both pairs must describe memory from `alloc`.
#[no_mangle]
pub unsafe extern "C" fn trace(
    bytes: *const u8,
    bytes_length: usize,
    marker: *const u8,
    marker_length: usize,
) -> usize {
    let bytes = std::slice::from_raw_parts(bytes, bytes_length);
    let marker = std::slice::from_raw_parts(marker, marker_length);
    let found = search::search(bytes, &marker::Marker::new(marker));

    let mut answer = vec![found.outcome as u32];
    for trail in &found.trails {
        answer.push(trail.len() as u32);
        answer.extend(trail.iter().map(|step| *step as u32));
    }
    let length = answer.len();
    ANSWER.with(|a| *a.borrow_mut() = answer);
    length
}

#[no_mangle]
pub extern "C" fn answer_pointer() -> *const u32 {
    ANSWER.with(|a| a.borrow().as_ptr())
}

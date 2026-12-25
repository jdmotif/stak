// A worker has no page. The few things the drawing code asks a page for are given here, before that code starts.
globalThis.document||={createElement:()=>new OffscreenCanvas(1,1),fonts:globalThis.fonts}

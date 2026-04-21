let clipboard_buffer = "";

/* =========================
   Utility: safe focus reset
   ========================= */
function reset_firefox_input() {
    const canvas = document.getElementById("glcanvas");
    if (!canvas) return;

    // 1. Release pointer lock (critical)
    if (document.pointerLockElement === canvas) {
        document.exitPointerLock();
    }

    // 2. Blur first (forces Firefox to drop broken focus chain)
    canvas.blur();

    // 3. Clear any selection state in document
    window.getSelection()?.removeAllRanges();

    // 4. Re-focus AFTER a delay (important for Firefox scheduling)
    setTimeout(() => {
        canvas.focus({ preventScroll: true });
    }, 100);
}
/* =========================
   Plugin registration
   ========================= */
function register_plugin(importObject) {

    /* =========================
       COPY
       ========================= */
    importObject.env.mq_copy_to_clipboard = function(ptr, len) {
        try {
            const text = new TextDecoder().decode(
                new Uint8Array(wasm_memory.buffer, ptr, len)
            );

            navigator.clipboard.writeText(text);
        } catch (e) {
            console.error("[clipboard] copy failed:", e);
        }
    };

    /* =========================
       REQUEST PASTE (async)
       ========================= */
    importObject.env.mq_request_paste = async function() {
        try {
            clipboard_buffer = await navigator.clipboard.readText();
        } catch (e) {
            clipboard_buffer = "";
        }

        // 🔥 CRITICAL FIX FOR FIREFOX FOCUS BUG
        reset_firefox_input();
    };

    /* =========================
       GET LENGTH
       ========================= */
    importObject.env.mq_get_paste_len = function() {
        return clipboard_buffer.length;
    };

    /* =========================
       FILL RUST BUFFER
       (Rust allocates memory)
       ========================= */
    importObject.env.mq_fill_paste_buffer = function(ptr) {
        if (!clipboard_buffer) return;

        const bytes = new TextEncoder().encode(clipboard_buffer);
        new Uint8Array(wasm_memory.buffer, ptr, bytes.length)
            .set(bytes);
    };

    /* =========================
       CLEAR BUFFER
       ========================= */
    importObject.env.mq_clear_paste = function() {
        clipboard_buffer = "";
    };
}

/* =========================
   REQUIRED Miniquad metadata
   ========================= */
miniquad_add_plugin({
    name: "clipboard",
    version: "1.0.0",
    register_plugin
});

/* =========================
   OPTIONAL: ensure canvas focus on load
   ========================= */
window.addEventListener("load", () => {
    const canvas = document.getElementById("glcanvas");
    if (canvas) canvas.focus();
});
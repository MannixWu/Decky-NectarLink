"""Own the X11 CLIPBOARD selection and serve text from a file.

Run as the session user (deck). The headless NectarLink host is offscreen and the
Decky backend runs as root (which X rejects), so this deck-owned bridge is what
makes received clipboard pasteable in Steam's game-mode keyboard and desktop apps.
"""
import ctypes
import os
import select
import struct
import sys
import time

X = ctypes.CDLL("libX11.so.6")
X.XOpenDisplay.argtypes = [ctypes.c_char_p]
X.XOpenDisplay.restype = ctypes.c_void_p
X.XCreateSimpleWindow.argtypes = [ctypes.c_void_p, ctypes.c_ulong, ctypes.c_int, ctypes.c_int, ctypes.c_uint, ctypes.c_uint, ctypes.c_uint, ctypes.c_ulong, ctypes.c_ulong]
X.XCreateSimpleWindow.restype = ctypes.c_ulong
X.XInternAtom.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_int]
X.XInternAtom.restype = ctypes.c_ulong
X.XSetSelectionOwner.argtypes = [ctypes.c_void_p, ctypes.c_ulong, ctypes.c_ulong, ctypes.c_ulong]
X.XChangeProperty.argtypes = [ctypes.c_void_p, ctypes.c_ulong, ctypes.c_ulong, ctypes.c_ulong, ctypes.c_int, ctypes.c_int, ctypes.c_void_p, ctypes.c_int]
X.XSendEvent.argtypes = [ctypes.c_void_p, ctypes.c_ulong, ctypes.c_int, ctypes.c_long, ctypes.c_void_p]
X.XNextEvent.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
X.XPending.argtypes = [ctypes.c_void_p]
X.XPending.restype = ctypes.c_int
X.XConnectionNumber.argtypes = [ctypes.c_void_p]
X.XConnectionNumber.restype = ctypes.c_int
X.XFlush.argtypes = [ctypes.c_void_p]
X.XConvertSelection.argtypes = [ctypes.c_void_p, ctypes.c_ulong, ctypes.c_ulong, ctypes.c_ulong, ctypes.c_ulong, ctypes.c_ulong]
X.XGetWindowProperty.argtypes = [ctypes.c_void_p, ctypes.c_ulong, ctypes.c_ulong, ctypes.c_long, ctypes.c_long, ctypes.c_int, ctypes.c_ulong, ctypes.POINTER(ctypes.c_ulong), ctypes.POINTER(ctypes.c_int), ctypes.POINTER(ctypes.c_ulong), ctypes.POINTER(ctypes.c_ulong), ctypes.POINTER(ctypes.c_void_p)]
X.XFree.argtypes = [ctypes.c_void_p]
X.XCloseDisplay.argtypes = [ctypes.c_void_p]

SelectionRequest = 30
SelectionClear = 29
CurrentTime = 0
PropModeReplace = 0


class SelReq(ctypes.Structure):
    _fields_ = [
        ("type", ctypes.c_int), ("serial", ctypes.c_ulong), ("send_event", ctypes.c_int),
        ("display", ctypes.c_void_p), ("owner", ctypes.c_ulong), ("requestor", ctypes.c_ulong),
        ("selection", ctypes.c_ulong), ("target", ctypes.c_ulong), ("property", ctypes.c_ulong),
        ("time", ctypes.c_ulong),
    ]


class SelNotify(ctypes.Structure):
    _fields_ = [
        ("type", ctypes.c_int), ("serial", ctypes.c_ulong), ("send_event", ctypes.c_int),
        ("display", ctypes.c_void_p), ("requestor", ctypes.c_ulong), ("selection", ctypes.c_ulong),
        ("target", ctypes.c_ulong), ("property", ctypes.c_ulong), ("time", ctypes.c_ulong),
    ]


def read_clipboard(display):
    d = X.XOpenDisplay(display.encode())
    if not d:
        return ""
    X.XDefaultRootWindow.argtypes = [ctypes.c_void_p]
    X.XDefaultRootWindow.restype = ctypes.c_ulong
    root = X.XDefaultRootWindow(d)
    win = X.XCreateSimpleWindow(d, root, 0, 0, 1, 1, 0, 0, 0)
    clip = X.XInternAtom(d, b"CLIPBOARD", False)
    utf8 = X.XInternAtom(d, b"UTF8_STRING", False)
    prop = X.XInternAtom(d, b"NL_READ", False)
    X.XConvertSelection(d, clip, utf8, prop, win, CurrentTime)
    ev = (ctypes.c_byte * 192)()
    fd = X.XConnectionNumber(d)
    got = False
    for _ in range(50):
        select.select([fd], [], [], 0.2)
        while X.XPending(d):
            X.XNextEvent(d, ev)
            if ctypes.cast(ev, ctypes.POINTER(ctypes.c_int))[0] == 31:
                got = True
        if got:
            break
    text = ""
    if got:
        at = ctypes.c_ulong(); fmt = ctypes.c_int(); n = ctypes.c_ulong()
        left = ctypes.c_ulong(); data = ctypes.c_void_p()
        X.XGetWindowProperty(d, win, prop, 0, 1 << 20, False, utf8,
                             ctypes.byref(at), ctypes.byref(fmt), ctypes.byref(n),
                             ctypes.byref(left), ctypes.byref(data))
        if data.value:
            text = ctypes.string_at(data.value, n.value).decode("utf-8", "replace")
            X.XFree(data)
    X.XCloseDisplay(d)
    return text


def main():
    if len(sys.argv) > 1 and sys.argv[1] == "--read":
        sys.stdout.write(read_clipboard(sys.argv[2] if len(sys.argv) > 2 else ":0"))
        return 0
    path = sys.argv[1]
    display = sys.argv[2] if len(sys.argv) > 2 else ":0"
    pidfile = sys.argv[3] if len(sys.argv) > 3 else None
    if pidfile:
        with open(pidfile, "w") as f:
            f.write(str(os.getpid()))
    d = X.XOpenDisplay(display.encode())
    if not d:
        return 1
    X.XDefaultRootWindow.argtypes = [ctypes.c_void_p]
    X.XDefaultRootWindow.restype = ctypes.c_ulong
    root = X.XDefaultRootWindow(d)
    win = X.XCreateSimpleWindow(d, root, 0, 0, 1, 1, 0, 0, 0)
    clip = X.XInternAtom(d, b"CLIPBOARD", False)
    utf8 = X.XInternAtom(d, b"UTF8_STRING", False)
    string = X.XInternAtom(d, b"STRING", False)
    text_atom = X.XInternAtom(d, b"TEXT", False)
    targets = X.XInternAtom(d, b"TARGETS", False)

    text = ""
    mtime = None
    fd = X.XConnectionNumber(d)
    ev = (ctypes.c_byte * 192)()
    while True:
        try:
            st = os.stat(path)
            if mtime is None or st.st_mtime != mtime:
                mtime = st.st_mtime
                with open(path, "r", encoding="utf-8") as f:
                    text = f.read()
                X.XSetSelectionOwner(d, clip, win, CurrentTime)
        except FileNotFoundError:
            pass
        select.select([fd], [], [], 0.3)
        while X.XPending(d):
            X.XNextEvent(d, ev)
            etype = ctypes.cast(ev, ctypes.POINTER(ctypes.c_int))[0]
            if etype == SelectionRequest:
                req = ctypes.cast(ev, ctypes.POINTER(SelReq))[0]
                prop = req.property or req.target
                if req.target == targets:
                    atoms = (ctypes.c_ulong * 4)(targets, utf8, string, text_atom)
                    X.XChangeProperty(d, req.requestor, prop, targets, 32, PropModeReplace, atoms, 4)
                elif req.target in (utf8, string, text_atom):
                    data = text.encode("utf-8")
                    buf = ctypes.create_string_buffer(data)
                    X.XChangeProperty(d, req.requestor, prop, req.target, 8, PropModeReplace, buf, len(data))
                else:
                    prop = 0
                n = SelNotify()
                n.type = 31
                n.requestor = req.requestor
                n.selection = req.selection
                n.target = req.target
                n.property = prop
                n.time = req.time
                X.XSendEvent(d, req.requestor, False, 0, ctypes.byref(n))
            elif etype == SelectionClear:
                pass
        X.XFlush(d)


if __name__ == "__main__":
    sys.exit(main())
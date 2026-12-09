import os
import sys
import gi
from gi.repository import Gio, GLib

bus = Gio.bus_get_sync(Gio.BusType.SESSION, None)
uniq = bus.get_unique_name()[1:].replace('.', '_')
loop = GLib.MainLoop()


def call(method, params, token):
    path = f"/org/freedesktop/portal/desktop/request/{uniq}/{token}"
    box = {}
    sub = bus.signal_subscribe(None, "org.freedesktop.portal.Request", "Response", path, None, 0,
                               lambda *a: box.update(args=a) or loop.quit())
    tid = GLib.timeout_add_seconds(10, lambda: loop.quit() or False)
    bus.call_sync("org.freedesktop.portal.Desktop", "/org/freedesktop/portal/desktop",
                  "org.freedesktop.portal.ScreenCast", method, params, None, 0, 5000, None)
    loop.run()
    if box:
        GLib.source_remove(tid)
    bus.signal_unsubscribe(sub)
    if not box or box["args"][5][0] != 0:
        raise SystemExit(f"{method} failed")
    return box["args"][5][1]


r = call("CreateSession", GLib.Variant("(a{sv})", ({
    "handle_token": GLib.Variant("s", "ka1"),
    "session_handle_token": GLib.Variant("s", "kas1")},)), "ka1")
session = r["session_handle"]
call("SelectSources", GLib.Variant("(oa{sv})", (session, {
    "types": GLib.Variant("u", 1), "multiple": GLib.Variant("b", False),
    "handle_token": GLib.Variant("s", "ka2")},)), "ka2")
r = call("Start", GLib.Variant("(osa{sv})", (session, "", {
    "handle_token": GLib.Variant("s", "ka3")},)), "ka3")
print("keepalive session", session, "streams", r["streams"], flush=True)
if len(sys.argv) > 1:
    with open(sys.argv[1], "w") as f:
        f.write(str(os.getpid()))
# Never Close: gamescope-xwm segfaults in vulkan teardown when the last
# ScreenCast session ends, which restarts the whole Steam session.
loop.run()
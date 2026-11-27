import ctypes, sys, os
L = ctypes.CDLL('/usr/lib/x86_64-linux-gnu/libarchive.so.13')
L.archive_read_new.restype = ctypes.c_void_p
L.archive_entry_pathname.restype = ctypes.c_char_p
L.archive_entry_size.restype = ctypes.c_int64
L.archive_error_string.restype = ctypes.c_char_p
src, dst = sys.argv[1], sys.argv[2]
a = L.archive_read_new()
L.archive_read_support_format_all(ctypes.c_void_p(a))
L.archive_read_support_filter_all(ctypes.c_void_p(a))
if L.archive_read_open_filename(ctypes.c_void_p(a), src.encode(), 1<<20) != 0:
    print('open fail', L.archive_error_string(ctypes.c_void_p(a))); sys.exit(1)
e = ctypes.c_void_p()
n = 0
buf = ctypes.create_string_buffer(1<<20)
while L.archive_read_next_header(ctypes.c_void_p(a), ctypes.byref(e)) == 0:
    p = L.archive_entry_pathname(e).decode('utf-8','replace')
    out = os.path.normpath(os.path.join(dst, p))
    if not out.startswith(os.path.abspath(dst)+os.sep) and os.path.abspath(out)!=os.path.abspath(dst):
        out = os.path.join(dst, os.path.basename(p))
    if p.endswith('/'):
        os.makedirs(out, exist_ok=True); continue
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out,'wb') as f:
        while True:
            r = L.archive_read_data(ctypes.c_void_p(a), buf, len(buf))
            if r <= 0: break
            f.write(buf.raw[:r])
    n += 1
print('extracted', n, 'files')
L.archive_read_free(ctypes.c_void_p(a))

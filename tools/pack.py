import zipfile, sys

src, dex, out = sys.argv[1], sys.argv[2], sys.argv[3]
zin = zipfile.ZipFile(src)
zout = zipfile.ZipFile(out, 'w')
for info in zin.infolist():
    data = zin.read(info.filename)
    ni = zipfile.ZipInfo(info.filename, date_time=(2026, 1, 1, 0, 0, 0))
    ni.compress_type = zipfile.ZIP_STORED if info.filename == 'resources.arsc' or info.filename.endswith('.png') else info.compress_type
    ni.external_attr = info.external_attr
    zout.writestr(ni, data)
ni = zipfile.ZipInfo('classes.dex', date_time=(2026, 1, 1, 0, 0, 0))
ni.compress_type = zipfile.ZIP_DEFLATED
with open(dex, 'rb') as f:
    zout.writestr(ni, f.read())
zout.close()

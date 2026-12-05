module.exports = (req, res) => {
  const id = String(req.query.id || ''), m = (process.env.BLOB_READ_WRITE_TOKEN || '').match(/^vercel_blob_rw_([a-z0-9]+)_/i);
  if (!/^[0-9a-f]{32}$/.test(id) || !m) return res.status(404).end();
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.redirect(302, 'https://' + m[1].toLowerCase() + '.public.blob.vercel-storage.com/blobs/' + id);
};

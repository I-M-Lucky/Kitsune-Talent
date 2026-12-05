const { handleUpload } = require('@vercel/blob/client');
const KEY = 'AIzaSyDTOLoCALUvQcMM0oRjW9LB9csOCohjTM0'; // Firebase web key (public identifier)
module.exports = async (req, res) => {
  try {
    const body = req.body || {};
    if (body.type === 'blob.generate-client-token') {
      const t = (req.headers.authorization || '').replace('Bearer ', '');
      if (!t) throw new Error('Not signed in');
      const v = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: t }) });
      if (!v.ok) throw new Error('Sign-in check failed (' + v.status + ')');
    }
    const json = await handleUpload({
      body, request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!/^blobs\/[0-9a-f]{32}$/.test(pathname)) throw new Error('Bad path');
        return { allowedContentTypes: ['image/*', 'application/pdf', 'video/*'], maximumSizeInBytes: 25 * 1024 * 1024, addRandomSuffix: false };
      },
      onUploadCompleted: async () => {},
    });
    return res.status(200).json(json);
  } catch (e) { console.error('blob-upload:', e && e.message); return res.status(400).json({ error: String((e && e.message) || e).slice(0, 200) }); }
};

// Statiske filer sendes alltid i sin helhet. Safari på iPhone krever at video
// kan hentes i deler (HTTP Range), så for .mp4 klippes delen ut her.
export default {
  async fetch(request, env) {
    const res = await env.ASSETS.fetch(request);
    if (!new URL(request.url).pathname.endsWith(".mp4") || res.status !== 200) return res;

    const headers = new Headers(res.headers);
    headers.set("Accept-Ranges", "bytes");
    const [, a, b] = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") || "") || [];
    const ifRange = request.headers.get("If-Range");
    const ugyldig = (!a && !b) || (a && b && Number(b) < Number(a));
    if (request.method !== "GET" || ugyldig || (ifRange && ifRange !== headers.get("ETag"))) {
      return new Response(res.body, { headers });
    }

    // Filene er på høyst 25 MB, så hele filen får plass i minnet.
    const fil = await res.arrayBuffer();
    const size = fil.byteLength;
    const start = a ? Number(a) : Math.max(0, size - Number(b));
    const end = a && b ? Math.min(Number(b), size - 1) : size - 1;
    headers.delete("Content-Length");
    if (start >= size) {
      headers.set("Content-Range", `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    return new Response(new Uint8Array(fil, start, end - start + 1), { status: 206, headers });
  },
};

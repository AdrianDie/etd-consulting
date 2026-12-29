// Statiske filer sendes alltid i sin helhet. Safari på iPhone krever at video
// kan hentes i deler (HTTP Range), så for .mp4 klippes delen ut her.
export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === "/tell") return tell(request, env);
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

// Teller hendelser på landingssiden per dag. Lagrer bare summen, aldri hvem, IP eller nettleser.
const HENDELSER = ["besok", "ring", "skjema-startet", "skjema-sendt", "skjema-feilet", "epost", "video"];
async function tell(request, env) {
  const svar = new Response(null, { status: 204 });
  if (request.method !== "POST" || request.headers.get("Origin") !== new URL(request.url).origin) return svar;
  const [hva, fra = ""] = (await request.text()).slice(0, 120).split("|");
  if (!HENDELSER.includes(hva) || !/^[a-z0-9-]{0,60}$/.test(fra)) return svar;
  const dag = new Date().toISOString().slice(0, 10);
  try {
    // Høyst 300 ulike rader per dag, så ingen kan fylle databasen.
    await env.TALL.prepare(
      `INSERT INTO tall (dag, hva, fra, antall) SELECT ?1, ?2, ?3, 1
       WHERE (SELECT COUNT(*) FROM tall WHERE dag = ?1) < 300
       ON CONFLICT (dag, hva, fra) DO UPDATE SET antall = antall + 1`
    ).bind(dag, hva, fra || "ikke-merket").run();
  } catch (e) { console.error("Telling feilet:", e && e.message); }
  return svar;
}

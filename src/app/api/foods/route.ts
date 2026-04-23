import { NextResponse } from "next/server";

const URLS = [
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vTXf_-nQiNbr4gFK_Gd9nOAVEnBmfIZcyFgTbt3FguAYcR3GhtTz1WxaPDB5cqFhmAXbis2luXS3WlR/pub?output=csv",
];

export async function GET() {
  let lastError = "";

  for (const url of URLS) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0" },
        redirect: "follow",
        next: { revalidate: 3600 }, // cache 1 hour on Vercel
      });

      if (res.ok) {
        const csv = await res.text();
        return new NextResponse(csv, {
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        });
      }
      lastError = `HTTP ${res.status} from ${url}`;
    } catch (e: unknown) {
      lastError = (e as Error).message;
    }
  }

  return NextResponse.json(
    {
      error: "No se pudo acceder a la hoja de Google Sheets.",
      detail: lastError,
      hint: 'Asegúrate de haber publicado la hoja: Archivo → Publicar en la web → CSV → Publicar',
    },
    { status: 502 }
  );
}

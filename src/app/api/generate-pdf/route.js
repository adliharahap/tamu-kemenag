import { createElement } from "react";
import { NextResponse } from "next/server";
import ReactPDF from "@react-pdf/renderer";
import { GenerateBukuTamuPdf } from "@/app/pdf/ExportBukuTamuPdf";
import { SESSION_COOKIE_NAME, verifySession } from "../../../../utils/sessionCookie";

export const maxDuration = 60;

export async function POST(request) {
  try {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySession(token);
    if (!session || session.status !== "verified") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    // Ambil semua properti yang dikirim dari frontend
    const { dataTamu, tanggalFilter, alamat, pdfOrientation } = body;

    const logoSrc = `${process.env.NEXT_PUBLIC_APP_URL}/logo3.png`;
    // Pastikan Anda mengatur NEXT_PUBLIC_APP_URL di file .env.local
    // Contoh: NEXT_PUBLIC_APP_URL=http://localhost:3000

    if (!dataTamu || !tanggalFilter || !alamat || !pdfOrientation) {
      return NextResponse.json({ message: "Data tidak lengkap" }, { status: 400 });
    }

    if (Array.isArray(dataTamu) && dataTamu.length > 1000) {
      return NextResponse.json(
        { message: "Data terlalu besar untuk server, alihkan ke pemrosesan client." },
        { status: 413 }
      );
    }

    // Render komponen React menjadi stream PDF
    const pdfStream = await ReactPDF.renderToStream(
      createElement(GenerateBukuTamuPdf, {
        logoSrc,
        dataTamu,
        tanggalFilter,
        alamat,
        orientation: pdfOrientation,
      })
    );

    const response = new Response(pdfStream, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="laporan-buku-tamu.pdf"`,
      },
    });

    return response;

  } catch (error) {
    console.error("Gagal membuat PDF:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan saat membuat PDF" },
      { status: 500 }
    );
  }
}

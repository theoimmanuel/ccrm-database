import { NextResponse } from "next/server";
import { QUERY_PRESETS } from "@/data/mock-data";
import type { ScreeningCard, ScreeningResult } from "@/types/tprm";

interface ScreeningRequestBody {
  name?: string;
  reg?: string;
  ubo?: string;
  connectors?: {
    ahu?: boolean;
    ppatk?: boolean;
    sanctions?: boolean;
    media?: boolean;
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ScreeningRequestBody;
    const name = (body.name || "").trim();

    if (!name) {
      return NextResponse.json(
        { error: "Nama badan usaha / counterparty wajib diisi." },
        { status: 400 }
      );
    }

    const reg = (body.reg || "").trim() || "ID-REG-2026-881";
    const ubo = (body.ubo || "").trim() || "Tidak Tercantum";
    const connectors = {
      ahu: body.connectors?.ahu ?? true,
      ppatk: body.connectors?.ppatk ?? true,
      sanctions: body.connectors?.sanctions ?? true,
      media: body.connectors?.media ?? true,
    };

    const lowerName = name.toLowerCase();
    let baseResult: ScreeningResult;

    if (lowerName.includes("caspian")) {
      baseResult = { ...QUERY_PRESETS.pep };
    } else if (lowerName.includes("lemigas") || lowerName.includes("blu")) {
      baseResult = { ...QUERY_PRESETS.blu };
    } else if (lowerName.includes("nusantara")) {
      baseResult = { ...QUERY_PRESETS.clean };
    } else {
      const isRisky =
        ubo.toLowerCase().includes("pep") || lowerName.includes("offshore");
      baseResult = {
        name,
        reg,
        ubo,
        category: "Hydro",
        scheme: "Pembelian Langsung Crude/BBM",
        jurisdiction: "Indonesia",
        badge: isRisky ? "MEDIUM-HIGH ALERT (1 Hit)" : "VERIFIED CLEAN (0 Hits)",
        badgeTone: isRisky ? "amber" : "emerald",
        cards: [
          {
            title: "Ditjen AHU & OSS RBA",
            status: "Terdaftar Aktif",
            color: "emerald",
            iconName: "building",
            detail: `Profil hukum ${name} (${reg}) ditemukan aktif pada sistem OSS RBA.`,
          },
          {
            title: "PPATK (UBO & PEP Screening)",
            status: isRisky ? "Perlu Klarifikasi UBO" : "Clear (Non-PEP)",
            color: isRisky ? "amber" : "emerald",
            iconName: "shield",
            detail: `Pencarian UBO atas nama "${ubo}" selesai diproses sesuai protokol UU PDP.`,
          },
          {
            title: "OFAC / EU / UN Sanctions",
            status: "0 Match Found",
            color: "emerald",
            iconName: "globe",
            detail: "Entitas dan pengurus utama tidak tercatat pada daftar sanksi global.",
          },
          {
            title: "NLP Adverse Media & CSMS",
            status: "Monitoring Normal",
            color: "emerald",
            iconName: "newspaper",
            detail:
              "Pemindaian 12 bulan terakhir tidak menemukan gugatan kepailitan atau pelanggaran HSSE.",
          },
        ],
        domains: isRisky
          ? { legal: 72, ubo: 60, fin: 74, rep: 70, ops: 75, hsse: 76 }
          : { legal: 86, ubo: 85, fin: 82, rep: 84, ops: 83, hsse: 85 },
      };
    }

    const connectorFlags = [
      connectors.ahu,
      connectors.ppatk,
      connectors.sanctions,
      connectors.media,
    ];
    const filteredCards: ScreeningCard[] = baseResult.cards.filter(
      (_, idx) => connectorFlags[idx] !== false
    );

    const responsePayload: ScreeningResult = {
      ...baseResult,
      cards:
        filteredCards.length > 0
          ? filteredCards
          : [
              {
                title: "Tidak Ada Konektor Aktif",
                status: "Skipped",
                color: "amber",
                iconName: "alert",
                detail:
                  "Aktifkan minimal satu sumber API (AHU, PPATK, Sanctions, atau Adverse Media) untuk melihat bukti domain.",
              },
            ],
      timestamp: new Date().toLocaleTimeString("id-ID"),
      transactionId: `QRY-${Math.floor(100000 + Math.random() * 900000)}`,
    };

    return NextResponse.json(responsePayload);
  } catch {
    return NextResponse.json(
      { error: "Format payload permintaan tidak valid." },
      { status: 400 }
    );
  }
}

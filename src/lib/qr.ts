import qrcode from "qrcode-generator";

export const QR_QUIET_ZONE_MODULES = 4;

// Below this length, error correction M stays compact enough to scan comfortably on phone cameras.
export const QR_COMFORTABLE_M_MAX_LENGTH = 500;

export type QrErrorCorrectionLevel = "M" | "L";

export interface QrCodeData {
  moduleCount: number;
  quietZone: number;
  totalSize: number;
  errorCorrectionLevel: QrErrorCorrectionLevel;
  pathData: string;
  modules: readonly (readonly boolean[])[];
}

export type GenerateQrResult =
  | { ok: true; qr: QrCodeData }
  | { ok: false; reason: "empty" | "too_long" };

function buildQrWithLevel(
  text: string,
  level: QrErrorCorrectionLevel,
): QrCodeData | null {
  try {
    const qr = qrcode(0, level);
    qr.addData(text, "Byte");
    qr.make();

    const moduleCount = qr.getModuleCount();
    const quietZone = QR_QUIET_ZONE_MODULES;
    const totalSize = moduleCount + quietZone * 2;
    const modules: boolean[][] = [];
    const pathSegments: string[] = [];

    for (let row = 0; row < moduleCount; row += 1) {
      const rowModules: boolean[] = [];
      for (let col = 0; col < moduleCount; col += 1) {
        rowModules.push(qr.isDark(row, col));
      }
      modules.push(rowModules);

      let col = 0;
      while (col < moduleCount) {
        if (!rowModules[col]) {
          col += 1;
          continue;
        }
        const startCol = col;
        while (col < moduleCount && rowModules[col]) {
          col += 1;
        }
        const runLength = col - startCol;
        pathSegments.push(
          `M${startCol + quietZone} ${row + quietZone}h${runLength}v1h-${runLength}z`,
        );
      }
    }

    return {
      moduleCount,
      quietZone,
      totalSize,
      errorCorrectionLevel: level,
      pathData: pathSegments.join(""),
      modules,
    };
  } catch {
    return null;
  }
}

export function generateQrCode(text: string): GenerateQrResult {
  if (text.length === 0) {
    return { ok: false, reason: "empty" };
  }

  if (text.length <= QR_COMFORTABLE_M_MAX_LENGTH) {
    const mediumQr = buildQrWithLevel(text, "M");
    if (mediumQr) {
      return { ok: true, qr: mediumQr };
    }
  }

  const lowQr = buildQrWithLevel(text, "L");
  if (lowQr) {
    return { ok: true, qr: lowQr };
  }

  return { ok: false, reason: "too_long" };
}

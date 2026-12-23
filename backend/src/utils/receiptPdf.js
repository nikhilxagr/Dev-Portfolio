import crypto from "node:crypto";
import PDFDocument from "pdfkit";
import { env } from "../config/env.js";

const formatCurrency = (amountInr, currency = "INR") => {
  const numericAmount = Number(amountInr || 0);
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(numericAmount) ? numericAmount : 0);

  return `${String(currency || "INR").toUpperCase()} ${formatted}`;
};

const formatDateTime = (value) => {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
};

const buildVerificationFingerprint = (transaction) => {
  const payload = [
    transaction.receiptNumber || "",
    transaction.cashfreeOrderId || "",
    transaction.cashfreePaymentId || "",
    String(transaction.amountInr || ""),
    transaction.customerEmail || "",
  ].join("|");

  const hash = crypto
    .createHmac("sha256", env.paymentReceiptTokenSecret || "receipt-signature")
    .update(payload)
    .digest("hex")
    .toUpperCase();

  return `${hash.slice(0, 8)}-${hash.slice(8, 16)}-${hash.slice(16, 24)}`;
};

const getServiceSummaryLine = (transaction) => {
  if (transaction.notes && String(transaction.notes).trim()) {
    return `Note: ${String(transaction.notes).trim().slice(0, 120)}`;
  }

  if (transaction.serviceSlug === "support-me") {
    return "Voluntary open-source support contribution for hosting, tools & releases";
  }

  return "Verified digital engineering & security engagement via Cashfree";
};

const drawSignatureInk = (doc, startX, baselineY) => {
  doc.save();
  doc
    .lineWidth(1.5)
    .lineCap("round")
    .lineJoin("round")
    .strokeColor("#0f172a");

  // Stylized cursive "N" ascender & diagonal + "ikhil" compact ligatures
  doc
    .moveTo(startX, baselineY - 2)
    .bezierCurveTo(
      startX + 2,
      baselineY - 14,
      startX + 4,
      baselineY - 27,
      startX + 6,
      baselineY - 27,
    )
    .bezierCurveTo(
      startX + 8,
      baselineY - 27,
      startX + 12,
      baselineY - 6,
      startX + 14,
      baselineY - 5,
    )
    .bezierCurveTo(
      startX + 17,
      baselineY - 5,
      startX + 22,
      baselineY - 24,
      startX + 25,
      baselineY - 26,
    )
    // Flowing "ikhil" quick strokes
    .bezierCurveTo(
      startX + 27,
      baselineY - 16,
      startX + 29,
      baselineY - 6,
      startX + 33,
      baselineY - 7,
    )
    .bezierCurveTo(
      startX + 37,
      baselineY - 8,
      startX + 39,
      baselineY - 18,
      startX + 42,
      baselineY - 19,
    )
    .bezierCurveTo(
      startX + 44,
      baselineY - 14,
      startX + 45,
      baselineY - 6,
      startX + 49,
      baselineY - 7,
    )
    .bezierCurveTo(
      startX + 54,
      baselineY - 9,
      startX + 59,
      baselineY - 22,
      startX + 62,
      baselineY - 23,
    )
    .bezierCurveTo(
      startX + 61,
      baselineY - 14,
      startX + 60,
      baselineY - 6,
      startX + 65,
      baselineY - 7,
    )
    .bezierCurveTo(
      startX + 70,
      baselineY - 8,
      startX + 75,
      baselineY - 11,
      startX + 82,
      baselineY - 8,
    )
    .stroke();

  // Cursive "Agrahari" stylized monogram + tail
  doc
    .lineWidth(1.3)
    .strokeColor("#0f172a")
    .moveTo(startX + 88, baselineY - 4)
    .bezierCurveTo(
      startX + 93,
      baselineY - 20,
      startX + 99,
      baselineY - 27,
      startX + 102,
      baselineY - 26,
    )
    .bezierCurveTo(
      startX + 105,
      baselineY - 24,
      startX + 105,
      baselineY - 8,
      startX + 107,
      baselineY - 5,
    )
    .bezierCurveTo(
      startX + 110,
      baselineY - 10,
      startX + 116,
      baselineY - 13,
      startX + 121,
      baselineY - 7,
    )
    .bezierCurveTo(
      startX + 125,
      baselineY - 10,
      startX + 132,
      baselineY - 9,
      startX + 144,
      baselineY - 8,
    )
    .stroke();

  // Signature underline sweep in emerald ink
  doc
    .lineWidth(1.0)
    .strokeColor("#059669")
    .moveTo(startX - 1, baselineY + 2)
    .bezierCurveTo(
      startX + 42,
      baselineY,
      startX + 96,
      baselineY + 1,
      startX + 148,
      baselineY - 2,
    )
    .stroke();

  doc.restore();
};

const drawVerifiedStamp = (doc, centerX, centerY, isRefunded) => {
  const accentColor = isRefunded ? "#b91c1c" : "#059669";
  const label = isRefunded ? "REFUNDED" : "VERIFIED";

  doc.save();
  doc.translate(centerX, centerY);
  doc.rotate(-12, { origin: [0, 0] });

  doc.opacity(0.22);
  doc.lineWidth(1.5).strokeColor(accentColor).circle(0, 0, 26).stroke();
  doc.lineWidth(0.75).strokeColor(accentColor).circle(0, 0, 21).stroke();

  doc.opacity(0.65);
  doc
    .font("Helvetica-Bold")
    .fontSize(7)
    .fillColor(accentColor)
    .text(label, -24, -4, { width: 48, align: "center" });

  doc
    .font("Helvetica")
    .fontSize(5)
    .fillColor(accentColor)
    .text("DIGITAL SIGN", -24, 5, { width: 48, align: "center" });

  doc.restore();
};

export const buildReceiptPdfBuffer = (transaction) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 44,
      info: {
        Title: `Payment Receipt ${transaction.receiptNumber}`,
        Author: env.paymentBusinessName || "Nikhil Agrahari",
        Subject: `Official Payment Receipt for ${transaction.customerName || "Customer"}`,
      },
    });

    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("error", reject);
    doc.on("end", () => resolve(Buffer.concat(chunks)));

    const pageWidth = doc.page.width; // 595.28
    const margin = 44;
    const contentWidth = pageWidth - margin * 2; // 507.28
    const rightEdge = pageWidth - margin;

    const businessName = env.paymentBusinessName || "Nikhil Agrahari";
    const supportEmail =
      env.paymentSupportEmail &&
      !env.paymentSupportEmail.includes("example.com")
        ? env.paymentSupportEmail
        : "nikhilagrahari.main@gmail.com";
    const websiteUrl =
      env.frontendUrl && !env.frontendUrl.includes("localhost")
        ? env.frontendUrl
        : "https://nikhilxagr.vercel.app";
    const refundPolicyUrl =
      env.paymentRefundPolicyUrl &&
      !env.paymentRefundPolicyUrl.includes("example.com")
        ? env.paymentRefundPolicyUrl
        : `${websiteUrl}/refund-policy`;
    const isRefunded =
      String(transaction.status || "").toLowerCase() === "refunded";
    const amountText = formatCurrency(
      transaction.amountInr,
      transaction.currency,
    );
    const fingerprint = buildVerificationFingerprint(transaction);

    // 1. Top accent bar
    doc.rect(0, 0, pageWidth, 5).fill("#059669");

    // 2. Header section
    const headerTop = 40;

    // Monogram mark ("NA")
    doc.roundedRect(margin, headerTop, 32, 32, 7).fill("#0f172a");
    doc
      .font("Helvetica-Bold")
      .fontSize(12)
      .fillColor("#ffffff")
      .text("NA", margin, headerTop + 10, { width: 32, align: "center" });
    doc.circle(margin + 27, headerTop + 5, 2.2).fill("#10b981");

    // Issuer identity (left)
    doc
      .font("Helvetica-Bold")
      .fontSize(16)
      .fillColor("#0f172a")
      .text(businessName.toUpperCase(), margin + 42, headerTop - 1);

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#475569")
      .text(
        "Full-Stack Developer & SOC Analyst",
        margin + 42,
        headerTop + 19,
      );

    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#64748b")
      .text(`${websiteUrl}  •  ${supportEmail}`, margin + 42, headerTop + 33);

    // Receipt title & status pill (right)
    doc
      .font("Helvetica-Bold")
      .fontSize(16)
      .fillColor("#0f172a")
      .text("PAYMENT RECEIPT", rightEdge - 210, headerTop - 1, {
        width: 210,
        align: "right",
      });

    const badgeText = isRefunded ? "REFUNDED" : "PAID & VERIFIED";
    const badgeWidth = 104;
    const badgeX = rightEdge - badgeWidth;
    const badgeY = headerTop + 21;

    doc
      .roundedRect(badgeX, badgeY, badgeWidth, 18, 9)
      .fillAndStroke(
        isRefunded ? "#fef2f2" : "#ecfdf5",
        isRefunded ? "#fecaca" : "#a7f3d0",
      );

    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .fillColor(isRefunded ? "#b91c1c" : "#047857")
      .text(badgeText, badgeX, badgeY + 5, {
        width: badgeWidth,
        align: "center",
      });

    doc
      .font("Courier-Bold")
      .fontSize(8.5)
      .fillColor("#334155")
      .text(transaction.receiptNumber || "-", rightEdge - 210, headerTop + 45, {
        width: 210,
        align: "right",
      });

    // Header divider
    const dividerY = 108;
    doc
      .lineWidth(0.75)
      .strokeColor("#e2e8f0")
      .moveTo(margin, dividerY)
      .lineTo(rightEdge, dividerY)
      .stroke();

    // 3. Two-column Payer & Transaction Details Cards
    const cardsTop = 124;
    const cardGap = 14;
    const cardWidth = (contentWidth - cardGap) / 2;
    const cardHeight = 112;

    // Left Card: Received From (Payer Name prominent)
    doc
      .roundedRect(margin, cardsTop, cardWidth, cardHeight, 6)
      .fillAndStroke("#f8fafc", "#e2e8f0");

    doc
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .fillColor("#64748b")
      .text("RECEIVED FROM", margin + 14, cardsTop + 13, {
        characterSpacing: 0.8,
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(12.5)
      .fillColor("#0f172a")
      .text(
        transaction.customerName || "Valued Supporter",
        margin + 14,
        cardsTop + 28,
        {
          width: cardWidth - 28,
          ellipsis: true,
        },
      );

    doc
      .font("Helvetica")
      .fontSize(8.8)
      .fillColor("#334155")
      .text(
        `Email: ${transaction.customerEmail || "-"}`,
        margin + 14,
        cardsTop + 50,
        { width: cardWidth - 28, ellipsis: true },
      );

    doc
      .font("Helvetica")
      .fontSize(8.8)
      .fillColor("#475569")
      .text(
        `Phone: ${transaction.customerPhone || "-"}`,
        margin + 14,
        cardsTop + 66,
        { width: cardWidth - 28 },
      );

    doc
      .font("Helvetica")
      .fontSize(8.2)
      .fillColor("#64748b")
      .text(
        `Account Status: ${isRefunded ? "Refund Processed" : "Settled in INR"}`,
        margin + 14,
        cardsTop + 84,
        { width: cardWidth - 28 },
      );

    // Right Card: Transaction Metadata
    const rightCardX = margin + cardWidth + cardGap;
    doc
      .roundedRect(rightCardX, cardsTop, cardWidth, cardHeight, 6)
      .fillAndStroke("#f8fafc", "#e2e8f0");

    doc
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .fillColor("#64748b")
      .text("TRANSACTION DETAILS", rightCardX + 14, cardsTop + 13, {
        characterSpacing: 0.8,
      });

    const metaRows = [
      ["Paid On", formatDateTime(transaction.paidAt)],
      ["Gateway", "Cashfree Payments"],
      ["Order ID", transaction.cashfreeOrderId || "-"],
      ["Payment ID", transaction.cashfreePaymentId || "-"],
    ];

    metaRows.forEach(([label, val], idx) => {
      const rowY = cardsTop + 31 + idx * 18;
      doc
        .font("Helvetica-Bold")
        .fontSize(8.3)
        .fillColor("#475569")
        .text(label, rightCardX + 14, rowY, { width: 64 });

      doc
        .font(idx >= 2 ? "Courier" : "Helvetica")
        .fontSize(idx >= 2 ? 7.8 : 8.5)
        .fillColor("#0f172a")
        .text(String(val), rightCardX + 78, rowY, {
          width: cardWidth - 92,
          align: "right",
          ellipsis: true,
        });
    });

    // 4. Line-Item Table
    const tableTop = 256;
    const headerHeight = 26;

    doc
      .roundedRect(margin, tableTop, contentWidth, headerHeight, 5)
      .fill("#0f172a");

    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .fillColor("#ffffff")
      .text("SERVICE / DESCRIPTION", margin + 14, tableTop + 9, {
        characterSpacing: 0.5,
      })
      .text("QTY", rightEdge - 190, tableTop + 9, {
        width: 36,
        align: "center",
      })
      .text("RATE", rightEdge - 145, tableTop + 9, {
        width: 65,
        align: "right",
      })
      .text("AMOUNT", rightEdge - 75, tableTop + 9, {
        width: 61,
        align: "right",
      });

    const itemRowTop = tableTop + headerHeight + 4;
    const itemRowHeight = 58;

    doc
      .roundedRect(margin, itemRowTop, contentWidth, itemRowHeight, 5)
      .fillAndStroke("#ffffff", "#e2e8f0");

    doc
      .font("Helvetica-Bold")
      .fontSize(10.5)
      .fillColor("#0f172a")
      .text(
        transaction.serviceName || "Service Payment",
        margin + 14,
        itemRowTop + 12,
        { width: contentWidth - 220 },
      );

    doc
      .font("Helvetica")
      .fontSize(8.3)
      .fillColor("#64748b")
      .text(getServiceSummaryLine(transaction), margin + 14, itemRowTop + 28, {
        width: contentWidth - 220,
        ellipsis: true,
      });

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#334155")
      .text("1", rightEdge - 190, itemRowTop + 21, {
        width: 36,
        align: "center",
      })
      .text(amountText, rightEdge - 145, itemRowTop + 21, {
        width: 65,
        align: "right",
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(9.5)
      .fillColor("#0f172a")
      .text(amountText, rightEdge - 75, itemRowTop + 21, {
        width: 61,
        align: "right",
      });

    // Totals summary box (right-aligned)
    const totalsTop = itemRowTop + itemRowHeight + 14;
    const totalsWidth = 236;
    const totalsX = rightEdge - totalsWidth;

    doc
      .font("Helvetica")
      .fontSize(8.8)
      .fillColor("#475569")
      .text("Subtotal", totalsX + 10, totalsTop)
      .text(amountText, totalsX + 10, totalsTop, {
        width: totalsWidth - 20,
        align: "right",
      });

    doc
      .font("Helvetica")
      .fontSize(8.8)
      .fillColor("#475569")
      .text("Gateway & Tax Handling", totalsX + 10, totalsTop + 17)
      .text("Included", totalsX + 10, totalsTop + 17, {
        width: totalsWidth - 20,
        align: "right",
      });

    const totalBoxY = totalsTop + 36;
    doc
      .roundedRect(totalsX, totalBoxY, totalsWidth, 30, 6)
      .fillAndStroke("#ecfdf5", "#10b981");

    doc
      .font("Helvetica-Bold")
      .fontSize(9)
      .fillColor("#065f46")
      .text("TOTAL PAID", totalsX + 12, totalBoxY + 10);

    doc
      .font("Helvetica-Bold")
      .fontSize(11.5)
      .fillColor("#047857")
      .text(amountText, totalsX + 10, totalBoxY + 9, {
        width: totalsWidth - 22,
        align: "right",
      });

    // 5. Digital Signature & Verification Authority Block
    const authBoxTop = 488;
    const authBoxHeight = 140;

    doc
      .roundedRect(margin, authBoxTop, contentWidth, authBoxHeight, 6)
      .fillAndStroke("#f8fafc", "#e2e8f0");

    // Left Column: Cryptographic Verification Record
    doc
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .fillColor("#047857")
      .text("DIGITAL VERIFICATION & AUDIT SEAL", margin + 16, authBoxTop + 15, {
        characterSpacing: 0.7,
      });

    const verificationRows = [
      ["Paid By", transaction.customerName || "-"],
      ["Verified Email", transaction.customerEmail || "-"],
      ["Payment Status", String(transaction.status || "PAID").toUpperCase()],
      ["Signature Ref", fingerprint],
    ];

    verificationRows.forEach(([label, val], idx) => {
      const yPos = authBoxTop + 37 + idx * 21;
      doc
        .font("Helvetica-Bold")
        .fontSize(8.3)
        .fillColor("#475569")
        .text(`${label}:`, margin + 16, yPos, { width: 82 });

      doc
        .font(idx === 3 ? "Courier-Bold" : "Helvetica")
        .fontSize(idx === 3 ? 8 : 8.5)
        .fillColor("#0f172a")
        .text(String(val), margin + 96, yPos, {
          width: 170,
          ellipsis: true,
        });
    });

    // Vertical subtle divider
    const midDividerX = margin + 278;
    doc
      .lineWidth(0.75)
      .strokeColor("#e2e8f0")
      .moveTo(midDividerX, authBoxTop + 16)
      .lineTo(midDividerX, authBoxTop + authBoxHeight - 16)
      .stroke();

    // Right Column: Authorized Digital Signature + Stamp
    const sigAreaX = midDividerX + 20;
    const sigWidth = rightEdge - sigAreaX - 14;

    doc
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .fillColor("#64748b")
      .text("AUTHORIZED DIGITAL SIGNATURE", sigAreaX, authBoxTop + 15, {
        width: sigWidth,
        characterSpacing: 0.7,
      });

    drawVerifiedStamp(doc, rightEdge - 40, authBoxTop + 53, isRefunded);
    drawSignatureInk(doc, sigAreaX + 2, authBoxTop + 69);

    doc
      .lineWidth(0.75)
      .strokeColor("#cbd5e1")
      .moveTo(sigAreaX, authBoxTop + 79)
      .lineTo(rightEdge - 16, authBoxTop + 79)
      .stroke();

    doc
      .font("Helvetica-Bold")
      .fontSize(9.5)
      .fillColor("#0f172a")
      .text(businessName, sigAreaX, authBoxTop + 86, { width: sigWidth });

    doc
      .font("Helvetica")
      .fontSize(7.8)
      .fillColor("#475569")
      .text(
        "Full-Stack Developer & SOC Analyst",
        sigAreaX,
        authBoxTop + 101,
        { width: sigWidth },
      );

    doc
      .font("Helvetica")
      .fontSize(7.4)
      .fillColor("#059669")
      .text(
        `Digitally signed on ${formatDateTime(transaction.paidAt || new Date())}`,
        sigAreaX,
        authBoxTop + 115,
        { width: sigWidth },
      );

    // 6. Support & Policy Footer
    const footerTop = 656;
    doc
      .lineWidth(0.75)
      .strokeColor("#e2e8f0")
      .moveTo(margin, footerTop)
      .lineTo(rightEdge, footerTop)
      .stroke();

    doc
      .font("Helvetica-Bold")
      .fontSize(9.5)
      .fillColor("#0f172a")
      .text("Support & Refund Policy", margin, footerTop + 14);

    doc
      .font("Helvetica")
      .fontSize(8.5)
      .fillColor("#475569")
      .text(
        `Support Email: ${supportEmail}   |   Receipt Portal: ${websiteUrl}/receipts`,
        margin,
        footerTop + 31,
      )
      .text(
        `Refund Policy: Requests accepted within 7 days from payment date (${refundPolicyUrl})`,
        margin,
        footerTop + 45,
      );

    doc
      .font("Helvetica")
      .fontSize(7.8)
      .fillColor("#94a3b8")
      .text(
        "This is a digitally signed and system-verified payment receipt issued for a settled Cashfree transaction.",
        margin,
        744,
        { width: contentWidth, align: "center" },
      );

    doc.end();
  });

import { CheckCircle2, Printer, ArrowLeft } from "lucide-react";
import BrandLogo from "../../components/brand/BrandLogo";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import { KeyValueList } from "../../components/ui/Card";
import { formatDisplayDate } from "../../utils/format";

export default function ReturnReceipt({ receipt, onBack }) {
  if (!receipt) return null;
  const maskedIdNumber = receipt.idDocumentNumber
    ? `${"*".repeat(Math.max(0, receipt.idDocumentNumber.length - 4))}${receipt.idDocumentNumber.slice(-4)}`
    : "—";

  return (
    <div className="stack-lg">
      <div className="row-between no-print">
        <Button variant="secondary" onClick={onBack}>
          <ArrowLeft size={15} /> Back to desk dashboard
        </Button>
        <Button variant="primary" onClick={() => window.print()}>
          <Printer size={15} /> Print official receipt
        </Button>
      </div>

      <div className="receipt-card">
        <div className="receipt-head">
          <div className="row-nowrap" style={{ gap: 12 }}>
            <BrandLogo size={42} />
            <div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 17 }}>
                Haramaya University
              </div>
              <div className="text-xs text-muted" style={{ letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 700 }}>
                Lost &amp; Found Handover Receipt
              </div>
            </div>
          </div>
          <div className="receipt-seal">{receipt.id}</div>
        </div>

        <div className="callout" style={{ background: "var(--status-success-bg)", borderColor: "transparent" }}>
          <CheckCircle2 size={18} />
          <div className="row-between flex-1">
            <strong>Return completed and recorded in audit log</strong>
            <Badge status="Returned" />
          </div>
        </div>

        <KeyValueList
          rows={[
            ["Receipt number", <span className="mono fw-700">{receipt.id}</span>],
            ["Claim reference", <span className="mono">{receipt.claimId}</span>],
            ["Item reference", <span className="mono">{receipt.itemId}</span>],
            ["Item returned", <strong>{receipt.itemTitle}</strong>],
            ["Recipient", receipt.recipient],
            ["ID verification", receipt.verification],
            ...(receipt.idDocumentType
              ? [
                  ["ID document type", receipt.idDocumentType],
                  ["ID document number", maskedIdNumber],
                ]
              : []),
            ["Date & time", `${formatDisplayDate(receipt.date)}, ${receipt.time}`],
            ["Recorded by", receipt.recordedBy],
            ["Handover note", receipt.note || "—"],
          ]}
        />

        <div className="grid-2" style={{ paddingTop: 28 }}>
          <div style={{ borderTop: "1px solid var(--border-strong)", paddingTop: 8 }}>
            <span className="text-xs text-muted">Recipient Signature · {receipt.recipient}</span>
          </div>
          <div style={{ borderTop: "1px solid var(--border-strong)", paddingTop: 8 }}>
            <span className="text-xs text-muted">Issuing Officer · {receipt.recordedBy}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

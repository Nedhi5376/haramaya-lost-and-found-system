import { Check, X } from "lucide-react";
import { CLAIM_STEPS } from "../../data/constants";

function getStepIndex(status) {
  if (status === "Returned") return 4;
  if (status === "Ready for pickup" || status === "Approved") return 3;
  if (status === "Rejected") return 2;
  return 1; // Under review / More evidence needed
}

export default function Stepper({ status }) {
  const current = getStepIndex(status);
  const rejected = status === "Rejected";

  return (
    <div className="stepper" aria-label={`Claim status: ${status}`}>
      {CLAIM_STEPS.map((step, idx) => {
        const isDone = idx < current && !(rejected && idx === 2);
        const isActive = idx === current && !rejected;
        const isRejected = rejected && idx === 2;
        const cls = isRejected ? "rejected" : isDone ? "done" : isActive ? "active" : "";

        return (
          <div key={step.key} className={`step ${cls}`}>
            <div className="step-circle">
              {isRejected ? <X size={14} /> : isDone ? <Check size={14} /> : idx + 1}
            </div>
            <div className="step-label">{step.label}</div>
            <div className="step-sub">{step.sub}</div>
          </div>
        );
      })}
    </div>
  );
}

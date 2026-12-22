import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { INITIAL_STATE } from "../data/mockData";
import { computeMatchScore, formatNowTimestamp, nextId } from "../utils/format";

const STORAGE_KEY = "hu-lost-found-state-v2";

function canModifyLostReport(report) {
  return report?.type === "Lost" && ["Open", "Searching"].includes(report.status);
}

function createMatchSuggestions(lostReports, foundItems, existingMatches) {
  const candidates = lostReports.flatMap((report) =>
    canModifyLostReport(report)
      ? foundItems
          .filter((item) => item.status === "Available")
          .map((item) => ({ report, item, ...computeMatchScore(report, item) }))
          .filter(
            (match) =>
              match.score >= 35 &&
              !existingMatches.some(
                (existing) =>
                  existing.lostReportId === match.report.id && existing.foundItemId === match.item.id
              )
          )
      : []
  );
  candidates.sort((a, b) => b.score - a.score);

  const matches = [];
  for (const { report, item } of candidates) {
    const ids = [...existingMatches, ...matches].map((match) => match.id);
    matches.push({
      id: nextId("MT", ids),
      lostReportId: report.id,
      foundItemId: item.id,
      status: "Possible match",
      createdDate: new Date().toISOString().slice(0, 10),
      officerNote: "",
    });
  }
  return matches;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    const normalizeStatus = (status) => {
      if (status === "Possible match") return "Available";
      if (status === "Awaiting intake") return "Pending Verification";
      return status;
    };
    const items = Array.isArray(parsed.items)
      ? parsed.items.map((item) => ({ ...item, status: normalizeStatus(item.status) }))
      : INITIAL_STATE.items;
    const reports = Array.isArray(parsed.reports)
      ? parsed.reports.map((report) => ({ ...report, status: normalizeStatus(report.status) }))
      : INITIAL_STATE.reports;
    return { ...INITIAL_STATE, ...parsed, items, reports };
  } catch {
    return INITIAL_STATE;
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in demo mode
    }
  }, [state]);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
  }, []);

  const addReport = useCallback(
    (payload, actorName = "Yihune Baley") => {
      const title = (payload.title || "").trim();
      const description = (payload.description || "").trim();
      const date = payload.date || "";
      const today = new Date().toISOString().slice(0, 10);
      if (!["Lost", "Found"].includes(payload.type)) {
        return { success: false, message: "Choose whether this is a lost or found item." };
      }
      if (!title || title.length > 100) {
        return { success: false, message: "Enter an item title of 1 to 100 characters." };
      }
      if (!payload.category || !payload.location || !date || !description) {
        return { success: false, message: "Complete all required report fields." };
      }
      if (description.length > 1000) {
        return { success: false, message: "Description must be 1,000 characters or fewer." };
      }
      if (date > today) {
        return { success: false, message: `Date ${payload.type.toLowerCase()} cannot be in the future.` };
      }

      const prefix = payload.type === "Found" ? "FF" : "LF";
      const allIds = [...state.reports.map((r) => r.id), ...state.items.map((i) => i.id)];
      const id = nextId(prefix, allIds);
      const isFound = payload.type === "Found";

      const created = {
        id,
        title,
        category: payload.category,
        type: payload.type,
        location: payload.location,
        date,
        status: isFound ? "Pending Verification" : "Searching",
        ownerId: payload.ownerId || "U-0149",
        description,
        privateNotes: (payload.privateNotes || "").trim(),
        photo: payload.photo || null,
      };

      setState((prev) => {
        const nextItems = isFound
          ? [
              {
                id,
                category: created.category,
                title: created.title,
                location: created.location,
                date: created.date,
                status: "Pending Verification",
                storage: "Pending assignment",
                description: created.description,
                privateNotes: created.privateNotes,
                receivedAt: "Lost & Found Desk",
                receivedTime: new Date().toTimeString().slice(0, 5),
                reportedBy: actorName,
                photo: created.photo,
              },
              ...prev.items,
            ]
          : prev.items;

        const suggestions = isFound ? [] : createMatchSuggestions([created], prev.items, prev.matches);

        const evId = nextId("EV", prev.audit.map((a) => a.id));
        return {
          ...prev,
          items: nextItems,
          reports: [created, ...prev.reports],
          matches: [...suggestions, ...prev.matches],
          audit: [
            {
              id: evId,
              category: "Report",
              action: `${payload.type} report filed · ${id}`,
              actor: actorName,
              timestamp: formatNowTimestamp(),
              outcome: "Recorded",
              target: id,
              details: `${created.title} reported at ${created.location}.`,
            },
            ...prev.audit,
          ],
          notifications: [
            {
              id: nextId("NT", prev.notifications.map((n) => n.id), 2),
              role: "officer",
              title: isFound ? "New found item awaiting intake" : "New lost report submitted",
              message: `${created.title} (${id}) reported at ${created.location}.`,
              time: "Just now",
              unread: true,
              targetPage: isFound ? "intake" : "match",
            },
            ...prev.notifications,
          ],
        };
      });
      return { success: true, report: created };
    },
    [state.reports, state.items]
  );

  const updateReport = useCallback(
    (reportId, payload, actorId, actorName) => {
      const report = state.reports.find((r) => r.id === reportId);
      if (!report) return { success: false, message: "Report not found." };
      if (report.ownerId !== actorId) return { success: false, message: "Only the report owner can edit it." };
      if (!canModifyLostReport(report)) {
        return { success: false, message: "Matched, resolved, or cancelled reports cannot be modified." };
      }

      const updated = {
        title: payload.title.trim(),
        category: payload.category,
        location: payload.location,
        date: payload.date,
        description: payload.description.trim(),
      };
      const today = new Date().toISOString().slice(0, 10);
      if (!updated.title || updated.title.length > 100) {
        return { success: false, message: "Enter an item title of 1 to 100 characters." };
      }
      if (!updated.category || !updated.location || !updated.date || !updated.description) {
        return { success: false, message: "Complete all required report fields." };
      }
      if (updated.description.length > 1000) {
        return { success: false, message: "Description must be 1,000 characters or fewer." };
      }
      if (updated.date > today) {
        return { success: false, message: "Date lost cannot be in the future." };
      }

      setState((prev) => {
        const current = prev.reports.find((r) => r.id === reportId);
        if (!current || current.ownerId !== actorId || !canModifyLostReport(current)) return prev;
        const evId = nextId("EV", prev.audit.map((a) => a.id));
        return {
          ...prev,
          reports: prev.reports.map((r) =>
            r.id === reportId ? { ...r, ...updated, updatedAt: new Date().toISOString() } : r
          ),
          audit: [
            {
              id: evId,
              category: "Report",
              action: `Lost report updated · ${reportId}`,
              actor: actorName,
              timestamp: formatNowTimestamp(),
              outcome: "Recorded",
              target: reportId,
              details: `Updated ${report.title}; fields changed: ${Object.keys(updated).join(", ")}.`,
            },
            ...prev.audit,
          ],
        };
      });
      return { success: true };
    },
    [state.reports]
  );

  const cancelReport = useCallback(
    (reportId, actorId, actorName) => {
      const report = state.reports.find((r) => r.id === reportId);
      if (!report) return { success: false, message: "Report not found." };
      if (report.ownerId !== actorId) return { success: false, message: "Only the report owner can cancel it." };
      if (!canModifyLostReport(report)) {
        return { success: false, message: "Matched, resolved, or cancelled reports cannot be modified." };
      }

      setState((prev) => {
        const current = prev.reports.find((r) => r.id === reportId);
        if (!current || current.ownerId !== actorId || !canModifyLostReport(current)) return prev;
        const evId = nextId("EV", prev.audit.map((a) => a.id));
        return {
          ...prev,
          reports: prev.reports.map((r) =>
            r.id === reportId ? { ...r, status: "Cancelled", updatedAt: new Date().toISOString() } : r
          ),
          audit: [
            {
              id: evId,
              category: "Report",
              action: `Lost report cancelled · ${reportId}`,
              actor: actorName,
              timestamp: formatNowTimestamp(),
              outcome: "Recorded",
              target: reportId,
              details: `${report.title} report cancelled by its owner.`,
            },
            ...prev.audit,
          ],
        };
      });
      return { success: true };
    },
    [state.reports]
  );

  const submitClaim = useCallback(
    (payload, claimant) => {
      const item = state.items.find((candidate) => candidate.id === payload.itemId);
      if (!item) return { success: false, message: "Found item not found." };
      if (item.status !== "Available") {
        return { success: false, message: "This item is no longer available to claim." };
      }

      const evidence = (payload.evidence || "").trim();
      const contactPhone = (payload.contactPhone || "").trim();
      if (evidence.length < 15) {
        return { success: false, message: "Proof description must be at least 15 characters." };
      }
      if (!contactPhone) return { success: false, message: "Contact phone number is required." };
      if (
        state.claims.some(
          (claim) =>
            claim.itemId === item.id &&
            claim.claimantId === claimant.id &&
            !["Rejected", "Returned"].includes(claim.status)
        )
      ) {
        return { success: false, message: "You already have an active claim for this item." };
      }

      const id = nextId("CL", state.claims.map((c) => c.id));
      const created = {
        id,
        itemId: item.id,
        itemTitle: item.title,
        location: item.location,
        claimantId: claimant.id,
        claimantName: claimant.name,
        submittedDate: new Date().toISOString().slice(0, 10),
        status: "Under review",
        evidence,
        lostContext: (payload.lostContext || "").trim(),
        contactPhone,
        evidenceFile: payload.evidenceFile || null,
        decisionNote: "",
        pickupInstructions: "Lost & Found Desk · Bring university ID",
        receiptId: null,
      };
      setState((prev) => {
        const evId = nextId("EV", prev.audit.map((a) => a.id));
        return {
          ...prev,
          claims: [created, ...prev.claims],
          audit: [
            {
              id: evId,
              category: "Claim",
              action: `Claim submitted · ${id}`,
              actor: claimant.name,
              timestamp: formatNowTimestamp(),
              outcome: "Recorded",
              target: id,
              details: `Ownership claim filed for ${payload.itemTitle} (${payload.itemId}).`,
            },
            ...prev.audit,
          ],
          notifications: [
            {
              id: nextId("NT", prev.notifications.map((n) => n.id), 2),
              role: "officer",
              title: `New claim ${id} to review`,
              message: `${claimant.name} submitted evidence for ${payload.itemTitle}.`,
              time: "Just now",
              unread: true,
              targetPage: "review",
            },
            ...prev.notifications,
          ],
        };
      });
      return { success: true, claim: created };
    },
    [state.claims, state.items]
  );

  const recordIntake = useCallback(
    (itemId, details, officerName = "Nadhi Jamel") => {
      const item = state.items.find((candidate) => candidate.id === itemId);
      if (!item || !["Awaiting intake", "Pending Verification"].includes(item.status)) {
        return { success: false, message: "This found item is not awaiting verification." };
      }
      if (!(details.storageBinCode || "").trim()) {
        return { success: false, message: "Storage location code is required." };
      }

      setState((prev) => {
        const current = prev.items.find((candidate) => candidate.id === itemId);
        if (!current || !["Awaiting intake", "Pending Verification"].includes(current.status)) return prev;
        const verifiedItem = {
          ...current,
          status: "Available",
          receivedDate: details.date || current.receivedDate,
          receivedTime: details.time || current.receivedTime,
          receivedAt: details.receivedAt || current.receivedAt,
          storage: details.storage || details.storageBinCode,
          storageBinCode: details.storageBinCode.trim(),
          privateNotes: details.privateNotes ?? current.privateNotes,
        };
        const suggestions = createMatchSuggestions(prev.reports, [verifiedItem], prev.matches);
        const evId = nextId("EV", prev.audit.map((a) => a.id));
        return {
          ...prev,
          items: prev.items.map((candidate) => (candidate.id === itemId ? verifiedItem : candidate)),
          reports: prev.reports.map((report) =>
            report.id === itemId ? { ...report, status: "Published" } : report
          ),
          matches: [...suggestions, ...prev.matches],
          audit: [
            {
              id: evId,
              category: "Intake",
              action: `Found item verified · ${itemId}`,
              actor: officerName,
              timestamp: formatNowTimestamp(),
              outcome: "Recorded",
              target: itemId,
              details: `Stored at ${verifiedItem.storage} (${verifiedItem.storageBinCode}) and published to campus catalog.`,
            },
            ...prev.audit,
          ],
        };
      });
      return { success: true };
    },
    [state.items]
  );

  const rejectFoundItem = useCallback(
    (itemId, rejectionNote, officerName = "Nadhi Jamel") => {
      const item = state.items.find((candidate) => candidate.id === itemId);
      if (!item || !["Awaiting intake", "Pending Verification"].includes(item.status)) {
        return { success: false, message: "This found item is not awaiting verification." };
      }
      const note = (rejectionNote || "").trim();
      if (!note) return { success: false, message: "A rejection note is required." };

      setState((prev) => {
        const current = prev.items.find((candidate) => candidate.id === itemId);
        if (!current || !["Awaiting intake", "Pending Verification"].includes(current.status)) return prev;
        const evId = nextId("EV", prev.audit.map((a) => a.id));
        return {
          ...prev,
          items: prev.items.map((candidate) =>
            candidate.id === itemId
              ? { ...candidate, status: "Rejected", rejectionNote: note, checkedAt: new Date().toISOString() }
              : candidate
          ),
          reports: prev.reports.map((report) =>
            report.id === itemId ? { ...report, status: "Rejected" } : report
          ),
          audit: [
            {
              id: evId,
              category: "Verification",
              action: `Found item rejected · ${itemId}`,
              actor: officerName,
              timestamp: formatNowTimestamp(),
              outcome: "Rejected",
              target: itemId,
              details: note,
            },
            ...prev.audit,
          ],
        };
      });
      return { success: true };
    },
    [state.items]
  );

  const resolveMatch = useCallback(
    (matchId, decision, note = "", officerName = "Nadhi Jamel") => {
      const target = state.matches.find((match) => match.id === matchId);
      if (!target) return { success: false, message: "Match suggestion not found." };
      if (target.status !== "Possible match") {
        return { success: false, message: "This match suggestion has already been resolved." };
      }
      if (!["Linked", "Dismissed"].includes(decision)) {
        return { success: false, message: "Choose whether to link or dismiss this match." };
      }

      const report = state.reports.find((candidate) => candidate.id === target.lostReportId);
      const item = state.items.find((candidate) => candidate.id === target.foundItemId);
      if (decision === "Linked") {
        if (!canModifyLostReport(report)) {
          return { success: false, message: "This lost report is already matched, resolved, or cancelled." };
        }
        if (!item || item.status !== "Available") {
          return { success: false, message: "Only an available found item can be matched." };
        }
      }

      setState((prev) => {
        const evId = nextId("EV", prev.audit.map((a) => a.id));
        const linkedNote = "Another match was linked for this lost report.";
        return {
          ...prev,
          matches: prev.matches.map((match) =>
            match.id === matchId
              ? { ...match, status: decision, officerNote: note }
              : decision === "Linked" &&
                  match.lostReportId === target.lostReportId &&
                  match.status === "Possible match"
                ? { ...match, status: "Dismissed", officerNote: linkedNote }
                : match
          ),
          reports: prev.reports.map((candidate) =>
            candidate.id === target.lostReportId && decision === "Linked"
              ? { ...candidate, status: "Matched" }
              : candidate
          ),
          audit: [
            {
              id: evId,
              category: "Match",
              action: `Match ${decision.toLowerCase()} · ${matchId}`,
              actor: officerName,
              timestamp: formatNowTimestamp(),
              outcome: "Recorded",
              target: matchId,
              details: `${target.lostReportId} ↔ ${target.foundItemId}. ${note || ""}`.trim(),
            },
            ...prev.audit,
          ],
          notifications: [
            {
              id: nextId("NT", prev.notifications.map((notification) => notification.id), 2),
              role: "campus",
              title: decision === "Linked" ? "Officer linked a match to your report" : "Match suggestion closed",
              message: `Report ${target.lostReportId} updated against ${target.foundItemId}.`,
              time: "Just now",
              unread: true,
              targetPage: "reports",
            },
            ...prev.notifications,
          ],
        };
      });
      return { success: true };
    },
    [state.matches, state.reports, state.items]
  );

  const decideClaim = useCallback((claimId, decision, note, pickupInstructions, officerName = "Nadhi Jamel") => {
    setState((prev) => {
      const target = prev.claims.find((c) => c.id === claimId);
      if (!target) return prev;
      const nextStatus =
        decision === "approve"
          ? "Ready for pickup"
          : decision === "reject"
          ? "Rejected"
          : "More evidence needed";
      const label =
        decision === "approve" ? "approved" : decision === "reject" ? "rejected" : "evidence requested";
      const evId = nextId("EV", prev.audit.map((a) => a.id));

      return {
        ...prev,
        claims: prev.claims.map((c) =>
          c.id === claimId
            ? {
                ...c,
                status: nextStatus,
                decisionNote: note,
                pickupInstructions: pickupInstructions || c.pickupInstructions,
              }
            : c
        ),
        items:
          decision === "approve"
            ? prev.items.map((it) => (it.id === target.itemId ? { ...it, status: "Ready for pickup" } : it))
            : prev.items,
        audit: [
          {
            id: evId,
            category: "Claim",
            action: `Claim ${label} · ${claimId}`,
            actor: officerName,
            timestamp: formatNowTimestamp(),
            outcome: "Recorded",
            target: claimId,
            details: note || `Decision updated for ${target.itemTitle}.`,
          },
          ...prev.audit,
        ],
        notifications: [
          {
            id: nextId("NT", prev.notifications.map((n) => n.id), 2),
            role: "campus",
            title: `Claim ${claimId}: ${nextStatus}`,
            message: `${target.itemTitle} — ${note || "Check your claims page for details."}`,
            time: "Just now",
            unread: true,
            targetPage: "claims",
          },
          ...prev.notifications,
        ],
      };
    });
  }, []);

  const recordHandover = useCallback(
    (claimId, details, officerName = "Nadhi Jamel") => {
      const claim = state.claims.find((c) => c.id === claimId);
      if (!claim) return { success: false, message: "Approved claim not found." };
      const item = state.items.find((candidate) => candidate.id === claim.itemId);
      if (claim.status === "Returned" || item?.status === "Returned") {
        return { success: false, message: "This item has already been returned." };
      }
      if (!["Approved", "Ready for pickup"].includes(claim.status)) {
        return { success: false, message: "An approved claim is required before handover." };
      }
      if (!item) return { success: false, message: "Found item not found." };
      const idDocumentType = (details.idDocumentType || "").trim();
      const idDocumentNumber = (details.idDocumentNumber || "").trim();
      if (!idDocumentType || !idDocumentNumber) {
        return { success: false, message: "Identity document type and number are required." };
      }

      const receiptId = nextId("RT", state.receipts.map((r) => r.id));
      const match = state.matches.find(
        (candidate) => candidate.foundItemId === claim.itemId && candidate.status === "Linked"
      );
      const receipt = {
        id: receiptId,
        claimId,
        itemId: claim.itemId,
        itemTitle: claim.itemTitle,
        recipient: claim.claimantName,
        recordedBy: officerName,
        date: details.date,
        time: details.time,
        verification: details.verification,
        idDocumentType,
        idDocumentNumber,
        note: details.notes || details.note || "",
        lostReportStatus: match ? "Resolved" : null,
      };
      setState((prev) => {
        const evId = nextId("EV", prev.audit.map((a) => a.id));
        return {
          ...prev,
          receipts: [receipt, ...prev.receipts],
          claims: prev.claims.map((c) => (c.id === claimId ? { ...c, status: "Returned", receiptId } : c)),
          items: prev.items.map((it) => (it.id === claim.itemId ? { ...it, status: "Returned" } : it)),
          reports: match
            ? prev.reports.map((report) =>
                report.id === match.lostReportId ? { ...report, status: "Resolved" } : report
              )
            : prev.reports,
          audit: [
            {
              id: evId,
              category: "Handover",
              action: `Item returned · ${receiptId}`,
              actor: officerName,
              timestamp: formatNowTimestamp(),
              outcome: "Recorded",
              target: claimId,
              details: `${claim.itemTitle} handed over to ${claim.claimantName} (${idDocumentType} verified).`,
            },
            ...prev.audit,
          ],
          notifications: [
            {
              id: nextId("NT", prev.notifications.map((n) => n.id), 2),
              role: "campus",
              title: `Item returned · ${receiptId}`,
              message: `Handover completed for ${claim.itemTitle}.`,
              time: "Just now",
              unread: true,
              targetPage: "claims",
            },
            ...prev.notifications,
          ],
        };
      });
      return { success: true, receipt };
    },
    [state.claims, state.items, state.matches, state.receipts]
  );

  const registerAccount = useCallback(
    ({ name, email, phoneNumber = "", department = "Student · Campus", role = "Campus User" }) => {
      const normalized = email.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { user: null, duplicate: true };
      }
      const id = nextId("U", state.users.map((u) => u.id));
      const created = {
        id,
        name: name.trim(),
        email: normalized,
        phoneNumber: phoneNumber.trim(),
        department: department.trim() || "General Campus",
        role,
        lastActive: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        status: "Active",
      };
      setState((prev) => {
        const evId = nextId("EV", prev.audit.map((a) => a.id));
        return {
          ...prev,
          users: [created, ...prev.users],
          audit: [
            {
              id: evId,
              category: "Account",
              action: `Self-registered · ${id}`,
              actor: created.name,
              timestamp: formatNowTimestamp(),
              outcome: "Recorded",
              target: id,
              details: `${created.name} registered as ${created.role}.`,
            },
            ...prev.audit,
          ],
        };
      });
      return { user: created, duplicate: false };
    },
    [state.users]
  );

  const addUser = useCallback(
    (payload, actorName = "Burka Muhammed") => {
      const id = nextId("U", state.users.map((u) => u.id));
      const created = {
        id,
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        department: payload.department.trim() || "General Campus",
        role: payload.role,
        lastActive: "Never",
        status: payload.status || "Active",
      };
      setState((prev) => {
        const evId = nextId("EV", prev.audit.map((a) => a.id));
        return {
          ...prev,
          users: [created, ...prev.users],
          audit: [
            {
              id: evId,
              category: "Account",
              action: `Account created · ${id}`,
              actor: actorName,
              timestamp: formatNowTimestamp(),
              outcome: "Recorded",
              target: id,
              details: `Added ${created.name} as ${created.role}.`,
            },
            ...prev.audit,
          ],
        };
      });
      return created;
    },
    [state.users]
  );

  const updateUser = useCallback((userId, patch, actorName = "Burka Muhammed") => {
    setState((prev) => {
      const existing = prev.users.find((u) => u.id === userId);
      if (!existing) return prev;
      const evId = nextId("EV", prev.audit.map((a) => a.id));
      return {
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, ...patch } : u)),
        audit: [
          {
            id: evId,
            category: "Account",
            action: `Account updated · ${userId}`,
            actor: actorName,
            timestamp: formatNowTimestamp(),
            outcome: "Recorded",
            target: userId,
            details: `Updated ${existing.name}: ${Object.entries(patch)
              .map(([k, v]) => `${k}=${v}`)
              .join(", ")}.`,
          },
          ...prev.audit,
        ],
      };
    });
  }, []);

  const markNotificationsRead = useCallback((roleId) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.role === roleId ? { ...n, unread: false } : n)),
    }));
  }, []);

  const logAccessDenied = useCallback((actorName, roleLabel, targetPage) => {
    setState((prev) => {
      const evId = nextId("EV", prev.audit.map((a) => a.id));
      return {
        ...prev,
        audit: [
          {
            id: evId,
            category: "Security",
            action: `Access denied · ${targetPage}`,
            actor: actorName,
            timestamp: formatNowTimestamp(),
            outcome: "Blocked",
            target: targetPage,
            details: `Role "${roleLabel}" attempted to access restricted route "${targetPage}".`,
          },
          ...prev.audit,
        ],
      };
    });
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      addReport,
      updateReport,
      cancelReport,
      submitClaim,
      recordIntake,
      rejectFoundItem,
      resolveMatch,
      decideClaim,
      recordHandover,
      registerAccount,
      addUser,
      updateUser,
      markNotificationsRead,
      logAccessDenied,
      resetDemoData,
    }),
    [
      state,
      addReport,
      updateReport,
      cancelReport,
      submitClaim,
      recordIntake,
      rejectFoundItem,
      resolveMatch,
      decideClaim,
      recordHandover,
      registerAccount,
      addUser,
      updateUser,
      markNotificationsRead,
      logAccessDenied,
      resetDemoData,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { INITIAL_STATE } from "../data/mockData";
import { computeMatchScore, formatNowTimestamp, getCurrentTimeHHMM, getTodayIsoDate, nextId } from "../utils/format";

const STORAGE_KEY = "hu-lost-found-state-v2";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    return { ...INITIAL_STATE, ...parsed };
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
      const prefix = payload.type === "Found" ? "FF" : "LF";
      const allIds = [...state.reports.map((r) => r.id), ...state.items.map((i) => i.id)];
      const id = nextId(prefix, allIds);
      const isFound = payload.type === "Found";

      const created = {
        id,
        title: payload.title.trim(),
        category: payload.category,
        type: payload.type,
        location: payload.location,
        date: payload.date,
        status: isFound ? "Awaiting intake" : "Searching",
        ownerId: payload.ownerId || "U-0149",
        description: payload.description.trim(),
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
                status: "Awaiting intake",
                storage: "Pending assignment",
                description: created.description,
                privateNotes: created.privateNotes,
                receivedAt: "Lost & Found Desk",
                receivedTime: getCurrentTimeHHMM(),
                reportedBy: actorName,
                photo: created.photo,
              },
              ...prev.items,
            ]
          : prev.items;

        const nextMatches = [...prev.matches];
        if (!isFound) {
          const best = prev.items
            .filter((it) => it.status === "Available" || it.status === "Possible match")
            .map((it) => ({ item: it, ...computeMatchScore(created, it) }))
            .sort((a, b) => b.score - a.score)[0];

          if (best && best.score >= 55) {
            nextMatches.unshift({
              id: nextId("MT", prev.matches.map((m) => m.id)),
              lostReportId: id,
              foundItemId: best.item.id,
              status: "Possible match",
              createdDate: created.date,
              officerNote: "",
            });
          }
        }

        const evId = nextId("EV", prev.audit.map((a) => a.id));
        return {
          ...prev,
          items: nextItems,
          reports: [created, ...prev.reports],
          matches: nextMatches,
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
      return created;
    },
    [state.reports, state.items]
  );

  const submitClaim = useCallback(
    (payload, claimant) => {
      const id = nextId("CL", state.claims.map((c) => c.id));
      const created = {
        id,
        itemId: payload.itemId,
        itemTitle: payload.itemTitle,
        location: payload.location,
        claimantId: claimant.id,
        claimantName: claimant.name,
        submittedDate: getTodayIsoDate(),
        status: "Under review",
        evidence: payload.evidence.trim(),
        lostContext: payload.lostContext.trim(),
        contactPhone: (payload.contactPhone || "").trim(),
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
      return created;
    },
    [state.claims]
  );

  const recordIntake = useCallback((itemId, details, officerName = "Nadhi Jamel") => {
    setState((prev) => {
      const evId = nextId("EV", prev.audit.map((a) => a.id));
      return {
        ...prev,
        items: prev.items.map((it) =>
          it.id === itemId
            ? {
                ...it,
                status: "Available",
                date: details.date || it.date,
                receivedTime: details.time || it.receivedTime,
                receivedAt: details.receivedAt || it.receivedAt,
                storage: details.storage,
                privateNotes: details.privateNotes ?? it.privateNotes,
              }
            : it
        ),
        reports: prev.reports.map((r) => (r.id === itemId ? { ...r, status: "Published" } : r)),
        audit: [
          {
            id: evId,
            category: "Intake",
            action: `Found item received · ${itemId}`,
            actor: officerName,
            timestamp: formatNowTimestamp(),
            outcome: "Recorded",
            target: itemId,
            details: `Stored at ${details.storage} and published to campus catalog.`,
          },
          ...prev.audit,
        ],
      };
    });
  }, []);

  const resolveMatch = useCallback((matchId, decision, note = "", officerName = "Nadhi Jamel") => {
    setState((prev) => {
      const target = prev.matches.find((m) => m.id === matchId);
      if (!target) return prev;
      const evId = nextId("EV", prev.audit.map((a) => a.id));
      return {
        ...prev,
        matches: prev.matches.map((m) => (m.id === matchId ? { ...m, status: decision, officerNote: note } : m)),
        reports: prev.reports.map((r) =>
          r.id === target.lostReportId && decision === "Linked" ? { ...r, status: "Possible match" } : r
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
            id: nextId("NT", prev.notifications.map((n) => n.id), 2),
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
  }, []);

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
      if (!claim) return null;
      const receiptId = nextId("RT", state.receipts.map((r) => r.id));
      const receipt = {
        id: receiptId,
        claimId,
        itemId: claim.itemId,
        itemTitle: claim.itemTitle,
        recipient: details.recipient,
        recordedBy: officerName,
        date: details.date,
        time: details.time,
        verification: details.verification,
        note: details.note,
      };
      setState((prev) => {
        const evId = nextId("EV", prev.audit.map((a) => a.id));
        return {
          ...prev,
          receipts: [receipt, ...prev.receipts],
          claims: prev.claims.map((c) => (c.id === claimId ? { ...c, status: "Returned", receiptId } : c)),
          items: prev.items.map((it) => (it.id === claim.itemId ? { ...it, status: "Returned" } : it)),
          audit: [
            {
              id: evId,
              category: "Handover",
              action: `Item returned · ${receiptId}`,
              actor: officerName,
              timestamp: formatNowTimestamp(),
              outcome: "Recorded",
              target: claimId,
              details: `${claim.itemTitle} handed over to ${details.recipient} (${details.verification}).`,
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
      return receipt;
    },
    [state.claims, state.receipts]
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
      submitClaim,
      recordIntake,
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
      submitClaim,
      recordIntake,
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

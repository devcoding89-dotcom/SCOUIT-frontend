"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuthSession } from "@/components/auth/auth-session-provider";
import { AdminEmptyState, AdminPageHeader } from "@/components/admin/admin-ui";

type EnquiryStatus = "new" | "contacted" | "archived";

interface CentreEnquiry {
  id: string;
  programme: string;
  fullName: string;
  email: string;
  phone: string | null;
  whatsappNumber: string | null;
  preferredLearningMethod: string;
  message: string;
  sourcePage: string;
  status: EnquiryStatus;
  createdAt: string;
}

const learningMethodLabels: Record<string, string> = {
  in_person: "In-person",
  online: "Online",
  home_lesson: "Home lesson",
  undecided: "Undecided",
};

export function AdminEnquiriesPage() {
  const { status, getCsrfToken } = useAuthSession();
  const [enquiries, setEnquiries] = useState<CentreEnquiry[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const fetchEnquiries = useCallback(
    async (filter: string) => {
      const csrf = getCsrfToken();
      if (status !== "authenticated" || !csrf) return [];

      const query =
        filter !== "all" ? `?status=${encodeURIComponent(filter)}` : "";
      const response = await fetch(`/api/centre/enquiries${query}`, {
        method: "GET",
        cache: "no-store",
        headers: { "x-csrf-token": csrf },
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          typeof body === "object" &&
          body !== null &&
          "error" in body &&
          typeof body.error === "string"
            ? body.error
            : "Could not load centre enquiries.";
        throw new Error(message);
      }
      return typeof body === "object" &&
        body !== null &&
        "enquiries" in body &&
        Array.isArray(body.enquiries)
        ? (body.enquiries as CentreEnquiry[])
        : [];
    },
    [getCsrfToken, status],
  );

  useEffect(() => {
    const csrf = getCsrfToken();
    if (status !== "authenticated" || !csrf) return;
    let cancelled = false;
    void Promise.resolve()
      .then(() => {
        if (cancelled) return;
        setLoading(true);
        setError(null);
        return fetchEnquiries(statusFilter);
      })
      .then((list) => {
        if (!cancelled && list) setEnquiries(list);
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Could not load centre enquiries.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchEnquiries, getCsrfToken, reloadNonce, status, statusFilter]);

  async function updateStatus(id: string, nextStatus: EnquiryStatus) {
    const csrf = getCsrfToken();
    if (!csrf) return;
    setUpdatingId(id);
    setError(null);
    try {
      const response = await fetch(`/api/centre/enquiries/${id}`, {
        method: "PATCH",
        cache: "no-store",
        headers: {
          "content-type": "application/json",
          "x-csrf-token": csrf,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          typeof body === "object" &&
          body !== null &&
          "error" in body &&
          typeof body.error === "string"
            ? body.error
            : "Could not update enquiry status.";
        throw new Error(message);
      }
      setReloadNonce((n) => n + 1);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not update enquiry status.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Admissions & contact"
        title="Centre enquiries"
        description="Review visitor admissions and contact enquiries submitted through this centre's public pages."
        action={
          status === "authenticated" ? (
            <button
              className="admin-button"
              disabled={loading}
              onClick={() => setReloadNonce((n) => n + 1)}
              type="button"
            >
              {loading ? "Refreshing…" : "Refresh enquiries"}
            </button>
          ) : undefined
        }
      />

      {status !== "authenticated" ? (
        <div className="preview-data-notice" role="status">
          <span aria-hidden="true">i</span>
          <p>
            <strong>Sign in required for live enquiries.</strong> Visitor
            enquiries contain personal contact details and are loaded only for
            an authenticated centre administrator session.
          </p>
        </div>
      ) : (
        <>
          <div className="admin-toolbar">
            <label htmlFor="enquiry-status-filter">
              Filter by status{" "}
              <select
                id="enquiry-status-filter"
                onChange={(event) => setStatusFilter(event.target.value)}
                value={statusFilter}
              >
                <option value="all">All enquiries</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="archived">Archived</option>
              </select>
            </label>
          </div>

          {error ? (
            <p className="role-access-message" role="alert">
              {error}
            </p>
          ) : null}

          {!loading && enquiries.length === 0 ? (
            <AdminEmptyState
              title="No enquiries match this filter"
              description="New admissions and contact enquiries submitted for this centre will appear here."
            />
          ) : (
            <div className="admin-table-frame">
              <div className="admin-table-scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Applicant / parent</th>
                      <th scope="col">Programme & mode</th>
                      <th scope="col">Contact</th>
                      <th scope="col">Message</th>
                      <th scope="col">Status</th>
                      <th scope="col">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enquiries.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.fullName}</strong>
                          <div>
                            <small>
                              {item.sourcePage} ·{" "}
                              {new Date(item.createdAt).toLocaleDateString()}
                            </small>
                          </div>
                        </td>
                        <td>
                          <div>{item.programme}</div>
                          <small>
                            {learningMethodLabels[item.preferredLearningMethod] ??
                              item.preferredLearningMethod}
                          </small>
                        </td>
                        <td>
                          <div>{item.email}</div>
                          {item.phone ? <small>Tel: {item.phone} </small> : null}
                          {item.whatsappNumber ? (
                            <small>WA: {item.whatsappNumber}</small>
                          ) : null}
                        </td>
                        <td>{item.message}</td>
                        <td>{item.status}</td>
                        <td>
                          <div className="admin-row-actions">
                            {item.status !== "contacted" ? (
                              <button
                                className="admin-button"
                                disabled={updatingId === item.id}
                                onClick={() =>
                                  void updateStatus(item.id, "contacted")
                                }
                                type="button"
                              >
                                Mark contacted
                              </button>
                            ) : null}
                            {item.status !== "archived" ? (
                              <button
                                className="admin-button"
                                disabled={updatingId === item.id}
                                onClick={() =>
                                  void updateStatus(item.id, "archived")
                                }
                                type="button"
                              >
                                Archive
                              </button>
                            ) : (
                              <button
                                className="admin-button"
                                disabled={updatingId === item.id}
                                onClick={() => void updateStatus(item.id, "new")}
                                type="button"
                              >
                                Reopen
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

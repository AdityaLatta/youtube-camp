"use client";

import { useState, useEffect, useCallback } from "react";
import { EventLog, logsApi } from "@/lib/api";

export default function EventLogs() {
  const [logs, setLogs] = useState<EventLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [eventTypeFilter, setEventTypeFilter] = useState<string>("");

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    const response = await logsApi.getLogs(
      page,
      20,
      eventTypeFilter || undefined,
    );
    if (response.success && response.data) {
      setLogs(response.data.logs);
      setTotalPages(response.data.pagination.totalPages);
    }
    setIsLoading(false);
  }, [page, eventTypeFilter]);

  useEffect(() => {
    if (isOpen) {
      fetchLogs();
    }
  }, [isOpen, fetchLogs]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const getEventColor = (eventType: string) => {
    switch (eventType) {
      case "VIDEO":
        return "bg-purple-500/20 text-purple-400";
      case "COMMENT":
        return "bg-blue-500/20 text-blue-400";
      case "NOTE":
        return "bg-amber-500/20 text-amber-400";
      case "AI":
        return "bg-cyan-500/20 text-cyan-400";
      case "AUTH":
        return "bg-green-500/20 text-green-400";
      case "HTTP_REQUEST":
        return "bg-slate-500/20 text-slate-400";
      default:
        return "bg-slate-500/20 text-slate-400";
    }
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 p-3 bg-linear-to-r from-slate-800 to-slate-700 text-white rounded-full shadow-lg hover:from-slate-700 hover:to-slate-600 transition-all border border-slate-600 z-40"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
          />
        </svg>
      </button>

      {/* Logs Drawer */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50">
          <div className="fixed right-0 top-0 bottom-0 w-full max-w-xl bg-slate-900 shadow-2xl border-l border-slate-700 overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-slate-700 flex items-center justify-between bg-slate-800">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
                Event Logs
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Filter */}
            <div className="p-4 border-b border-slate-700">
              <select
                value={eventTypeFilter}
                onChange={(e) => {
                  setEventTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">All Event Types</option>
                <option value="VIDEO">Video</option>
                <option value="COMMENT">Comment</option>
                <option value="NOTE">Note</option>
                <option value="AI">AI</option>
                <option value="AUTH">Auth</option>
                <option value="HTTP_REQUEST">HTTP Request</option>
              </select>
            </div>

            {/* Logs List */}
            <div className="flex-1 overflow-y-auto p-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-purple-500 border-t-transparent"></div>
                </div>
              ) : (
                <div className="space-y-3">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`px-2 py-0.5 text-xs font-medium rounded ${getEventColor(log.event_type)}`}
                        >
                          {log.event_type}
                        </span>
                        <span
                          className="text-xs text-slate-500"
                          suppressHydrationWarning
                        >
                          {formatDate(log.created_at)}
                        </span>
                      </div>
                      <p className="text-sm text-white mb-1">
                        {log.event_action}
                      </p>
                      {log.resource_type && (
                        <p className="text-xs text-slate-400">
                          {log.resource_type}:{" "}
                          {log.resource_id?.substring(0, 20)}...
                        </p>
                      )}
                      {log.details && Object.keys(log.details).length > 0 && (
                        <details className="mt-2">
                          <summary className="text-xs text-slate-500 cursor-pointer hover:text-slate-400">
                            Details
                          </summary>
                          <pre className="mt-2 p-2 bg-slate-900 rounded text-xs text-slate-400 overflow-x-auto">
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  ))}

                  {logs.length === 0 && (
                    <div className="text-center py-8 text-slate-400">
                      No logs found
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-slate-700 flex items-center justify-between">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 bg-slate-700 text-white text-sm rounded-lg hover:bg-slate-600 transition-all disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-400">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 bg-slate-700 text-white text-sm rounded-lg hover:bg-slate-600 transition-all disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

import React, { useState } from 'react';
import { X, Paperclip } from 'lucide-react';
import { api, backendUrl } from '../services/api';
import { Task } from '../types';

interface Props {
  task: Task;
  onClose: () => void;
  onReviewed: () => void;
}

export function ReviewTaskModal({ task, onClose, onReviewed }: Props) {
  const [action, setAction] = useState('APPROVED');
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const latestReport = task.reports[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/tasks/${task.id}/reviews`, { action, comments });
      onReviewed();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">Review Task Submission</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-4 p-3 bg-slate-50 rounded-xl border text-sm space-y-1">
          <p className="font-semibold text-slate-900">{task.title}</p>
          <p className="text-slate-600">Assigned to: {task.assignedTo?.name || 'Deleted account'}</p>
          {latestReport ? (
            <>
              <p className="pt-2">
                <span className="font-medium">Work Carried Out:</span> {latestReport.workCarriedOut}
              </p>
              <p>
                <span className="font-medium">Completed:</span> {latestReport.activitiesCompleted}
              </p>
              {latestReport.challengesEncountered && (
                <p>
                  <span className="font-medium">Challenges:</span> {latestReport.challengesEncountered}
                </p>
              )}
              {latestReport.attachments.length > 0 && (
                <div className="pt-2">
                  <span className="font-medium block mb-1">Evidence Attachments:</span>
                  <div className="flex flex-wrap gap-2">
                    {latestReport.attachments.map((att) => (
                      <a
                        key={att.id}
                        href={backendUrl(att.filePath)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 bg-white border rounded text-xs text-blue-600 hover:underline"
                      >
                        <Paperclip className="w-3 h-3" />
                        {att.originalName}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="text-amber-600">No report submitted yet.</p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Decision</label>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="APPROVED">Approve Task</option>
              <option value="REJECTED">Reject Task</option>
              <option value="CLARIFICATION_REQUESTED">Request Further Clarification</option>
              <option value="CORRECTION_REQUESTED">Request Corrections</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Comments / Feedback</label>
            <textarea
              rows={3}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Optional feedback for the employee..."
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm border rounded-lg">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-sm font-semibold rounded-md disabled:opacity-50"
              style={{ backgroundColor: '#EEC41E', color: '#222222' }}
            >
              {submitting ? 'Saving...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

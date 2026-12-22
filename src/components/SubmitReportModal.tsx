import React, { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../services/api';
import { Task } from '../types';

interface Props {
  task: Task;
  onClose: () => void;
  onSubmitted: () => void;
}

export function SubmitReportModal({ task, onClose, onSubmitted }: Props) {
  const [workCarriedOut, setWorkCarriedOut] = useState('');
  const [activitiesCompleted, setActivitiesCompleted] = useState('');
  const [challengesEncountered, setChallengesEncountered] = useState('');
  const [startedAt, setStartedAt] = useState('');
  const [completedAt, setCompletedAt] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('workCarriedOut', workCarriedOut);
      formData.append('activitiesCompleted', activitiesCompleted);
      formData.append('challengesEncountered', challengesEncountered);
      formData.append('startedAt', startedAt);
      if (completedAt) formData.append('completedAt', completedAt);
      if (files) {
        Array.from(files).forEach((file) => formData.append('evidence', file));
      }

      await api.post(`/tasks/${task.id}/reports`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onSubmitted();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">Submit Activity Report</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-600 mb-4 font-medium">{task.title}</p>
        {error && <div className="mb-3 p-2.5 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Work Carried Out</label>
            <textarea
              required
              rows={2}
              value={workCarriedOut}
              onChange={(e) => setWorkCarriedOut(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Activities Completed</label>
            <textarea
              required
              rows={2}
              value={activitiesCompleted}
              onChange={(e) => setActivitiesCompleted(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Challenges Encountered (Optional)</label>
            <textarea
              rows={2}
              value={challengesEncountered}
              onChange={(e) => setChallengesEncountered(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Time Commenced</label>
              <input
                type="datetime-local"
                required
                value={startedAt}
                onChange={(e) => setStartedAt(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Time Completed</label>
              <input
                type="datetime-local"
                value={completedAt}
                onChange={(e) => setCompletedAt(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Supporting Documents / Photos</label>
            <input
              type="file"
              multiple
              onChange={(e) => setFiles(e.target.files)}
              className="w-full text-sm"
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
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

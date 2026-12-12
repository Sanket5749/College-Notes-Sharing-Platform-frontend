import React, { useState, useRef } from 'react';
import { useToast } from './Toast';
import { apiClient } from '../services/api';
import { X, UploadCloud, FileText, CheckCircle2 } from 'lucide-react';
import {
  ALLOWED_BRANCHES,
  SEMESTERS,
  getBranchInfo,
} from '../constants/branches';

export const UploadModal = ({ isOpen, onClose, subjects, onUploaded }) => {
  const { showToast } = useToast();

  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedBranch, setSelectedBranch] = useState(
    ALLOWED_BRANCHES[0].name
  );
  const [semester, setSemester] = useState('1');
  const [subjectId, setSubjectId] = useState('');
  const [uploading, setUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const branchObj =
    getBranchInfo(selectedBranch) || ALLOWED_BRANCHES[0];

  const targetBranchName = branchObj.name;
  const parsedSemester = parseInt(semester, 10);

  const filteredSubjects = subjects.filter((s) => {
    // 1. Check semester
    if (semester && String(s.semester) !== String(semester)) {
      return false;
    }

    // 2. For Semesters 1 and 2,
    // include Common Engineering + Branch subjects
    if (parsedSemester <= 2) {
      return (
        s.department === 'Common Engineering' ||
        s.department === targetBranchName ||
        (s.department &&
          s.department
            .toLowerCase()
            .includes(branchObj.code.toLowerCase()))
      );
    }

    // 3. Semesters 3-8:
    // strictly branch subjects
    return (
      s.department === targetBranchName ||
      (s.department &&
        s.department
          .toLowerCase()
          .includes(branchObj.code.toLowerCase()))
    );
  });

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';

    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return (
      parseFloat((bytes / Math.pow(k, i)).toFixed(1)) +
      ' ' +
      sizes[i]
    );
  };

  // Handle PDF selection
  const handleFileChange = (selectedFile) => {
    if (!selectedFile) return;

    const isPdf =
      selectedFile.type === 'application/pdf' ||
      selectedFile.name.toLowerCase().endsWith('.pdf');

    if (!isPdf) {
      showToast(
        'Please upload a PDF document (.pdf).',
        'error'
      );
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      showToast(
        'File size must not exceed 10MB.',
        'error'
      );
      return;
    }

    setFile(selectedFile);

    // Pre-fill title from filename
    if (!title) {
      const cleanName = selectedFile.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[-_]/g, ' ');

      setTitle(cleanName);
    }
  };

  // Reset form
  const resetForm = () => {
    setFile(null);
    setTitle('');
    setDescription('');
    setSelectedBranch(ALLOWED_BRANCHES[0].name);
    setSemester('1');
    setSubjectId('');
    setIsDragOver(false);

    // Clear file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Cancel button
  const handleCancel = () => {
    if (uploading) return;

    resetForm();
    onClose();
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      showToast(
        'Please select a PDF file to upload.',
        'warning'
      );
      return;
    }

    if (!title.trim() || !semester || !subjectId) {
      showToast(
        'Please complete all required fields (Title, Branch, Semester, Subject).',
        'warning'
      );
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();

      formData.append('file', file);
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('semester', semester);
      formData.append('subject_id', subjectId);

      await apiClient.upload('/notes/upload', formData);

      showToast(
        'Study note uploaded and published successfully!',
        'success'
      );

      // Reset after successful upload
      resetForm();

      onClose();

      if (onUploaded) {
        onUploaded();
      }
    } catch (err) {
      showToast(
        err.message || 'Failed to upload note.',
        'error'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xl flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto"
      onClick={handleCancel}
    >
      <div
        className="w-full max-w-lg max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100vh-2rem)] overflow-y-auto gradient-border shadow-2xl shadow-black/60 p-4 sm:p-8 relative animate-in fade-in zoom-in-95 duration-200 inset-glow"
        onClick={(e) => e.stopPropagation()}
      >

        {/* =========================================
            TOP RIGHT CANCEL BUTTON
        ========================================== */}
        <button
          type="button"
          onClick={handleCancel}
          disabled={uploading}
          className="absolute top-5 right-5 inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-slate-400 bg-white/[0.06] border border-white/[0.08] hover:bg-white/[0.1] hover:text-white transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Cancel"
        >
          <X size={16} />
        </button>

        <form
          className="pt-6 flex flex-col gap-4"
          onSubmit={handleSubmit}
        >

          {/* =========================================
              DRAG AND DROP ZONE
          ========================================== */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1.5 block">
              Upload PDF Document *
            </label>

            <div
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                isDragOver
                  ? 'border-indigo-500 bg-indigo-500/10'
                  : 'border-white/[0.08] bg-black/30 hover:border-indigo-500/50 hover:bg-black/50'
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);

                if (e.dataTransfer?.files?.[0]) {
                  handleFileChange(
                    e.dataTransfer.files[0]
                  );
                }
              }}
            >
              <input
                type="file"
                ref={fileInputRef}
                accept=".pdf,application/pdf"
                style={{ display: 'none' }}
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleFileChange(
                      e.target.files[0]
                    );
                  }
                }}
              />

              <div className="w-12 h-12 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                <UploadCloud size={24} />
              </div>

              <span className="text-sm font-semibold text-slate-200">
                {file
                  ? 'Replace selected PDF'
                  : 'Click to browse or drag & drop PDF'}
              </span>

              <span className="text-xs text-slate-500">
                Max file size: 10 MB (Strictly PDF)
              </span>
            </div>

            {/* =========================================
                FILE PREVIEW
            ========================================== */}
            {file && (
              <div className="flex items-center justify-between gap-3 p-3 mt-3 rounded-xl bg-black/40 border border-white/[0.07]">
                <div className="flex items-center gap-3 overflow-hidden">

                  <FileText
                    size={20}
                    className="text-red-400 shrink-0"
                  />

                  <div className="overflow-hidden text-left">
                    <div className="text-xs font-semibold text-slate-200 truncate">
                      {file.name}
                    </div>

                    <div className="text-[11px] font-mono text-slate-500">
                      {formatBytes(file.size)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-all cursor-pointer"
                  onClick={() => {
                    setFile(null);

                    if (fileInputRef.current) {
                      fileInputRef.current.value = '';
                    }
                  }}
                  aria-label="Remove file"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          {/* =========================================
              NOTE TITLE
          ========================================== */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1.5 block">
              Note Title *
            </label>

            <input
              type="text"
              className="w-full bg-black/40 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 focus:bg-black/60 transition-all"
              placeholder="e.g. Unit 3 Trees & Graphs Comprehensive Notes"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* =========================================
              BRANCH SELECTOR
          ========================================== */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1.5 block">
              Engineering Branch (9 Branches Supported) *
            </label>

            <select
              className="w-full bg-black/40 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500/60 transition-all cursor-pointer"
              value={selectedBranch}
              onChange={(e) => {
                setSelectedBranch(e.target.value);
                setSubjectId('');
              }}
              required
            >
              {ALLOWED_BRANCHES.map((b) => (
                <option
                  key={b.id}
                  value={b.name}
                >
                  [{b.code}] {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* =========================================
              SEMESTER & SUBJECT
          ========================================== */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {/* Semester */}
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">
                Semester (1-8) *
              </label>

              <select
                className="w-full bg-black/40 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500/60 transition-all cursor-pointer"
                value={semester}
                onChange={(e) => {
                  setSemester(e.target.value);
                  setSubjectId('');
                }}
                required
              >
                {SEMESTERS.map((s) => (
                  <option
                    key={s}
                    value={s}
                  >
                    Semester {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject */}
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">
                Subject *
              </label>

              <select
                className="w-full min-w-0 max-w-full bg-black/40 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500/60 transition-all cursor-pointer"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                required
              >
                <option value="">
                  Select subject...
                </option>

                {filteredSubjects.length ? (
                  filteredSubjects.map((sub) => {
                    const id = sub.id ?? sub._id;
                    if (!id) return null;
                    return (
                      <option key={id} value={String(id)}>
                        {sub.name}
                        {sub.department === 'Common Engineering' ? ' (FE Common)' : ''}
                      </option>
                    );
                  })
                ) : (
                  <option value="" disabled>
                    No subjects for this branch and semester
                  </option>
                )}
              </select>
            </div>
          </div>

          {/* =========================================
              DESCRIPTION
          ========================================== */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1.5 block">
              Description (Optional)
            </label>

            <textarea
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all resize-y"
              placeholder="Brief summary of syllabus chapters, professor notes, or important topics..."
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
              rows={3}
            />
          </div>

          {/* =========================================
              PUBLISH BUTTON
          ========================================== */}
          <button
            type="submit"
            className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white btn-glow active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={uploading}
          >
            <CheckCircle2 size={18} />

            <span>
              {uploading
                ? 'Uploading to Cloudinary...'
                : 'Publish Note'}
            </span>
          </button>

        </form>
      </div>
    </div>
  );
};

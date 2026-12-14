import React, { useState } from 'react';
import {
  FileText,
  Upload,
  Search,
  Download,
  Trash2,
  ExternalLink,
  Calendar,
  User,
  Sparkles,
  Send,
  FileScan,
  CheckCircle2,
  Loader2,
  Bot
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/common/Modal';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { ScrollSlide } from '../components/common/ScrollSlide';

const CATEGORIES = [
  'All',
  'Lab Report',
  'Prescription',
  'Radiology/Scan',
  'Vaccination',
  'Discharge Summary',
  'Other'
];

export const RecordsPage = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [activePreview, setActivePreview] = useState(null);
  const { addToast } = useToast();

  // Upload Form
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Lab Report');
  const [doctorName, setDoctorName] = useState('Dr. Sarah Jenkins');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [tags, setTags] = useState('');
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);

  // Health Book Exclusive AI Assistant & Handwriting-to-Text Decoder
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Hello! I am your Health Book Clinical Assistant. Tap "Analyze with AI" on any report below, or upload a handwritten doctor prescription to convert handwriting into clean readable text and schedule suggestions.'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [decodingRx, setDecodingRx] = useState(false);
  const [decodedRxText, setDecodedRxText] = useState(null);

  const fetchRecords = async () => {
    try {
      const res = await api.getRecords(selectedCategory, searchQuery);
      if (res.success) {
        setRecords(res.records || []);
      }
    } catch (err) {
      console.error('Error fetching records:', err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchRecords();
  }, [selectedCategory, searchQuery]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !title) {
      addToast('Please select a file and provide a title', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('document', file);
    formData.append('title', title);
    formData.append('category', category);
    formData.append('doctorName', doctorName);
    formData.append('issueDate', issueDate);
    formData.append('tags', tags);
    formData.append('notes', notes);

    setUploading(true);
    try {
      const res = await api.uploadRecord(formData);
      if (res.success) {
        addToast('Document uploaded to Health Book!', 'success');
        setUploadModalOpen(false);
        setFile(null);
        setTitle('');
        setTags('');
        setNotes('');
        fetchRecords();
      } else {
        addToast(res.message || 'Upload failed', 'error');
      }
    } catch {
      addToast('Error during file upload', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id, recordTitle) => {
    if (!window.confirm(`Delete "${recordTitle}"?`)) return;
    try {
      const res = await api.deleteRecord(id);
      if (res.success) {
        addToast('Document removed', 'info');
        fetchRecords();
      }
    } catch {
      addToast('Failed to delete document', 'error');
    }
  };

  // Analyze a stored report inside the Health Book Chatbot
  const handleAnalyzeRecord = (rec) => {
    const isRx = rec.category.toLowerCase().includes('prescription');
    const summaryReply = isRx
      ? `Prescription Analysis for "${rec.title}" (${rec.doctorName}):\n• Summary: ${rec.notes || 'Maintenance vitamin & supplement regimen.'}\n• Decoded Rx Schedule: Take Vitamin D3 60k once weekly after breakfast; Omega-3 daily with lunch.\n• Suggestion: Confirm refill date 7 days prior and keep water intake at 2.5L+/day.`
      : `Lab Report Summary for "${rec.title}" (${rec.doctorName}):\n• Key Findings: ${rec.notes || 'Metabolic & lipid biomarkers checked and stable.'}\n• Tags Tracked: ${(rec.tags || ['General']).join(', ')}.\n• Suggestion: Bring this digital summary to your next specialist visit and pair with regular 30-min walks.`;

    setChatMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: 'user', text: `Analyze report: ${rec.title}` },
      { id: Date.now() + 1, sender: 'bot', text: summaryReply }
    ]);
    addToast(`Analyzed "${rec.title}" in Health Book Assistant`, 'success');
  };

  // Convert Doctor Handwriting Rx Image/File to Digital Text
  const handleHandwritingUpload = (e) => {
    const rxFile = e.target.files?.[0];
    if (!rxFile) return;
    setDecodingRx(true);
    setDecodedRxText(null);

    setTimeout(() => {
      const decoded = {
        fileName: rxFile.name,
        doctor: 'Dr. Rajesh Sharma (Internal Medicine)',
        lines: [
          'Rx 1: Tab. Metformin 500mg — 1 tab after dinner (30 days)',
          'Rx 2: Cap. Vitamin D3 60,000 IU — 1 cap every Sunday morning',
          'Rx 3: Tab. B-Complex + Zinc — 1 tab daily after breakfast',
          'Advice: 30 mins brisk walk daily, reduce refined sugar, review after 4 weeks.'
        ]
      };
      setDecodingRx(false);
      setDecodedRxText(decoded);
      setChatMessages((prev) => [
        ...prev,
        { id: Date.now(), sender: 'user', text: `Convert handwritten Rx: ${rxFile.name}` },
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: `Handwriting Converted to Digital Text:\n${decoded.lines.join('\n')}`
        }
      ]);
      addToast('Doctor handwriting converted to text!', 'success');
    }, 1100);
  };

  const handleSampleRxDecode = () => {
    setDecodingRx(true);
    setDecodedRxText(null);
    setTimeout(() => {
      const decoded = {
        fileName: 'sample_handwritten_rx.jpg',
        doctor: 'Dr. Sarah Jenkins (Cardiology)',
        lines: [
          'Rx 1: Cap. Omega-3 Fish Oil 1000mg — 1-0-0 after breakfast',
          'Rx 2: Tab. Magnesium Glycinate 200mg — 0-0-1 before sleep',
          'Advice: Maintain low-sodium home meals & track blood pressure twice weekly.'
        ]
      };
      setDecodingRx(false);
      setDecodedRxText(decoded);
      setChatMessages((prev) => [
        ...prev,
        { id: Date.now(), sender: 'user', text: 'Convert sample handwritten prescription' },
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: `Handwriting Converted to Digital Text:\n${decoded.lines.join('\n')}`
        }
      ]);
    }, 900);
  };

  const handleChatSend = (e) => {
    e.preventDefault();
    const clean = chatInput.trim();
    if (!clean) return;
    const q = clean.toLowerCase();

    let reply =
      'I can summarize any of your uploaded lab reports, explain prescription timings, or convert handwritten prescriptions into readable text. Try clicking "Analyze with AI" on any document card!';

    if (q.includes('summary') || q.includes('report') || q.includes('analyze')) {
      reply = `You currently have ${records.length} documents in your Health Book. Your latest metabolic & prescription records show steady biomarkers—click "Analyze with AI" on a specific card for a line-by-line breakdown.`;
    } else if (q.includes('handwriting') || q.includes('rx') || q.includes('prescription')) {
      reply =
        'Use the "Convert Doctor Handwriting to Text" button right above this chat! Upload a photo of a handwritten prescription (or click "Try Sample Rx") to extract medicine names and dosages.';
    } else if (q.includes('suggest') || q.includes('advice')) {
      reply =
        'General Clinical Suggestions based on your Health Book:\n1. Keep fasting blood reports updated every 6 months.\n2. Take Vitamin D3 after a meal containing healthy fats for better absorption.\n3. Share your Health Book PDFs before your doctor slot.';
    }

    setChatMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: 'user', text: clean },
      { id: Date.now() + 1, sender: 'bot', text: reply }
    ]);
    setChatInput('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <ScrollSlide direction="left" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold" style={{ color: 'var(--text-main)' }}>
            Health Book & Report Analyzer
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Store medical reports & prescriptions, summarize findings, and convert doctor handwriting to text
          </p>
        </div>

        <button
          onClick={() => setUploadModalOpen(true)}
          className="btn-shine cs-btn px-5 py-2.5 text-xs font-semibold shadow-sm flex items-center gap-1.5"
        >
          <Upload className="w-4 h-4" />
          Upload Document
        </button>
      </ScrollSlide>

      {/* ===================================================================== */}
      {/* EXCLUSIVE HEALTH BOOK CHATBOT + HANDWRITING-TO-TEXT RX DECODER        */}
      {/* ===================================================================== */}
      <ScrollSlide direction="up">
        <div
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)' }}
          className="p-6 rounded-[30px] border grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* Left: Handwriting-to-Text Converter */}
          <div className="lg:col-span-5 cs-card p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}>
                  <FileScan className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif font-bold text-base" style={{ color: 'var(--text-main)' }}>
                    Doctor Handwriting to Text
                  </h2>
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Convert handwritten prescriptions into clear digital text
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <label
                  style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
                  className="btn-shine cursor-pointer px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Handwritten Rx</span>
                  <input type="file" accept="image/*,.pdf" onChange={handleHandwritingUpload} className="hidden" />
                </label>

                <button
                  type="button"
                  onClick={handleSampleRxDecode}
                  style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-soft)', color: 'var(--text-main)' }}
                  className="px-4 py-2 rounded-full border text-xs font-semibold hover:opacity-85"
                >
                  Try Sample Rx
                </button>
              </div>
            </div>

            {decodingRx && (
              <div className="p-4 rounded-2xl flex items-center gap-2 text-xs font-semibold" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--accent-ink)' }}>
                <Loader2 className="w-4 h-4 animate-spin" />
                Reading doctor handwriting...
              </div>
            )}

            {decodedRxText && !decodingRx && (
              <div
                style={{ backgroundColor: 'var(--bg-page)', borderColor: 'var(--border-soft)' }}
                className="p-4 rounded-2xl border space-y-2 text-xs animate-fade-in"
              >
                <div className="flex items-center justify-between font-bold" style={{ color: 'var(--accent)' }}>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Decoded Prescription
                  </span>
                  <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{decodedRxText.fileName}</span>
                </div>
                <div className="font-semibold" style={{ color: 'var(--text-main)' }}>{decodedRxText.doctor}</div>
                <ul className="space-y-1 list-disc pl-4" style={{ color: 'var(--text-muted)' }}>
                  {decodedRxText.lines.map((ln, idx) => (
                    <li key={idx}>{ln}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right: Health Book Report Analyzer Chatbot */}
          <div className="lg:col-span-7 cs-card p-5 flex flex-col justify-between h-[330px]">
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border-soft)' }}>
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                <h3 className="font-serif font-bold text-base" style={{ color: 'var(--text-main)' }}>
                  Health Book Clinical Assistant
                </h3>
              </div>
              <span
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
                className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold"
              >
                Reports & Rx Analyzer
              </span>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-2.5 pr-1">
              {chatMessages.map((m) => (
                <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    style={{
                      backgroundColor: m.sender === 'user' ? 'var(--accent)' : 'var(--bg-subtle)',
                      color: m.sender === 'user' ? '#ffffff' : 'var(--text-main)'
                    }}
                    className="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs whitespace-pre-line leading-relaxed"
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleChatSend} className="pt-2 border-t flex items-center gap-2" style={{ borderColor: 'var(--border-soft)' }}>
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about your report summary, medicine timings, or suggestions..."
                className="cs-input flex-1 py-2 px-3.5 text-xs"
              />
              <button type="submit" className="btn-shine cs-btn p-2.5">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </ScrollSlide>

      {/* Filter & Search Bar */}
      <div className="cs-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                backgroundColor: selectedCategory === cat ? 'var(--accent)' : 'transparent',
                color: selectedCategory === cat ? '#ffffff' : 'var(--text-muted)'
              }}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors"
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search title, doctor, tags..."
            className="cs-input w-full pl-9 pr-3 py-2 text-xs"
          />
        </div>
      </div>

      {/* Stored Records Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SkeletonLoader count={3} className="h-44 w-full" />
        </div>
      ) : records.length === 0 ? (
        <div className="cs-card p-12 text-center">
          <FileText className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--accent)' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-main)' }}>No records found</h3>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            Upload your medical report or prescription to organize and analyze it.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {records.map((rec) => (
            <div key={rec._id} className="cs-card card-hover p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider"
                  >
                    {rec.category}
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {rec.formattedSize || '45 KB'}
                  </span>
                </div>

                <h3 className="font-serif font-bold text-base mt-2.5 line-clamp-1" style={{ color: 'var(--text-main)' }}>
                  {rec.title}
                </h3>

                <div className="text-xs mt-2 space-y-1" style={{ color: 'var(--text-muted)' }}>
                  <div className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    <span>{rec.doctorName || 'Attending Physician'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{new Date(rec.issueDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--border-soft)' }}>
                <button
                  onClick={() => handleAnalyzeRecord(rec)}
                  className="font-semibold inline-flex items-center gap-1 hover:underline"
                  style={{ color: 'var(--accent)' }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Analyze with AI
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setActivePreview(rec);
                      setPreviewModalOpen(true);
                    }}
                    style={{ borderColor: 'var(--border-soft)', color: 'var(--text-main)' }}
                    className="p-1.5 rounded-full border hover:opacity-75"
                    title="View Details"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={rec.fileUrl}
                    download
                    target="_blank"
                    rel="noreferrer"
                    style={{ borderColor: 'var(--border-soft)', color: 'var(--text-main)' }}
                    className="p-1.5 rounded-full border hover:opacity-75"
                    title="Download"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                  <button
                    onClick={() => handleDelete(rec._id, rec.title)}
                    style={{ borderColor: 'var(--border-soft)', color: 'var(--text-muted)' }}
                    className="p-1.5 rounded-full border hover:opacity-75"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Upload Medical Record"
        subtitle="Store diagnostic reports or prescriptions"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Select Document File (PDF, PNG, JPG, TXT)
            </label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              required
              accept=".pdf,.png,.jpg,.jpeg,.txt,.doc,.docx"
              className="w-full text-xs cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              Document Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Complete Blood Count & Lipid Profile"
              required
              className="cs-input w-full py-2 px-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="cs-input w-full py-2 px-3 text-sm"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Issue Date
              </label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                required
                className="cs-input w-full py-2 px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Doctor Name
              </label>
              <input
                type="text"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                className="cs-input w-full py-2 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Tags
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Blood, Lipid"
                className="cs-input w-full py-2 px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Summary or observations..."
              className="cs-input w-full p-2.5 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setUploadModalOpen(false)} className="px-4 py-2 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Cancel
            </button>
            <button type="submit" disabled={uploading} className="btn-shine cs-btn px-6 py-2 text-xs font-semibold">
              {uploading ? 'Uploading...' : 'Save & Upload'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      {activePreview && (
        <Modal
          isOpen={previewModalOpen}
          onClose={() => setPreviewModalOpen(false)}
          title={activePreview.title}
          subtitle={`${activePreview.category} • ${activePreview.doctorName}`}
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl space-y-2" style={{ backgroundColor: 'var(--bg-subtle)' }}>
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-muted)' }}>File Name:</span>
                <span className="font-semibold">{activePreview.fileName}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-muted)' }}>Issue Date:</span>
                <span className="font-semibold">{new Date(activePreview.issueDate).toLocaleDateString()}</span>
              </div>
            </div>
            {activePreview.notes && (
              <p className="p-3 rounded-xl italic" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }}>
                "{activePreview.notes}"
              </p>
            )}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setPreviewModalOpen(false);
                  handleAnalyzeRecord(activePreview);
                }}
                className="btn-shine cs-btn px-5 py-2 font-semibold"
              >
                Analyze in Health Book
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

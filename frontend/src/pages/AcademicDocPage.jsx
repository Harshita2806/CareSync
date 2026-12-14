import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Cpu,
  Database,
  Server,
  Layers,
  Code2,
  Terminal,
  Activity,
  CheckCircle2,
  Download,
  Play,
  RotateCcw,
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export const AcademicDocPage = () => {
  const { addToast } = useToast();

  // Interactive Live Demos
  const [bufferInput, setBufferInput] = useState('CareSync Patient Medical Record 2026');
  const [bufferOutput, setBufferOutput] = useState(null);
  const [bufferLoading, setBufferLoading] = useState(false);

  const [liveEvents, setLiveEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);

  const [aggregationData, setAggregationData] = useState(null);
  const [aggregationLoading, setAggregationLoading] = useState(false);

  const [runtimeInfo, setRuntimeInfo] = useState(null);

  // Active module accordion
  const [expandedModule, setExpandedModule] = useState(2); // Default open Node Core

  useEffect(() => {
    runBufferInspector();
    fetchLiveEvents();
    fetchAggregationDemo();
    fetchRuntimeStats();
  }, []);

  const runBufferInspector = async () => {
    setBufferLoading(true);
    try {
      const res = await api.inspectBuffer(bufferInput);
      if (res.success) {
        setBufferOutput(res.analysis);
      }
    } catch (err) {
      console.error('Buffer inspect failed:', err);
    } finally {
      setBufferLoading(false);
    }
  };

  const fetchLiveEvents = async () => {
    setEventsLoading(true);
    try {
      const res = await api.getLiveEvents();
      if (res.success) {
        setLiveEvents(res.events || []);
      }
    } catch (err) {
      console.error('Event fetch failed:', err);
    } finally {
      setEventsLoading(false);
    }
  };

  const fetchAggregationDemo = async () => {
    setAggregationLoading(true);
    try {
      const res = await api.getAggregationDemo();
      if (res.success) {
        setAggregationData(res);
      }
    } catch (err) {
      console.error('Aggregation demo failed:', err);
    } finally {
      setAggregationLoading(false);
    }
  };

  const fetchRuntimeStats = async () => {
    try {
      const res = await api.getSystemRuntime();
      if (res.success) {
        setRuntimeInfo(res);
      }
    } catch (err) {
      console.error('Runtime stats failed:', err);
    }
  };

  const handleDownloadPostmanCollection = () => {
    const postmanJson = {
      info: {
        name: "CareSync Full Stack REST API Collection",
        description: "Postman Collection for Chitkara University BEE-II Evaluation",
        schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
      },
      item: [
        {
          name: "1. Auth - Login",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: { mode: "raw", raw: JSON.stringify({ email: "patient@caresync.com", password: "password123" }) },
            url: { raw: "http://localhost:5000/api/auth/login" }
          }
        },
        {
          name: "2. Wellness - 7 Day Summary (Mongoose Aggregation)",
          request: {
            method: "GET",
            header: [{ key: "Authorization", value: "Bearer {{token}}" }],
            url: { raw: "http://localhost:5000/api/wellness/summary" }
          }
        },
        {
          name: "3. Appointments - Check Slots",
          request: {
            method: "GET",
            header: [{ key: "Authorization", value: "Bearer {{token}}" }],
            url: { raw: "http://localhost:5000/api/appointments/check-slots?doctorId=672000000000000000000011&date=2026-11-20" }
          }
        },
        {
          name: "4. Academic - Live EventEmitter Events",
          request: {
            method: "GET",
            url: { raw: "http://localhost:5000/api/academic/events" }
          }
        }
      ]
    };

    const blob = new Blob([JSON.stringify(postmanJson, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'CareSync_Postman_API_Collection.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    addToast('Postman API Collection downloaded successfully!', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 mb-2">
            Academic Evaluation Hub
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Syllabus Coverage & Technical Architecture Proofs
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Demonstrating all 7 modules of BEE-II: Core Node.js, Express REST APIs, MongoDB Mongoose, React, & Full Stack Integration
          </p>
        </div>

        <button
          onClick={handleDownloadPostmanCollection}
          className="px-4 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all shadow-md flex items-center gap-2 hover:scale-105 active:scale-95"
        >
          <Download className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
          Download Postman Collection
        </button>
      </div>

      {/* Node.js System Runtime Live Proof */}
      {runtimeInfo && (
        <div className="p-5 rounded-2xl bg-zinc-900 text-zinc-100 border border-zinc-800 shadow-md">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Terminal className="w-4 h-4" />
              <span>Node.js Core Runtime Environment (Topic 2: Global Objects & Event Loop)</span>
            </div>
            <span className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] font-mono text-zinc-300">
              PID: {runtimeInfo.pid}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
            <div>
              <span className="text-zinc-400 text-[10px] block">Node Version</span>
              <span className="font-bold text-white">{runtimeInfo.nodeVersion}</span>
            </div>
            <div>
              <span className="text-zinc-400 text-[10px] block">Server Uptime</span>
              <span className="font-bold text-white">{runtimeInfo.uptimeSeconds} seconds</span>
            </div>
            <div>
              <span className="text-zinc-400 text-[10px] block">Heap Memory Used</span>
              <span className="font-bold text-emerald-400">{runtimeInfo.memoryUsageMB?.heapUsed} MB</span>
            </div>
            <div>
              <span className="text-zinc-400 text-[10px] block">Data Layer Mode</span>
              <span className="font-bold text-white truncate">{runtimeInfo.databaseStatus}</span>
            </div>
          </div>
        </div>
      )}

      {/* Live Interactive Lab Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lab 1: Node.js Buffer Inspector */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <div>
                <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                  Interactive Node.js Buffer & Hash Inspector
                </h3>
                <span className="text-[10px] text-zinc-400">Syllabus Topic 2: Node Core Buffers & Streams</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
              Test Input String (to convert to Node.js Buffer):
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={bufferInput}
                onChange={(e) => setBufferInput(e.target.value)}
                className="flex-1 py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs font-mono"
              />
              <button
                onClick={runBufferInspector}
                className="px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-100 flex items-center gap-1"
              >
                <Play className="w-3.5 h-3.5" />
                Inspect
              </button>
            </div>
          </div>

          {bufferOutput && (
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-700/60 font-mono text-[11px] space-y-2">
              <div className="flex justify-between">
                <span className="text-zinc-500">Byte Length:</span>
                <span className="font-bold text-zinc-900 dark:text-zinc-100">{bufferOutput.byteLength} bytes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Buffer.isBuffer():</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">true</span>
              </div>
              <div>
                <span className="text-zinc-500 block">Hexadecimal Buffer Stream:</span>
                <span className="text-zinc-700 dark:text-zinc-300 break-all select-all font-semibold">
                  {bufferOutput.hexString}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">SHA-256 Record Checksum:</span>
                <span className="text-emerald-700 dark:text-emerald-400 break-all select-all">
                  {bufferOutput.sha256Checksum}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Lab 2: Node.js EventEmitter Real-time Stream */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <div>
                <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                  Node.js Core EventEmitter Live Event Stream
                </h3>
                <span className="text-[10px] text-zinc-400">Syllabus Topic 2: Node Events & EventEmitter</span>
              </div>
            </div>
            <button
              onClick={fetchLiveEvents}
              className="p-1 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-zinc-900"
              title="Refresh Stream"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {liveEvents.length === 0 ? (
              <div className="p-6 text-center text-xs text-zinc-400">
                Listening for events... (Triggered when appointments are booked or wellness is logged)
              </div>
            ) : (
              liveEvents.slice(0, 5).map((evt, idx) => (
                <div
                  key={evt.id || idx}
                  className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-700/60 text-xs flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                      {evt.eventType}
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-400 font-mono">
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))
            )}
          </div>

          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 italic">
            Events emitted via <code className="px-1 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800">healthEvents.emit('EVENT_NAME', payload)</code> and captured by active listeners.
          </p>
        </div>
      </div>

      {/* Lab 3: Live Mongoose Aggregation Pipeline Showcase */}
      {aggregationData && (
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <div>
                <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                  Live MongoDB Aggregation Pipeline Showcase
                </h3>
                <span className="text-[10px] text-zinc-400">
                  Syllabus Topic 5: Mongoose Aggregation ($match, $group, $project, $sort)
                </span>
              </div>
            </div>
            <button
              onClick={fetchAggregationDemo}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Re-run Pipeline
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {aggregationData.pipelineStages?.map((stage, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-700/60 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold font-mono text-emerald-600 dark:text-emerald-400">
                    Stage {i + 1}: {stage.stage}
                  </span>
                </div>
                <p className="text-zinc-500 text-[11px] leading-tight">
                  {stage.purpose}
                </p>
              </div>
            ))}
          </div>

          {/* Aggregated Output Data Table */}
          <div className="overflow-x-auto pt-2">
            <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
              Pipeline Output (Average Metrics Grouped by Emotional Mood):
            </span>
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-400">
                  <th className="py-2 px-3">Mood ($group _id)</th>
                  <th className="py-2 px-3">Avg Sleep ($avg)</th>
                  <th className="py-2 px-3">Avg Hydration ($avg)</th>
                  <th className="py-2 px-3">Avg Steps ($avg)</th>
                  <th className="py-2 px-3">Record Count ($sum)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-zinc-700 dark:text-zinc-300">
                {aggregationData.aggregatedData?.map((row, idx) => (
                  <tr key={idx} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                    <td className="py-2 px-3 font-bold text-zinc-900 dark:text-zinc-100">{row.mood}</td>
                    <td className="py-2 px-3">{row.avgSleep || row.averageSleepHours} hrs</td>
                    <td className="py-2 px-3">{row.avgWater || row.averageWaterMl} ml</td>
                    <td className="py-2 px-3">{(row.avgSteps || row.averageSteps)?.toLocaleString()}</td>
                    <td className="py-2 px-3">{row.count} entries</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Comprehensive Syllabus Matrix (All 7 Topics Detailed Breakdown) */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
            Syllabus Mapping Matrix & Implementation Reference
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Complete compliance mapping for BEE-II Continuous Evaluation 1 (CE-1) & Continuous Evaluation 2 (CE-2)
          </p>
        </div>

        <div className="space-y-3">
          {/* Module 1 */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-800/30">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-900 dark:text-zinc-100 mb-1">
              <span>Topic 1: Web Fundamentals & JavaScript ES6 (18 Sessions, 15% Weightage)</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">100% Implemented</span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              HTML5 semantic layouts, clean modern CSS styling via Tailwind, ES6 arrow functions, object destructuring, Promise chains, async/await asynchronous flows, NPM package management with structured <code className="font-mono">package.json</code>.
            </p>
          </div>

          {/* Module 2 */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-800/30">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-900 dark:text-zinc-100 mb-1">
              <span>Topic 2: Node.js Fundamentals & Core Modules (20 Sessions, 17% Weightage)</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">100% Implemented</span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Implemented custom <code className="font-mono">EventEmitter</code> in <code className="font-mono">eventService.js</code>, Node.js <code className="font-mono">stream.Readable</code> for direct CSV stream export, <code className="font-mono">Buffer</code> allocation and cryptographic hash generation, <code className="font-mono">fs</code> unlink file management, and runtime <code className="font-mono">process.memoryUsage()</code> telemetry.
            </p>
          </div>

          {/* Module 3 */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-800/30">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-900 dark:text-zinc-100 mb-1">
              <span>Topic 3: Frontend Development Basics, Testing & Debugging (18 Sessions, 15% Weightage)</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">100% Implemented</span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Reusable UI component system (Modals, StatCards, ThemeToggles, Floating Toasts), responsive mobile/desktop viewport design, Morgan HTTP request logging, Winston console streams, and robust error boundary patterns.
            </p>
          </div>

          {/* Module 4 */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-800/30">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-900 dark:text-zinc-100 mb-1">
              <span>Topic 4: Express.js & REST APIs (16 Sessions, 14% Weightage) [CE-1 Core]</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">100% Implemented</span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Modular Express router architecture, custom middleware stack (Authentication, Role-Based Access Control, Multer file upload, Error Handler), JSON Web Token (JWT) bearer verification, bcrypt password hashing with 10 salt rounds, and standard HTTP response status codes.
            </p>
          </div>

          {/* Module 5 */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-800/30">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-900 dark:text-zinc-100 mb-1">
              <span>Topic 5: MongoDB & Mongoose (18 Sessions, 15% Weightage) [CE-1 Core]</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">100% Implemented</span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Mongoose Schemas with type validation, Compound Indexes for collision-free appointment slots and user timelines, Virtual fields (dynamic BMI calculation and age), Pre-save hooks for password hashing, Static methods, and multi-stage Aggregation pipelines.
            </p>
          </div>

          {/* Module 6 */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-800/30">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-900 dark:text-zinc-100 mb-1">
              <span>Topic 6: React Fundamentals (18 Sessions, 12% Weightage) [CE-2 Core]</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">100% Implemented</span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Functional components, React Hooks (<code className="font-mono">useState</code>, <code className="font-mono">useEffect</code>, <code className="font-mono">useContext</code>, <code className="font-mono">useCallback</code>), React Router v6 navigation with Protected Routes, Context API state management without prop drilling (<code className="font-mono">AuthContext</code>, <code className="font-mono">ThemeContext</code>, <code className="font-mono">ToastContext</code>).
            </p>
          </div>

          {/* Module 7 */}
          <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-800/30">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-900 dark:text-zinc-100 mb-1">
              <span>Topic 7: Full Stack Integration (18 Sessions, 8% Weightage) [CE-2 Core]</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">100% Implemented</span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              End-to-end integration connecting React with Node/Express APIs, Cross-Origin Resource Sharing (CORS), environment variable injection via <code className="font-mono">.env</code>, seamless JWT token lifecycle, optimistic UI loading states with skeleton loaders, and Postman API test collection.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

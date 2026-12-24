import kuralDashboardAsset from '@/assets/kural-dashboard.jpg.asset.json';
import React, { useState } from 'react';
import {
  ShieldAlert,
  Building2,
  Train,
  Car,
  Laptop,
  AlertTriangle,
  Download,
  Calendar,
  Layers,
  ArrowRight,
  Maximize2,
  CheckCircle2,
  Clock,
  Activity,
  Filter,
  RefreshCw,
  Sliders,
  ChevronDown,
  Cpu,
  Radio,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Language } from '../types';
import { translations } from '../localization/translations';

interface SocOperationsDashboardProps {
  language: Language;
}

interface SmartCityNode {
  id: string;
  code: string;
  nameEn: string;
  nameAr: string;
  category: string;
  status: 'optimal' | 'monitoring' | 'verified';
  latency: string;
  openFindings: number;
  topPos: string;
  leftPos: string;
}

export const SocOperationsDashboard: React.FC<SocOperationsDashboardProps> = ({ language }) => {
  const t = translations[language];
  const [selectedNode, setSelectedNode] = useState<SmartCityNode | null>(null);
  const [selectedAgencyId, setSelectedAgencyId] = useState<string>('03');
  const [timeRange, setTimeRange] = useState<'2024-2026' | '2023-2024' | 'live'>('2024-2026');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Smart City Infrastructure Telemetry Nodes corresponding to Image 2
  const smartNodes: SmartCityNode[] = [
    {
      id: 'exo',
      code: 'EXO',
      nameEn: 'Executive Affairs Cyber Command',
      nameAr: 'القيادة السيبرانية للشؤون التنفيذية',
      category: 'Strategic',
      status: 'verified',
      latency: '0.8 ms',
      openFindings: 12,
      topPos: '26%',
      leftPos: '38%',
    },
    {
      id: 'scg',
      code: 'SCG',
      nameEn: 'Strategy & Corporate Governance Sector',
      nameAr: 'قطاع الاستراتيجية والحوكمة المؤسسية',
      category: 'Governance',
      status: 'optimal',
      latency: '1.2 ms',
      openFindings: 18,
      topPos: '32%',
      leftPos: '36%',
    },
    {
      id: 'cass',
      code: 'CASS',
      nameEn: 'Corporate Admin Support Services',
      nameAr: 'خدمات الدعم الإداري المؤسسي',
      category: 'Operations',
      status: 'optimal',
      latency: '1.4 ms',
      openFindings: 32,
      topPos: '37%',
      leftPos: '35%',
    },
    {
      id: 'ctss',
      code: 'CTSS',
      nameEn: 'Corporate Technology Support Services',
      nameAr: 'خدمات دعم التكنولوجيا المؤسسية',
      category: 'Infrastructure',
      status: 'monitoring',
      latency: '1.9 ms',
      openFindings: 74,
      topPos: '42%',
      leftPos: '34%',
    },
    {
      id: 'boat',
      code: 'BOAT',
      nameEn: 'Dubai Water Canal & Autonomous Marine Transit',
      nameAr: 'النقل البحري الذكي وقناة دبي المائية',
      category: 'Mobility',
      status: 'optimal',
      latency: '2.1 ms',
      openFindings: 8,
      topPos: '43%',
      leftPos: '46%',
    },
    {
      id: 'pta',
      code: 'PTA',
      nameEn: 'Public Transport Agency (Bus & Micro-mobility)',
      nameAr: 'مؤسسة المواصلات العامة',
      category: 'Mobility',
      status: 'optimal',
      latency: '1.6 ms',
      openFindings: 41,
      topPos: '55%',
      leftPos: '34%',
    },
    {
      id: 'rail',
      code: 'RAIL',
      nameEn: 'Dubai Metro Red/Green Lines & Dubai Tram',
      nameAr: 'مترو دبي وترام دبي (الأنظمة المؤتمتة)',
      category: 'Autonomous Rail',
      status: 'verified',
      latency: '0.9 ms',
      openFindings: 28,
      topPos: '57%',
      leftPos: '44%',
    },
    {
      id: 'tra',
      code: 'TRA',
      nameEn: 'Traffic & Roads Agency · Smart Traffic System',
      nameAr: 'مؤسسة المرور والطرق · نظام المرور الذكي',
      category: 'Smart Grid',
      status: 'monitoring',
      latency: '2.4 ms',
      openFindings: 59,
      topPos: '45%',
      leftPos: '65%',
    },
    {
      id: 'la',
      code: 'LA',
      nameEn: 'Licensing Agency & Vehicle IoT Telemetry',
      nameAr: 'مؤسسة الترخيص وإنترنت الأشياء للمركبات',
      category: 'Licensing',
      status: 'optimal',
      latency: '1.1 ms',
      openFindings: 19,
      topPos: '56%',
      leftPos: '59%',
    },
  ];

  // Finding Aging by Sector (Image 2 right panel)
  const agencyFindings = [
    {
      id: '01',
      nameEn: '01 Strategy and Corporate Governance Sector',
      nameAr: '01 قطاع الاستراتيجية والحوكمة المؤسسية',
      count: 18,
      progress: '28%',
      risk: 'low',
    },
    {
      id: '02',
      nameEn: '02 Corporate Admin Support Services Sector',
      nameAr: '02 قطاع خدمات الدعم الإداري المؤسسي',
      count: 32,
      progress: '45%',
      risk: 'medium',
    },
    {
      id: '03',
      nameEn: '03 Corporate Technology Support Services Sector',
      nameAr: '03 قطاع خدمات دعم التكنولوجيا المؤسسية',
      count: 74,
      progress: '85%',
      risk: 'high',
    },
    {
      id: '04',
      nameEn: '04 Public Transport Agency (PTA)',
      nameAr: '04 مؤسسة المواصلات العامة',
      count: 41,
      progress: '55%',
      risk: 'medium',
    },
    {
      id: '05',
      nameEn: '05 Traffic & Roads Agency (TRA)',
      nameAr: '05 مؤسسة المرور والطرق',
      count: 59,
      progress: '72%',
      risk: 'high',
    },
    {
      id: '06',
      nameEn: '06 RAIL Agency (Dubai Metro & Tram)',
      nameAr: '06 مؤسسة القطارات (مترو وترام دبي)',
      count: 28,
      progress: '38%',
      risk: 'low',
    },
    {
      id: '07',
      nameEn: '07 Licensing Agency (LA)',
      nameAr: '07 مؤسسة الترخيص',
      count: 19,
      progress: '30%',
      risk: 'low',
    },
    {
      id: '08',
      nameEn: '08 Executive Affairs Command',
      nameAr: '08 شؤون القيادة التنفيذية',
      count: 12,
      progress: '18%',
      risk: 'low',
    },
  ];

  // Open Findings by Source (Image 2 bottom-right bar chart)
  const findingsBySource = [
    { label: '(EA) ISO', value: 10.12, color: 'bg-sky-500', height: '22%' },
    { label: '(EA) ISR', value: 23.7, color: 'bg-emerald-500', height: '42%' },
    { label: '(IA) ISO', value: 56.82, color: 'bg-amber-400', height: '65%' },
    { label: '(IA) ISR', value: 435.94, color: 'bg-rose-500', height: '94%' },
  ];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <div className="space-y-4 max-w-[1720px] mx-auto text-slate-100 font-sans pb-10">
      {/* =========================================================================
          TOP COMMAND HUD BAR (Image 2: SECURITY FINDING Management & Event Ticker)
          ========================================================================= */}
      <div className="rounded-xl bg-[#060B17] border border-[#192742] px-4 py-2.5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        {/* Left: Branding & HUD Title */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-mono font-black tracking-widest text-[#D4AF37] uppercase">
            <span className="text-emerald-400 text-sm">◤</span>
            <span>{language === 'ar' ? 'إدارة نتائج الأمان' : 'SECURITY FINDING'}</span>
            <span className="text-slate-400 font-sans font-normal text-[11px]">Management</span>
          </div>
        </div>

        {/* Center: Live Infrastructure Telemetry Ticker (Recreating Image 2 ticker) */}
        <div className="flex-1 max-w-3xl overflow-hidden hidden md:flex items-center gap-3 text-[11px] font-mono text-slate-300 bg-[#040812] px-3 py-1.5 rounded-lg border border-[#142036]">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <div className="flex items-center gap-4 overflow-hidden truncate">
            <span className="flex items-center gap-1.5 text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>
                {language === 'ar'
                  ? 'مزامنة شبكة مترو دبي المؤتمتة: مكتملة 12-10-2026, 08:16'
                  : 'RTA Autonomous Metro Signalling Gateway. Completed 12-10-2026, 08:16'}
              </span>
            </span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                {language === 'ar'
                  ? 'بروتوكول أمان هيئة الطرق والمواصلات: نشط 12-10-2026, 08:30'
                  : 'Smart City Sensor Telemetry Stream. Verified 12-10-2026, 08:30'}
              </span>
            </span>
          </div>
        </div>

        {/* Right: Date Range & Action Tools */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-[#091224] border border-[#1A2C4A] text-slate-300 text-[11px]">
            <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>
              {timeRange === '2024-2026'
                ? 'Jan 2024 - Dec 2026'
                : timeRange === '2023-2024'
                ? 'Jan 2022 - Jan 2024'
                : 'Live Operations'}
            </span>
            <button
              onClick={() =>
                setTimeRange(
                  timeRange === '2024-2026'
                    ? '2023-2024'
                    : timeRange === '2023-2024'
                    ? 'live'
                    : '2024-2026'
                )
              }
              className="text-slate-400 hover:text-white ml-1"
            >
              <ChevronDown className="w-3 h-3" />
            </button>
          </div>

          <button
            onClick={handleRefresh}
            className={`p-1.5 rounded bg-[#091224] hover:bg-[#121F38] border border-[#1A2C4A] text-slate-300 transition-all ${
              isRefreshing ? 'animate-spin text-[#D4AF37]' : ''
            }`}
            title="Refresh Telemetry"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button
            className="p-1.5 rounded bg-[#091224] hover:bg-[#121F38] border border-[#1A2C4A] text-slate-300"
            title="Export SOC Audit"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* =========================================================================
          MAIN 3-COLUMN SOC GRID (Faithfully Matching Image 2 Structure)
          ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* =======================================================================
            LEFT COLUMN (4 Columns): KPIs & Gauges
            ======================================================================= */}
        <div className="lg:col-span-3 space-y-4 flex flex-col justify-between">
          {/* Top 4 KPI Cards (2x2 Grid with cyber notch corner styling from Image 2) */}
          <div className="grid grid-cols-2 gap-2.5">
            {/* 1. Closed Findings */}
            <div className="relative rounded-xl bg-[#070D1B] border border-[#182640] p-3 shadow-lg overflow-hidden group">
              <div className="absolute top-0 right-0 w-3 h-3 bg-[#D4AF37] clip-polygon" style={{ clipPath: 'polygon(100% 0, 0 0, 100% 100%)' }} />
              <div className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                {language === 'ar' ? 'النتائج المغلقة' : 'Closed Findings'}
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-white mt-1">750</div>
              <div className="w-full h-1 bg-[#10192A] rounded-full mt-2 overflow-hidden">
                <div className="h-full bg-emerald-400 w-3/4 rounded-full" />
              </div>
            </div>

            {/* 2. Total Findings */}
            <div className="relative rounded-xl bg-[#070D1B] border border-[#182640] p-3 shadow-lg overflow-hidden group">
              <div className="absolute top-0 right-0 w-3 h-3 bg-[#D4AF37] clip-polygon" style={{ clipPath: 'polygon(100% 0, 0 0, 100% 100%)' }} />
              <div className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                {language === 'ar' ? 'إجمالي النتائج' : 'Total Findings'}
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-white mt-1">1K</div>
              <div className="w-full h-1 bg-[#10192A] rounded-full mt-2 overflow-hidden">
                <div className="h-full bg-sky-400 w-full rounded-full" />
              </div>
            </div>

            {/* 3. Internal Findings */}
            <div className="relative rounded-xl bg-[#070D1B] border border-[#182640] p-3 shadow-lg overflow-hidden group">
              <div className="absolute top-0 right-0 w-3 h-3 bg-[#D4AF37] clip-polygon" style={{ clipPath: 'polygon(100% 0, 0 0, 100% 100%)' }} />
              <div className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                {language === 'ar' ? 'نتائج داخلية' : 'Internal Findings'}
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-white mt-1">150</div>
              <div className="w-full h-1 bg-[#10192A] rounded-full mt-2 overflow-hidden">
                <div className="h-full bg-rose-500 w-1/4 rounded-full" />
              </div>
            </div>

            {/* 4. External Findings */}
            <div className="relative rounded-xl bg-[#070D1B] border border-[#182640] p-3 shadow-lg overflow-hidden group">
              <div className="absolute top-0 right-0 w-3 h-3 bg-[#D4AF37] clip-polygon" style={{ clipPath: 'polygon(100% 0, 0 0, 100% 100%)' }} />
              <div className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                {language === 'ar' ? 'نتائج خارجية' : 'External Findings'}
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono text-white mt-1">100</div>
              <div className="w-full h-1 bg-[#10192A] rounded-full mt-2 overflow-hidden">
                <div className="h-full bg-amber-400 w-1/5 rounded-full" />
              </div>
            </div>
          </div>

          {/* GAUGE 1: Mean Time To Resolve Finding (Speedometer Gauge matching Image 2) */}
          <div className="rounded-xl bg-[#070D1B] border border-[#182640] p-3.5 shadow-xl relative">
            <div className="flex items-center justify-between text-xs font-mono pb-2 border-b border-[#142036]">
              <span className="font-bold text-slate-200 uppercase tracking-tight text-[11px]">
                {language === 'ar' ? 'متوسط وقت المعالجة' : 'Mean Time To Resolve Finding'}
              </span>
              <Download className="w-3.5 h-3.5 text-slate-400 hover:text-white cursor-pointer" />
            </div>

            {/* SVG Speedometer Rainbow Arc */}
            <div className="flex flex-col items-center justify-center pt-3 pb-1">
              <div className="relative w-44 h-24 flex items-center justify-center">
                <svg viewBox="0 0 160 90" className="w-full h-full overflow-visible">
                  {/* Gauge Arc Background Segments */}
                  <path
                    d="M 15 80 A 65 65 0 0 1 145 80"
                    fill="none"
                    stroke="#16233B"
                    strokeWidth="16"
                    strokeLinecap="round"
                  />
                  {/* Color segments: Red -> Amber -> Green */}
                  <path
                    d="M 15 80 A 65 65 0 0 1 60 25"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="16"
                  />
                  <path
                    d="M 60 25 A 65 65 0 0 1 100 25"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="16"
                  />
                  <path
                    d="M 100 25 A 65 65 0 0 1 145 80"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="16"
                  />
                  {/* Needle Pivot & Arm pointing to ~42 */}
                  <line
                    x1="80"
                    y1="80"
                    x2="60"
                    y2="34"
                    stroke="#FFFFFF"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="drop-shadow"
                  />
                  <circle cx="80" cy="80" r="5" fill="#D4AF37" stroke="#000" strokeWidth="1.5" />
                </svg>

                {/* 0 and 100 Labels */}
                <span className="absolute bottom-0 left-2 text-[10px] font-mono text-slate-400">0</span>
                <span className="absolute bottom-0 right-2 text-[10px] font-mono text-slate-400">100</span>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-400 mt-1">
                42.5 hrs · Within 48h SLA
              </span>
            </div>
          </div>

          {/* GAUGE 2: Finding Closure Rate (Circular 30% tick ring meter matching Image 2) */}
          <div className="rounded-xl bg-[#070D1B] border border-[#182640] p-3.5 shadow-xl relative">
            <div className="flex items-center justify-between text-xs font-mono pb-2 border-b border-[#142036]">
              <span className="font-bold text-slate-200 uppercase tracking-tight text-[11px]">
                {language === 'ar' ? 'معدل إغلاق النتائج' : 'Finding Closure Rate'}
              </span>
              <Download className="w-3.5 h-3.5 text-slate-400 hover:text-white cursor-pointer" />
            </div>

            <div className="flex flex-col items-center justify-center pt-2 pb-1">
              <div className="relative w-36 h-24 overflow-hidden flex items-end justify-center">
                {/* Dial Ticks Ring */}
                <div className="w-36 h-36 rounded-full border-8 border-dashed border-slate-700/60 border-t-emerald-400 border-r-[#D4AF37] rotate-[-45deg] transition-all" />
                <div className="absolute inset-x-0 bottom-1 flex flex-col items-center">
                  <span className="text-2xl font-black font-mono text-white tracking-wider">30%</span>
                  <span className="text-[10px] font-mono text-slate-400">Target: 30%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =======================================================================
            CENTER COLUMN (6 Columns): 3D Smart City Centerpiece & Telemetry Workflow
            ======================================================================= */}
        <div className="lg:col-span-6 space-y-4 flex flex-col justify-between">
          {/* Main 3D Smart City Infrastructure Centerpiece */}
          <div className="relative rounded-2xl bg-[#050A14] border border-[#1C2C48] shadow-2xl overflow-hidden min-h-[380px] sm:min-h-[430px] flex flex-col justify-between">
            {/* Visual Dubai 3D Smart City Graphic Base (Asset from Image 2) */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <img
                src={kuralDashboardAsset.url}
                alt="Dubai Smart City Infrastructure SOC"
                className="w-full h-full object-cover object-center filter contrast-105 brightness-95"
                referrerPolicy="no-referrer"
              />
              {/* High-tech Vignette Grid Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#060B16] via-transparent to-[#060B16]/60" />
            </div>

            {/* Top Corner Cyber HUD Brackets */}
            <div className="relative z-10 p-3 flex items-center justify-between text-xs font-mono pointer-events-none">
              <div className="flex items-center gap-2 bg-[#060C1A]/90 backdrop-blur-md px-2.5 py-1 rounded-lg border border-[#1B2B49] text-[11px] text-[#D4AF37] font-bold">
                <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>DUBAI SMART INFRASTRUCTURE MESH</span>
              </div>
              <span className="text-[10px] text-slate-300 bg-[#060C1A]/90 backdrop-blur-md px-2 py-0.5 rounded border border-[#1B2B49]">
                9 Autonomous Nodes
              </span>
            </div>

            {/* Interactive Node Badges Positioned Directly on the 3D City Landmarks */}
            <div className="absolute inset-0 z-20 pointer-events-auto">
              {smartNodes.map((node) => {
                const isSelected = selectedNode?.id === node.id;
                return (
                  <button
                    key={node.id}
                    onClick={() => setSelectedNode(node)}
                    style={{ top: node.topPos, left: node.leftPos }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 group transition-all duration-200 focus:outline-none ${
                      isSelected ? 'scale-125 z-30' : 'hover:scale-110 z-20'
                    }`}
                    title={`${node.code}: ${node.nameEn}`}
                  >
                    <div
                      className={`px-2 py-0.5 rounded font-mono font-black text-[11px] tracking-wider shadow-lg flex items-center gap-1 border transition-all ${
                        isSelected
                          ? 'bg-[#D4AF37] text-slate-950 border-white ring-2 ring-[#D4AF37]/50'
                          : 'bg-[#09152B]/90 hover:bg-[#122244] text-[#D4AF37] border-[#2A426B]'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      <span>{node.code}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Node Telemetry Inspector Card (Appears when user clicks any node) */}
            <div className="relative z-30 p-3 m-3 rounded-xl bg-[#060C1A]/95 backdrop-blur-md border border-[#1E3052] shadow-2xl">
              {selectedNode ? (
                <div className="flex items-center justify-between gap-4 text-xs font-mono">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2 py-0.5 rounded bg-[#D4AF37] text-slate-950 font-black text-xs">
                      {selectedNode.code}
                    </span>
                    <div>
                      <span className="font-bold text-white block">
                        {language === 'ar' ? selectedNode.nameAr : selectedNode.nameEn}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {selectedNode.category} · Latency: {selectedNode.latency}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-emerald-400 text-[11px] font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{selectedNode.status.toUpperCase()}</span>
                    </span>
                    <button
                      onClick={() => setSelectedNode(null)}
                      className="text-slate-400 hover:text-white text-xs px-1.5 py-0.5 rounded bg-[#101B30]"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span className="flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>
                      {language === 'ar'
                        ? 'انقر على أي نقطة (RAIL, TRA, PTA, LA, CTSS) لعرض القياس عن بُعد'
                        : 'Click any sector node (RAIL, TRA, PTA, LA, CTSS) to inspect live telemetry'}
                    </span>
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold hidden sm:inline">
                    ALL NODES SYNCHRONIZED
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Center Lower Section: % Of Findings Overdue & Lifecycle Workflow */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Left (% Of Findings Overdue) */}
            <div className="md:col-span-5 rounded-xl bg-[#070D1B] border border-[#182640] p-3 shadow-xl">
              <div className="flex items-center justify-between text-xs font-mono pb-2 border-b border-[#142036]">
                <span className="font-bold text-slate-200 text-[11px] uppercase">
                  {language === 'ar' ? 'نسبة النتائج المتأخرة' : '% Of Findings Overdue'}
                </span>
                <Download className="w-3.5 h-3.5 text-slate-400 hover:text-white cursor-pointer" />
              </div>

              {/* Equalizer Bar Chart (matching Image 2) */}
              <div className="pt-3 pb-1">
                <div className="flex items-end gap-1 h-14 justify-between px-1">
                  <div className="w-1.5 h-4 bg-emerald-400 rounded-t" />
                  <div className="w-1.5 h-6 bg-emerald-400 rounded-t" />
                  <div className="w-1.5 h-7 bg-emerald-400 rounded-t" />
                  <div className="w-1.5 h-9 bg-emerald-400 rounded-t" />
                  <div className="w-1.5 h-11 bg-emerald-400 rounded-t" />
                  <div className="w-1.5 h-10 bg-emerald-400 rounded-t" />
                  <div className="w-1.5 h-8 bg-emerald-400 rounded-t" />
                  <div className="w-1.5 h-6 bg-amber-400 rounded-t" />
                  <div className="w-1.5 h-8 bg-amber-400 rounded-t" />
                  <div className="w-1.5 h-10 bg-amber-400 rounded-t" />
                  <div className="w-1.5 h-12 bg-rose-500 rounded-t" />
                  <div className="w-1.5 h-7 bg-rose-500 rounded-t" />
                  <div className="w-1.5 h-4 bg-rose-500 rounded-t" />
                </div>
                <div className="flex justify-between text-[9px] font-mono text-slate-400 mt-2 px-1 border-t border-[#142036] pt-1">
                  <span>0%</span>
                  <span>15%</span>
                  <span>30%</span>
                </div>
              </div>
            </div>

            {/* Right (Lifecycle Workflow: Open -> Assigned -> Resolved -> Closed) */}
            <div className="md:col-span-7 rounded-xl bg-[#070D1B] border border-[#182640] p-3 shadow-xl">
              <div className="flex items-center justify-between text-xs font-mono pb-2 border-b border-[#142036]">
                <span className="font-bold text-slate-200 text-[11px] uppercase">
                  {language === 'ar' ? 'سير عمل دورة الحياة' : 'Lifecycle Workflow'}
                </span>
                <Download className="w-3.5 h-3.5 text-slate-400 hover:text-white cursor-pointer" />
              </div>

              {/* 4 Pipeline Nodes with Stage Connectors matching Image 2 */}
              <div className="flex items-center justify-between pt-3 pb-1 px-1">
                {/* 1. Open */}
                <div className="flex flex-col items-center text-center">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-sky-950 border border-sky-600 text-sky-400 font-mono font-black text-xs flex items-center justify-center shadow-lg">
                    46
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-200 mt-1">Open</span>
                </div>

                <div className="flex flex-col items-center">
                  <span className="text-[9px] font-mono text-slate-400 mb-0.5">1.67 Days</span>
                  <div className="w-8 sm:w-12 h-0.5 bg-gradient-to-r from-sky-500 to-amber-500 relative">
                    <span className="absolute right-0 top-1/2 -translate-y-1/2 border-solid border-l-amber-500 border-l-4 border-y-transparent border-y-2 border-r-0" />
                  </div>
                </div>

                {/* 2. Assigned */}
                <div className="flex flex-col items-center text-center">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-amber-950 border border-amber-600 text-amber-400 font-mono font-black text-xs flex items-center justify-center shadow-lg">
                    35
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-200 mt-1">Assigned</span>
                </div>

                <div className="flex flex-col items-center">
                  <span className="text-[9px] font-mono text-slate-400 mb-0.5">1.67 Days</span>
                  <div className="w-8 sm:w-12 h-0.5 bg-gradient-to-r from-amber-500 to-orange-500 relative">
                    <span className="absolute right-0 top-1/2 -translate-y-1/2 border-solid border-l-orange-500 border-l-4 border-y-transparent border-y-2 border-r-0" />
                  </div>
                </div>

                {/* 3. Resolved */}
                <div className="flex flex-col items-center text-center">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-orange-950 border border-orange-600 text-orange-400 font-mono font-black text-xs flex items-center justify-center shadow-lg">
                    67
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-200 mt-1">Resolved</span>
                </div>

                <div className="flex flex-col items-center">
                  <span className="text-[9px] font-mono text-slate-400 mb-0.5">1.67 Days</span>
                  <div className="w-8 sm:w-12 h-0.5 bg-gradient-to-r from-orange-500 to-emerald-500 relative">
                    <span className="absolute right-0 top-1/2 -translate-y-1/2 border-solid border-l-emerald-500 border-l-4 border-y-transparent border-y-2 border-r-0" />
                  </div>
                </div>

                {/* 4. Closed */}
                <div className="flex flex-col items-center text-center">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-emerald-950 border border-emerald-600 text-emerald-400 font-mono font-black text-xs flex items-center justify-center shadow-lg">
                    123
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-200 mt-1">Closed</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =======================================================================
            RIGHT COLUMN (3 Columns): Finding Aging & Source Breakdown
            ======================================================================= */}
        <div className="lg:col-span-3 space-y-4 flex flex-col justify-between">
          {/* Finding Aging (Average Age Of Open Finding By Agency) */}
          <div className="rounded-xl bg-[#070D1B] border border-[#182640] p-3.5 shadow-xl space-y-2">
            <div className="flex items-center justify-between text-xs font-mono pb-2 border-b border-[#142036]">
              <div>
                <span className="font-bold text-slate-200 text-[11px] block uppercase">
                  {language === 'ar' ? 'تقادم النتائج' : 'Finding Aging'}
                </span>
                <span className="text-[9px] text-slate-400">Average Age Of Open Finding By Agency</span>
              </div>
              <Download className="w-3.5 h-3.5 text-slate-400 hover:text-white cursor-pointer" />
            </div>

            {/* 8 Agency Rows */}
            <div className="space-y-1.5 pt-1">
              {agencyFindings.map((agency) => {
                const isSelected = selectedAgencyId === agency.id;
                return (
                  <div
                    key={agency.id}
                    onClick={() => setSelectedAgencyId(agency.id)}
                    className={`p-1.5 rounded transition-colors cursor-pointer text-[11px] font-mono ${
                      isSelected
                        ? 'bg-[#101E36] border border-[#1E3358]'
                        : 'bg-[#050A14] hover:bg-[#0B1528] border border-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-300">
                      <span className="truncate pr-1">
                        {language === 'ar' ? agency.nameAr : agency.nameEn}
                      </span>
                      <span
                        className={`px-1 py-0.2 rounded font-bold ${
                          agency.risk === 'high'
                            ? 'text-rose-400'
                            : agency.risk === 'medium'
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {agency.count}
                      </span>
                    </div>
                    {/* Golden / Green Progress Indicator */}
                    <div className="w-full h-1 bg-[#121B2B] rounded-full mt-1 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          agency.risk === 'high'
                            ? 'bg-rose-500'
                            : agency.risk === 'medium'
                            ? 'bg-[#D4AF37]'
                            : 'bg-emerald-400'
                        }`}
                        style={{ width: agency.progress }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Open Findings By Source (4 Vertical Bars matching Image 2) */}
          <div className="rounded-xl bg-[#070D1B] border border-[#182640] p-3.5 shadow-xl">
            <div className="flex items-center justify-between text-xs font-mono pb-2 border-b border-[#142036]">
              <span className="font-bold text-slate-200 text-[11px] uppercase">
                {language === 'ar' ? 'النتائج المفتوحة حسب المصدر' : 'Open Findings By Source'}
              </span>
              <Download className="w-3.5 h-3.5 text-slate-400 hover:text-white cursor-pointer" />
            </div>

            {/* 4 Colored Pillar Columns */}
            <div className="pt-3 pb-1">
              <div className="flex items-end justify-around h-24 px-2">
                {findingsBySource.map((src) => (
                  <div key={src.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[9px] font-mono text-slate-400">{src.value}</span>
                    <div className="w-5 bg-[#121E33] rounded-t overflow-hidden h-16 flex items-end">
                      <div
                        className={`w-full ${src.color} rounded-t transition-all`}
                        style={{ height: src.height }}
                      />
                    </div>
                    <span className="text-[9px] font-mono text-slate-300 font-bold whitespace-nowrap">
                      {src.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          BOTTOM ALERT BANNER (Red ALERTS >>> Ticker matching Image 2 bottom bar)
          ========================================================================= */}
      <div className="rounded-xl bg-[#060B17] border border-[#192742] p-2.5 flex items-center gap-3 shadow-2xl">
        <div className="bg-gradient-to-r from-rose-700 to-rose-600 text-white font-mono font-black text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 shrink-0 tracking-wider">
          <span>ALERTS</span>
          <span className="text-amber-300">&gt;&gt;&gt;</span>
        </div>

        <div className="flex-1 overflow-hidden font-mono text-xs text-slate-300 flex items-center gap-4">
          <div className="flex items-center gap-2 truncate">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-slate-300 font-medium truncate">
              {language === 'ar'
                ? 'نظام التنبيهات الموحد: تم التحقق من سلامة قنوات التشفير لجميع الجهات الحكومية بدبي.'
                : 'Dubai Cyber Safety Protocol: Real-time encryption parity verified across all Smart City agencies.'}
            </span>
          </div>
          <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[10px] font-bold border border-emerald-800 shrink-0">
            Completed
          </span>
          <span className="text-[10px] text-slate-500 font-mono shrink-0 hidden sm:inline">
            12-10-2026, 8:16
          </span>
        </div>
      </div>
    </div>
  );
};

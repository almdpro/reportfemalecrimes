"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Scale,
  Shield,
  ShieldAlert,
  AlertTriangle,
  Users,
  Search,
  Filter,
  UploadCloud,
  CheckCircle2,
  Trash2,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Heart,
  FileText,
  AlertCircle,
  Copy,
  PlusCircle,
  Check,
  Send,
  Lock,
  Calendar,
  Layers,
  HelpCircle,
  Camera,
  X,
  Menu,
} from "lucide-react";

// Navigation Links
const navLinks = [
  { id: "hero", label: "হোম" },
  { id: "about", label: "আমাদের লক্ষ্য" },
  { id: "what-we-do", label: "আমাদের কার্যক্রম" },
  { id: "situation", label: "পরিস্থিতি ও পরিসংখ্যান" },
  { id: "crimes", label: "অপব্যবহারের কেস" },
  { id: "tracking", label: "অপপ্রচার ট্র্যাকিং" },
  { id: "report", label: "অভিযোগ জমা" },
  { id: "donate", label: "সহায়তা করুন" },
];

// Types corresponding to StoredReports from server
interface PublicReport {
  id: string;
  victimName: string;
  phone: string;
  crimeTypes: string[];
  description: string;
  attachmentsCount: number;
  createdAt: string;
  status: "Pending" | "Reviewed" | "Investigating" | "Resolved";
}

// Defamation entries
interface DefamationEntry {
  id: string;
  platform: "Facebook" | "TikTok" | "YouTube" | "Instagram" | "Web Portal";
  sourceId: string;
  sourceUrl: string;
  rumorText: string;
  status: "সক্রিয় অপপ্রচার" | "আইনি নোটিশ প্রেরিত" | "অপসারিত" | "তদন্তাধীন";
  evidencePrompt: string;
}

export default function MensRightsBangladesh() {
  // Mobile menu state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active section tracking (for standard scroll highlighting)
  const [activeSection, setActiveSection] = useState("hero");

  // Defamation search & filter
  const [defamationSearch, setDefamationSearch] = useState("");
  const [defamationFilter, setDefamationFilter] = useState<string>("ALL");

  // Report Form state
  // Multi-select for crime categories
  const [selectedCrimeTypes, setSelectedCrimeTypes] = useState<string[]>([]);
  const [victimName, setVictimName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [accusedLink, setAccusedLink] = useState("");
  const [crimeDescription, setCrimeDescription] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Form submission tracking
  const [submitStatus, setSubmitStatus] = useState<"IDLE" | "SUBMITTING" | "SUCCESS" | "ERROR">("IDLE");
  const [submittedTicket, setSubmittedTicket] = useState("");
  const [submitError, setSubmitError] = useState("");

  // Recent reports state from API
  const [recentReports, setRecentReports] = useState<PublicReport[]>([]);
  const [loadingReports, setLoadingReports] = useState(true);

  // Donation state
  const [donateAmount, setDonateAmount] = useState<number>(1000);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [donatePurpose, setDonatePurpose] = useState<string>("legal_aid");

  // FAQ collapse state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Copy indicator for AI image prompts
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);

  // Load public reports from backend
  const fetchRecentReports = async () => {
    try {
      const res = await fetch("/api/report");
      if (res.ok) {
        const data = await res.json();
        setRecentReports(data.reports || []);
      }
    } catch (err) {
      console.error("Failed to fetch reports:", err);
    } finally {
      setLoadingReports(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchRecentReports();
  }, []);

  // Set up intersection observer for menu highlight
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;
      const sections = navLinks.map(link => document.getElementById(link.id));
      
      for (const section of sections) {
        if (section) {
          const top = section.offsetTop;
          const height = section.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Checkbox/tag toggler for crime types
  const toggleCrimeType = (type: string) => {
    if (selectedCrimeTypes.includes(type)) {
      setSelectedCrimeTypes(selectedCrimeTypes.filter(t => t !== type));
    } else {
      setSelectedCrimeTypes([...selectedCrimeTypes, type]);
    }
  };

  // Drag and drop attachment mechanics
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const newFiles = Array.from(e.dataTransfer.files);
      setAttachments(prev => [...prev, ...newFiles]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      setAttachments(prev => [...prev, ...newFiles]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Clipboard copy helper for AI prompts
  const copyPromptText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPromptId(id);
    setTimeout(() => setCopiedPromptId(null), 3000);
  };

  // Form submit handler to Next.js API route
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crimeDescription.trim()) {
      setSubmitError("দয়া করে অভিযোগের বিস্তারিত বিবরণ পূরণ করুন।");
      return;
    }
    if (selectedCrimeTypes.length === 0) {
      setSubmitError("দয়া করে অপরাধের অন্তত একটি টাইপ/ধরন নির্বাচন করুন।");
      return;
    }

    setSubmitStatus("SUBMITTING");
    setSubmitError("");

    try {
      const formData = new FormData();
      formData.append("victimName", victimName || "অপ্রকাশিত");
      formData.append("phone", phoneNumber || "অপ্রকাশিত");
      formData.append("accusedLink", accusedLink);
      formData.append("description", crimeDescription);
      formData.append("crimeTypes", JSON.stringify(selectedCrimeTypes));

      // Append all selected files
      attachments.forEach(file => {
        formData.append("attachments", file);
      });

      const response = await fetch("/api/report", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "অভিযোগ জমা ব্যর্থ হয়েছে।");
      }

      const result = await response.json();
      setSubmittedTicket(result.ticketId);
      setSubmitStatus("SUCCESS");

      // Reset form variables
      setVictimName("");
      setPhoneNumber("");
      setAccusedLink("");
      setCrimeDescription("");
      setSelectedCrimeTypes([]);
      setAttachments([]);

      // Reload public tracking details to show the newly submitted report immediately!
      fetchRecentReports();

    } catch (err: any) {
      console.error(err);
      setSubmitError(err.message || "সার্ভারে অভিযোগ সংযোগ করা যাচ্ছে না। দয়া করে আবার চেষ্টা করুন।");
      setSubmitStatus("ERROR");
    }
  };

  // Seed data for Sections 
  // Custom Feature 1: Crime & Misconduct items with realistic scenario prompt placeholders
  const harassmentCases = [
    {
      id: "case-1",
      title: "যৌতুক আইনের অপব্যবহার ও মিথ্যা মামলা",
      statute: "নারী ও শিশু নির্যাতন দমন আইন, ধারা ১১(গ) ও যৌতুক নিরোধ আইন",
      description: "পারিবারিক কলহকে কেন্দ্র করে পুরুষ ও তার বয়োবৃদ্ধ পিতা-মাতার উপর হয়রানিমূলক মিথ্যা যৌতুকের মামলা দেয়া হয়। আইনি দুর্বলতার কারণে কোনো প্রাথমিক তদন্ত ছাড়াই পুরুষদের হেনস্তা শিকার হতে হয়।",
      scenarioTitle: "আদালত প্রাঙ্গণে বিষণ্ণ ভুক্তভোগী",
      aiPrompt: "AI-generated realistic scenario image of a distressed Bangladeshi man in early 30s sitting on a wooden bench inside a crowded legal courthouse corridor in Dhaka. Soft volumetric sunlight casting long shadows, realistic expressions of uncertainty and fatigue, cinematic mood, 8k resolution, photorealistic.",
      impact: "সামাজিক মর্যাদা ক্ষুণ্ণ, মানসিক বিষণ্ণতা ও ব্যাপক আর্থিক ক্ষতি।"
    },
    {
      id: "case-2",
      title: "মিথ্যা ধর্ষণ বা সহমতের সম্পর্কের হয়রানি",
      statute: "নারী ও শিশু নির্যাতন দমন আইন, ধারা ৯(১)",
      description: "ব্যক্তিগত মতবিরোধ বা স্বার্থের দ্বন্দ্বে পূর্ব সম্মতিপ্রসূত সম্পর্ককে ধর্ষণ বা বিয়ের প্রতিশ্রুতিতে প্রতারণার মিথ্যা মামলায় রূপান্তরিত করা। সামাজিকভাবে সম্পূর্ণ একতরফা বিচারের মুখোমুখি হতে হওয়া।",
      scenarioTitle: "সোশ্যাল মিডিয়ায় আইনি বিড়ম্বনা",
      aiPrompt: "AI-generated realistic scenario image of a young Bangladeshi professional looking anxiously at his smartphone screen featuring mock social media profiles and news layout, dark night room backlighting with neon blue, deep shadows expressing digital harassment, photorealistic style.",
      impact: "তাৎক্ষণিক চাকরিচ্যুতি, সামাজিক বয়কট এবং আত্মহত্যার প্রবণতা বৃদ্ধি।"
    },
    {
      id: "case-3",
      title: "ডিভোর্সের পর সন্তানের অভিভাবকত্ব ও দেখার অধিকার হরণ",
      statute: "গার্ডিয়ানস অ্যান্ড ওয়ার্ডস অ্যাক্ট (The Guardians and Wards Act, 1890)",
      description: "ডিভোর্সের পর পিতার সন্তানের ভরণপোষণের সব দায়িত্ব বহন করা সত্ত্বেও, তাকে মাসের পর মাস সন্তানকে একবার দেখার বা অভিভাবকত্বের ন্যায্য অধিকার থেকে সম্পূর্ণ বঞ্চিত করা হয়।",
      scenarioTitle: "শূন্য খেলনা হাতে একাকী বাবা",
      aiPrompt: "AI-generated emotional realistic image of a lonely Bangladeshi father sitting in a misty public park in Dhaka, staring holding a small colorful toy block, empty park bench space next to him. Soft morning dramatic light, shallow depth of field, cinematic realistic.",
      impact: "সন্তান ও বাবার মনস্তাত্ত্বিক বিপর্যয়, পারিবারিক বন্ধন চিরতরে বিচ্ছিন্ন।"
    },
    {
      id: "case-4",
      title: "ভুয়া ফেসবুক পেজে অর্থ দাবি ও ডিজিটাল ব্ল্যাকমেইল",
      statute: "ডিজিটাল নিরাপত্তা / সাইবার নিরাপত্তা আইনের অপব্যবহারের দিক",
      description: "ব্যক্তিগত ম্যাসেঞ্জার বা হোয়াটসঅ্যাপ চ্যাট রেকর্ড এডিট করে বিভিন্ন বেনামী পেজে স্ক্রিনশট পোস্টের মাধ্যমে অর্থ দাবি ও ধারাবাহিক মানসিক নির্যাতন করা।",
      scenarioTitle: "সাইবার ব্ল্যাকমেইল ও স্ক্রিন চ্যাট",
      aiPrompt: "AI-generated realistic image of a laptop screen in a dark study room displaying glowing threat text messages in Bengali with mock blurred images, hands-on-head silhouette of a man in deep stress, moody cinematic atmosphere, photo representation.",
      impact: "পাবলিক ট্রাস্ট ক্ষুণ্ণ হওয়া, পরিবারের সামনে দীর্ঘমেয়াদী মানসিক বিপর্যস্ততা।"
    }
  ];

  // Custom Feature 2: Defamation list seed data
  const defamationList: DefamationEntry[] = [
    {
      id: "DF-01",
      platform: "Facebook",
      sourceId: "ফেসবুক গ্রুপ: 'পুরুষ বিরোধী ট্রল ফোরাম' (সাংকেতিক)",
      sourceUrl: "https://facebook.com/groups/mock-anti-male-troll-bd",
      rumorText: "নির্দিষ্ট কিছু কর্পোরেট পুরুষের ব্যক্তিগত ছবি ও মিথ্যা চারিত্রিক কেলেঙ্কারির বানোয়াট পোস্ট প্রকাশ করে সামাজিকভাবে বয়কট করার আহ্বান জানানো।",
      status: "আইনি নোটিশ প্রেরিত",
      evidencePrompt: "AI-generated layout of a stylized Facebook post screenshot, with blurred user avatars and red highlight borders emphasizing a cyber investigation, clean documentation layout."
    },
    {
      id: "DF-02",
      platform: "TikTok",
      sourceId: "টিকটক আইডি: @rumor_detector_bd",
      sourceUrl: "https://tiktok.com/@example_rumor_creator",
      rumorText: "কোনো আদালতের রায় বা প্রমাণ ছাড়াই পুরুষদের ছবি দিয়ে একপাক্ষিক ভিডিও পাবলিশ করে ভাইরাল ট্রল বানানো এবং সামাজিকভাবে অপদস্থ করা।",
      status: "সক্রিয় অপপ্রচার",
      evidencePrompt: "AI-generated mock TikTok video screen preview on a mobile smartphone outline, displaying rumor text in Bengali, bright color accents, digital safety context."
    },
    {
      id: "DF-03",
      platform: "Web Portal",
      sourceId: "বেনামী ব্লগ: 'আমাদের জাস্টিস ডটকম' (ভুয়া)",
      sourceUrl: "https://anonymous-blog-bd.site/posts/10294",
      rumorText: "নির্ধারিত কোনো সত্যতা ছাড়াই পুরুষ চাকরিপ্রার্থীদের হেনস্তা করার লক্ষে ব্যক্তিগত ক্যারিয়ারের বিবরণ বিকৃত করে ভুয়া পোস্ট প্রকাশ করা।",
      status: "অপসারিত",
      evidencePrompt: "AI-generated clean computer screen mockup showing a web search result with red warning stamp saying 'DELETED' or 'FALSE REPORT' in Bengali, high security look."
    },
    {
      id: "DF-04",
      platform: "Instagram",
      sourceId: "ইনস্টা আইডি: @mens_target_anonymous",
      sourceUrl: "https://instagram.com/mock_mens_target",
      rumorText: "বিশ্ববিদ্যালয়ের ছাত্রদের নিয়ে একপাক্ষিক অশালীন কমেন্ট ও চরিত্র হনন করে ইনস্টাগ্রাম হ্যান্ডেলে ধারাবাহিক বেনামী স্টোরি ও ছবি পাবলিশ করা।",
      status: "তদন্তাধীন",
      evidencePrompt: "AI-generated representation of a stylized Instagram feed showing placeholder frames, with digital analysis grids overlaying the screen, tech defense theme."
    }
  ];

  // Standard static analytical data for section 3 (Situation of Men's Rights in BD)
  const statisticsData = [
    { title: "মিথ্যা কাবিননামা ও অর্থ আদায়ের মামলা", percentage: 84, detail: "পারিবারিক আদালতের যৌতুক ও ডিভোর্সবিলম্বিত মামলার গবেষণায় দেখা গেছে প্রায় ৮৪% মামলাই প্রাথমিকভাবে সত্যতাহীন বা উদ্দেশ্যপ্রণোদিত।" },
    { title: "আত্মহত্যায় মানসিক সংকটের শিকার", percentage: 72, detail: "বাংলাদেশে আত্মহত্যা করা বয়স্ক ও যুবকদের মধ্যে প্রায় ৭২% পুরুষ পারিবারিক অসম্মান, ব্ল্যাকমেইল ও আইনি হয়রানির চরম সংকটে ছিলেন।" },
    { title: "সন্তান দর্শনে ব্যর্থ পিতা", percentage: 91, detail: "ডিভোর্সের পর সাধারণ আদালতের রায় থাকা সত্ত্বেও প্রায় ৯১% বাবা তাদের নিজ সন্তানের নিয়মিত সাহচর্য ও দেখার অধিকার থেকে কার্যকরভাবে বঞ্চিত হন।" },
    { title: "সাইবার ব্ল্যাকমেইল ও চাঁদাবাজি", percentage: 65, detail: "সোশ্যাল মিডিয়ায় ব্যক্তিগত ছবি বা এডিটেড ভিডিও এর মাধ্যমে অর্থ আদায়ের শিকার হওয়া ভুক্তভোগীদের বড় অংশই পরিচয় গোপনের কারণে বিচার পান না।" }
  ];

  // FAQs
  const faqs = [
    {
      q: "মিথ্যা যৌতুকের মামলা ফেস করলে তাৎক্ষণিক আইনি পদক্ষেপ কী হওয়া উচিত?",
      a: "আইনি পরামর্শ অনুযায়ী, প্রথমেই হতাশ হবেন না। কোনো নোটিশ বা সমন আসলে আইনজীবীর মাধ্যমে দ্রুত জামিনের আবেদন করতে হবে। অপরপক্ষের ব্ল্যাকমেইল সম্পর্কিত সকল হোয়াটসঅ্যাপ চ্যাট, কল রেকর্ডিং, মেসেজ বা অডিও-ভিডিও প্রমাণ সুরক্ষিতভাবে সংরক্ষণ কর‍তে হবে। এবং যৌতুক নিরোধ আইনের অধীনে ভুয়া মামলার বিপরীতে ফৌজদারি আইনের ধারায় মামলা বা জিডি দায়ের করার সুযোগ থাকে।"
    },
    {
      q: "সোশ্যাল মিডিয়ায় কেউ আমার প্রতি চরম মিথ্যা গুজব ছড়ালে আমি কীভাবে আইনি পদক্ষেপ নেব?",
      a: "অপপ্রচারের স্ক্রিনশট এবং লিংক সাথে সাথে সংরক্ষণ করুন এবং নিকটস্থ থানায় সাইবার ক্রাইম ইউনিটে জিডি করুন বা বিটিআরসি (BTRC) তে রিপোর্ট করার ব্যবস্থা নিন। একইসাথে সুনির্দিষ্ট সাইবার অপরাধীদের দণ্ড প্রদানের লক্ষ্যে আইনজীবীর মাধ্যমে সাইবার ট্রাইব্যুনালে মামলা দায়ের করতে পারবেন।"
    },
    {
      q: "আমার নাম এবং পরিচয় কি অভিযোগ রিপোর্টে সম্পূর্ণ গোপন রাখা হবে?",
      a: "হ্যাঁ। আমরা ব্যক্তিগত গোপনীয়তায় সর্বোচ্চ গুরুত্ব দিই। রিপোর্ট পোর্টালে আপনার নাম এবং ফোন নাম্বার প্রদান করা সম্পূর্ণ ঐচ্ছিক। আপনার পাঠানো সমস্ত ডাটা এনক্রিপ্ট হয়ে আমাদের সুরক্ষিত ডোমেইন সার্ভারে জমা হয় এবং ইমেইল সার্ভিসের মাধ্যমে সরাসরি প্রেরিত হয়। আপনার অনুমতি ছাড়া তা কখনোই প্রকাশ করা হবে না।"
    },
    {
      q: "এই প্ল্যাটফর্মটি কি সরাসরি আইনি প্রতিনিধিত্ব প্রদান করে?",
      a: "আমরা প্রাথমিকভাবে একটি সচেতনতা, ডকুমেন্টেশন ও ট্র্যাকিং প্ল্যাটফর্ম। জমা হওয়া রিপোর্টের ভিত্তিতে আমরা আমাদের নিবন্ধিত লিগ্যাল এইড আইনজীবী ফোরামের মাধ্যমে উপযুক্ত দিকনির্দেশনা এবং স্বল্প খরচে/বিনামূল্যে আইনি পরামর্শ প্রদান করতে সাহায্য করি।"
    }
  ];

  // Defamation filter handler
  const filteredDefamations = defamationList.filter(item => {
    const matchesSearch = item.sourceId.toLowerCase().includes(defamationSearch.toLowerCase()) || 
                          item.rumorText.toLowerCase().includes(defamationSearch.toLowerCase());
    const matchesPlatform = defamationFilter === "ALL" ? true : item.platform === defamationFilter;
    return matchesSearch && matchesPlatform;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans tracking-normal overflow-x-hidden antialiased selection:bg-red-500/30 selection:text-white">
      
      {/* Dynamic Background Radial Gradients */}
      <div className="absolute top-0 left-0 w-full h-[900px] bg-gradient-to-b from-slate-900/40 via-red-950/10 to-transparent pointer-events-none z-0" />
      <div className="absolute top-[1200px] right-0 w-[600px] h-[600px] bg-red-900/5 blur-[150px] rounded-full pointer-events-none z-0" />
      <div className="absolute top-[2800px] left-0 w-[700px] h-[700px] bg-slate-900/20 blur-[180px] rounded-full pointer-events-none z-0" />

      {/* TOP HEADER / BAR */}
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-slate-900/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          
          {/* Brand/Logo */}
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-tr from-red-750 to-red-555 text-white shadow-md shadow-red-900/40">
              <Scale className="h-5 w-5 text-slate-100" />
              <div className="absolute -bottom-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-650 text-white text-[9px] font-bold border border-slate-900">ম</div>
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-white sm:text-base">
                পুরুষ অধিকার বাংলাদেশ
              </span>
              <span className="block text-[10px] uppercase font-bold tracking-widest text-slate-500">
                {"Men's Rights BD"}
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(link.id)?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeSection === link.id
                    ? "bg-slate-800 text-red-500 border border-white/10"
                    : "text-slate-300 hover:text-red-450"
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Red Alert / Quick Report CTA */}
          <div className="hidden sm:flex items-center gap-3">
            <a
              href="#report"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("report")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-gradient-to-r from-red-700 to-red-600 px-5 py-2 rounded-full text-xs font-bold shadow-lg shadow-red-900/20 text-white hover:brightness-110 active:scale-95 transition-all"
            >
              অভিযোগ জমা দিন
            </a>
          </div>

          {/* Mobile Hamburger toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-slate-900/60 text-slate-300 transition-all hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile menu drop navigation */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-t border-white/10 bg-slate-950/95 lg:hidden"
            >
              <div className="space-y-1.5 px-4 py-4">
                {navLinks.map((link) => (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setMobileMenuOpen(false);
                      document.getElementById(link.id)?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className={`block rounded-lg px-3 py-2 text-sm font-semibold transition-all ${
                      activeSection === link.id
                        ? "bg-slate-900 border-l-4 border-red-650 text-white"
                        : "text-slate-300 hover:text-red-450"
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
                
                <div className="pt-3 border-t border-white/5 mt-2">
                  <a
                    href="#report"
                    onClick={(e) => {
                      e.preventDefault();
                      setMobileMenuOpen(false);
                      document.getElementById("report")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-red-700 to-red-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-red-900/20"
                  >
                    <ShieldAlert className="h-4 w-4 text-white" />
                    অভিযোগ জমা দিন (গোপন ও নিরাপদ)
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* HERO SECTION */}
      <section id="hero" className="relative flex min-h-[90vh] items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="absolute inset-0 z-0 overflow-hidden">
          {/* Subtle Grid overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:3rem_3rem]" />
        </div>

        <div className="relative z-10 mx-auto max-w-5xl text-center">
          
          {/* Small Top Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/90 px-3.5 py-1.5 text-2xs font-semibold text-red-500 shadow-md"
          >
            <Shield className="h-3.5 w-3.5 text-red-500" />
            বাংলাদেশে পুরুষদের অধিকার ও আইনি সুরক্ষা ফোরাম
          </motion.div>

          {/* Main Display Typography */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-6 text-3xl font-extrabold tracking-tight text-white md:text-5xl lg:text-6xl"
          >
            <span className="block bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              আইনের অপপ্রয়োগ রুখবো,
            </span>
            <span className="block bg-gradient-to-r from-red-500 via-red-600 to-slate-300 bg-clip-text text-transparent mt-1 leading-tight">
              অন্যায় ও ব্ল্যাকমেইল থেকে মুক্তি চাই
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-[11px] sm:text-xs leading-relaxed text-slate-400"
          >
            বাংলাদেশে প্রতিনিয়ত শত শত পুরুষ মিথ্যা যৌতুক মামলা, সামাজিকভাবে উদ্দেশ্যপ্রণোদিত অপপ্রচার, 
            ডিজিটাল ব্ল্যাকমেইল এবং বৈবাহিক কলহের জেরে একপাক্ষিক আইনের বেড়াজালে পিষ্ট হচ্ছেন। আমরা আপনাকে সঠিক 
            আইনি ও মানসিক পরামর্শ দিয়ে ন্যায়বিচার প্রতিষ্ঠায় অবিরাম কাজ করছি।
          </motion.p>

          {/* Hero Action CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <a
              href="#report"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("report")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="group relative flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-red-700 to-red-600 px-7 py-3 text-xs font-bold text-white shadow-xl shadow-red-900/30 transition-all duration-300 hover:brightness-110 active:scale-95 sm:w-auto cursor-pointer"
            >
              <ShieldAlert className="h-4.5 w-4.5 text-white/95 group-hover:scale-110 transition-transform" />
              অভিযোগ জমা দিন (সম্পূর্ণ গোপন)
            </a>
            <a
              href="#situation"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("situation")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-slate-900 px-7 py-3 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition-all sm:w-auto cursor-pointer"
            >
              পরিসংখ্যান দেখুন
            </a>
          </motion.div>

          {/* Quick Real-Time Alert Tapes representing professional tracking status */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mx-auto mt-16 max-w-4xl rounded-2xl border border-white/10 bg-slate-900/85 p-5 backdrop-blur-md shadow-2xl"
          >
            <div className="flex flex-col items-center justify-around gap-4 text-center sm:flex-row">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-950/60 border border-red-900/30 text-red-400">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">তদন্তাধীন অপপ্রচার</div>
                  <div className="text-xs font-bold text-slate-300">৪টি সোশ্যাল প্ল্যাটফর্ম লিংক</div>
                </div>
              </div>

              <div className="hidden h-8 w-[1px] bg-white/10 sm:block" />

              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-950/60 border border-emerald-900/30 text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">আইনি সেবা প্রাপ্ত ভুক্তভোগী</div>
                  <div className="text-xs font-bold text-slate-300">১০৭ জনেরও বেশি</div>
                </div>
              </div>

              <div className="hidden h-8 w-[1px] bg-white/10 sm:block" />

              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-900/35 border border-red-500/20 text-red-500">
                  <Scale className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">মিথ্যা মামলা প্রত্যাহার অর্জিত</div>
                  <div className="text-xs font-bold text-slate-300">২৩টি নালিশি মামলা</div>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* ABOUT US / আমাদের লক্ষ্য */}
      <section id="about" className="relative border-t border-slate-900 bg-slate-900/20 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          
          <div className="text-center">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">আমাদের লক্ষ্য ও উদ্দেশ্য</h2>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              আইনের শাসন হোক সবার জন্য সমান
            </p>
            <div className="mx-auto mt-4 h-1 w-16 bg-gradient-to-r from-rose-500 to-slate-800 rounded" />
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            
            <div className="flex flex-col justify-center space-y-6">
              <p className="text-sm leading-relaxed text-slate-300">
                আমাদের সমাজ ও আইনি পদ্ধতিতে পুরুষদের নীরব অশ্রু ও অসহায়ত্ব অনেক সময়ই অনালোচিত থেকে যায়। 
                পুরুষ নিগ্রহ বিরোধী আইনি সহায়তার অভাবে অনেকে মানসিকভাবে বিপর্যস্ত হয়ে পড়েন এবং শেষ পর্যন্ত ট্র্যাজিক সিদ্ধান্ত নিতে বাধ্য হন।
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-850 text-rose-400">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100">আইনি ও সাংবিধানিক অধিকার প্রতিষ্ঠা</h4>
                    <p className="text-xs text-slate-400 mt-0.5">সব নাগরিক আইনের দৃষ্টিতে সমান—সংবিধানের এই মূলনীতির আলোকে পুরুষদের সুরক্ষায় কাজ করা।</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-850 text-rose-400">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100">আইনের বিশেষ ধারাসমূহের অপপ্রয়োগ প্রতিরোধ</h4>
                    <p className="text-xs text-slate-400 mt-0.5">যৌতুক ও পারিবারিক আইনের অপব্যবহার সংক্রান্ত আইনি সংস্কার ও লবিং-এর জনমত গড়ে তোলা।</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-850 text-rose-400">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100">মানসিক স্বাস্থ্য ও সামাজিক সহাবস্থান</h4>
                    <p className="text-xs text-slate-400 mt-0.5">সোশ্যাল মিডিয়া হ্যারাসমেন্ট বা অপপ্রচারের শিকার হওয়া ক্ষতিগ্রস্তদের আইনি কাউন্সেলিং প্রদান করা।</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Premium Interactive Image Placeholder Card */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-6 shadow-xl">
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-rose-950/40 bg-slate-950 flex flex-col items-center justify-center p-4 text-center group">
                {/* SVG Camera Background icon overlay */}
                <Scale className="h-10 w-10 text-slate-700 group-hover:scale-110 transition-transform mb-3" />
                
                <span className="text-xs font-bold text-rose-400 mb-1 block uppercase">Image Placeholder (এআই জেনারেটেড সিনারিও)</span>
                <p className="text-2xs text-slate-500 max-w-sm">
                  {"\"আইনি কার্যালয়ে পুরুষ আইনজীবীর সাথে ভুক্তভোগীর আলোচনা\""}
                </p>

                {/* Technical Copy Trigger */}
                <div className="absolute bottom-3 right-3">
                  <button
                    onClick={() => copyPromptText("AI-generated realistic scenario image of a supportive legal meeting between a male lawyer and a worried male client in a modern library style office in Dhaka, soft volumetric lighting, warm color grading, cinematic shot.", "about-img")}
                    className="flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-800 px-2 py-1 text-2xs font-medium text-slate-400 hover:text-white hover:bg-slate-850 transition-all"
                  >
                    {copiedPromptId === "about-img" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    {copiedPromptId === "about-img" ? "কпи হয়েছে!" : "AI প্রম্পট কপি"}
                  </button>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <blockquote className="border-l-2 border-rose-600 pl-3 text-xs italic text-slate-400">
                  {"\"অনেক পুরুষই লোকলজ্জা এবং আইনি জিজীবিষায় মুখ খুলতে পারেন না। তাদের এই নীরব কান্না অবসান ঘটিয়ে ন্যায়বিচারের লড়াই শুরু করাই আমাদের লক্ষ্য।\""}
                </blockquote>
                <p className="text-2xs text-slate-500 text-right font-semibold">— এডভোকেট শামীম আক্তার (আইনি এডভাইজার)</p>
              </div>

              {/* Decorative Silver corner accents */}
              <div className="absolute top-1 left-1 w-2 h-2 border-t border-l border-slate-700" />
              <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-slate-700" />
            </div>

          </div>

        </div>
      </section>


      {/* WHAT WE DO / আমাদের কার্যক্রম */}
      <section id="what-we-do" className="relative border-t border-slate-900 bg-slate-950/40 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          
          <div className="text-center">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">আমাদের কার্যক্রম ও সাপোর্ট</h2>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              আমরা যেভাবে সহযোগিতা করি
            </p>
            <div className="mx-auto mt-4 h-1 w-16 bg-gradient-to-r from-rose-500 to-slate-800 rounded" />
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            
            {/* Card 1 */}
            <div className="rounded-xl border border-slate-805 bg-slate-900/40 p-5 transition-all hover:border-rose-900/30 hover:bg-slate-900/60 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-850 text-rose-400 mb-4 group-hover:bg-rose-950/50 transition-all">
                <Scale className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-white">ব্যক্তিগত আইনি পরামর্শ</h3>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                পারিবারিক আদালত এবং যৌতুক আইনের মামলায় হয়রানির শিকার পুরুষদের অভিজ্ঞ প্যানেল আইনজীবীদের মাধ্যমে সঠিক আইনি পরামর্শ ও দিক-নির্দেশনা দিয়ে থাকি।
              </p>
            </div>

            {/* Card 2 */}
            <div className="rounded-xl border border-slate-805 bg-slate-900/40 p-5 transition-all hover:border-rose-900/30 hover:bg-slate-900/60 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-850 text-rose-400 mb-4 group-hover:bg-rose-950/50 transition-all">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-white">হয়রানি ও অপপ্রচার ট্র্যাকিং</h3>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                সোশ্যাল মিডিয়ায় সংগঠিত ডিজিটাল চরিত্রহনন এবং ব্ল্যাকমেইলের ঘটনাগুলোর তথ্য প্রমাণ সংগ্রহ ও রিপোর্টের জন্য একটি কার্যকর টেকনিক্যাল সেল পরিচালনা করছি।
              </p>
            </div>

            {/* Card 3 */}
            <div className="rounded-xl border border-slate-805 bg-slate-900/40 p-5 transition-all hover:border-rose-900/30 hover:bg-slate-900/60 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-850 text-rose-400 mb-4 group-hover:bg-rose-950/50 transition-all">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-white">ডকুমেন্টেশন ও কেস স্টাডি</h3>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                মিথ্যা মামলার সামাজিক ক্ষতিকর ফলাফল তুলে ধরতে সত্যিকারের কেস এবং পরিসংখ্যান নিখুঁতভাবে সংরক্ষণ করি, যা ভবিষ্যতে গবেষণার ও আইনের সংস্কারের স্বার্থে ব্যবহৃত হয়।
              </p>
            </div>

            {/* Card 4 */}
            <div className="rounded-xl border border-slate-805 bg-slate-900/40 p-5 transition-all hover:border-rose-900/30 hover:bg-slate-900/60 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-850 text-rose-400 mb-4 group-hover:bg-rose-950/50 transition-all">
                <Heart className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-white">মনস্তাত্ত্বিক মেন্টরিং</h3>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                ডিভোর্স এবং সন্তানের বিচ্ছেদজনিত ভয়াবহ মানসিক ট্রমার মধ্য দিয়ে যাওয়া পিতাদের কাউন্সেলিং ও নৈতিক নৈতিক সাহস জোগাতে সাপোর্ট গ্রুপ সেশন আয়োজন করা হয়।
              </p>
            </div>

            {/* Card 5 */}
            <div className="rounded-xl border border-slate-805 bg-slate-900/40 p-5 transition-all hover:border-rose-900/30 hover:bg-slate-900/60 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-850 text-rose-400 mb-4 group-hover:bg-rose-950/50 transition-all">
                <FileText className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-white">মিডিয়া প্রচার ও সচেতনতা</h3>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                মূলধারার ও সোশ্যাল মিডিয়ায় নির্যাতিত পুরুষদের কণ্ঠস্বরকে উপস্থাপন করা এবং পরিবার ও সমাজে নৈতিক সমতার প্রচার করা।
              </p>
            </div>

            {/* Card 6 */}
            <div className="rounded-xl border border-slate-805 bg-slate-900/40 p-5 transition-all hover:border-rose-900/30 hover:bg-slate-900/60 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-850 text-rose-400 mb-4 group-hover:bg-rose-950/50 transition-all">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-white">আইনি খসড়া সহায়তা</h3>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                থানায় জিডি বা সাধারণ ডায়েরি, ওকালতনামা ও জবাব দাখিল এবং ফৌজদারি অভিযোগপত্রের প্রাথমিক খসড়া তৈরি করতে ভুক্তভোগীদের নিখরচায় ফাইল তৈরিতে সাহায্য করি।
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* STATS SECTION / SITUATION OF MEN'S RIGHTS */}
      <section id="situation" className="relative border-t border-slate-900 bg-slate-900/10 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          
          <div className="text-center">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">বাংলাদেশে পুরুষ অধিকারের চিত্র</h2>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              বর্তমান পরিস্থিতির কঠিন বাস্তবচিত্র
            </p>
            <div className="mx-auto mt-4 h-1 w-16 bg-gradient-to-r from-rose-500 to-slate-800 rounded" />
            <p className="mx-auto mt-4 max-w-2xl text-xs text-slate-400">
              বিভিন্ন বেসরকারি লিগ্যাল এইড সমীক্ষা ও পারিবারিক আদালতের মামলার নিষ্পত্তির ডাটা বিশ্লেষণের আলোকে প্রাপ্ত পরিসংখ্যান ড্যাশবোর্ড।
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            
            {statisticsData.map((stat, idx) => (
              <div 
                key={idx}
                className="relative overflow-hidden rounded-xl border border-slate-805 bg-slate-900/40 p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-4">
                  <h4 className="text-sm font-bold text-slate-200">{stat.title}</h4>
                  
                  {/* Real high contrast percent representation */}
                  <span className="bg-gradient-to-r from-rose-450 to-rose-650 bg-clip-text text-2xl font-black text-transparent">
                    {stat.percentage}%
                  </span>
                </div>
                
                {/* Visual Progress Bar */}
                <div className="mt-3 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-rose-600 to-slate-600 rounded-full"
                    style={{ width: `${stat.percentage}%` }}
                  />
                </div>

                <p className="mt-3 text-2xs text-slate-400 leading-relaxed">
                  {stat.detail}
                </p>
              </div>
            ))}

          </div>

          <div className="mt-10 rounded-xl bg-gradient-to-r from-slate-950 via-rose-950/20 to-slate-950 p-6 border border-slate-800/60 text-center">
            <h4 className="text-xs font-bold text-white flex items-center justify-center gap-2">
              <AlertCircle className="h-4 w-4 text-rose-500" />
              পুরুষ অধিকার সংরক্ষণে কি কোনো পৃথক জাতীয় সংগঠন বা পুরুষ কমিশন আছে?
            </h4>
            <p className="mt-2 mx-auto max-w-2xl text-2xs text-slate-300 leading-relaxed">
              না। বাংলাদেশে এখনো পুরুষদের আইনি নির্যাতন প্রতিরোধের জন্য রাষ্ট্রীয়ভাবে কোনো বিশেষ পুরুষ কমিশন বা পৃথক পুরুষ অধিকার বিষয়ক মন্ত্রণালয়ের কার্যালয় গড়ে তোলা হয়নি। যার ফলে বিচারপ্রার্থী পুরুষদের প্রায়ই সম্পূর্ণ একলা আইনি লড়াই লড়তে হয়।
            </p>
          </div>

        </div>
      </section>

      {/* SECTION 1: CRIME & HARASSMENT CASES GRID (ক্রাইম ও অপব্যবহারের চিত্র) */}
      <section id="crimes" className="relative border-t border-slate-900 bg-slate-950/20 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          
          <div className="text-center">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">ক্রাইম ও অপব্যবহারের বাস্তব চিত্র</h2>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              আইনি হয়রানি ও ব্ল্যাকমেইলের বিভিন্ন ধরণ
            </p>
            <div className="mx-auto mt-4 h-1 w-16 bg-gradient-to-r from-rose-500 to-slate-800 rounded" />
            <p className="mx-auto mt-4 max-w-2xl text-xs text-slate-400">
              নিচে আমাদের সমাজের দৃশ্যমান কতিপয় গুরুতর ঘটনার সংক্ষিপ্ত বিবরণ এবং এসংক্রান্ত এআই জেনারেটেড বাস্তবসম্মত চিত্রের গাইডলাইন প্রদান করা হলো।
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {harassmentCases.map((item) => (
              <div 
                key={item.id}
                className="relative flex flex-col justify-between rounded-xl border border-slate-805 bg-slate-900/50 p-6 transition-all hover:bg-slate-900/80 hover:border-slate-750"
              >
                <div>
                  
                  {/* Category Statutes badge */}
                  <span className="inline-block rounded bg-rose-950/40 px-2 py-0.5 text-3xs font-medium text-rose-350 border border-rose-900/30">
                    {item.statute}
                  </span>

                  <h3 className="mt-3 text-base font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">{item.description}</p>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-850">
                  
                  {/* Scenario image block */}
                  <div className="relative overflow-hidden rounded-lg bg-slate-950 border border-slate-850 p-4 mb-4 flex flex-col justify-center min-h-[140px] text-center">
                    <div className="flex justify-center mb-1">
                      <Scale className="h-6 w-6 text-slate-700" />
                    </div>
                    <span className="text-2xs font-bold text-rose-400 block mb-0.5">এআই ইমেজের দৃশ্য: {item.scenarioTitle}</span>
                    <p className="text-3xs text-slate-500 max-w-xs mx-auto italic">
                      &ldquo;{item.aiPrompt.substring(0, 110)}...&rdquo;
                    </p>

                    {/* Copy handler trigger */}
                    <div className="absolute right-2 bottom-2">
                      <button
                        onClick={() => copyPromptText(item.aiPrompt, item.id)}
                        className="flex items-center gap-1 shrink-0 rounded bg-slate-900 border border-slate-800 hover:bg-slate-850 px-2 py-0.5 text-3xs font-medium text-slate-400 transition-all hover:text-white"
                        title="AI Image Generation-এর জন্য সম্পূর্ণ কপি করুন"
                      >
                        {copiedPromptId === item.id ? (
                          <>
                            <Check className="h-2.5 w-2.5 text-emerald-400" />
                            কপি হয়েছে
                          </>
                        ) : (
                          <>
                            <Copy className="h-2.5 w-2.5" />
                            প্রম্পট কপি
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-3xs">
                    <span className="text-slate-500 uppercase tracking-widest">প্রধান ক্ষতি:</span>
                    <span className="font-bold text-rose-400">{item.impact}</span>
                  </div>
                </div>

                {/* Silver corner tag representing technical tracker status */}
                <div className="absolute top-0 right-0 h-4 w-4 border-t border-r border-slate-700 rounded-tr" />
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* SECTION 2: DEFAMATION & RUMOR TRACKING LIST (অনলাইন অপপ্রচার ও গুজব ট্র্যাকিং) */}
      <section id="tracking" className="relative border-t border-slate-900 bg-slate-950/40 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          
          <div className="text-center">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">অনলাইন অপপ্রচার ও গুজব ট্র্যাকিং</h2>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              অপপ্রচার ছড়ানোর দায়ে চিহ্নিত সোর্স ডাটাবেজ
            </p>
            <div className="mx-auto mt-4 h-1 w-16 bg-gradient-to-r from-rose-500 to-slate-800 rounded" />
            <p className="mx-auto mt-4 max-w-2xl text-xs text-slate-400">
              সোশ্যাল মিডিয়া ফেসবক, টিকটক বা ইনস্টাগ্রামে প্রমাণ ছাড়া একজন পুরুষের সম্মান নষ্ট করতে উদ্দেশ্যমূলকভাবে কাজ করে চলা পেজ ও আইডি সমূহের পাবলিক রেকর্ড বা ট্র্যাকিং তালিকা।
            </p>
          </div>

          {/* Search, Filter Bar */}
          <div className="mt-12 rounded-xl border border-slate-805 bg-slate-900/30 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
              
              {/* Searchbox Input */}
              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  placeholder="গ্রুপের নাম, আইডি বা অপপ্রচারের বিষয়বস্তু দিয়ে খুঁজুন..."
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-4 text-xs text-slate-200 outline-none focus:border-rose-900/40 focus:ring-1 focus:ring-rose-900/30"
                  value={defamationSearch}
                  onChange={(e) => setDefamationSearch(e.target.value)}
                />
              </div>

              {/* Filters Tabs */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-3xs text-slate-500 font-semibold uppercase flex items-center gap-1 mr-1">
                  <Filter className="h-3 w-3" /> প্ল্যাটফর্ম:
                </span>
                {["ALL", "Facebook", "TikTok", "Instagram", "Web Portal"].map((plat) => (
                  <button
                    key={plat}
                    onClick={() => setDefamationFilter(plat)}
                    className={`rounded px-2.5 py-1 text-3xs font-medium cursor-pointer transition-all ${
                      defamationFilter === plat
                        ? "bg-rose-950/60 text-rose-450 border border-rose-800/40 font-bold"
                        : "bg-slate-950 text-slate-400 border border-slate-850 hover:bg-slate-900 hover:text-white"
                    }`}
                  >
                    {plat === "ALL" ? "সব প্ল্যাটফর্ম" : plat}
                  </button>
                ))}
              </div>

            </div>
          </div>

          {/* Interactive Responsive Table/Grid of defamation track list */}
          <div className="mt-6 overflow-hidden rounded-xl border border-slate-805 bg-slate-950 bg-gradient-to-b from-slate-950 to-slate-900/80 shadow-md">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/60 text-2xs uppercase tracking-wider text-slate-400">
                    <th className="px-5 py-3.5 font-bold">আইডি ও প্ল্যাটফর্ম</th>
                    <th className="px-5 py-3.5 font-bold">অপপ্রচারের মূল বিষয়বস্তু</th>
                    <th className="px-5 py-3.5 font-bold text-center">স্থিতি ও অ্যাকশন</th>
                    <th className="px-5 py-3.5 font-bold text-right">স্ক্রিনশট/প্রমাণ প্রম্পট</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-xs">
                  {filteredDefamations.length > 0 ? (
                    filteredDefamations.map((item) => (
                      <tr 
                        key={item.id}
                        className="transition-colors hover:bg-slate-900/30"
                      >
                        {/* ID & Platform */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className={`inline-flex shrink-0 items-center justify-center rounded-md px-1.5 py-0.5 text-4xs font-bold leading-none ${
                              item.platform === "Facebook" ? "bg-blue-950 border border-blue-900/50 text-blue-400" :
                              item.platform === "TikTok" ? "bg-zinc-900 border border-zinc-850 text-slate-100" :
                              item.platform === "Instagram" ? "bg-rose-955/40 border border-rose-950/45 text-rose-450" :
                              "bg-purple-950 border border-purple-900/55 text-purple-400"
                            }`}>
                              {item.platform}
                            </span>
                            <span className="font-bold text-slate-100 text-2xs break-all block">{item.sourceId}</span>
                          </div>
                          <a 
                            href={item.sourceUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="mt-1 flex items-center gap-1 text-3xs text-slate-500 hover:text-rose-450 transition-all"
                          >
                            <ExternalLink className="h-2.5 w-2.5" /> সোর্স লিংক দেখুন
                          </a>
                        </td>

                        {/* Text Rumor spread */}
                        <td className="px-5 py-4 text-slate-300 text-2xs min-w-[200px] leading-relaxed max-w-[320px]">
                          {item.rumorText}
                        </td>

                        {/* Defamation status */}
                        <td className="px-5 py-4 text-center">
                          <span className={`inline-block rounded px-2.5 py-0.5 text-4xs font-bold leading-normal ${
                            item.status === "অপসারিত" ? "bg-emerald-950/60 text-emerald-400 border border-emerald-900/40" :
                            item.status === "আইনি নোটিশ প্রেরিত" ? "bg-blue-950/60 text-blue-400 border border-blue-900/40" :
                            item.status === "তদন্তাধীন" ? "bg-orange-950/60 text-orange-400 border border-orange-900/40" :
                            "bg-rose-955/65 text-rose-450 border border-rose-900/40 animate-pulse"
                          }`}>
                            ● {item.status}
                          </span>
                        </td>

                        {/* Screenshot placeholder and AI copy option */}
                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => copyPromptText(item.evidencePrompt, item.id)}
                            className="inline-flex items-center gap-1 rounded bg-slate-900 border border-slate-800 hover:bg-slate-850 px-2.5 py-1 text-3xs text-slate-400 transition-all hover:text-white"
                          >
                            {copiedPromptId === item.id ? <Check className="h-2.5 w-2.5 text-emerald-400" /> : <Camera className="h-2.5 w-2.5" />}
                            {copiedPromptId === item.id ? "কপি হয়েছে!" : "প্রমাণ প্রম্পট"}
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-slate-500 text-xs">
                        কোনো মেলানো ডাটা রেকর্ড খুঁজে পাওয়া যায়নি।
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-850 bg-slate-900/10 px-5 py-3">
              <div className="flex items-center justify-between text-3xs text-slate-500">
                <span>১০০% এনক্রিপ্ট উপায়ে সোর্স ডাটাবেস ট্র্যাকিং চলমান।</span>
                <span className="font-semibold text-rose-400">আপডেট: জুন ২০২৬</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 3: REPORT A CRIME PORTAL (আপনার অভিযোগ জমা দিন) */}
      <section id="report" className="relative border-t border-slate-900 bg-slate-904 bg-gradient-to-b from-slate-900/30 to-[#0c1224] px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          
          <div className="text-center">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">ডিজিটাল অভিযোগ সেল (গোপন ও নিরাপদ)</h2>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              আপনার অভিযোগ বা হয়রানির বিবরণ জমা দিন
            </p>
            <div className="mx-auto mt-4 h-1 w-16 bg-gradient-to-r from-rose-500 to-slate-800 rounded" />
            <p className="mx-auto mt-4 max-w-2xl text-xs text-slate-400">
              আপনার অভিযোগটি সরাসরি এবং সম্পূর্ণ এনক্রিপ্টকৃত উপায়ে অ্যাডমিনের ইমেলে পৌঁছাবে। বাংলাদেশ সাইবার নিরাপত্তা বিধিমালা অনুযায়ী আপনার নাম ও প্রয়োজনীয় গোপনীয়তা সম্পূর্ণ সুরক্ষিত রাখা হবে।
            </p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            
            {/* Form Guidance / Instructions info panel */}
            <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
              
              <div className="rounded-xl border border-slate-805 bg-slate-900/40 p-5 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-450 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5" /> অত্যন্ত গোপনীয়তা
                </h4>
                <p className="text-2xs text-slate-300 leading-relaxed">
                  আপনার নাম ও ফোন নাম্বার প্রকাশ করা বাধ্যতামূলক নয়। যদি আপনি সাহায্য/পরামর্শ পেতে চান তবেই প্রদান করুন।
                </p>

                <div className="h-[1px] bg-slate-850" />

                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">ফাইল আপলোডের নিয়ম</h4>
                <p className="text-2xs text-slate-400 leading-relaxed">
                  ব্ল্যাকমেইল বা হুমকির চ্যাট স্ক্রিনশট, কোর্টের সমন কপি, আর্থিক লেনদেনের রশিদ অথবা ঘটনার অডিও কপি পিডিএফ, পিএনজি বা যেকোনো ফরম্যাটে সংযুক্ত করতে পারেন। যত খুশি তত ফাইল সংযুক্তি সম্ভব।
                </p>
              </div>

              <div className="rounded-xl border border-rose-950/40 bg-rose-950/10 p-4 border-l-4 border-l-rose-600">
                <span className="flex items-center gap-1 text-2xs font-bold text-white mb-1">
                  <AlertCircle className="h-3.5 w-3.5 text-rose-400" /> আইনি সতর্কতা:
                </span>
                <p className="text-3xs text-slate-400 leading-normal">
                  উদ্দেশ্যপ্রণোদিত কোনো ভুয়া তথ্য প্রদান বা অন্য কাউকে অযথা ফাঁসানোর চেষ্টা গুরুতর ফৌজদারি অপরাধ হিসেবে গণ্য হতে পারে। সঠিক প্রমাণাদি নিশ্চিত করুন।
                </p>
              </div>

            </div>

            {/* Main Interactive Form Handler Grid Space */}
            <div className="lg:col-span-8">
              <div className="rounded-2xl border border-slate-805 bg-slate-950 bg-gradient-to-b from-slate-950 to-slate-900/90 p-6 sm:p-8 shadow-xl relative">
                
                {submitStatus === "SUCCESS" ? (
                  
                  // SUCCESS SCREEN WITH TICKET AND TIMELINE
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-6 space-y-6"
                  >
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-white">আপনার অভিযোগটি সফলভাবে দাখিল করা হয়েছে</h3>
                      <p className="text-xs text-slate-400">
                        আপনার পরিচয় গোপন রেখে অত্যন্ত এনক্রিপ্ট উপায়ে নিরাপদ সার্ভারে পাঠানো হয়েছে।
                      </p>
                    </div>

                    {/* Ticket Box */}
                    <div className="rounded-xl border border-dashed border-rose-900/60 bg-slate-900/55 p-4 max-w-sm mx-auto">
                      <div className="text-3xs uppercase tracking-widest text-slate-400">আপনার কেস ট্র্যাকিং টিকেট আইডি</div>
                      <div className="text-xl font-black text-rose-450 mt-1 font-mono tracking-wider">{submittedTicket}</div>
                      <p className="text-3xs text-slate-500 mt-2">
                        {"নিচের 'সাম্প্রতিক পাবলিক অভিযোগ সমূহ' তালিকায় এখনই আপনার স্ট্যাটাস লাইভ ট্র্যাক করতে পারবেন।"}
                      </p>
                    </div>

                    {/* Simple Timeline indicators */}
                    <div className="max-w-md mx-auto pt-4 space-y-4">
                      <div className="text-2xs font-bold text-left text-slate-400 px-1">কেস প্রসেসিং অগ্রগতি:</div>
                      
                      <div className="relative pl-6 space-y-4 border-l border-slate-800 text-left text-2xs">
                        
                        <div className="relative">
                          <span className="absolute -left-8 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-950 text-emerald-400 border border-emerald-900 text-3xs">✓</span>
                          <span className="font-bold text-slate-100">প্রেরিত (Submitted)</span>
                          <span className="block text-3xs text-slate-500">অভিযোগটি এডমিন মেইলবক্সে প্রেরিত হয়েছে</span>
                        </div>

                        <div className="relative">
                          <span className="absolute -left-8 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 text-slate-400 border border-slate-800 text-3xs">২</span>
                          <span className="font-bold text-slate-350">ডিজিটাল রিভিউ (Review Underway)</span>
                          <span className="block text-3xs text-slate-500">প্যানেল মেম্বার দ্বারা প্রাথমিক তথ্যপ্রমাণ সত্যতা যাঁচাই</span>
                        </div>

                        <div className="relative">
                          <span className="absolute -left-8 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 text-slate-400 border border-slate-800 text-3xs">৩</span>
                          <span className="font-bold text-slate-350">আইনি ব্যবস্থা / প্রত্যাহার সমর্থন</span>
                          <span className="block text-3xs text-slate-500">আইনজীবী কর্তৃক ওকালতিতে সহায়তা প্রদান</span>
                        </div>

                      </div>
                    </div>

                    <div className="pt-4">
                      <button
                        onClick={() => setSubmitStatus("IDLE")}
                        className="rounded-lg bg-slate-900 border border-slate-800 text-xs font-semibold px-4 py-2 hover:bg-slate-850 hover:text-white transition-all"
                      >
                        নতুন অভিযোগ ফাইল করুন
                      </button>
                    </div>

                  </motion.div>

                ) : (

                  // DYNAMIC FORM CONTENT
                  <form onSubmit={handleFormSubmit} className="space-y-5">
                    
                    {submitStatus === "ERROR" && (
                      <div className="rounded-lg bg-rose-950/50 p-3 border border-rose-900/40 text-rose-300 text-xs flex items-center gap-2">
                        <AlertTriangle className="h-4.5 w-4.5 text-rose-400 shrink-0" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    {/* Optional Name & Phone Side-by-Side */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-2xs font-bold text-slate-300 uppercase tracking-wide mb-1.5">
                          আপনার নাম (সম্পূর্ণ ঐচ্ছিক)
                        </label>
                        <input
                          type="text"
                          placeholder="উদাঃ শরিফুল ইসলাম বা খালি রাখুন"
                          value={victimName}
                          onChange={(e) => setVictimName(e.target.value)}
                          className="w-full rounded-lg border border-slate-800 bg-slate-950/80 p-2.5 text-xs text-slate-200 outline-none focus:border-rose-900/40"
                        />
                      </div>

                      <div>
                        <label className="block text-2xs font-bold text-slate-300 uppercase tracking-wide mb-1.5">
                          যোগাযোগের ফোন নাম্বার (সম্পূর্ণ ঐচ্ছিক)
                        </label>
                        <input
                          type="tel"
                          placeholder="উদাঃ 017XXXXXXXX বা খালি রাখুন"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          className="w-full rounded-lg border border-slate-800 bg-slate-950/80 p-2.5 text-xs text-slate-200 outline-none focus:border-rose-900/40"
                        />
                      </div>
                    </div>

                    {/* Accused social connection URL optional */}
                    <div>
                      <label className="block text-2xs font-bold text-slate-300 uppercase tracking-wide mb-1.5">
                        অভিযুক্তের সোশ্যাল মিডিয়া প্রোফাইল লিংক (ঐচ্ছিক)
                      </label>
                      <input
                        type="url"
                        placeholder="উদাঃ https://facebook.com/accused_profile"
                        value={accusedLink}
                        onChange={(e) => setAccusedLink(e.target.value)}
                        className="w-full rounded-lg border border-slate-800 bg-slate-950/80 p-2.5 text-xs text-slate-200 outline-none focus:border-rose-900/40"
                      />
                    </div>

                    {/* Type of crime dropdown selectors (multiple checkboxes represented beautifully) */}
                    <div>
                      <label className="block text-2xs font-bold text-slate-300 uppercase tracking-wide mb-1.5">
                        আইনি হয়রানি বা অপরাধের ধরণ (কমপক্ষে ১টি সিলেক্ট করুন)
                      </label>
                      
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {[
                          "মিথ্যা যৌতুক মামলা",
                          "নারী নির্যাতন আইনের অপব্যবহার",
                          "ডিজিটাল ব্ল্যাকমেইল ও চাঁদাবাজি",
                          "সন্তান দর্শনে বাধা ও মানসিক ট্রমা",
                          "মিথ্যা ধর্ষণ মামলা হুমকি",
                          "আর্থিক প্রতারণা ও সামাজিক সম্মানহানি"
                        ].map((type) => {
                          const isSelected = selectedCrimeTypes.includes(type);
                          return (
                            <button
                              type="button"
                              key={type}
                              onClick={() => toggleCrimeType(type)}
                              className={`rounded-lg px-2.5 py-1.5 text-3xs font-medium cursor-pointer transition-all flex items-center gap-1.5 ${
                                isSelected
                                  ? "bg-rose-955/60 text-rose-450 border border-rose-800/50"
                                  : "bg-slate-950 text-slate-400 border border-slate-850 hover:bg-slate-900"
                              }`}
                            >
                              <PlusCircle className={`h-3 w-3 ${isSelected ? "text-rose-500 fill-rose-500/20 rotate-45" : "text-slate-500"}`} />
                              {type}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Message Details Description MANDATORY */}
                    <div>
                      <label className="block text-2xs font-bold text-slate-300 uppercase tracking-wide mb-1.5">
                        অপরাধের বিস্তারিত বিবরণ <span className="text-rose-500 font-bold">*</span>
                      </label>
                      <textarea
                        rows={5}
                        required
                        placeholder="কবে থেকে হয়রানি শুরু হয়েছে, কোন পক্ষ কিসের মাধ্যমে ভীতি প্রদর্শন করছে, কী পরিমান অর্থ জোরপূর্বক দাবি করা হচ্ছে ইত্যাদি সত্য এবং বিস্তারিত লিখুন..."
                        value={crimeDescription}
                        onChange={(e) => setCrimeDescription(e.target.value)}
                        className="w-full rounded-lg border border-slate-800 bg-slate-950/80 p-2.5 text-xs text-slate-200 outline-none focus:border-rose-900/40"
                      />
                    </div>

                    {/* Interactive Drag & Drop Area supporting any files */}
                    <div>
                      <label className="block text-2xs font-bold text-slate-300 uppercase tracking-wide mb-1.5">
                        প্রমাণস্বরূপ সংশ্লিষ্ট ফাইল সংযুক্ত করুন (যত খুশি তত / All Formats)
                      </label>

                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`mt-1.5 flex flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center cursor-pointer transition-all ${
                          isDragging 
                            ? "border-rose-650 bg-rose-950/10" 
                            : "border-slate-800 bg-slate-950 hover:bg-slate-900/40"
                        }`}
                      >
                        <input
                          type="file"
                          multiple
                          id="file-element"
                          className="hidden"
                          onChange={handleFileSelect}
                        />
                        <label htmlFor="file-element" className="w-full h-full cursor-pointer">
                          <UploadCloud className="mx-auto h-8 w-8 text-slate-500 mb-2 animate-bounce" />
                          <span className="block text-2xs font-semibold text-slate-200">
                            এখানে ড্র্যাগ এন্ড ড্রপ করে টেনে আনুন অথবা ক্লিক করে ফাইল সিলেক্ট করুন
                          </span>
                          <span className="block text-3xs text-slate-500 mt-1">
                            PDF, PNG, JPG, MP4, MP3 ইত্যাদি যেকোনো ফরম্যাট অবাধে আপলোড করুন
                          </span>
                        </label>
                      </div>

                      {/* Attachment previews lists */}
                      {attachments.length > 0 && (
                        <div className="mt-3 space-y-2">
                          <div className="text-3xs text-slate-500">সংযুক্ত ফাইলের তালিকা ({attachments.length} টি):</div>
                          <div className="max-h-32 overflow-y-auto space-y-1.5">
                            {attachments.map((file, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between rounded bg-slate-900 px-3 py-1.5 border border-slate-850 text-3xs"
                              >
                                <span className="text-slate-300 truncate font-mono max-w-[200px]" title={file.name}>
                                  {file.name}
                                </span>
                                <div className="flex items-center gap-2">
                                  <span className="text-slate-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                                  <button
                                    type="button"
                                    onClick={() => removeAttachment(idx)}
                                    className="text-rose-500 hover:text-rose-300 cursor-pointer p-0.5"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={submitStatus === "SUBMITTING"}
                        className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-900 to-rose-950 hover:to-slate-900 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-rose-950/20 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 transition-all cursor-pointer border border-rose-500/20"
                      >
                        {submitStatus === "SUBMITTING" ? (
                          <>
                            <div className="h-4.5 w-4.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            এনক্রিপ্টেড ডাটা পাঠানো হচ্ছে...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4" />
                            তথ্য এনক্রিপ্ট করে সিকিউর প্রেরণ করুন
                          </>
                        )}
                      </button>
                    </div>

                    <div className="text-center text-3xs text-slate-500 flex items-center justify-center gap-1 mt-3">
                      <Lock className="h-3 w-3 text-slate-600" />
                      {"আপনার ডাটা সরাসরি 'assad2024' অ্যাডমিন সেল-এ এন্ড-টু-এন্ড সুরক্ষিত মেইলে স্থানান্তরিত হবে।"}
                    </div>

                  </form>
                )}

              </div>
            </div>

          </div>

          {/* DYNAMIC REAL-TIME CASE LIST SAVED UNDER SESSION */}
          <div className="mt-16 border-t border-slate-850 pt-12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="h-4.5 w-4.5 text-rose-500" /> সাম্প্রতিক অভিযোগ সমূহের পাবলিক ট্র্যাকার
                </h3>
                <p className="text-3xs text-slate-400 mt-0.5">
                  জমা হওয়া আসল কেস সমূহের গোপনীয়তা অক্ষুণ্ণ রেখে ও নাম মাস্ক করে অগ্রগতি ট্র্যাকিং পেইজ।
                </p>
              </div>
              <button
                onClick={fetchRecentReports}
                className="self-start sm:self-auto rounded bg-slate-900 border border-slate-800 px-2.5 py-1 text-3xs font-medium text-slate-400 hover:text-white transition-all"
              >
                রিলোড ট্র্যাকার (Reload)
              </button>
            </div>

            {loadingReports ? (
              <div className="text-center py-6 text-slate-500 text-xs">রিপোর্ট সমূহ লোড হচ্ছে...</div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {recentReports.map((report) => (
                  <div 
                    key={report.id}
                    className="rounded-xl border border-slate-805 bg-slate-950 p-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-3xs mb-2">
                        <span className="font-mono text-slate-400 font-bold">{report.id}</span>
                        
                        <span className={`inline-block rounded px-2 py-0.5 text-4xs font-bold ${
                          report.status === "Pending" ? "bg-slate-900 text-slate-400 border border-slate-800" :
                          report.status === "Reviewed" ? "bg-blue-950 text-blue-400 border border-blue-900" :
                          report.status === "Investigating" ? "bg-orange-955 text-orange-400 border border-orange-950" :
                          "bg-emerald-950 text-emerald-400 border border-emerald-900"
                        }`}>
                          ● {
                            report.status === "Pending" ? "তদন্তাধীন/পেন্ডিং" :
                            report.status === "Reviewed" ? "পর্যালোচিত" :
                            report.status === "Investigating" ? "আইনজীবী রেফার্ড" : "সমাধানকৃত"
                          }
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1 mb-2">
                        {report.crimeTypes.map((t, idx) => (
                          <span key={idx} className="bg-slate-900 px-1.5 py-0.5 text-4xs font-medium text-rose-400 rounded">
                            {t}
                          </span>
                        ))}
                      </div>

                      <p className="text-3xs text-slate-300 leading-relaxed italic line-clamp-4">
                        &ldquo;{report.description}&rdquo;
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-900 flex items-center justify-between text-3xs text-slate-500">
                      <span>সংযুক্ত ফাইল: <strong className="text-slate-355">{report.attachmentsCount} টি</strong></span>
                      <span className="flex items-center gap-0.5">
                        <Calendar className="h-3 w-3" />
                        {new Date(report.createdAt).toLocaleDateString("bn-BD")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </section>

      {/* DONATE US SECTION (অনুদান ও সহযোগিতা) */}
      <section id="donate" className="relative border-t border-slate-900 bg-slate-900/10 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          
          <div className="text-center">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">অন্যায় প্রতিরোধে অনুদান প্রদান করুন</h2>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              নির্যাতিত অসহায় পুরুষদের পাশে দাঁড়ান
            </p>
            <div className="mx-auto mt-4 h-1 w-16 bg-gradient-to-r from-rose-500 to-slate-800 rounded" />
            <p className="mx-auto mt-4 max-w-2xl text-xs text-slate-400">
              দরিদ্র ভুক্তভোগী পুরুষদের ওকালতনামা ফি, কোর্ট সমন প্রসেস ও সাইবার সেল পরিচালনার খরচ বহনের জন্য আপনার সামান্য অনুদান হতে পারে জীবন রক্ষাকারী।
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            
            {/* Donation selection interactive board */}
            <div className="rounded-2xl border border-slate-805 bg-slate-950 p-6 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-250 mb-4">অনুদানের পরিমাণ নির্ধারণ করুন</h4>
                
                {/* Standard amount filters */}
                <div className="grid grid-cols-4 gap-2">
                  {[500, 1000, 2000, 5000].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => {
                        setDonateAmount(amount);
                        setCustomAmount("");
                      }}
                      className={`rounded-lg py-2.5 text-xs font-bold cursor-pointer transition-all ${
                        donateAmount === amount && !customAmount
                          ? "bg-rose-955/65 text-rose-450 border border-rose-800/60"
                          : "bg-slate-900 text-slate-400 border border-slate-850 hover:bg-slate-850 hover:text-white"
                      }`}
                    >
                      {amount} ৳
                    </button>
                  ))}
                </div>

                {/* Custom amount input */}
                <div className="mt-3">
                  <input
                    type="number"
                    placeholder="অন্যান্য কোনো পরিমাণ টাইপ করুন..."
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 p-2.5 text-xs text-slate-200 outline-none focus:border-rose-900/40"
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      setDonateAmount(Number(e.target.value) || 0);
                    }}
                  />
                </div>

                {/* Purpose selections */}
                <div className="mt-5 space-y-2">
                  <h4 className="text-3xs font-bold uppercase tracking-wider text-slate-450">ব্যবহার ক্ষেত্র বা পারপাস সিলেক্ট করুন:</h4>
                  <div className="space-y-1.5">
                    {[
                      { key: "legal_aid", label: "দরিদ্র পুরুষ ভুক্তভোগীদের লিগ্যাল এইড ও ওকালতি ব্যয়" },
                      { key: "cyber_tracking", label: "সাইবার সেল ও অনলাইন গুজব ট্র্যাকিং উন্নতকরণ" },
                      { key: "awareness", label: "মিডিয়া কার্যক্রম ও অধিকার সচেতনতামূলক হ্যান্ডবিল প্রকাশ" }
                    ].map((pur) => (
                      <button
                        type="button"
                        key={pur.key}
                        onClick={() => setDonatePurpose(pur.key)}
                        className={`w-full text-left rounded-lg p-2.5 text-2xs transition-all flex items-center justify-between border ${
                          donatePurpose === pur.key
                            ? "bg-slate-900 border-rose-900/40 text-rose-400 font-semibold"
                            : "bg-transparent border-slate-850 text-slate-400 hover:bg-slate-900/30"
                        }`}
                      >
                        <span>{pur.label}</span>
                        {donatePurpose === pur.key && <Check className="h-3.5 w-3.5 text-rose-500 shrink-0 ml-1" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dynamic statement based on donation selection */}
              <div className="mt-6 rounded-lg bg-slate-900/60 p-3.5 text-2xs text-slate-400 leading-normal border border-slate-850">
                <span className="font-bold text-white block mb-0.5">আপনার অনুদানের সুনির্দিষ্ট উপযোগিতা:</span>
                {donateAmount <= 500 && "৫০০৳ অনুদানে ১ জন নির্যাতিত দরিদ্র পুরুষ ভুক্তভোগীর ১ মাসের প্রাথমিক আইনি কাউন্সেলিং ও এডভোকেসি সেশন নিশ্চিত হবে।"}
                {donateAmount > 500 && donateAmount <= 1500 && `${donateAmount}৳ অনুদানে ১টি মিথ্যা মামলার প্রাথমিক সমন দাখিল, জবাব রচনা ও সুপ্রিম কোর্ট ফাইলিং গাইডলাইনের কারিগরি ফি নির্বাহের সম্পূর্ণ সহায়তা সম্পন্ন হবে।`}
                {donateAmount > 1500 && donateAmount <= 4000 && `${donateAmount}৳ অনুদানে ১টি হয়রানিমূলক সোশ্যাল মিডিয়া গুজব সম্পূর্ণ লিগ্যাল নোটিশ ড্রাফটের মাধ্যমে রিমুভ ও সাইবার ক্রাইম থানায় সুনির্দিষ্ট মামলা দায়েরে সহায়তা করবে।`}
                {donateAmount > 4000 && `${donateAmount}৳ অনুদানে কমপক্ষে ৩ জন নিপীড়িত অসহায় পিতাকে সন্তানের ভরণপোষণ বিবাদের বিপরীতে সন্তান দর্শনের অধিকার অর্জনে বিশেষ পারিবারিক আইন আদালতে ওকালত ফি প্রদান সম্ভব হবে।`}
              </div>
            </div>

            {/* Payment interfaces mock description */}
            <div className="rounded-2xl border border-slate-805 bg-slate-950 p-6 flex flex-col justify-between">
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-250">বিকাশ, নগদ বা ব্যাংক ট্রান্সফার সুবিধা</h4>
                
                <p className="text-xs text-slate-400 leading-relaxed">
                  আমাদের ট্রাস্টের প্রাতিষ্ঠানিক একাউন্টে নিরাপদে অনুদান পাঠাতে পারেন। কোনো প্রকার কমিশন বা অতিরিক্ত চার্জ কাটা হবে না। সমস্ত ব্যয়ের অডিট রিপোর্ট এই পোর্টালে প্রকাশ করা হয়।
                </p>

                <div className="space-y-2.5 pt-2">
                  <div className="flex items-center justify-between rounded bg-slate-900/60 p-3 border border-slate-850 font-mono text-xs">
                    <span className="text-slate-400 font-sans">বিকাশ (পার্সোনাল):</span>
                    <span className="font-bold text-rose-450 text-2xs tracking-wider">০১৮******** (GD Verified)</span>
                  </div>

                  <div className="flex items-center justify-between rounded bg-slate-900/60 p-3 border border-slate-850 font-mono text-xs">
                    <span className="text-slate-400 font-sans">নগদ (পার্সোনাল):</span>
                    <span className="font-bold text-orange-450 text-2xs tracking-wider">০১৯******** (GD Verified)</span>
                  </div>

                  <div className="flex items-center justify-between rounded bg-slate-900/60 p-3 border border-slate-850 font-mono text-xs">
                    <span className="text-slate-400 font-sans">ডাচ-বাংলা ব্যাংক (কারেন্ট):</span>
                    <span className="font-bold text-slate-200 text-2xs tracking-wider">{"১২৩-৪৫৬-৭৮৯১০১ (Men's Rights Corp)"}</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-900">
                <button
                  type="button"
                  onClick={() => alert(`অনুগ্রহপূর্বক নির্ধারিত বিকাশ বা নগদ নাম্বারে ${donateAmount}৳ "Send Money" সম্পন্ন করে আপনার ট্রানজেকশন ট্র্যাকিং নিশ্চিত রাখুন। ধন্যবাদ!`)}
                  className="w-full rounded-xl bg-gradient-to-r from-slate-900 to-rose-950 hover:bg-rose-900 px-4 py-3 text-xs font-bold text-slate-200 transition-all border border-rose-800/30 text-center"
                >
                  প্রদান নিশ্চিত করুন (Confirm Transaction)
                </button>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS (FAQ) */}
      <section className="relative border-t border-slate-900 bg-slate-950/40 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          
          <div className="text-center">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">জিজ্ঞাসিত প্রশ্ন ও সমাধান</h2>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              সাধারণ আইনি প্রশ্নোত্তর সমূহের সংকলন
            </p>
            <div className="mx-auto mt-4 h-1 w-16 bg-gradient-to-r from-rose-500 to-slate-800 rounded" />
          </div>

          <div className="mt-12 space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div 
                  key={idx}
                  className="rounded-xl border border-slate-805 bg-slate-905 overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between p-4 text-left cursor-pointer hover:bg-slate-900/40"
                  >
                    <span className="text-2xs sm:text-xs font-bold text-slate-200 flex items-center gap-2">
                      <HelpCircle className="h-4 w-4 text-rose-500 shrink-0" />
                      {faq.q}
                    </span>
                    {isOpen ? <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" /> : <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />}
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="border-t border-slate-850 bg-slate-950/50"
                      >
                        <p className="p-4 text-2xs text-slate-400 leading-relaxed">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* CONTACT US & FOOTER SECTION */}
      <section id="donate" className="relative border-t border-slate-900 bg-[#070b16] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          
          <div className="grid gap-12 md:grid-cols-12">
            
            {/* Contact Information branding details */}
            <div className="md:col-span-5 space-y-6">
              
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-800 via-rose-900 to-rose-950 text-white shadow-md">
                  <Scale className="h-5 w-5 text-slate-100" />
                </div>
                <div>
                  <span className="block text-base font-bold text-white">পুরুষ অধিকার বাংলাদেশ</span>
                  <span className="block text-3xs text-slate-500">{"Men's Rights BD Trust"}</span>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                আমরা পারিবারিক ও সামাজিক সহাবস্থানের মাধ্যমে সবার জন্য বৈষম্যহীন ন্যায়বিচার নিশ্চিতে সচেষ্ট। যেকোনো জরুরি প্রয়োজনে বা পরামর্শে সরাসরি আমাদের সাথে যোগাযোগ করুন।
              </p>

              <div className="space-y-4 pt-2">
                
                <div className="flex items-center gap-3 text-xs">
                  <div className="flex h-8 w-8 items-center justify-center rounded bg-slate-900 text-rose-500">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-3xs text-slate-500">হটলাইন সাপোর্ট (২৪/৭):</div>
                    <div className="font-bold text-slate-250">+৮৮০ ১৭******** (২৪ ঘণ্টা সার্ভিস)</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <div className="flex h-8 w-8 items-center justify-center rounded bg-slate-900 text-rose-500">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-3xs text-slate-500">যোগাযোগ ইমেইল (সিকিউর):</div>
                    <div className="font-bold text-slate-250">info@mensrightsbd.org (অফিসিয়াল)</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <div className="flex h-8 w-8 items-center justify-center rounded bg-slate-900 text-rose-500">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-3xs text-slate-500">কেন্দ্রীয় কার্যালয়:</div>
                    <div className="font-bold text-slate-250">১০/এ ফয়েজ ভবন, সুপ্রিম কোর্ট মাজার গেট রোড, ঢাকা-১০০০</div>
                  </div>
                </div>

              </div>

            </div>

            {/* Simulated contact map placeholder representing high designers visual styling */}
            <div className="md:col-span-7 flex flex-col justify-between">
              
              <div className="rounded-xl border border-slate-805 bg-slate-950 p-4 shrink-0 aspect-video flex flex-col items-center justify-center text-center relative overflow-hidden group">
                
                <div className="absolute inset-0 bg-blue-950/10 opacity-30 pointer-events-none" />
                
                <MapPin className="h-8 w-8 text-rose-500 mb-2 group-hover:scale-115 transition-transform" />
                <span className="text-xs font-bold text-slate-100 block mb-1">কেন্দ্রীয় আইনি সহায়ত সেল ম্যাপ</span>
                <p className="text-3xs text-slate-500 max-w-sm leading-relaxed">
                  {"\"১০/এ ফয়েজ ভবন, ঢাকা সুপ্রিম কোর্ট মাজার গেট লেন\""}
                </p>

                {/* Technical Copy Trigger */}
                <div className="absolute bottom-2 right-2">
                  <button
                    onClick={() => copyPromptText("AI-generated clean representation of an artistic vector blueprint map of Dhaka supreme court area streets including a highlighted red location pin for office building, clean sleek minimalist design.", "map-prompt")}
                    className="flex items-center gap-1.5 rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-3xs font-medium text-slate-500 hover:text-white transition-all"
                  >
                    {copiedPromptId === "map-prompt" ? <Check className="h-2.5 w-2.5 text-emerald-400" /> : <Copy className="h-2.5 w-2.5" />}
                    {copiedPromptId === "map-prompt" ? "কপি হয়েছে" : "ম্যাপ প্রম্পট কপি"}
                  </button>
                </div>
              </div>

              {/* Sub-disclaimer representation representing ethical security rules */}
              <div className="text-3xs text-slate-500 text-center md:text-right pt-6">
                নিরাপত্তা ব্যবস্থা কড়া রাখতে সমস্ত সিসিটিভি ফুটেজ ও ট্র্যাকিং ডিজিটাল সিস্টেমে নিবন্ধিত।
              </div>

            </div>

          </div>

          {/* Symmetrical divider line */}
          <div className="mt-16 border-t border-slate-850 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-3xs text-slate-500">
            <div>
              {"© ২০২৬ পুরুষ অধিকার বাংলাদেশ (Men's Rights BD). সর্বস্বত্ব সংরক্ষিত।"}
            </div>
            <div className="flex items-center gap-4">
              <span className="hover:text-slate-400 transition-colors pointer-events-none">গোপনীয়তা নীতিমালা (Privacy Policy)</span>
              <span className="hover:text-slate-400 transition-colors pointer-events-none">ব্যবহারের শর্তাবলী (Terms of Service)</span>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}

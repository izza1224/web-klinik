"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Phone, MapPin, Clock, ShieldCheck, Building2,
  Home as HomeIcon, Award, CheckCircle2, ExternalLink,
  Menu, X, Sparkles, Star, ChevronRight, Activity, ArrowRight,
  FileCheck, ZoomIn, BadgeCheck, Stethoscope
} from "lucide-react";
import TestimonialMarquee from "@/components/ui/testimonial-marquee";
import HoverFooter from "@/components/ui/hover-footer";
import {
  fetchSiteSettings,
  fetchAboutData,
  fetchServices,
  fetchCertificates,
  fetchTestimonials,
  trackVisit,
  trackWaClick,
  trackMapClick,
  trackServiceClick,
} from "@/lib/cms-service";
import {
  defaultSettings,
  defaultAbout,
  defaultServices,
  defaultCertificates,
  defaultTestimonials,
  SiteSettings,
  AboutData,
  ServiceItem,
  CertificateItem,
  TestimonialItem,
  getMapEmbedUrl,
  getMapDirectLink,
} from "@/lib/default-data";

/* ---- Animated Counter Hook (smooth 0 -> target) ---- */
function useCountUp(target: number, duration = 1800) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);

    const timer = setTimeout(() => {
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          setStarted(true);
        }
      }
    }, 300);

    return () => {
      obs.disconnect();
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!started) return;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };
    requestAnimationFrame(step);
  }, [started, target, duration]);

  return { count, ref };
}

const NAV_LINKS = [
  { href: "#beranda", label: "Beranda" },
  { href: "#layanan", label: "Layanan" },
  { href: "#tentang", label: "Tentang Kami" },
  { href: "#galeri", label: "Testimoni" },
  { href: "#lokasi", label: "Lokasi" },
];

export default function PageHome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("beranda");
  const [lightbox, setLightbox] = useState<string | null>(null);

  // Dynamic CMS States with fallback
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [about, setAbout] = useState<AboutData>(defaultAbout);
  const [services, setServices] = useState<ServiceItem[]>(defaultServices);
  const [certs, setCerts] = useState<CertificateItem[]>(defaultCertificates);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(defaultTestimonials);

  useEffect(() => {
    let isMounted = true;
    async function loadCms() {
      try {
        const [s, a, srv, crt, tst] = await Promise.all([
          fetchSiteSettings(),
          fetchAboutData(),
          fetchServices(),
          fetchCertificates(),
          fetchTestimonials(),
        ]);
        if (isMounted) {
          if (s) setSettings(s);
          if (a) setAbout(a);
          if (srv && srv.length > 0) setServices(srv);
          if (crt && crt.length > 0) setCerts(crt);
          if (tst && tst.length > 0) {
            if (tst.length < defaultTestimonials.length) {
              const existingNames = new Set(tst.map((item) => item.name.toLowerCase()));
              const additions = defaultTestimonials.filter(
                (item) => !existingNames.has(item.name.toLowerCase())
              );
              setTestimonials([...tst, ...additions]);
            } else {
              setTestimonials(tst);
            }
          }
        }
      } catch (err) {
        console.warn("Using default CMS fallback data:", err);
      }
    }
    loadCms();
    trackVisit();
    return () => {
      isMounted = false;
    };
  }, []);

  const cleanWa = (settings.whatsapp || "6281234567890").replace(/\D/g, "");
  const waLink = (msg: string) =>
    `https://wa.me/${cleanWa}?text=${encodeURIComponent(msg)}`;

  const targetPatients = Number(about.patientCount) || 500;
  const targetYears = Number(about.experienceYears) || 4;
  const statPatients = useCountUp(targetPatients, 2000);
  const statYears = useCountUp(targetYears, 1600);

  // Akumulasi Rating Otomatis Realtime seperti Shopee
  const totalReviews = testimonials.length;
  const avgRating =
    totalReviews > 0
      ? testimonials.reduce((acc, curr) => acc + (Number(curr.rating) || 5), 0) /
        totalReviews
      : 5.0;
  const formattedRating = (Math.round(avgRating * 10) / 10).toFixed(1);

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["beranda", "layanan", "tentang", "galeri", "lokasi"];
      for (const id of [...sections].reverse()) {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 120) {
          setActiveNav(id);
          break;
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-800 antialiased selection:bg-teal-500 selection:text-white">

      {/* ============================================================
          NAVBAR — SATU DESAIN KONSISTEN & ELEGAN
          ============================================================ */}
      <header className="fixed top-3 sm:top-4 left-0 right-0 z-50 flex justify-center px-3 sm:px-4 pointer-events-none">
        <nav className="pointer-events-auto w-full max-w-6xl bg-slate-900/85 hover:bg-slate-900/95 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl shadow-black/30 px-3 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between transition-all duration-300">
          
          {/* Logo Brand */}
          <a href="#beranda" className="flex items-center gap-2 sm:gap-3 shrink-0 group">
            <img
              src="/logo.png"
              alt={`${settings.clinicName} Logo`}
              width={40}
              height={40}
              className="w-8 h-8 sm:w-10 sm:h-10 object-contain drop-shadow-md group-hover:scale-105 transition-transform shrink-0"
            />
            <div className="leading-tight min-w-0">
              <span className="block font-extrabold text-[15px] sm:text-[17px] text-white tracking-tight truncate">{settings.clinicName}</span>
              <span className="block text-[8px] sm:text-[10px] font-semibold text-teal-300 uppercase tracking-wider sm:tracking-widest truncate">Medis &amp; Home Care</span>
            </div>
          </a>

          {/* Nav Links Desktop */}
          <div className="hidden md:flex items-center bg-white/5 border border-white/10 rounded-full px-2 py-1 gap-1 shadow-inner">
            {NAV_LINKS.map(({ href, label }) => {
              const isActive = activeNav === href.replace("#", "");
              return (
                <a key={href} href={href}
                  className={`px-4 py-1.5 text-[13px] font-semibold rounded-full transition-all duration-200 ${
                    isActive
                      ? "bg-white/20 text-white shadow-sm"
                      : "text-slate-300 hover:text-white hover:bg-white/10"
                  }`}>
                  {label}
                </a>
              );
            })}
          </div>

          {/* Action Button: WhatsApp */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <a href={waLink("Halo, saya ingin konsultasi layanan klinik.")}
              onClick={() => trackWaClick()}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 sm:gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-semibold text-xs sm:text-sm px-3 sm:px-5 py-2 sm:py-2.5 rounded-full shadow-md sm:shadow-lg shadow-emerald-500/25 transition-all hover:-translate-y-0.5 whitespace-nowrap">
              <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current flex-shrink-0" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              <span>
                <span className="sm:hidden">Chat WA</span>
                <span className="hidden sm:inline">Chat WhatsApp</span>
              </span>
            </a>

            {/* Mobile Hamburger Button */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-1.5 sm:p-2 text-white hover:bg-white/10 rounded-xl">
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Dropdown */}
      {menuOpen && (
        <div className="fixed top-20 left-4 right-4 z-40 bg-slate-900/95 backdrop-blur-2xl rounded-2xl border border-white/15 shadow-2xl p-4 text-white">
          {NAV_LINKS.map(({ href, label }) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between px-4 py-3 text-slate-200 font-semibold rounded-xl hover:bg-white/10 hover:text-white transition-colors">
              {label} <ChevronRight className="w-4 h-4 text-slate-400" />
            </a>
          ))}
          <div className="pt-3 border-t border-white/10 mt-2">
            <a href={waLink("Halo, saya ingin konsultasi layanan klinik.")} onClick={() => trackWaClick()} target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-emerald-500/30">
              <Phone className="w-4 h-4" /> Chat WhatsApp
            </a>
          </div>
        </div>
      )}

      {/* ============================================================
          HERO SECTION — 1 LAYAR FULL (Responsif Mobile & Desktop)
          ============================================================ */}
      <section id="beranda" className="relative min-h-[100svh] sm:h-screen sm:min-h-[640px] flex flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1920&q=85"
            alt="Hero Background"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-slate-950/50 sm:bg-slate-950/45" />
          <div className="absolute inset-0 bg-gradient-to-b from-blue-950/70 via-transparent to-slate-950/90 sm:from-blue-950/65 sm:to-slate-950/85" />
        </div>

        <div className="h-20 sm:h-24 shrink-0" />

        <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 text-center flex flex-col items-center justify-center my-auto py-4 sm:py-0">
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/15 border border-white/25 backdrop-blur-md text-[11px] sm:text-sm font-medium text-cyan-200 mb-5 sm:mb-6 shadow-md drop-shadow-sm max-w-full">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="truncate">Aktif 7 Hari • Home Care &amp; Klinik</span>
          </div>

          <h1 className="text-[34px] sm:text-6xl lg:text-[70px] font-black tracking-tight leading-[1.15] sm:leading-[1.12] mb-4 sm:mb-6 max-w-4xl drop-shadow-[0_4px_16px_rgba(0,0,0,0.7)]">
            <span className="block text-white">Layanan Medis</span>
            <span className="block bg-gradient-to-r from-teal-300 via-cyan-200 to-blue-200 bg-clip-text text-transparent">
              Profesional &amp; Terpercaya
            </span>
          </h1>

          <p className="text-sm sm:text-lg lg:text-xl text-slate-100 max-w-xs sm:max-w-2xl mx-auto mb-7 sm:mb-10 leading-relaxed font-normal drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            Perawat bersertifikat siap melakukan home care langsung ke rumah Anda maupun tindakan di klinik — steril, aman, nyaman, dan penuh empati.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full max-w-[290px] sm:max-w-none sm:w-auto">
            <a href={waLink("Halo, saya ingin menjadwalkan home care / kunjungan klinik.")}
              onClick={() => trackWaClick()}
              target="_blank" rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 sm:gap-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold px-6 sm:px-8 py-3.5 sm:py-4 rounded-full text-sm sm:text-base shadow-xl shadow-emerald-600/40 transition-all duration-200 hover:-translate-y-1 hover:shadow-emerald-600/60">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 fill-current flex-shrink-0" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              <span>Jadwalkan Sekarang (WA)</span>
            </a>
            <a href="#layanan"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 text-white font-semibold px-6 sm:px-8 py-3 sm:py-4 rounded-full text-sm sm:text-base backdrop-blur-md transition-all duration-200 hover:-translate-y-1 shadow-lg">
              <span>Lihat Layanan</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="pb-6 sm:pb-8 relative z-10 flex flex-col items-center justify-center text-white/75 text-[10px] sm:text-xs shrink-0">
          <span className="tracking-widest uppercase font-medium mb-1.5 drop-shadow">Scroll ke bawah</span>
          <div className="w-5 h-7 sm:h-8 border-2 border-white/50 rounded-full flex items-start justify-center p-1 shadow-md">
            <div className="w-1 h-1.5 sm:w-1.5 sm:h-2 bg-white rounded-full animate-bounce" />
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION STATISTIK & RATING
          ============================================================ */}
      <section className="relative z-20 py-12 bg-white border-b border-slate-100 overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-b from-slate-50 to-blue-50/40 border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-slate-200 items-center">
              
              {/* Stat 1: Pasien Dilayani (Diatur dari Admin) */}
              <div ref={statPatients.ref} className="flex flex-col items-center justify-center text-center px-4">
                <span className="text-3xl sm:text-4xl font-black text-blue-950 tabular-nums tracking-tight">
                  {statPatients.count > 0 ? statPatients.count : targetPatients}+
                </span>
                <span className="text-sm font-bold text-slate-800 mt-1">Pasien Dilayani</span>
                <span className="text-xs text-slate-500 mt-0.5">Tindakan Medis di Rumah &amp; Klinik</span>
              </div>

              {/* Stat 2: Rating Kepuasan (Akumulasi Otomatis dari Testimoni seperti Shopee) */}
              <div className="flex flex-col items-center justify-center text-center px-4">
                <div className="flex items-center justify-center gap-1 mb-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-5 h-5 drop-shadow-sm ${
                        s <= Math.round(avgRating)
                          ? "fill-amber-400 text-amber-400"
                          : "fill-slate-200 text-slate-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-slate-800">
                  {formattedRating} / 5.0 Rating Kepuasan
                </span>
                <span className="text-xs text-slate-500 mt-0.5">
                  Dari {totalReviews} Ulasan Pasien &amp; Keluarga
                </span>
              </div>

              {/* Stat 3: Pengalaman (Diatur dari Admin) */}
              <div ref={statYears.ref} className="flex flex-col items-center justify-center text-center px-4">
                <span className="text-3xl sm:text-4xl font-black text-blue-950 tabular-nums tracking-tight">
                  {statYears.count > 0 ? statYears.count : targetYears}+ Tahun
                </span>
                <span className="text-sm font-bold text-slate-800 mt-1">Pengalaman Medis</span>
                <span className="text-xs text-slate-500 mt-0.5">{about.legalBadge || "STR & SIPP Resmi Terdaftar"}</span>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          3 KEUNGGULAN SECTION
          ============================================================ */}
      <section className="relative z-20 py-16 bg-slate-50 border-b border-slate-200/80 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="inline-block bg-blue-100 text-blue-700 font-semibold text-xs uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-2">
              Keunggulan Layanan
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Mengapa Memilih {settings.clinicName}?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 group">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-sm">
                <HomeIcon className="w-7 h-7" />
              </div>
              <div className="inline-block px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
                Tersedia 7 Hari
              </div>
              <h3 className="text-slate-900 font-bold text-lg mb-2">Perawat ke Rumah</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Tindakan medis nyaman tanpa perlu antre atau keluar rumah. Perawat datang tepat waktu dengan peralatan steril lengkap sesuai SOP.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 group">
              <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-teal-600 group-hover:text-white transition-all duration-300 shadow-sm">
                <Building2 className="w-7 h-7" />
              </div>
              <div className="inline-block px-2.5 py-1 rounded-md bg-teal-50 text-teal-700 text-xs font-bold uppercase tracking-wider mb-3">
                Fasilitas Higienis
              </div>
              <h3 className="text-slate-900 font-bold text-lg mb-2">Kunjungan Klinik</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Fasilitas klinik bersih, nyaman, dan higienis dengan peralatan modern standar rumah sakit untuk tindakan cepat dan aman.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 group">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-sm">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div className="inline-block px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-3">
                Terdaftar Resmi
              </div>
              <h3 className="text-slate-900 font-bold text-lg mb-2">Tenaga Bersertifikat</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Semua tindakan ditangani perawat profesional dengan STR dan SIPP aktif dari Kemenkes RI, bersertifikat wound care modern.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          LAYANAN (Dynamic from Firebase / Default)
          ============================================================ */}
      <section id="layanan" className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block bg-teal-100 text-teal-700 font-semibold text-xs uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-3">Pilihan Layanan</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Layanan Medis Lengkap &amp; Terpercaya</h2>
            <p className="text-slate-500 mt-3 text-base">Setiap tindakan mengikuti SOP ketat demi keselamatan dan kenyamanan pasien.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.map((s, i) => (
              <div key={s.id || i} className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 flex flex-col group">
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={s.image}
                    alt={s.title}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=600&q=75";
                    }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                  <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-blue-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-blue-100">{s.badge}</span>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">{s.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed flex-1 mb-4">{s.desc}</p>
                  <a href={waLink(`Halo, saya ingin tanya info dan biaya untuk layanan ${s.title}.`)} onClick={() => trackServiceClick(s.title)} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl text-sm font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-500 hover:text-white border border-emerald-200 transition-all">
                    <Phone className="w-3.5 h-3.5" /> Tanya via WA
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          TENTANG KAMI: PROFIL TENAGA MEDIS & LEGALITAS TERPISAH
          ============================================================ */}
      <section id="tentang" className="py-24 bg-slate-50 border-t border-slate-200/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* BAGIAN 1: PROFIL TENAGA MEDIS (PERAWAT) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Kolom Kiri: Foto Perawat & Badges Visual (5 cols) */}
            <div className="lg:col-span-5 relative flex justify-center pb-12 sm:pb-14 lg:pb-8">
              <div className="relative w-full max-w-md">
                {/* Decorative Aura Glow */}
                <div className="absolute -inset-4 bg-gradient-to-tr from-teal-500/20 via-blue-500/15 to-transparent rounded-[2.5rem] filter blur-2xl -z-10" />

                {/* Frame Foto Utama */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-100">
                  <img
                    src={about.nursePhoto}
                    alt={`${about.nurseName} - ${about.nurseRole}`}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=800&q=80";
                    }}
                    className="w-full h-[490px] object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />

                  {/* Keterangan Nama di Foto */}
                  <div className="absolute bottom-6 left-5 right-5 text-white z-10 max-w-[75%] sm:max-w-[70%]">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/90 text-white text-xs font-bold backdrop-blur-md mb-2 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                      Siap Pelayanan Home Care &amp; Klinik
                    </div>
                    <p className="font-extrabold text-xl tracking-tight leading-tight">{about.nurseName}</p>
                    <p className="text-xs text-slate-200 mt-1 leading-snug">{about.nurseRole}</p>
                  </div>
                </div>

                {/* Floating Badge 1 - Pengalaman */}
                <div className="absolute -top-3 -left-3 sm:-left-5 bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-xl border border-slate-100 hidden sm:flex items-center gap-3 z-20">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-900">{about.experienceYears}+ Tahun</p>
                    <p className="text-[11px] text-slate-500">Pengalaman Medis</p>
                  </div>
                </div>

                {/* Floating Badge 2 - Legalitas Terdaftar: Diturunkan lebih ke bawah agar teks perawat terbaca jelas */}
                <div className="absolute -bottom-12 sm:-bottom-14 -right-2 sm:-right-6 bg-white/95 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 shadow-2xl border border-slate-100 flex items-center gap-3 z-20">
                  <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center flex-shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] text-teal-700 font-bold uppercase tracking-wider">Legalitas Resmi</p>
                    <p className="font-extrabold text-slate-900 text-xs sm:text-sm whitespace-nowrap">{about.legalBadge}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Kolom Kanan: Narasi Profil & Kualifikasi (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 bg-blue-100/80 text-blue-800 font-semibold text-xs uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-3.5 w-fit border border-blue-200/60">
                <Stethoscope className="w-3.5 h-3.5 text-blue-600" />
                Tentang Tenaga Medis
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight leading-tight whitespace-pre-line">
                {about.headline}
              </h2>
              <p className="text-slate-600 leading-relaxed mb-6 text-sm sm:text-base whitespace-pre-line">
                {about.bio}
              </p>

              {/* 4 Pilar Kualifikasi */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {about.checklist.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-sm hover:border-teal-300 transition-colors">
                    <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-slate-900">{item.title}</p>
                      <p className="text-[11px] text-slate-500 leading-snug mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quote Filosofi Pelayanan */}
              <blockquote className="border-l-4 border-teal-500 pl-4 py-2.5 bg-gradient-to-r from-teal-50 to-blue-50/40 rounded-r-2xl text-slate-700 italic text-sm leading-relaxed mb-6">
                &ldquo;{about.quote}&rdquo;
              </blockquote>

              {/* Tombol Konsultasi Langsung */}
              <div>
                <a href={waLink(`Halo ${about.nurseName}, saya ingin konsultasi mengenai kondisi pasien dan layanan home care.`)}
                  onClick={() => trackWaClick()}
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-semibold px-6 py-3.5 rounded-full text-sm shadow-lg shadow-teal-700/20 hover:-translate-y-0.5 transition-all">
                  <Phone className="w-4 h-4" />
                  <span>Konsultasi Langsung dengan Perawat (WA)</span>
                </a>
              </div>
            </div>
          </div>

          {/* ============================================================
              BAGIAN 2: SECTION TERPISAH LEGALITAS & SERTIFIKASI RESMI
              ============================================================ */}
          <div className="mt-24 pt-16 border-t border-slate-200">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="inline-flex items-center gap-1.5 bg-teal-100 text-teal-800 font-semibold text-xs uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-3 border border-teal-200">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                Legalitas &amp; Akreditasi Resmi
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Sertifikasi Profesi &amp; Izin Praktik Resmi
              </h3>
              <p className="text-slate-500 mt-2.5 text-sm sm:text-base leading-relaxed">
                Keamanan dan kenyamanan Anda adalah prioritas utama. Seluruh tindakan keperawatan diselenggarakan di bawah izin resmi dinas kesehatan dan registrasi sah Kementerian Kesehatan RI.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {certs.map((c, i) => (
                <div
                  key={c.id || i}
                  onClick={() => setLightbox(c.img)}
                  className="group relative bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 flex flex-col cursor-pointer"
                >
                  {/* Top Bar Status */}
                  <div className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-slate-100 bg-slate-50/70">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold text-xs">
                      <BadgeCheck className="w-4 h-4 text-emerald-500" />
                      {c.validity}
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-600 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      {c.badge}
                    </span>
                  </div>

                  {/* Visual Preview Dokumen */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                    <img
                      src={c.img}
                      alt={c.title}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1589330694653-dad6bc0140fa?w=1000&q=85";
                      }}
                      className="w-full h-full object-cover object-center group-hover:scale-105 group-hover:opacity-90 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-blue-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-4 text-white">
                      <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30 shadow-lg">
                        <ZoomIn className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-semibold drop-shadow">Klik untuk Memperbesar</span>
                    </div>
                  </div>

                  {/* Keterangan Sertifikat */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-bold text-teal-600 uppercase tracking-wider mb-1">{c.category}</p>
                      <h4 className="font-bold text-slate-900 text-base mb-1.5 group-hover:text-blue-700 transition-colors">
                        {c.title}
                      </h4>
                      <p className="text-xs font-semibold text-slate-700 mb-2">{c.issuer}</p>
                      <p className="text-xs text-slate-500 leading-relaxed mb-4">{c.desc}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="font-mono text-[11px] text-slate-400 font-medium truncate max-w-[180px]">{c.noReg}</span>
                      <span className="font-bold text-blue-600 group-hover:underline inline-flex items-center gap-1">
                        Lihat Dokumen <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* ============================================================
          TESTIMONI (Dynamic from Firebase / Default)
          ============================================================ */}
      <section id="galeri" className="py-24 bg-white overflow-hidden border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-10">
          <span className="inline-flex items-center gap-1.5 bg-teal-100 text-teal-700 font-semibold text-xs uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Ulasan Pasien
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Kepercayaan Pasien adalah Kebanggaan Kami</h2>
          <p className="text-slate-500 mt-2 max-w-xl mx-auto text-sm sm:text-base">Ulasan nyata dari keluarga dan pasien yang telah mempercayakan layanan kesehatan kepada kami.</p>
        </div>
        <TestimonialMarquee items={testimonials} />
      </section>

      {/* ============================================================
          LOKASI & JAM OPERASIONAL
          ============================================================ */}
      <section id="lokasi" className="py-24 bg-slate-50 border-t border-slate-200/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div>
                <span className="inline-block bg-blue-50 text-blue-700 font-semibold text-xs uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-3">Lokasi &amp; Jam Buka</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Kunjungi Klinik Kami atau Jadwalkan Home Care</h2>
              </div>
              <div className="space-y-5">
                {[
                  {
                    icon: <MapPin className="w-5 h-5"/>,
                    color: "bg-blue-50 text-blue-600 border-blue-100",
                    title: "Alamat Lengkap",
                    content: settings.address || "Jl. Kesehatan No. 123, Kel. Sejahtera, Kec. Makmur, Kota Sehat 12345"
                  },
                  {
                    icon: <Clock className="w-5 h-5"/>,
                    color: "bg-teal-50 text-teal-600 border-teal-100",
                    title: "Jam Pelayanan",
                    content: `Klinik: ${settings.openingHours?.weekdays || "Senin–Sabtu 08.00–20.00 WIB"}\nWeekend: ${settings.openingHours?.weekends || "08.00–18.00 WIB"}\nHome Care: ${settings.openingHours?.homeCare || "Siaga 24 Jam (Reservasi WA)"}`
                  },
                  {
                    icon: <Phone className="w-5 h-5"/>,
                    color: "bg-indigo-50 text-indigo-600 border-indigo-100",
                    title: "WhatsApp & Konsultasi",
                    content: settings.whatsapp || "+62 812-3456-7890"
                  },
                ].map(({icon, color, title, content}) => (
                  <div key={title} className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl flex-shrink-0 border ${color}`}>{icon}</div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm mb-0.5">{title}</h4>
                      <p className="text-slate-600 text-sm whitespace-pre-line leading-relaxed">{content}</p>
                    </div>
                  </div>
                ))}
              </div>
              <a href={getMapDirectLink(settings.mapsUrl, settings.address)} onClick={() => trackMapClick()} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-6 py-3 rounded-full transition-all hover:-translate-y-0.5 shadow-md">
                Buka Petunjuk Arah di Maps <ExternalLink className="w-4 h-4" />
              </a>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-xl border border-slate-200 h-[400px]">
              <iframe title="Lokasi Klinik"
                src={getMapEmbedUrl(settings.mapsUrl, settings.mapsEmbed, settings.address)}
                className="w-full h-full border-0" loading="lazy"
                referrerPolicy="no-referrer-when-downgrade" />
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          FOOTER (Dynamic with Settings & Animated KUDUS text)
          ============================================================ */}
      <HoverFooter settings={settings} />

      {/* Floating WA */}
      <a href={waLink("Halo Homecareku, saya ingin konsultasi layanan.")} onClick={() => trackWaClick()} target="_blank" rel="noopener noreferrer"
        aria-label="Chat WhatsApp"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 group inline-flex items-center gap-2 sm:gap-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm p-3.5 sm:px-5 sm:py-3.5 rounded-full shadow-2xl shadow-emerald-500/40 hover:scale-105 transition-all">
        <svg className="w-5 h-5 fill-current flex-shrink-0" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
        <span className="hidden sm:inline">Chat WA</span>
        <span className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse" />
      </a>

      {/* Lightbox Modal Pratinjau Dokumen */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
        >
          <div
            className="relative max-w-4xl w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-slate-950 text-white">
              <span className="text-sm font-semibold flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-teal-400" />
                Pratinjau Dokumen &amp; Legalitas Resmi
              </span>
              <button
                onClick={() => setLightbox(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 bg-black/50 flex items-center justify-center">
              <img
                src={lightbox}
                alt="Dokumen Legalitas"
                className="w-full max-h-[75vh] object-contain rounded-xl"
              />
            </div>
            <div className="px-6 py-3 bg-slate-950 text-center text-xs text-slate-400 border-t border-white/5">
              Dokumen tersimpan dan terverifikasi secara sah dalam database kepegawaian {settings.clinicName}.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

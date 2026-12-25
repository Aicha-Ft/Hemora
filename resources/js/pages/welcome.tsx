import { Head, Link } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useInView } from 'framer-motion';
import {
    HeartPulse, Search, Bell, ArrowRight, ShieldCheck,
    MapPin, Users, CheckCircle2, Menu, X, Activity,
    UserPlus, Send, UserCheck, Mail, Phone, Clock, AlertCircle,
    MessageSquare, Facebook, Instagram, Twitter, Linkedin, Loader2,
    PlayCircle
} from 'lucide-react';

const C = {
    blood: '#D32F2F',
    hope: '#388E3C',
    trust: '#0097A7',
    white: '#FFFFFF',
    bg: '#F5F5F5',
    text: '#212121',
    success: '#81C784',
    warning: '#FFA726',
    error: '#EF5350',
};

// ─── UTILITAIRE : COMPTEUR ANIMÉ ───
const AnimatedCounter = ({ value, suffix = "" }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (!inView) return;
        let start = 0;
        const end = parseInt(value.replace(/\D/g, '')) || 0;
        if (start === end) return;
        let totalDuration = 1500;
        let incrementTime = (totalDuration / end) * 1000;
        let timer = setInterval(() => {
            start += 1;
            setCount(start);
            if (start === end) clearInterval(timer);
        }, incrementTime);
        return () => clearInterval(timer);
    }, [inView, value]);

    return <span ref={ref}>{count}{suffix}</span>;
};

// ─── LOGO ───
const Logo = ({ dark = false, className = "h-10 md:h-12" }) => (
    <a href="/" className="group flex items-center">
        <img
            src="/images/logo.png"
            alt="Hemora Logo"
            className={`${className} w-auto object-contain transition group-hover:scale-105`}
        />
    </a>
);

// ─── NAVBAR (avec Scroll fluide) ───
const NavBar = () => {
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const scrollTo = (e, id) => {
        e.preventDefault();
        setOpen(false);
        const element = document.querySelector(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const links = [
        { href: '#accueil', label: 'Accueil' },
        { href: '#mission', label: 'Mission' },
        { href: '#fonctionnement', label: 'Fonctionnement' },
        { href: '#contact', label: 'Contact' },
    ];

    return (
        <header
            className="fixed top-0 w-full z-50 transition-all duration-300"
            style={{
                background: scrolled ? 'rgba(15, 10, 13, 0.95)' : 'transparent',
                backdropFilter: scrolled ? 'blur(12px)' : 'none',
                borderBottom: scrolled ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent',
            }}
        >
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
                <Logo />
                <nav className="hidden items-center gap-6 md:flex">
                    {links.map((l) => (
                        <a key={l.href} href={l.href} onClick={(e) => scrollTo(e, l.href)} className="text-sm font-medium text-white/80 transition hover:text-white relative group">
                            {l.label}
                            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-white transition-all duration-300 group-hover:w-full" />
                        </a>
                    ))}
                </nav>
                <div className="hidden items-center gap-4 md:flex">
                    <Link href="/login" className="text-sm font-semibold text-white/90 transition hover:text-white">
                        Connexion
                    </Link>
                    <Link href="/register">
                        <motion.span
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold text-white shadow-lg transition relative overflow-hidden group"
                            style={{ background: `linear-gradient(135deg, ${C.blood}, #B71C1C)` }}
                        >
                            <span className="relative z-10">Rejoindre Hemora</span>
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                        </motion.span>
                    </Link>
                </div>
                <button onClick={() => setOpen(!open)} className="rounded-lg p-2 text-white md:hidden">
                    {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
            </div>
            
            <AnimatePresence>
                {open && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-white/10 bg-[#0F0A0D] md:hidden">
                        <nav className="flex flex-col gap-1 px-6 py-4">
                            {links.map((l) => (
                                <a key={l.href} href={l.href} onClick={(e) => scrollTo(e, l.href)} className="rounded-lg px-4 py-3 text-sm font-medium text-white">
                                    {l.label}
                                </a>
                            ))}
                            <Link href="/register" className="mt-2 rounded-lg bg-[#D32F2F] px-4 py-3 text-center text-sm font-semibold text-white">
                                Rejoindre Hemora
                            </Link>
                        </nav>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};

// ─── HERO SECTION (Avec Parallaxe et Animations) ───
const HeroSection = () => {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
    
    // Effet de parallaxe au scroll
    const yBg = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
    const opacityBg = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

    // Effet de souris
    const [mouse, setMouse] = useState({ x: 0, y: 0 });
    const handleMouseMove = (e) => {
        const { clientX, clientY } = e;
        const { innerWidth, innerHeight } = window;
        setMouse({ x: (clientX / innerWidth - 0.5) * 20, y: (clientY / innerHeight - 0.5) * 20 });
    };

    // Animation du texte (mots qui apparaissent un par un)
    const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.2 } } };
    const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } } };

    return (
        <section id="accueil" ref={ref} onMouseMove={handleMouseMove} className="relative min-h-screen flex items-center pt-20 overflow-hidden bg-[#0F0A0D]">
            
            {/* IMAGE DE FOND AVEC PARALLAXE */}
            <motion.div style={{ y: yBg, opacity: opacityBg }} className="absolute inset-0 z-0">
                <img 
                    src="/images/sang.png" 
                    alt="Fond Hemora" 
                    className="h-full w-full object-cover object-center"
                />
                {/* Dégradé Scrumify */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#0F0A0D] via-[#0F0A0D]/85 to-transparent" />
                <div className="absolute inset-0 bg-[#0F0A0D]/30" />
            </motion.div>

            {/* Lueurs animées avec la souris */}
            <div className="absolute inset-0 z-10 pointer-events-none">
                <motion.div animate={{ x: mouse.x, y: mouse.y }} transition={{ type: 'spring', stiffness: 50 }} className="absolute top-1/3 left-1/4 h-96 w-96 rounded-full blur-[120px] opacity-30" style={{ background: C.blood }} />
                <motion.div animate={{ x: -mouse.x, y: -mouse.y }} transition={{ type: 'spring', stiffness: 50 }} className="absolute bottom-1/3 right-1/4 h-96 w-96 rounded-full blur-[120px] opacity-20" style={{ background: C.trust }} />
            </div>

            <div className="relative z-20 mx-auto w-full max-w-7xl px-6 py-20 lg:px-8">
                <div className="max-w-3xl">
                    <motion.h1 
                        variants={container} initial="hidden" animate="show"
                        className="text-5xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl lg:text-7xl"
                    >
                        <motion.span variants={item} className="block">Un lien,</motion.span>
                        <motion.span variants={item} className="mt-2 block" style={{ color: C.blood }}>une vie,</motion.span>
                        <motion.span variants={item} className="mt-2 block text-[#81C784]">un espoir.</motion.span>
                    </motion.h1>
                    
                    <motion.p 
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.8 }}
                        className="mt-8 max-w-xl text-lg leading-8 text-white/80 sm:text-xl"
                    >
                        Hemora connecte intelligemment les personnes qui ont besoin de sang
                        avec des donneurs volontaires compatibles. Une technologie au service
                        de la vie, partout, à tout moment.
                    </motion.p>

                    <motion.div 
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8 }}
                        className="mt-10 flex flex-wrap items-center gap-4"
                    >
                        <Link href="/register">
                            <motion.span
                                whileHover={{ scale: 1.05, y: -2 }}
                                whileTap={{ scale: 0.95 }}
                                className="group inline-flex items-center gap-2 rounded-full px-8 py-4 font-bold text-white shadow-xl transition relative overflow-hidden"
                                style={{ background: `linear-gradient(135deg, ${C.blood}, #B71C1C)`, boxShadow: `0 10px 30px -5px ${C.blood}` }}
                            >
                                <span className="relative z-10 flex items-center gap-2">
                                    Rejoindre la communauté
                                    <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
                                </span>
                                {/* Effet de brillance au survol */}
                                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer" />
                            </motion.span>
                        </Link>
                        <a href="#fonctionnement" onClick={(e) => { e.preventDefault(); document.querySelector('#fonctionnement').scrollIntoView({ behavior: 'smooth' }); }} className="inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/5 px-8 py-4 font-semibold text-white backdrop-blur-sm transition hover:bg-white/10 hover:scale-105">
                            <PlayCircle className="h-5 w-5" />
                            Découvrir Hemora
                        </a>
                    </motion.div>

                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 0.8 }}
                        className="mt-16 flex flex-wrap gap-8 border-t border-white/20 pt-8"
                    >
                        {[
                            { value: '24', suffix: '/7', label: 'Disponibilité', icon: Clock, color: C.warning },
                            { value: '2', suffix: 'h', label: 'Mise en relation', icon: Activity, color: C.success },
                            { value: '100', suffix: '%', label: 'Gratuit', icon: HeartPulse, color: C.blood },
                        ].map((s) => (
                            <div key={s.label} className="flex items-center gap-4">
                                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 border border-white/20 backdrop-blur-md" style={{ color: s.color }}>
                                    <s.icon className="h-6 w-6" />
                                </span>
                                <div>
                                    <p className="text-2xl font-extrabold text-white">
                                        <AnimatedCounter value={s.value} suffix={s.suffix} />
                                    </p>
                                    <p className="text-sm font-medium text-white/60">{s.label}</p>
                                </div>
                            </div>
                        ))}
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

// ─── BADGE ───
const Badge = ({ children, color = C.blood, variant = 'light' }) => {
    const isDark = variant === 'dark';
    return (
        <span className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider" style={{ borderColor: `${color}${isDark ? '66' : '33'}`, background: `${color}${isDark ? '22' : '11'}`, color: isDark ? '#fff' : color }}>
            <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" style={{ background: color }} /><span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: color }} /></span>
            {children}
        </span>
    );
};

// ─── MISSION SECTION (Avec effet 3D au survol) ───
const MissionSection = () => {
    const features = [
        { icon: Search, title: 'Recherche ciblée', description: 'Identifiez facilement les donneurs selon les critères de compatibilité sanguine et leur localisation géographique.', color: C.trust },
        { icon: Activity, title: 'Matching intelligent', description: 'Un algorithme assiste la mise en relation en classant les donneurs selon la compatibilité médicale validée.', color: C.blood },
        { icon: Bell, title: 'Notifications ciblées', description: 'Diffusez vos besoins auprès des donneurs susceptibles de répondre, au bon moment et au bon endroit.', color: C.hope },
    ];

    return (
        <section id="mission" className="relative py-24 lg:py-32" style={{ background: C.white }}>
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} className="mx-auto max-w-3xl text-center">
                    <Badge>Notre mission</Badge>
                    <h2 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl" style={{ color: C.text }}>
                        Rendre le don de sang
                        <span style={{ color: C.blood }}> simple et accessible.</span>
                    </h2>
                    <p className="mt-6 text-lg leading-8" style={{ color: '#555' }}>
                        Face aux besoins en sang, chaque minute compte. Hemora propose
                        un espace centralisé pour faciliter les demandes, identifier les
                        donneurs compatibles et améliorer la communication.
                    </p>
                </motion.div>
                
                <div className="mt-16 grid gap-6 md:grid-cols-3 perspective-1000">
                    {features.map(({ icon: Icon, title, description, color }, i) => (
                        <motion.div
                            key={title}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ delay: i * 0.1 }}
                            whileHover={{ y: -10, rotateX: 5, rotateY: 5, scale: 1.02 }}
                            className="group relative overflow-hidden rounded-2xl border p-8 transition-all duration-300"
                            style={{ borderColor: C.bg, background: C.white, boxShadow: '0 4px 20px -10px rgba(0,0,0,0.05)' }}
                        >
                            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-0 transition group-hover:opacity-100 blur-2xl" style={{ background: `${color}40` }} />
                            <div className="relative z-10">
                                <motion.span whileHover={{ rotate: -10, scale: 1.1 }} className="flex h-14 w-14 items-center justify-center rounded-2xl transition-all duration-300" style={{ background: `${color}15`, color }}>
                                    <Icon className="h-7 w-7" strokeWidth={1.8} />
                                </motion.span>
                                <h3 className="mt-6 text-xl font-bold" style={{ color: C.text }}>{title}</h3>
                                <p className="mt-3 leading-7" style={{ color: '#555' }}>{description}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

// ─── FONCTIONNEMENT (Avec effet de survol dynamique) ───
const HowItWorksSection = () => {
    const steps = [
        { number: '01', icon: UserPlus, title: 'Créer un compte', description: 'Inscrivez-vous et renseignez les informations de votre profil de donneur ou de demandeur.', color: C.trust },
        { number: '02', icon: Send, title: 'Exprimer un besoin', description: 'Déposez une demande de sang avec le groupe sanguin requis et les informations utiles.', color: C.blood },
        { number: '03', icon: UserCheck, title: 'Trouver un donneur', description: 'La plateforme identifie les donneurs compatibles et disponibles près de chez vous.', color: C.hope },
    ];

    return (
        <section id="fonctionnement" className="relative py-24 lg:py-32" style={{ background: C.bg }}>
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} className="text-center">
                    <Badge color={C.trust}>Simple et accessible</Badge>
                    <h2 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl" style={{ color: C.text }}>
                        Comment fonctionne Hemora ?
                    </h2>
                    <p className="mx-auto mt-5 max-w-xl text-lg" style={{ color: '#555' }}>
                        Trois étapes suffisent pour faciliter la mise en relation.
                    </p>
                </motion.div>
                
                <div className="relative mt-16 grid gap-8 md:grid-cols-3">
                    <div className="absolute left-0 right-0 top-16 hidden h-px md:block" style={{ background: `linear-gradient(to right, transparent, ${C.blood}44, ${C.trust}44, ${C.hope}44, transparent)` }} />
                    {steps.map((step, i) => {
                        const Icon = step.icon;
                        return (
                            <motion.div
                                key={step.number}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-50px" }}
                                transition={{ delay: i * 0.15 }}
                                whileHover={{ y: -8 }}
                                className="relative rounded-2xl border bg-white p-8 shadow-sm transition-all duration-300 hover:shadow-xl hover:border-opacity-50"
                                style={{ borderColor: `${step.color}33` }}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-5xl font-black" style={{ color: `${step.color}22` }}>{step.number}</span>
                                    <motion.span whileHover={{ rotate: 15, scale: 1.1 }} className="flex h-12 w-12 items-center justify-center rounded-full transition-all" style={{ background: `${step.color}15`, color: step.color }}>
                                        <Icon className="h-6 w-6" strokeWidth={1.8} />
                                    </motion.span>
                                </div>
                                <h3 className="mt-5 text-xl font-bold" style={{ color: C.text }}>{step.title}</h3>
                                <p className="mt-3 leading-7" style={{ color: '#555' }}>{step.description}</p>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

// ─── CONTACT ───
const ContactSection = () => {
    const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
    const [status, setStatus] = useState('idle');
    const [errors, setErrors] = useState({});

    const validate = () => {
        const e = {};
        if (!form.name.trim()) e.name = 'Le nom est requis';
        if (!form.email.trim()) e.email = "L'email est requis";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Email invalide';
        if (!form.subject.trim()) e.subject = 'Le sujet est requis';
        if (form.message.trim().length < 10) e.message = 'Message trop court (10 caractères min.)';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setStatus('loading');
        try {
            await new Promise((r) => setTimeout(r, 1200));
            setStatus('success');
            setForm({ name: '', email: '', subject: '', message: '' });
            setTimeout(() => setStatus('idle'), 4000);
        } catch {
            setStatus('error');
        }
    };

    const contactInfo = [
        { icon: Mail, label: 'Email', value: 'supporthemora@gmail.com', href: 'mailto:supporthemora@gmail.com', color: C.blood },
        { icon: Phone, label: 'Téléphone', value: '+216 71 345 789', href: 'tel:+216 71 345 789', color: C.trust },
        { icon: MapPin, label: 'Adresse', value: 'Avenue Habib Bourguiba, Tunis', href: 'https://maps.google.com', color: C.hope },
        { icon: Clock, label: 'Disponibilité', value: '24h/24 — 7j/7', color: C.warning },
    ];

    const socials = [
        { icon: Facebook, href: '#', color: C.trust },
        { icon: Instagram, href: '#', color: C.blood },
        { icon: Twitter, href: '#', color: C.trust },
        { icon: Linkedin, href: '#', color: C.hope },
    ];

    const Field = ({ label, value, onChange, error, type = 'text', placeholder }) => (
        <div>
            <label className="mb-2 block text-sm font-semibold" style={{ color: C.text }}>{label}</label>
            <input
                type={type}
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)}
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all duration-300 focus:ring-2"
                style={{ borderColor: error ? C.error : C.bg, background: C.bg, color: C.text, '--tw-ring-color': C.blood }}
            />
            {error && (
                <p className="mt-1.5 flex items-center gap-1 text-xs" style={{ color: C.error }}>
                    <AlertCircle className="h-3 w-3" /> {error}
                </p>
            )}
        </div>
    );

    return (
        <section id="contact" className="relative py-24 lg:py-32" style={{ background: C.white }}>
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mx-auto max-w-3xl text-center">
                    <span className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider" style={{ borderColor: `${C.hope}33`, background: `${C.hope}11`, color: C.hope }}>
                        <MessageSquare className="h-3.5 w-3.5" />
                        Contact
                    </span>
                    <h2 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl" style={{ color: C.text }}>
                        Parlons de votre
                        <span style={{ color: C.blood }}> engagement.</span>
                    </h2>
                    <p className="mt-6 text-lg leading-8" style={{ color: '#555' }}>
                        Une question, une suggestion, un partenariat ? Notre équipe vous
                        répond sous 24h. Chaque message compte.
                    </p>
                </motion.div>

                <div className="mt-16 grid gap-8 lg:grid-cols-5">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="rounded-3xl border bg-white p-8 shadow-lg lg:col-span-3"
                        style={{ borderColor: C.bg }}
                    >
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field label="Nom complet" placeholder="Votre nom" value={form.name} onChange={(v) => setForm({ ...form, name: v })} error={errors.name} />
                                <Field label="Email" type="email" placeholder="vous@exemple.com" value={form.email} onChange={(v) => setForm({ ...form, email: v })} error={errors.email} />
                            </div>
                            <Field label="Sujet" placeholder="Comment pouvons-nous vous aider ?" value={form.subject} onChange={(v) => setForm({ ...form, subject: v })} error={errors.subject} />
                            <div>
                                <label className="mb-2 block text-sm font-semibold" style={{ color: C.text }}>Message</label>
                                <textarea
                                    rows={5}
                                    placeholder="Décrivez votre demande..."
                                    value={form.message}
                                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                                    className="w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none transition-all duration-300 focus:ring-2"
                                    style={{ borderColor: errors.message ? C.error : C.bg, background: C.bg, color: C.text, '--tw-ring-color': C.blood }}
                                />
                                {errors.message && (
                                    <p className="mt-1.5 flex items-center gap-1 text-xs" style={{ color: C.error }}>
                                        <AlertCircle className="h-3 w-3" /> {errors.message}
                                    </p>
                                )}
                            </div>
                            <motion.button
                                type="submit"
                                disabled={status === 'loading' || status === 'success'}
                                whileHover={{ scale: status === 'idle' ? 1.02 : 1, y: status === 'idle' ? -2 : 0 }}
                                whileTap={{ scale: 0.98 }}
                                className="group flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 font-semibold text-white transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-80"
                                style={{
                                    background: status === 'success' ? `linear-gradient(135deg, ${C.hope}, #2E7D32)` : `linear-gradient(135deg, ${C.blood}, #B71C1C)`,
                                    boxShadow: `0 10px 30px -10px ${status === 'success' ? C.hope : C.blood}`,
                                }}
                            >
                                {status === 'loading' && <Loader2 className="h-5 w-5 animate-spin" />}
                                {status === 'success' && <CheckCircle2 className="h-5 w-5" />}
                                {status === 'idle' && <Send className="h-5 w-5 transition group-hover:translate-x-1" />}
                                {status === 'loading' && 'Envoi en cours...'}
                                {status === 'success' && 'Message envoyé !'}
                                {status === 'error' && 'Réessayer'}
                                {status === 'idle' && 'Envoyer le message'}
                            </motion.button>
                            {status === 'success' && (
                                <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-center gap-2 text-sm font-medium" style={{ color: C.hope }}>
                                    <CheckCircle2 className="h-4 w-4" />
                                    Merci ! Nous vous répondrons sous 24h.
                                </motion.p>
                            )}
                        </form>
                    </motion.div>

                    <motion.div 
                        initial={{ opacity: 0, x: 30 }} 
                        whileInView={{ opacity: 1, x: 0 }} 
                        viewport={{ once: true }} 
                        transition={{ duration: 0.6 }}
                        className="lg:col-span-2"
                    >
                        <div className="relative overflow-hidden rounded-3xl p-8 text-white" style={{ background: C.text }}>
                            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full blur-[80px]" style={{ background: `${C.blood}55` }} />
                            <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full blur-[80px]" style={{ background: `${C.trust}44` }} />
                            <div className="relative">
                                <h3 className="text-2xl font-bold">Nos coordonnées</h3>
                                <p className="mt-2 text-sm text-white/60">Nous sommes joignables par tous les canaux.</p>
                                <ul className="mt-8 space-y-5">
                                    {contactInfo.map(({ icon: Icon, label, value, href, color }) => {
                                        const Wrapper = href ? 'a' : 'div';
                                        return (
                                            <li key={label}>
                                                <Wrapper
                                                    {...(href && { href, target: href.startsWith('http') ? '_blank' : undefined, rel: 'noopener noreferrer' })}
                                                    className="group flex items-start gap-4"
                                                >
                                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-3" style={{ background: `${color}25`, color }}>
                                                        <Icon className="h-5 w-5" />
                                                    </span>
                                                    <div>
                                                        <p className="text-xs font-medium uppercase tracking-wider text-white/50">{label}</p>
                                                        <p className="mt-0.5 font-semibold text-white transition group-hover:opacity-80">{value}</p>
                                                    </div>
                                                </Wrapper>
                                            </li>
                                        );
                                    })}
                                </ul>
                                <div className="mt-10 border-t border-white/10 pt-6">
                                    <p className="text-xs font-medium uppercase tracking-wider text-white/50">Suivez-nous</p>
                                    <div className="mt-3 flex gap-2">
                                        {socials.map(({ icon: Icon, href, color }, i) => (
                                            <motion.a key={i} href={href} whileHover={{ scale: 1.15, y: -3 }} whileTap={{ scale: 0.95 }} className="flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300" style={{ background: 'rgba(255,255,255,0.08)', color }}>
                                                <Icon className="h-5 w-5" />
                                            </motion.a>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

// ─── CTA FINAL (Avec animation de pulsation) ───
const CTASection = () => (
    <section className="relative overflow-hidden px-6 py-24 lg:py-32">
        <div className="absolute inset-0" style={{ background: C.text }} />
        <div className="absolute -right-32 top-0 h-96 w-96 rounded-full blur-[120px]" style={{ background: `${C.blood}55` }} />
        <div className="absolute -left-32 bottom-0 h-96 w-96 rounded-full blur-[120px]" style={{ background: `${C.trust}44` }} />
        <div className="absolute right-1/3 top-1/2 h-72 w-72 rounded-full blur-[100px]" style={{ background: `${C.hope}33` }} />
        
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="relative mx-auto max-w-4xl text-center">
            <motion.div 
                animate={{ scale: [1, 1.05, 1], rotate: [0, -5, 0] }} 
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-2xl" 
                style={{ background: `linear-gradient(135deg, ${C.blood}, #B71C1C)`, boxShadow: `0 20px 48px -12px ${C.blood}` }}
            >
                <HeartPulse className="h-8 w-8" strokeWidth={1.8} />
            </motion.div>
            <h2 className="mt-8 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                Votre engagement peut
                <span style={{ color: C.success }}> sauver une vie.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-white/70">
                Rejoignez Hemora et participez à une communauté qui place la solidarité
                au cœur de son action.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <Link href="/register">
                    <motion.span whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }} className="group inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 font-bold shadow-xl transition-all duration-300" style={{ color: C.text }}>
                        Créer mon compte
                        <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" style={{ color: C.blood }} />
                    </motion.span>
                </Link>
                <Link href="/login" className="inline-flex items-center gap-2 rounded-xl border px-8 py-4 font-semibold text-white transition-all duration-300 hover:bg-white/10 hover:scale-105" style={{ borderColor: 'rgba(255,255,255,0.2)' }}>
                    J'ai déjà un compte
                </Link>
            </div>
        </motion.div>
    </section>
);

// ─── FOOTER ───
const Footer = () => (
    <footer className="border-t" style={{ background: C.text, borderColor: 'rgba(255,255,255,0.1)', color: '#aaa' }}>
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
            <div className="grid gap-12 md:grid-cols-4">
                <div className="md:col-span-2">
                    <Logo dark />
                    <p className="mt-4 max-w-sm text-sm leading-6">
                        La technologie au service de la solidarité et du don de sang.
                        Chaque don compte, chaque geste peut sauver une vie.
                    </p>
                    <div className="mt-6 flex gap-3">
                        {[{ color: C.blood, label: 'Rouge sang' }, { color: C.trust, label: 'Bleu confiance' }, { color: C.hope, label: 'Vert espoir' }].map((c) => (
                            <motion.span whileHover={{ scale: 1.5 }} key={c.label} title={c.label} className="h-3 w-3 rounded-full cursor-pointer" style={{ background: c.color }} />
                        ))}
                    </div>
                </div>
                <div>
                    <h4 className="text-sm font-semibold text-white">Navigation</h4>
                    <ul className="mt-4 space-y-3 text-sm">
                        <li><a href="#accueil" className="transition hover:text-[#D32F2F]">Accueil</a></li>
                        <li><a href="#mission" className="transition hover:text-[#D32F2F]">Notre mission</a></li>
                        <li><a href="#fonctionnement" className="transition hover:text-[#D32F2F]">Fonctionnement</a></li>
                    </ul>
                </div>
                <div>
                    <h4 className="text-sm font-semibold text-white">Compte</h4>
                    <ul className="mt-4 space-y-3 text-sm">
                        <li><Link href="/login" className="transition hover:text-[#D32F2F]">Connexion</Link></li>
                        <li><Link href="/register" className="transition hover:text-[#D32F2F]">Inscription</Link></li>
                        <li><a href="#contact" className="transition hover:text-[#D32F2F]">Contact</a></li>
                    </ul>
                </div>
            </div>
            <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-8 text-xs sm:flex-row" style={{ borderColor: 'rgba(255,255,255,0.1)', color: '#777' }}>
                <p>© {new Date().getFullYear()} Hemora. Tous droits réservés.</p>
                <p className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: C.success }} />
                    Tous les systèmes opérationnels
                </p>
            </div>
        </div>
    </footer>
);

export default function Welcome() {
    return (
        <>
            <Head title="Hemora — Chaque don compte" />
            <div className="min-h-screen antialiased overflow-x-hidden" style={{ background: C.white, color: C.text }}>
                <NavBar />
                <main>
                    <HeroSection />
                    <MissionSection />
                    <HowItWorksSection />
                    <ContactSection />
                    <CTASection />
                </main>
                <Footer />
            </div>
            
            {/* Tailwind Config pour l'animation de brillance (shimmer) si vous ne l'avez pas */}
            <style>{`
                @keyframes shimmer {
                    100% { transform: translateX(100%); }
                }
                .animate-shimmer {
                    animation: shimmer 1.5s infinite;
                }
                .perspective-1000 {
                    perspective: 1000px;
                }
            `}</style>
        </>
    );
}
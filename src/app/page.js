"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, AreaChart, Area,
} from "recharts";
import {
  Dumbbell, Plus, TrendingUp, BarChart3, Clock, Trophy,
  ChevronDown, ChevronUp, Trash2, Edit3, X, Calendar, Target,
  Flame, Award, LogOut, Users, Shield, UserCheck, Eye, EyeOff,
  Mail, Lock, User, AlertCircle, Search, Play, ClipboardList, Save,
  Info, CheckCircle, Copy, Activity, Download, WifiOff, Check,
} from "lucide-react";
import * as api from "@/lib/api";

// ─── Constants ─────────────────────────────────────────────────
const ROLES = { ADMIN: "ADMIN", USER: "USER", COACH: "COACH" };
const ROLE_LABELS = { ADMIN: "Administrateur", USER: "Utilisateur", COACH: "Coach" };
const ROLE_COLORS = { ADMIN: "text-red-400", USER: "text-blue-400", COACH: "text-green-400" };
const ROLE_BG = { ADMIN: "bg-red-500/20 border-red-500/30", USER: "bg-blue-500/20 border-blue-500/30", COACH: "bg-green-500/20 border-green-500/30" };

const MUSCLE_GROUPS = ["Pectoraux", "Dos", "Épaules", "Biceps", "Triceps", "Jambes", "Abdominaux", "Mollets", "Avant-bras", "Fessiers"];
const EXERCISE_LIBRARY = {
  Pectoraux: ["Développé couché", "Développé incliné", "Écarté haltères", "Pompes", "Dips", "Pullover"],
  Dos: ["Tractions", "Rowing barre", "Rowing haltère", "Tirage vertical", "Tirage horizontal", "Soulevé de terre"],
  Épaules: ["Développé militaire", "Élévations latérales", "Élévations frontales", "Oiseau", "Face pull", "Shrug"],
  Biceps: ["Curl barre", "Curl haltères", "Curl marteau", "Curl concentré", "Curl pupitre", "Curl barre EZ"],
  Triceps: ["Extensions poulie", "Barre au front", "Dips triceps", "Kickback", "Extension overhead"],
  Jambes: ["Squat", "Presse à cuisses", "Fentes", "Leg extension", "Leg curl", "Hack squat"],
  Abdominaux: ["Crunch", "Relevé de jambes", "Planche", "Russian twist", "Ab wheel", "Crunch câble"],
  Mollets: ["Mollets debout", "Mollets assis", "Mollets presse"],
  "Avant-bras": ["Curl poignet", "Reverse curl", "Farmer walk"],
  Fessiers: ["Hip thrust", "Fentes bulgares", "Abduction hanche", "Kickback câble"],
};

// ─── Exercise Media (vidéos YouTube + tips français) ─────────
const EXERCISE_MEDIA = {
  // Pectoraux
  "Développé couché": { video: "https://www.youtube.com/embed/rT7DgCr-3pg", tips: "Omoplates serrées, pieds ancrés au sol, descente contrôlée jusqu'à la poitrine." },
  "Développé incliné": { video: "https://www.youtube.com/embed/SrqOu55lrYU", tips: "Banc incliné à 30-45°, cible le haut des pectoraux. Gardez les coudes à 45°." },
  "Écarté haltères": { video: "https://www.youtube.com/embed/eozdVDA78K0", tips: "Léger pli des coudes, descendez jusqu'à sentir l'étirement, contrôlez la remontée." },
  "Pompes": { video: "https://www.youtube.com/embed/IODxDxX7oi4", tips: "Corps gainé en planche, descendez la poitrine au sol, coudes à 45°." },
  "Dips": { video: "https://www.youtube.com/embed/2z8JmcrW-As", tips: "Penchez-vous légèrement en avant pour cibler les pectoraux. Descendez à 90°." },
  "Pullover": { video: "https://www.youtube.com/embed/FK4rHfWKEac", tips: "Bras légèrement fléchis, étirez bien derrière la tête, sentez les pectoraux." },
  // Dos
  "Tractions": { video: "https://www.youtube.com/embed/eGo4IYlbE5g", tips: "Prise pronation largeur épaules, tirez la poitrine vers la barre." },
  "Rowing barre": { video: "https://www.youtube.com/embed/9efgcGjQe_s", tips: "Dos plat à 45°, tirez la barre vers le nombril, serrez les omoplates." },
  "Rowing haltère": { video: "https://www.youtube.com/embed/pYcpY20QaE8", tips: "Un genou sur le banc, dos plat, tirez le coude vers le plafond." },
  "Tirage vertical": { video: "https://www.youtube.com/embed/CAwf7n6Luuc", tips: "Tirez la barre vers le haut de la poitrine, serrez les omoplates en bas." },
  "Tirage horizontal": { video: "https://www.youtube.com/embed/GZbfZ033f74", tips: "Dos droit, tirez vers le nombril, gardez les coudes près du corps." },
  "Soulevé de terre": { video: "https://www.youtube.com/embed/op9kVnSso6Q", tips: "Dos neutre, poussez le sol avec les pieds, barre collée aux tibias." },
  // Épaules
  "Développé militaire": { video: "https://www.youtube.com/embed/2yjwXTZQDDI", tips: "Debout, poussez la barre au-dessus de la tête, gainé et stable." },
  "Élévations latérales": { video: "https://www.youtube.com/embed/3VcKaXpzqRo", tips: "Léger pli des coudes, montez les bras jusqu'à l'horizontale, contrôlez la descente." },
  "Élévations frontales": { video: "https://www.youtube.com/embed/gzDEHbSRoWo", tips: "Bras tendus ou légèrement fléchis, montez une haltère à la fois." },
  "Oiseau": { video: "https://www.youtube.com/embed/lPt0GqwaqEw", tips: "Penché en avant, bras écartés, ciblez les deltoïdes postérieurs." },
  "Face pull": { video: "https://www.youtube.com/embed/rep-qVOkqgk", tips: "Tirez la corde vers le visage, rotation externe en fin de mouvement." },
  "Shrug": { video: "https://www.youtube.com/embed/cJRVVxmytaM", tips: "Haussez les épaules vers les oreilles, maintenez en haut 1 seconde." },
  // Biceps
  "Curl barre": { video: "https://www.youtube.com/embed/kwG2ipFRgFo", tips: "Coudes fixes le long du corps, montée contrôlée, ne balancez pas." },
  "Curl haltères": { video: "https://www.youtube.com/embed/ykJmrZ5v0Oo", tips: "Alternez ou simultané, supination complète en haut du mouvement." },
  "Curl marteau": { video: "https://www.youtube.com/embed/zC3nLlEvin4", tips: "Prise neutre (pouces vers le haut), cible le brachial et le long supinateur." },
  "Curl concentré": { video: "https://www.youtube.com/embed/Jvj2wV0vOYU", tips: "Assis, coude calé contre la cuisse, isolation maximale du biceps." },
  "Curl pupitre": { video: "https://www.youtube.com/embed/fIWP-FRFNU0", tips: "Bras appuyés sur le pupitre, étirement complet en bas, ne verrouillez pas." },
  "Curl barre EZ": { video: "https://www.youtube.com/embed/kwG2ipFRgFo", tips: "Barre EZ pour moins de stress sur les poignets, même exécution que le curl barre." },
  // Triceps
  "Extensions poulie": { video: "https://www.youtube.com/embed/2-LAMcpzODU", tips: "Coudes fixes, poussez vers le bas, extension complète des bras." },
  "Barre au front": { video: "https://www.youtube.com/embed/d_KZxkY_0cM", tips: "Descendez la barre vers le front, coudes fixes, ne les écartez pas." },
  "Dips triceps": { video: "https://www.youtube.com/embed/6kALZikXxLc", tips: "Corps bien droit (pas penché), descendez à 90° minimum." },
  "Kickback": { video: "https://www.youtube.com/embed/ZO81bExngMI", tips: "Penché en avant, tendez le bras complètement, contractez en haut." },
  "Extension overhead": { video: "https://www.youtube.com/embed/YbX7Wd8jQ-Q", tips: "Haltère derrière la tête, coudes pointés vers le plafond, extension complète." },
  // Jambes
  "Squat": { video: "https://www.youtube.com/embed/ultWZbUMPL8", tips: "Pieds largeur épaules, descendez hanches sous les genoux, dos neutre." },
  "Presse à cuisses": { video: "https://www.youtube.com/embed/IZxyjW7MPJQ", tips: "Pieds au milieu de la plateforme, ne verrouillez pas les genoux en haut." },
  "Fentes": { video: "https://www.youtube.com/embed/QOVaHwm-Q6U", tips: "Grand pas en avant, genou arrière frôle le sol, torse droit." },
  "Leg extension": { video: "https://www.youtube.com/embed/YyvSfVjQeL0", tips: "Extension complète, contraction en haut, descente contrôlée." },
  "Leg curl": { video: "https://www.youtube.com/embed/1Tq3QdYUuHs", tips: "Allongé, ramenez les talons vers les fessiers, maintenez la contraction." },
  "Hack squat": { video: "https://www.youtube.com/embed/0tn5K9NlCGc", tips: "Dos plaqué contre le dossier, pieds en avant, descendez profondément." },
  // Abdominaux
  "Crunch": { video: "https://www.youtube.com/embed/Xyd_fa5zoEU", tips: "Enroulez le torse, ne tirez pas sur la nuque, expirez en montant." },
  "Relevé de jambes": { video: "https://www.youtube.com/embed/hdng3Nm1x_E", tips: "Suspendu ou allongé, montez les jambes sans balancer le corps." },
  "Planche": { video: "https://www.youtube.com/embed/ASdvN_XEl_c", tips: "Corps aligné de la tête aux pieds, gainé, respirez normalement." },
  "Russian twist": { video: "https://www.youtube.com/embed/wkD8rjkodUI", tips: "Assis en V, pieds levés, tournez le torse de gauche à droite." },
  "Ab wheel": { video: "https://www.youtube.com/embed/rqiTPnySQgA", tips: "Roulez lentement vers l'avant, dos neutre, revenez en contractant les abdos." },
  "Crunch câble": { video: "https://www.youtube.com/embed/AV5PmrIVcDk", tips: "À genoux, enroulez le torse vers le sol, ne tirez pas avec les bras." },
  // Mollets
  "Mollets debout": { video: "https://www.youtube.com/embed/-M4-G8p8fmc", tips: "Montez sur la pointe des pieds, maintenez en haut, étirement complet en bas." },
  "Mollets assis": { video: "https://www.youtube.com/embed/JbyjNymZOt0", tips: "Assis, genoux sous le coussin, cible le soléaire. Amplitude complète." },
  "Mollets presse": { video: "https://www.youtube.com/embed/FrIMSMjGub4", tips: "Pieds en bas de la plateforme, poussez uniquement avec les orteils." },
  // Avant-bras
  "Curl poignet": { video: "https://www.youtube.com/embed/StFyXoxkrgk", tips: "Avant-bras sur les cuisses, fléchissez les poignets vers le haut." },
  "Reverse curl": { video: "https://www.youtube.com/embed/nRgxYX2Ve9w", tips: "Prise pronation, même mouvement que le curl classique, cible les extenseurs." },
  "Farmer walk": { video: "https://www.youtube.com/embed/Fkzk_RqlYig", tips: "Marchez avec des charges lourdes, dos droit, épaules en arrière." },
  // Fessiers
  "Hip thrust": { video: "https://www.youtube.com/embed/SEdqd1n0cvg", tips: "Dos appuyé sur un banc, poussez les hanches vers le plafond, serrez en haut." },
  "Fentes bulgares": { video: "https://www.youtube.com/embed/2C-uNgKwPLE", tips: "Pied arrière sur un banc, descendez le genou vers le sol, torse droit." },
  "Abduction hanche": { video: "https://www.youtube.com/embed/FQKfobgMBHk", tips: "Assis à la machine, écartez les jambes, contrôlez le retour." },
  "Kickback câble": { video: "https://www.youtube.com/embed/mJFGrzNv2Gw", tips: "Debout, poussez la jambe vers l'arrière, contractez le fessier en haut." },
};

// ─── Utility Functions ─────────────────────────────────────────
const formatDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
const formatDateFull = (d) => new Date(d + "T00:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const calcVolume = (sets) => sets.reduce((sum, s) => sum + s.reps * s.weight, 0);
const calcMax = (sets) => Math.max(...sets.map((s) => s.weight));
const calc1RM = (weight, reps) => Math.round(weight * (1 + reps / 30));

// ─── Small Components ──────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, unit, color, sub }) => (
  <div className="bg-gray-800 rounded-xl p-3 md:p-4 border border-gray-700">
    <div className="flex items-center gap-1.5 md:gap-2 mb-1">
      <Icon size={14} className={`md:w-4 md:h-4 ${color || "text-orange-400"}`} />
      <span className="text-[10px] md:text-xs text-gray-400 uppercase tracking-wide">{label}</span>
    </div>
    <div className="flex items-baseline gap-1">
      <span className="text-xl md:text-2xl font-bold text-white">{value}</span>
      {unit && <span className="text-xs md:text-sm text-gray-400">{unit}</span>}
    </div>
    {sub && <span className="text-xs text-gray-500 mt-1 block">{sub}</span>}
  </div>
);

const RoleBadge = ({ role }) => (
  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${ROLE_BG[role]} ${ROLE_COLORS[role]}`}>
    {role === ROLES.ADMIN && <Shield size={10} />}
    {role === ROLES.COACH && <UserCheck size={10} />}
    {role === ROLES.USER && <User size={10} />}
    {ROLE_LABELS[role]}
  </span>
);

const SetRow = ({ set, index, onUpdate, onRemove, readOnly, onComplete, completed }) => {
  if (readOnly) {
    return (
      <div className="flex items-center gap-3 py-1.5 text-sm">
        <span className="text-gray-500 w-6 text-center">{index + 1}</span>
        <span className="text-white w-20 text-center">{set.reps} reps</span>
        <span className="text-orange-400 w-20 text-center font-medium">{set.weight} kg</span>
        <span className="text-gray-500 text-xs">{calcVolume([set])} kg vol.</span>
      </div>
    );
  }
  return (
    <div className={`flex items-center gap-2 py-1 ${completed ? "opacity-50" : ""}`}>
      <span className="text-gray-500 w-6 text-center text-sm shrink-0">{index + 1}</span>
      <input type="number" value={set.reps} onChange={(e) => onUpdate(index, "reps", +e.target.value)} className="bg-gray-700 text-white rounded px-2 py-1.5 md:py-1 w-16 text-center text-sm border border-gray-600 focus:border-orange-500 focus:outline-none min-w-0" min="0" />
      <span className="text-gray-500 text-xs shrink-0">x</span>
      <input type="number" value={set.weight} onChange={(e) => onUpdate(index, "weight", +e.target.value)} className="bg-gray-700 text-white rounded px-2 py-1.5 md:py-1 w-20 text-center text-sm border border-gray-600 focus:border-orange-500 focus:outline-none min-w-0" min="0" step="0.5" />
      <span className="text-gray-500 text-xs shrink-0">kg</span>
      {onComplete && (
        <button onClick={() => onComplete(index)} className={`p-1.5 rounded-lg shrink-0 transition-colors ${completed ? "bg-green-500/20 text-green-400" : "bg-gray-700 text-gray-400 hover:bg-green-500/20 hover:text-green-400"}`} title="Série terminée"><Check size={14} /></button>
      )}
      <button onClick={() => onRemove(index)} className="text-gray-600 hover:text-red-400 p-1 shrink-0"><X size={14} /></button>
    </div>
  );
};

const Loader = () => (
  <div className="flex items-center justify-center py-20">
    <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

// ═════════════════════════════════════════════════════════════
// AUTH SCREEN
// ═════════════════════════════════════════════════════════════
function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError(""); setLoading(true);
    try {
      const data = await api.login(email, password);
      onLogin(data.user);
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  const handleRegister = async () => {
    setError("");
    if (!name.trim() || !email.trim() || !password.trim()) { setError("Tous les champs sont obligatoires."); return; }
    if (password.length < 6) { setError("Le mot de passe doit contenir au moins 6 caractères."); return; }
    setLoading(true);
    try {
      await api.register(name.trim(), email.trim(), password);
      setMode("login");
      setError("");
      setName("");
      setPassword("");
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center bg-orange-500 p-4 rounded-2xl mb-4 shadow-lg shadow-orange-500/20">
            <Dumbbell size={36} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">GymTracker</h1>
          <p className="text-gray-400 mt-1">Suivi de musculation intelligent</p>
        </div>

        <div className="bg-gray-800 rounded-2xl border border-gray-700 shadow-2xl overflow-hidden">
          <div className="flex border-b border-gray-700">
            <button onClick={() => { setMode("login"); setError(""); }} className={`flex-1 py-3.5 text-sm font-semibold transition-colors ${mode === "login" ? "text-orange-400 border-b-2 border-orange-500" : "text-gray-400 hover:text-gray-200"}`}>Connexion</button>
            <button onClick={() => { setMode("register"); setError(""); }} className={`flex-1 py-3.5 text-sm font-semibold transition-colors ${mode === "register" ? "text-orange-400 border-b-2 border-orange-500" : "text-gray-400 hover:text-gray-200"}`}>Inscription</button>
          </div>

          <div className="p-6 space-y-4">
            {error && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm">
                <AlertCircle size={16} /> {error}
              </div>
            )}

            {mode === "register" && (
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wide block mb-1.5">Nom complet</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="bg-gray-700 text-white rounded-xl pl-10 pr-4 py-3 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm" placeholder="Jean Dupont" />
                </div>
              </div>
            )}

            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wide block mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-gray-700 text-white rounded-xl pl-10 pr-4 py-3 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm" placeholder="email@exemple.fr" />
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wide block mb-1.5">Mot de passe</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input type={showPwd ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className="bg-gray-700 text-white rounded-xl pl-10 pr-12 py-3 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm" placeholder="••••••••" onKeyDown={(e) => e.key === "Enter" && (mode === "login" ? handleLogin() : handleRegister())} />
                <button onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button onClick={mode === "login" ? handleLogin : handleRegister} disabled={loading} className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white py-3 rounded-xl text-sm font-semibold transition-colors">
              {loading ? "Chargement..." : mode === "login" ? "Se connecter" : "Créer mon compte"}
            </button>

            {mode === "login" && (
              <div className="mt-4 pt-4 border-t border-gray-700">
                <p className="text-xs text-gray-500 text-center mb-3">Comptes de démonstration</p>
                <div className="space-y-2">
                  {[
                    { email: "admin@gymtracker.fr", pwd: "admin123", label: "Admin", role: ROLES.ADMIN },
                    { email: "coach@gymtracker.fr", pwd: "coach123", label: "Coach Martin", role: ROLES.COACH },
                    { email: "sophie@email.fr", pwd: "user123", label: "Sophie (User)", role: ROLES.USER },
                  ].map((demo) => (
                    <button key={demo.email} onClick={() => { setEmail(demo.email); setPassword(demo.pwd); }} className="w-full flex items-center justify-between bg-gray-700/50 hover:bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-xs transition-colors">
                      <span className="text-gray-300">{demo.label}</span>
                      <RoleBadge role={demo.role} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
// ADMIN PANEL
// ═════════════════════════════════════════════════════════════
function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("ALL");

  useEffect(() => {
    api.getUsers().then((data) => { setUsers(data.users); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleUpdateRole = async (userId, role) => {
    await api.updateUser(userId, { role });
    setUsers(users.map((u) => u.id === userId ? { ...u, role } : u));
  };

  const handleAssignCoach = async (userId, coachId) => {
    await api.updateUser(userId, { coachId: coachId || null });
    setUsers(users.map((u) => u.id === userId ? { ...u, coachId: coachId || null } : u));
  };

  const handleDeleteUser = async (userId) => {
    await api.deleteUser(userId);
    setUsers(users.filter((u) => u.id !== userId));
  };

  const coaches = users.filter((u) => u.role === ROLES.COACH);
  const filtered = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchRole = filterRole === "ALL" || u.role === filterRole;
    return matchSearch && matchRole;
  });

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center gap-2"><Shield size={20} className="text-red-400" /> Administration</h2>
        <span className="text-sm text-gray-400">{users.length} utilisateurs</span>
      </div>

      <div className="grid grid-cols-3 gap-3 md:gap-4">
        <StatCard icon={Users} label="Utilisateurs" value={users.filter((u) => u.role === ROLES.USER).length} color="text-blue-400" />
        <StatCard icon={UserCheck} label="Coachs" value={coaches.length} color="text-green-400" />
        <StatCard icon={Shield} label="Admins" value={users.filter((u) => u.role === ROLES.ADMIN).length} color="text-red-400" />
      </div>

      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-gray-800 text-white rounded-lg pl-10 pr-4 py-2.5 w-full border border-gray-700 focus:border-orange-500 focus:outline-none text-sm" placeholder="Rechercher..." />
        </div>
        <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="bg-gray-800 text-white rounded-lg px-3 py-2.5 border border-gray-700 text-sm">
          <option value="ALL">Tous les rôles</option>
          {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      <div className="space-y-2">
        {filtered.map((u) => (
          <div key={u.id} className="bg-gray-800 rounded-xl border border-gray-700 p-3 md:p-4">
            <div className="flex items-start sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 md:gap-3 min-w-0">
                <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold text-orange-400 shrink-0">{u.avatar}</div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap"><span className="font-medium text-sm text-white truncate">{u.name}</span><RoleBadge role={u.role} /></div>
                  <div className="text-xs text-gray-400 truncate">{u.email}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 md:gap-3 flex-wrap justify-end shrink-0">
                <div className="text-right text-xs text-gray-500 hidden sm:block">
                  <div>{u._count?.workouts || 0} séances</div>
                  {u._count?.clients > 0 && <div>{u._count.clients} athlètes</div>}
                </div>
                {u.role === ROLES.USER && (
                  <select value={u.coachId || ""} onChange={(e) => handleAssignCoach(u.id, e.target.value)} className="bg-gray-700 text-white rounded-lg px-2 py-1.5 border border-gray-600 text-xs">
                    <option value="">Sans coach</option>
                    {coaches.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                )}
                <select value={u.role} onChange={(e) => handleUpdateRole(u.id, e.target.value)} className="bg-gray-700 text-white rounded-lg px-2 py-1.5 border border-gray-600 text-xs">
                  {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <button onClick={() => handleDeleteUser(u.id)} className="text-gray-500 hover:text-red-400 p-1"><Trash2 size={14} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
// COACH PANEL
// ═════════════════════════════════════════════════════════════
function CoachPanel() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState(null);

  useEffect(() => {
    api.getClients().then((data) => { setClients(data.clients); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center gap-2"><UserCheck size={20} className="text-green-400" /> Mes Athlètes</h2>
        <span className="text-sm text-gray-400">{clients.length} athlète{clients.length > 1 ? "s" : ""}</span>
      </div>

      {clients.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <Users size={40} className="mx-auto mb-3 opacity-30" />
          <p>Aucun athlète assigné.</p>
          <p className="text-xs mt-1">L'administrateur peut vous assigner des utilisateurs.</p>
        </div>
      )}

      {!selectedClient && clients.map((client) => (
        <button key={client.id} onClick={() => setSelectedClient(client)} className="bg-gray-800 rounded-xl border border-gray-700 p-3 md:p-4 text-left hover:border-green-500/50 transition-colors w-full">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 md:gap-3 min-w-0">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold text-green-400 shrink-0">{client.avatar}</div>
              <div className="min-w-0">
                <div className="font-medium text-white truncate">{client.name}</div>
                <div className="text-xs text-gray-400 truncate">{client.stats.lastWorkout ? `Dernière: ${formatDate(client.stats.lastWorkout)}` : "Aucune séance"}</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 md:gap-4 text-center shrink-0">
              <div><div className="text-sm md:text-lg font-bold text-white">{client.stats.totalSessions}</div><div className="text-[10px] md:text-xs text-gray-500">Séances</div></div>
              <div><div className="text-sm md:text-lg font-bold text-orange-400">{client.stats.last7Days}</div><div className="text-[10px] md:text-xs text-gray-500">7j.</div></div>
              <div><div className="text-sm md:text-lg font-bold text-blue-400">{Math.round(client.stats.totalVolume / 1000)}</div><div className="text-[10px] md:text-xs text-gray-500">Tonnes</div></div>
            </div>
          </div>
        </button>
      ))}

      {selectedClient && (
        <div className="space-y-4">
          <button onClick={() => setSelectedClient(null)} className="text-sm text-gray-400 hover:text-orange-400 flex items-center gap-1">
            <ChevronUp size={14} className="rotate-[-90deg]" /> Retour
          </button>
          <div className="flex items-center gap-3 bg-gray-800 rounded-xl border border-gray-700 p-4">
            <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold text-green-400">{selectedClient.avatar}</div>
            <div><div className="font-semibold text-white">{selectedClient.name}</div><div className="text-xs text-gray-400">{selectedClient.email}</div></div>
          </div>
          {selectedClient.recentWorkouts.map((w) => (
            <div key={w.id} className="bg-gray-800 rounded-xl border border-gray-700 p-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-white">{formatDateFull(w.date)}</div>
                  <div className="text-xs text-gray-400">{w.exercises.length} exercice{w.exercises.length > 1 ? "s" : ""} · {w.duration} min</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-orange-400">{Math.round(w.exercises.reduce((s, e) => s + e.sets.reduce((ss, set) => ss + set.reps * set.weight, 0), 0))} kg</div>
                  <div className="text-xs text-gray-500">volume</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {w.exercises.map((e, i) => (<span key={i} className="bg-gray-700 text-gray-300 px-2 py-0.5 rounded text-xs">{e.name}</span>))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════
// MAIN APP
// ═════════════════════════════════════════════════════════════
export default function GymTracker() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showForm, setShowForm] = useState(false);
  const [expandedWorkout, setExpandedWorkout] = useState(null);
  const [selectedExercise, setSelectedExercise] = useState("");
  const [editingWorkout, setEditingWorkout] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [mediaModal, setMediaModal] = useState(null);
  const [lastPerformances, setLastPerformances] = useState({});
  const [exerciseMedia, setExerciseMedia] = useState({});

  // PWA state
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isOffline, setIsOffline] = useState(false);

  // Rest timer state
  const [restTime, setRestTime] = useState(90);
  const [restRemaining, setRestRemaining] = useState(0);
  const [restActive, setRestActive] = useState(false);
  const [completedSets, setCompletedSets] = useState({});
  const timerRef = useRef(null);

  // Body measurements state
  const [measurements, setMeasurements] = useState([]);
  const [measureLoading, setMeasureLoading] = useState(false);
  const [showMeasureForm, setShowMeasureForm] = useState(false);
  const [editingMeasure, setEditingMeasure] = useState(null);
  const [measureForm, setMeasureForm] = useState({
    date: new Date().toISOString().split("T")[0],
    weight: "", bodyFat: "", chest: "", waist: "", hips: "", arms: "", thighs: "", notes: "",
  });
  const [showMeasureDetails, setShowMeasureDetails] = useState(false);

  // Template state
  const [templates, setTemplates] = useState([]);
  const [assignedTemplates, setAssignedTemplates] = useState([]);
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [tplName, setTplName] = useState("");
  const [tplDescription, setTplDescription] = useState("");
  const [tplExercises, setTplExercises] = useState([]);
  const [tplSelectedMuscle, setTplSelectedMuscle] = useState(MUSCLE_GROUPS[0]);
  const [showAssignModal, setShowAssignModal] = useState(null);
  const [coachClients, setCoachClients] = useState([]);
  const [selectedClientIds, setSelectedClientIds] = useState([]);

  // Form state
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [formDuration, setFormDuration] = useState(60);
  const [formNotes, setFormNotes] = useState("");
  const [formExercises, setFormExercises] = useState([]);
  const [selectedMuscle, setSelectedMuscle] = useState(MUSCLE_GROUPS[0]);

  // Auto-login from persisted token
  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("gymToken") : null;
    if (token) {
      api.setToken(token);
      api.getMe()
        .then((data) => setCurrentUser(data.user))
        .catch(() => { api.clearToken(); })
        .finally(() => setAuthLoading(false));
    } else {
      setAuthLoading(false);
    }
  }, []);

  // PWA: Service Worker registration + install prompt
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const handleBeforeInstall = (e) => { e.preventDefault(); setDeferredPrompt(e); };
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    setIsOffline(!navigator.onLine);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

  // Load workouts after login
  const loadWorkouts = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const data = await api.getWorkouts();
      setWorkouts(data.workouts || []);
    } catch (e) {
      console.error("Failed to load workouts:", e);
    }
    setLoading(false);
  }, [currentUser]);

  useEffect(() => { loadWorkouts(); }, [loadWorkouts]);

  // Load templates
  const loadTemplates = useCallback(async () => {
    if (!currentUser) return;
    try {
      const data = await api.getTemplates();
      setTemplates(data.templates || []);
      if (currentUser.role === "USER") {
        const assigned = await api.getAssignedTemplates();
        setAssignedTemplates(assigned.templates || []);
      }
    } catch (e) { console.error("Failed to load templates:", e); }
  }, [currentUser]);

  useEffect(() => { loadTemplates(); }, [loadTemplates]);

  // Load exercise media from ExerciseDB (sequentially to avoid rate limits)
  const loadExerciseMedia = useCallback(async () => {
    if (!currentUser) return;
    try {
      for (const group of MUSCLE_GROUPS) {
        const names = EXERCISE_LIBRARY[group];
        if (!names?.length) continue;
        try {
          const data = await api.getExerciseMediaBatch(names);
          if (data.results) {
            setExerciseMedia((prev) => ({ ...prev, ...data.results }));
          }
        } catch {
          // Skip failed groups silently, cached ones will work
        }
      }
    } catch (e) {
      console.error("Failed to load exercise media:", e);
    }
  }, [currentUser]);

  useEffect(() => { loadExerciseMedia(); }, [loadExerciseMedia]);

  // Load body measurements
  const loadMeasurements = useCallback(async () => {
    if (!currentUser) return;
    setMeasureLoading(true);
    try {
      const data = await api.getMeasurements();
      setMeasurements(data.measurements || []);
    } catch (e) { console.error("Failed to load measurements:", e); }
    setMeasureLoading(false);
  }, [currentUser]);

  useEffect(() => { loadMeasurements(); }, [loadMeasurements]);

  // Auth
  const handleLogin = (user) => { setCurrentUser(user); setActiveTab("dashboard"); };
  const handleLogout = () => { api.clearToken(); setCurrentUser(null); setWorkouts([]); setShowProfile(false); setMeasurements([]); };

  // Permissions
  const isAdmin = currentUser?.role === ROLES.ADMIN;
  const isCoach = currentUser?.role === ROLES.COACH;

  // Form helpers
  const resetForm = () => { setFormDate(new Date().toISOString().split("T")[0]); setFormDuration(60); setFormNotes(""); setFormExercises([]); setShowForm(false); setEditingWorkout(null); setCompletedSets({}); };
  const addExerciseToForm = async (name) => {
    setFormExercises((prev) => [...prev, { name, muscleGroup: selectedMuscle, sets: [{ reps: 10, weight: 20 }] }]);
    if (!lastPerformances[name]) {
      try {
        const data = await api.getLastPerformance(name);
        if (data.lastPerformance) {
          setLastPerformances((prev) => ({ ...prev, [name]: data.lastPerformance }));
          const lw = data.lastPerformance.sets?.[0]?.weight;
          const lr = data.lastPerformance.sets?.[0]?.reps;
          if (lw) setFormExercises((prev) => { const u = [...prev]; const last = u[u.length - 1]; last.sets = [{ reps: lr || 10, weight: lw }]; return u; });
        }
      } catch (e) { /* ignore */ }
    }
  };
  const updateSet = (exIdx, setIdx, field, value) => { const u = [...formExercises]; u[exIdx].sets[setIdx][field] = value; setFormExercises(u); };
  const addSet = (exIdx) => { const u = [...formExercises]; const l = u[exIdx].sets[u[exIdx].sets.length - 1] || { reps: 10, weight: 20 }; u[exIdx].sets.push({ ...l }); setFormExercises(u); };
  const removeSet = (exIdx, setIdx) => { const u = [...formExercises]; u[exIdx].sets.splice(setIdx, 1); setFormExercises(u); };
  const removeExercise = (exIdx) => setFormExercises(formExercises.filter((_, i) => i !== exIdx));

  const saveWorkout = async () => {
    if (formExercises.length === 0) return;
    const payload = { date: formDate, duration: formDuration, notes: formNotes, exercises: formExercises };
    try {
      if (editingWorkout) {
        await api.updateWorkout(editingWorkout, payload);
      } else {
        await api.createWorkout(payload);
      }
      await loadWorkouts();
      resetForm();
    } catch (e) { console.error("Save error:", e); }
  };

  const handleDeleteWorkout = async (id) => {
    try {
      await api.deleteWorkout(id);
      setWorkouts(workouts.filter((w) => w.id !== id));
    } catch (e) { console.error(e); }
  };

  const editWorkout = (w) => {
    setEditingWorkout(w.id);
    setFormDate(w.date);
    setFormDuration(w.duration);
    setFormNotes(w.notes);
    setFormExercises(w.exercises.map((e) => ({ name: e.name, muscleGroup: e.muscleGroup, sets: e.sets.map((s) => ({ reps: s.reps, weight: s.weight })) })));
    setShowForm(true);
  };

  // Template helpers
  const resetTemplateForm = () => { setTplName(""); setTplDescription(""); setTplExercises([]); setShowTemplateForm(false); setEditingTemplate(null); };
  const addExerciseToTemplate = (name) => setTplExercises([...tplExercises, { name, muscleGroup: tplSelectedMuscle, sets: [{ targetReps: 10, suggestedWeight: null }] }]);
  const updateTplSet = (exIdx, setIdx, field, value) => { const u = [...tplExercises]; u[exIdx].sets[setIdx][field] = value; setTplExercises(u); };
  const addTplSet = (exIdx) => { const u = [...tplExercises]; const l = u[exIdx].sets[u[exIdx].sets.length - 1] || { targetReps: 10, suggestedWeight: null }; u[exIdx].sets.push({ ...l }); setTplExercises(u); };
  const removeTplSet = (exIdx, setIdx) => { const u = [...tplExercises]; u[exIdx].sets.splice(setIdx, 1); setTplExercises(u); };
  const removeTplExercise = (exIdx) => setTplExercises(tplExercises.filter((_, i) => i !== exIdx));

  const saveTemplate = async () => {
    if (!tplName.trim() || tplExercises.length === 0) return;
    const payload = { name: tplName, description: tplDescription, exercises: tplExercises, isPersonal: !isCoach && !isAdmin };
    try {
      if (editingTemplate) {
        await api.updateTemplate(editingTemplate, payload);
      } else {
        await api.createTemplate(payload);
      }
      await loadTemplates();
      resetTemplateForm();
    } catch (e) { console.error("Save template error:", e); }
  };

  const handleDeleteTemplate = async (id) => {
    try { await api.deleteTemplate(id); setTemplates(templates.filter((t) => t.id !== id)); } catch (e) { console.error(e); }
  };

  const editTemplate = (t) => {
    setEditingTemplate(t.id);
    setTplName(t.name);
    setTplDescription(t.description);
    setTplExercises(t.exercises.map((e) => ({ name: e.name, muscleGroup: e.muscleGroup, sets: e.sets.map((s) => ({ targetReps: s.targetReps, suggestedWeight: s.suggestedWeight })) })));
    setShowTemplateForm(true);
  };

  const startFromTemplate = (template) => {
    setFormDate(new Date().toISOString().split("T")[0]);
    setFormDuration(60);
    setFormNotes(`Programme: ${template.name}`);
    setFormExercises(template.exercises.map((ex) => ({
      name: ex.name,
      muscleGroup: ex.muscleGroup,
      sets: ex.sets.map((s) => ({ reps: s.targetReps, weight: s.suggestedWeight || 0 })),
    })));
    setEditingWorkout(null);
    setShowForm(true);
    setActiveTab("log");
  };

  const openAssignModal = async (templateId) => {
    setShowAssignModal(templateId);
    try {
      const data = await api.getClients();
      setCoachClients(data.clients || []);
      const tpl = templates.find((t) => t.id === templateId);
      setSelectedClientIds(tpl?.assignments?.map((a) => a.client.id) || []);
    } catch (e) { console.error(e); }
  };

  const handleAssign = async () => {
    if (!showAssignModal) return;
    try {
      await api.assignTemplate(showAssignModal, selectedClientIds);
      await loadTemplates();
      setShowAssignModal(null);
    } catch (e) { console.error("Assign error:", e); }
  };

  const saveAsRoutine = async (workout) => {
    try {
      await api.createTemplate({
        name: `Routine du ${formatDate(workout.date)}`,
        description: workout.notes || "",
        isPersonal: true,
        exercises: workout.exercises.map((ex) => ({
          name: ex.name,
          muscleGroup: ex.muscleGroup,
          sets: ex.sets.map((s) => ({ targetReps: s.reps, suggestedWeight: s.weight })),
        })),
      });
      await loadTemplates();
    } catch (e) { console.error("Save routine error:", e); }
  };

  // ─── Rest Timer Logic ──────────────────────────────────────
  const playBeep = useCallback(() => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = 880;
      osc.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch {}
  }, []);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setRestRemaining(restTime);
    setRestActive(true);
    timerRef.current = setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          setRestActive(false);
          playBeep();
          if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [restTime, playBeep]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    setRestActive(false);
    setRestRemaining(0);
  }, []);

  const formatTimer = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const handleSetComplete = useCallback((exIdx, setIdx) => {
    const key = `${exIdx}-${setIdx}`;
    setCompletedSets((prev) => ({ ...prev, [key]: !prev[key] }));
    startTimer();
  }, [startTimer]);

  // ─── Body Measurement Handlers ─────────────────────────────
  const resetMeasureForm = () => {
    setMeasureForm({ date: new Date().toISOString().split("T")[0], weight: "", bodyFat: "", chest: "", waist: "", hips: "", arms: "", thighs: "", notes: "" });
    setShowMeasureForm(false);
    setEditingMeasure(null);
    setShowMeasureDetails(false);
  };

  const handleSaveMeasurement = async () => {
    const data = {};
    if (measureForm.weight) data.weight = parseFloat(measureForm.weight);
    if (measureForm.bodyFat) data.bodyFat = parseFloat(measureForm.bodyFat);
    if (measureForm.chest) data.chest = parseFloat(measureForm.chest);
    if (measureForm.waist) data.waist = parseFloat(measureForm.waist);
    if (measureForm.hips) data.hips = parseFloat(measureForm.hips);
    if (measureForm.arms) data.arms = parseFloat(measureForm.arms);
    if (measureForm.thighs) data.thighs = parseFloat(measureForm.thighs);
    if (measureForm.notes) data.notes = measureForm.notes;
    data.date = measureForm.date;
    if (!data.weight && !data.bodyFat && !data.chest && !data.waist && !data.hips && !data.arms && !data.thighs) return;
    try {
      if (editingMeasure) {
        await api.updateMeasurement(editingMeasure, data);
      } else {
        await api.createMeasurement(data);
      }
      await loadMeasurements();
      resetMeasureForm();
    } catch (e) { console.error("Save measurement error:", e); }
  };

  const handleDeleteMeasurement = async (id) => {
    try { await api.deleteMeasurement(id); setMeasurements(measurements.filter((m) => m.id !== id)); } catch (e) { console.error(e); }
  };

  const editMeasurement = (m) => {
    setEditingMeasure(m.id);
    setMeasureForm({
      date: m.date, weight: m.weight || "", bodyFat: m.bodyFat || "",
      chest: m.chest || "", waist: m.waist || "", hips: m.hips || "",
      arms: m.arms || "", thighs: m.thighs || "", notes: m.notes || "",
    });
    setShowMeasureForm(true);
  };

  const installPWA = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  // Analytics
  const analytics = useMemo(() => {
    if (workouts.length === 0) return null;
    const totalSessions = workouts.length;
    const totalVolume = workouts.reduce((sum, w) => sum + w.exercises.reduce((s, e) => s + calcVolume(e.sets), 0), 0);
    const avgDuration = Math.round(workouts.reduce((sum, w) => sum + w.duration, 0) / totalSessions);
    const prs = {};
    workouts.forEach((w) => w.exercises.forEach((e) => { const max = calcMax(e.sets); const best1RM = Math.max(...e.sets.map((s) => calc1RM(s.weight, s.reps))); if (!prs[e.name] || prs[e.name].max < max) prs[e.name] = { max, best1RM, date: w.date }; }));
    const muscleCount = {};
    workouts.forEach((w) => w.exercises.forEach((e) => { muscleCount[e.muscleGroup] = (muscleCount[e.muscleGroup] || 0) + e.sets.length; }));
    const weeklyVolume = {};
    workouts.forEach((w) => { const d = new Date(w.date + "T00:00:00"); const ws = new Date(d); ws.setDate(d.getDate() - d.getDay() + 1); const key = ws.toISOString().split("T")[0]; weeklyVolume[key] = (weeklyVolume[key] || 0) + w.exercises.reduce((s, e) => s + calcVolume(e.sets), 0); });
    const last30 = workouts.filter((w) => (new Date() - new Date(w.date + "T00:00:00")) / 86400000 <= 30).length;
    return { totalSessions, totalVolume, avgDuration, prs, muscleCount, weeklyVolume, last30 };
  }, [workouts]);

  const exerciseProgressionData = useMemo(() => {
    if (!selectedExercise) return [];
    return [...workouts].sort((a, b) => a.date.localeCompare(b.date)).filter((w) => w.exercises.some((e) => e.name === selectedExercise)).map((w) => {
      const ex = w.exercises.find((e) => e.name === selectedExercise);
      return { date: formatDate(w.date), maxCharge: calcMax(ex.sets), volume: calcVolume(ex.sets), "1RM estimé": Math.max(...ex.sets.map((s) => calc1RM(s.weight, s.reps))) };
    });
  }, [workouts, selectedExercise]);

  const allExercises = useMemo(() => { const s = new Set(); workouts.forEach((w) => w.exercises.forEach((e) => s.add(e.name))); return [...s].sort(); }, [workouts]);
  const weeklyVolumeData = useMemo(() => { if (!analytics) return []; return Object.entries(analytics.weeklyVolume).sort(([a], [b]) => a.localeCompare(b)).map(([date, volume]) => ({ date: formatDate(date), volume })); }, [analytics]);
  const muscleDistData = useMemo(() => { if (!analytics) return []; return Object.entries(analytics.muscleCount).map(([name, value]) => ({ name, value })); }, [analytics]);

  // Body measurement chart data
  const weightChartData = useMemo(() => {
    return [...measurements].filter((m) => m.weight).sort((a, b) => a.date.localeCompare(b.date)).map((m) => ({ date: formatDate(m.date), poids: m.weight }));
  }, [measurements]);

  const bodyFatChartData = useMemo(() => {
    return [...measurements].filter((m) => m.bodyFat).sort((a, b) => a.date.localeCompare(b.date)).map((m) => ({ date: formatDate(m.date), "% Gras": m.bodyFat }));
  }, [measurements]);

  const latestMeasure = useMemo(() => measurements.length > 0 ? [...measurements].sort((a, b) => b.date.localeCompare(a.date))[0] : null, [measurements]);
  const weightDelta = useMemo(() => {
    const sorted = [...measurements].filter((m) => m.weight).sort((a, b) => b.date.localeCompare(a.date));
    if (sorted.length < 2) return null;
    return Math.round((sorted[0].weight - sorted[1].weight) * 10) / 10;
  }, [measurements]);

  const customTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (<div className="bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-xl"><p className="text-gray-300 text-xs mb-1">{label}</p>{payload.map((p, i) => (<p key={i} className="text-sm font-medium" style={{ color: p.color }}>{p.name}: {typeof p.value === "number" ? p.value.toLocaleString() : p.value}</p>))}</div>);
  };

  // Tabs
  const tabs = useMemo(() => {
    const base = [
      { id: "dashboard", label: "Tableau de bord", icon: BarChart3 },
      { id: "log", label: "Séances", icon: Dumbbell },
      { id: "progress", label: "Progression", icon: TrendingUp },
      { id: "records", label: "Records", icon: Trophy },
      { id: "body", label: "Corps", icon: Activity },
    ];
    base.push({ id: "templates", label: "Programmes", icon: ClipboardList });
    if (isCoach || isAdmin) base.push({ id: "coach", label: isAdmin ? "Vue Coach" : "Mes Athlètes", icon: Users });
    if (isAdmin) base.push({ id: "admin", label: "Admin", icon: Shield });
    return base;
  }, [isAdmin, isCoach]);

  // Auth gate
  if (authLoading) return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-flex items-center justify-center bg-orange-500 p-4 rounded-2xl mb-4 shadow-lg shadow-orange-500/20">
          <Dumbbell size={36} className="text-white" />
        </div>
        <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mt-4" />
      </div>
    </div>
  );
  if (!currentUser) return <AuthScreen onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Offline indicator */}
      {isOffline && (
        <div className="bg-red-500/20 border-b border-red-500/30 px-4 py-2 text-center text-sm text-red-400 flex items-center justify-center gap-2">
          <WifiOff size={14} /> Mode hors ligne
        </div>
      )}
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-3 md:px-4 py-2 md:py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="bg-orange-500 p-1.5 md:p-2 rounded-lg"><Dumbbell size={20} className="text-white" /></div>
            <div className="hidden sm:block"><h1 className="text-lg font-bold tracking-tight">GymTracker</h1><p className="text-xs text-gray-400">Suivi de musculation</p></div>
          </div>
          <div className="flex items-center gap-2 md:gap-3">
            <button onClick={() => { resetForm(); setShowForm(true); }} className="hidden md:flex bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium items-center gap-2 transition-colors">
              <Plus size={16} /> Nouvelle séance
            </button>
            <div className="relative">
              <button onClick={() => setShowProfile(!showProfile)} className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 rounded-lg px-2 md:px-3 py-1.5 md:py-2 transition-colors">
                <div className="w-7 h-7 rounded-full bg-gray-600 flex items-center justify-center text-xs font-bold text-orange-400">{currentUser.avatar}</div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-medium text-white leading-tight">{currentUser.name}</div>
                  <div className={`text-xs ${ROLE_COLORS[currentUser.role]}`}>{ROLE_LABELS[currentUser.role]}</div>
                </div>
              </button>
              {showProfile && (
                <div className="absolute right-0 top-full mt-2 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl w-[calc(100vw-2rem)] sm:w-56 max-w-[14rem] overflow-hidden z-50">
                  <div className="p-4 border-b border-gray-700">
                    <div className="font-medium text-sm text-white">{currentUser.name}</div>
                    <div className="text-xs text-gray-400 mb-1">{currentUser.email}</div>
                    <RoleBadge role={currentUser.role} />
                  </div>
                  {deferredPrompt && (
                    <button onClick={installPWA} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-orange-400 hover:bg-gray-700 transition-colors border-b border-gray-700">
                      <Download size={14} /> Installer l&apos;app
                    </button>
                  )}
                  <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-400 hover:bg-gray-700 transition-colors">
                    <LogOut size={14} /> Se déconnecter
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <nav className="hidden md:flex max-w-5xl mx-auto px-4 gap-1 -mb-px overflow-x-auto">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => { setActiveTab(t.id); setShowProfile(false); }} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === t.id ? "border-orange-500 text-orange-400" : "border-transparent text-gray-400 hover:text-gray-200"}`}>
              <t.icon size={15} /> {t.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Bottom Navigation - Mobile only */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-gray-800 border-t border-gray-700 md:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="flex items-center justify-around px-1">
          {/* Dashboard */}
          {[tabs[0], tabs[1]].map((t) => (
            <button key={t.id} onClick={() => { setActiveTab(t.id); setShowProfile(false); }} className={`flex flex-col items-center gap-0.5 py-2 px-2 min-w-0 flex-1 ${activeTab === t.id ? "text-orange-400" : "text-gray-400"}`}>
              <t.icon size={20} />
              <span className="text-[10px] leading-tight truncate">{t.label.split(" ")[0]}</span>
            </button>
          ))}
          {/* FAB - New workout */}
          <button onClick={() => { resetForm(); setShowForm(true); }} className="flex flex-col items-center -mt-4">
            <div className="bg-orange-500 rounded-full p-3 shadow-lg shadow-orange-500/30">
              <Plus size={22} className="text-white" />
            </div>
          </button>
          {/* Progression + Corps */}
          {[tabs[2], tabs.find((t) => t.id === "body")].filter(Boolean).map((t) => (
            <button key={t.id} onClick={() => { setActiveTab(t.id); setShowProfile(false); }} className={`flex flex-col items-center gap-0.5 py-2 px-2 min-w-0 flex-1 ${activeTab === t.id ? "text-orange-400" : "text-gray-400"}`}>
              <t.icon size={20} />
              <span className="text-[10px] leading-tight truncate">{t.label.split(" ")[0]}</span>
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-3 md:px-4 py-4 md:py-6 pb-24 md:pb-6" onClick={() => setShowProfile(false)}>
        {loading && <Loader />}

        {/* Workout Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex items-start justify-center pt-0 md:pt-10 px-0 md:px-4 overflow-y-auto">
            <div className="bg-gray-800 rounded-none md:rounded-2xl border-0 md:border border-gray-700 w-full max-w-2xl min-h-screen md:min-h-0 md:mb-10 shadow-2xl">
              <div className="flex items-center justify-between p-4 md:p-5 border-b border-gray-700 sticky top-0 bg-gray-800 z-10">
                <h2 className="text-lg font-bold">{editingWorkout ? "Modifier la séance" : "Nouvelle séance"}</h2>
                <button onClick={() => { resetForm(); stopTimer(); setCompletedSets({}); }} className="text-gray-400 hover:text-white p-1"><X size={20} /></button>
              </div>
              {/* Rest Timer */}
              <div className="border-b border-gray-700 px-4 py-2.5 bg-gray-800/95 backdrop-blur sticky top-[57px] z-10">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
                    <Clock size={14} className="text-gray-400 shrink-0" />
                    {[30, 60, 90, 120, 180].map((s) => (
                      <button key={s} onClick={() => setRestTime(s)} className={`px-2 py-1 rounded text-xs shrink-0 transition-colors ${restTime === s ? "bg-orange-500 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`}>
                        {s < 60 ? `${s}s` : `${Math.floor(s / 60)}m${s % 60 || ""}`}
                      </button>
                    ))}
                  </div>
                  {restActive ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-lg font-mono font-bold ${restRemaining <= 5 ? "text-red-400 animate-pulse" : "text-orange-400"}`}>{formatTimer(restRemaining)}</span>
                      <button onClick={stopTimer} className="text-gray-400 hover:text-red-400 p-1"><X size={14} /></button>
                    </div>
                  ) : (
                    <button onClick={startTimer} className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-3 py-1.5 rounded-lg flex items-center gap-1 shrink-0">
                      <Play size={12} /> Go
                    </button>
                  )}
                </div>
              </div>
              <div className="p-4 md:p-5 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  <div><label className="text-xs text-gray-400 uppercase tracking-wide block mb-1">Date</label><input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm" /></div>
                  <div><label className="text-xs text-gray-400 uppercase tracking-wide block mb-1">Durée (min)</label><input type="number" value={formDuration} onChange={(e) => setFormDuration(+e.target.value)} className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm" min="1" /></div>
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide block mb-2">Ajouter un exercice</label>
                  <div className="flex gap-2 flex-nowrap overflow-x-auto scrollbar-hide pb-1 mb-2">{MUSCLE_GROUPS.map((mg) => (<button key={mg} onClick={() => setSelectedMuscle(mg)} className={`px-3 py-1.5 md:py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${selectedMuscle === mg ? "bg-orange-500 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`}>{mg}</button>))}</div>
                  <div className="flex gap-2 flex-wrap">{EXERCISE_LIBRARY[selectedMuscle]?.map((ex) => (<button key={ex} onClick={() => addExerciseToForm(ex)} className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-3 py-1.5 rounded-lg text-xs transition-colors border border-gray-600 hover:border-orange-500 flex items-center gap-2">
                    {exerciseMedia[ex]?.gifUrl && <img src={exerciseMedia[ex].gifUrl} alt="" className="w-6 h-6 rounded object-cover" loading="lazy" />}
                    + {ex}
                  </button>))}</div>
                </div>
                {formExercises.map((ex, exIdx) => (
                  <div key={exIdx} className="rounded-xl border border-gray-700 p-4" style={{ backgroundColor: "rgba(31,41,55,0.8)" }}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        {exerciseMedia[ex.name]?.gifUrl && (
                          <img src={exerciseMedia[ex.name].gifUrl} alt={ex.name} className="w-10 h-10 rounded-lg object-cover border border-gray-600 cursor-pointer hover:border-orange-500 transition-colors" onClick={() => setMediaModal(ex.name)} loading="lazy" />
                        )}
                        <div>
                          <span className="font-medium text-white text-sm">{ex.name}</span>
                          <span className="text-xs text-orange-400 ml-2">{ex.muscleGroup}</span>
                          {EXERCISE_MEDIA[ex.name]?.video && (
                            <button onClick={() => setMediaModal(ex.name)} className="ml-2 text-gray-400 hover:text-orange-400 inline-flex items-center gap-1 text-xs"><Play size={10} /> Vidéo</button>
                          )}
                        </div>
                      </div>
                      <button onClick={() => removeExercise(exIdx)} className="text-gray-500 hover:text-red-400"><Trash2 size={14} /></button>
                    </div>
                    {lastPerformances[ex.name] && (
                      <div className="bg-gray-700/40 rounded-lg p-2.5 mb-3 border border-gray-600/50">
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <Clock size={12} className="text-orange-400" />
                          <span className="text-xs text-orange-400 font-medium">Dernière perf. — {formatDate(lastPerformances[ex.name].date)}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {lastPerformances[ex.name].sets.map((s, i) => (
                            <span key={i} className="text-xs text-gray-300 bg-gray-600/50 px-2 py-0.5 rounded">{s.reps}×{s.weight}kg</span>
                          ))}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Max: {lastPerformances[ex.name].maxWeight}kg · Vol: {lastPerformances[ex.name].volume}kg</div>
                      </div>
                    )}
                    {ex.sets.map((set, setIdx) => (<SetRow key={setIdx} set={set} index={setIdx} onUpdate={(si, f, v) => updateSet(exIdx, si, f, v)} onRemove={(si) => removeSet(exIdx, si)} onComplete={(si) => handleSetComplete(exIdx, si)} completed={!!completedSets[`${exIdx}-${setIdx}`]} />))}
                    <button onClick={() => addSet(exIdx)} className="text-xs text-orange-400 hover:text-orange-300 mt-2 flex items-center gap-1"><Plus size={12} /> Ajouter une série</button>
                  </div>
                ))}
                <div><label className="text-xs text-gray-400 uppercase tracking-wide block mb-1">Notes</label><textarea value={formNotes} onChange={(e) => setFormNotes(e.target.value)} className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm resize-none" rows={2} placeholder="Ressenti, objectifs..." /></div>
              </div>
              <div className="flex gap-3 p-4 md:p-5 border-t border-gray-700 sticky bottom-0 bg-gray-800">
                <button onClick={resetForm} className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-200 py-3 md:py-2.5 rounded-lg text-sm font-medium transition-colors">Annuler</button>
                <button onClick={saveWorkout} disabled={formExercises.length === 0} className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-600 disabled:text-gray-400 text-white py-3 md:py-2.5 rounded-lg text-sm font-medium transition-colors">{editingWorkout ? "Enregistrer" : "Sauvegarder"}</button>
              </div>
            </div>
          </div>
        )}

        {/* Media Modal (ExerciseDB GIF + video + tips + instructions) */}
        {mediaModal && (EXERCISE_MEDIA[mediaModal] || exerciseMedia[mediaModal]) && (
          <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-end md:items-center justify-center px-0 md:px-4" onClick={() => setMediaModal(null)}>
            <div className="bg-gray-800 rounded-t-2xl md:rounded-2xl border-0 md:border border-gray-700 w-full max-w-xl shadow-2xl max-h-[85vh] md:max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between p-4 border-b border-gray-700 sticky top-0 bg-gray-800 z-10">
                <div className="flex items-center gap-3">
                  {exerciseMedia[mediaModal]?.gifUrl && <img src={exerciseMedia[mediaModal].gifUrl} alt={mediaModal} className="w-10 h-10 rounded-lg object-cover" />}
                  <h3 className="text-lg font-bold text-white">{mediaModal}</h3>
                </div>
                <button onClick={() => setMediaModal(null)} className="text-gray-400 hover:text-white"><X size={20} /></button>
              </div>
              <div className="p-4 space-y-4">
                {exerciseMedia[mediaModal]?.gifUrl && (
                  <div className="flex justify-center bg-gray-900 rounded-lg p-4">
                    <img src={exerciseMedia[mediaModal].gifUrl} alt={mediaModal} className="max-h-64 rounded-lg" />
                  </div>
                )}
                {EXERCISE_MEDIA[mediaModal]?.video && (
                  <div className="aspect-video rounded-lg overflow-hidden bg-black">
                    <iframe src={EXERCISE_MEDIA[mediaModal].video} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen title={mediaModal} />
                  </div>
                )}
                {EXERCISE_MEDIA[mediaModal]?.tips && (
                  <div className="flex gap-2 bg-orange-500/10 border border-orange-500/20 p-3 rounded-lg">
                    <Info size={16} className="text-orange-400 shrink-0 mt-0.5" />
                    <p className="text-sm text-gray-300">{EXERCISE_MEDIA[mediaModal].tips}</p>
                  </div>
                )}
                {exerciseMedia[mediaModal]?.instructions?.length > 0 && (
                  <div className="bg-gray-700/40 rounded-lg p-3">
                    <h4 className="text-xs text-gray-400 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <Info size={12} /> Instructions
                    </h4>
                    <ol className="text-sm text-gray-300 space-y-1 list-decimal list-inside">
                      {exerciseMedia[mediaModal].instructions.map((inst, i) => (
                        <li key={i}>{inst}</li>
                      ))}
                    </ol>
                  </div>
                )}
                {exerciseMedia[mediaModal]?.targetMuscles?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 items-center">
                    <span className="text-xs text-gray-500">Muscles ciblés :</span>
                    {exerciseMedia[mediaModal].targetMuscles.map((m, i) => (
                      <span key={i} className="text-xs bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full">{m}</span>
                    ))}
                    {exerciseMedia[mediaModal]?.secondaryMuscles?.map((m, i) => (
                      <span key={`s-${i}`} className="text-xs bg-gray-600/50 text-gray-400 px-2 py-0.5 rounded-full">{m}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Dashboard */}
        {activeTab === "dashboard" && !loading && analytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 md:gap-4">
              <StatCard icon={Calendar} label="Séances totales" value={analytics.totalSessions} color="text-orange-400" />
              <StatCard icon={Target} label="Volume total" value={Math.round(analytics.totalVolume / 1000)} unit="tonnes" color="text-blue-400" />
              <StatCard icon={Clock} label="Durée moyenne" value={analytics.avgDuration} unit="min" color="text-green-400" />
              <StatCard icon={Flame} label="Ce mois" value={analytics.last30} unit="séances" color="text-red-400" />
              {latestMeasure?.weight && (
                <StatCard icon={Activity} label="Poids actuel" value={latestMeasure.weight} unit="kg" color="text-purple-400" sub={weightDelta !== null ? `${weightDelta > 0 ? "+" : ""}${weightDelta} kg` : undefined} />
              )}
            </div>
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-3 md:p-5">
              <h3 className="text-sm font-semibold text-gray-300 mb-3 md:mb-4 uppercase tracking-wide">Volume hebdomadaire</h3>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={weeklyVolumeData}>
                  <defs><linearGradient id="vg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f97316" stopOpacity={0.3} /><stop offset="95%" stopColor="#f97316" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" /><XAxis dataKey="date" stroke="#6b7280" tick={{ fontSize: 11 }} /><YAxis stroke="#6b7280" tick={{ fontSize: 11 }} /><Tooltip content={customTooltip} />
                  <Area type="monotone" dataKey="volume" name="Volume" stroke="#f97316" fill="url(#vg)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-3 md:p-5">
              <h3 className="text-sm font-semibold text-gray-300 mb-3 md:mb-4 uppercase tracking-wide">Répartition musculaire</h3>
              <div className="grid gap-2">{muscleDistData.sort((a, b) => b.value - a.value).map((m) => { const pct = Math.round((m.value / Math.max(...muscleDistData.map((d) => d.value))) * 100); return (<div key={m.name} className="flex items-center gap-2 md:gap-3"><span className="text-xs text-gray-400 w-20 md:w-24 text-right truncate">{m.name}</span><div className="flex-1 bg-gray-700 rounded-full h-3 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-400" style={{ width: `${pct}%` }} /></div><span className="text-xs text-gray-300 w-10">{m.value}</span></div>); })}</div>
            </div>
          </div>
        )}
        {activeTab === "dashboard" && !loading && !analytics && (
          <div className="text-center py-16 text-gray-500"><Dumbbell size={48} className="mx-auto mb-4 opacity-20" /><p>Aucune séance enregistrée.</p></div>
        )}

        {/* Séances */}
        {activeTab === "log" && !loading && (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold">Historique</h2><span className="text-sm text-gray-400">{workouts.length} séances</span></div>
            {workouts.map((w) => (
              <div key={w.id} className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
                <button onClick={() => setExpandedWorkout(expandedWorkout === w.id ? null : w.id)} className="w-full flex items-center justify-between p-3 md:p-4 text-left hover:bg-gray-750 transition-colors gap-2">
                  <div className="min-w-0"><div className="font-medium text-sm text-white truncate">{formatDateFull(w.date)}</div><div className="text-xs text-gray-400 mt-0.5">{w.exercises.length} exercice{w.exercises.length > 1 ? "s" : ""} · {w.duration} min · {Math.round(w.exercises.reduce((s, e) => s + calcVolume(e.sets), 0))} kg</div></div>
                  <div className="flex items-center gap-2 shrink-0"><div className="hidden sm:flex gap-1 mr-2">{[...new Set(w.exercises.map((e) => e.muscleGroup))].slice(0, 3).map((mg) => (<span key={mg} className="bg-gray-700 text-gray-300 text-xs px-2 py-0.5 rounded-full">{mg}</span>))}</div>{expandedWorkout === w.id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}</div>
                </button>
                {expandedWorkout === w.id && (
                  <div className="border-t border-gray-700 p-4 space-y-4">
                    {w.exercises.map((ex, i) => (<div key={i}>
                      <div className="flex items-center gap-2 mb-2">
                        {exerciseMedia[ex.name]?.gifUrl && <img src={exerciseMedia[ex.name].gifUrl} alt={ex.name} className="w-8 h-8 rounded object-cover cursor-pointer border border-gray-600 hover:border-orange-500" onClick={() => setMediaModal(ex.name)} loading="lazy" />}
                        <span className="font-medium text-sm text-orange-400">{ex.name}</span>
                        <span className="text-xs text-gray-500">({ex.muscleGroup})</span>
                        {EXERCISE_MEDIA[ex.name]?.video && <button onClick={() => setMediaModal(ex.name)} className="text-gray-500 hover:text-orange-400"><Play size={12} /></button>}
                      </div>
                      <div className="ml-10">{ex.sets.map((set, si) => <SetRow key={si} set={set} index={si} readOnly />)}</div>
                    </div>))}
                    {w.notes && <div className="text-xs text-gray-400 italic bg-gray-700/40 p-3 rounded-lg">{w.notes}</div>}
                    <div className="flex flex-wrap gap-x-3 gap-y-2 pt-2 border-t border-gray-700">
                      <button onClick={() => editWorkout(w)} className="text-xs text-gray-400 hover:text-orange-400 flex items-center gap-1 py-1"><Edit3 size={12} /> Modifier</button>
                      <button onClick={() => saveAsRoutine(w)} className="text-xs text-gray-400 hover:text-orange-400 flex items-center gap-1 py-1"><Copy size={12} /> <span className="hidden sm:inline">Sauvegarder comme</span> Routine</button>
                      <button onClick={() => handleDeleteWorkout(w.id)} className="text-xs text-gray-400 hover:text-red-400 flex items-center gap-1 py-1"><Trash2 size={12} /> Supprimer</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Progression */}
        {activeTab === "progress" && !loading && (
          <div className="space-y-6">
            <div><label className="text-xs text-gray-400 uppercase tracking-wide block mb-2">Sélectionnez un exercice</label><select value={selectedExercise} onChange={(e) => setSelectedExercise(e.target.value)} className="bg-gray-800 text-white rounded-lg px-4 py-2.5 border border-gray-700 text-sm w-full max-w-xs"><option value="">-- Choisir --</option>{allExercises.map((ex) => <option key={ex} value={ex}>{ex}</option>)}</select></div>
            {selectedExercise && exerciseProgressionData.length > 0 && (<>
              <div className="bg-gray-800 rounded-xl border border-gray-700 p-3 md:p-5"><h3 className="text-sm font-semibold text-gray-300 mb-3 md:mb-4 uppercase tracking-wide">Charge max & 1RM estimé</h3><ResponsiveContainer width="100%" height={220}><LineChart data={exerciseProgressionData}><CartesianGrid strokeDasharray="3 3" stroke="#374151" /><XAxis dataKey="date" stroke="#6b7280" tick={{ fontSize: 11 }} /><YAxis stroke="#6b7280" tick={{ fontSize: 11 }} /><Tooltip content={customTooltip} /><Legend wrapperStyle={{ fontSize: 12 }} /><Line type="monotone" dataKey="maxCharge" name="Charge max (kg)" stroke="#f97316" strokeWidth={2} dot={{ fill: "#f97316", r: 3 }} /><Line type="monotone" dataKey="1RM estimé" name="1RM estimé (kg)" stroke="#3b82f6" strokeWidth={2} dot={{ fill: "#3b82f6", r: 3 }} strokeDasharray="5 5" /></LineChart></ResponsiveContainer></div>
              <div className="bg-gray-800 rounded-xl border border-gray-700 p-3 md:p-5"><h3 className="text-sm font-semibold text-gray-300 mb-3 md:mb-4 uppercase tracking-wide">Volume par séance</h3><ResponsiveContainer width="100%" height={200}><BarChart data={exerciseProgressionData}><CartesianGrid strokeDasharray="3 3" stroke="#374151" /><XAxis dataKey="date" stroke="#6b7280" tick={{ fontSize: 11 }} /><YAxis stroke="#6b7280" tick={{ fontSize: 11 }} /><Tooltip content={customTooltip} /><Bar dataKey="volume" name="Volume (kg)" fill="#f97316" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4"><StatCard icon={TrendingUp} label="Charge max" value={Math.max(...exerciseProgressionData.map((d) => d.maxCharge))} unit="kg" color="text-orange-400" /><StatCard icon={Award} label="1RM estimé" value={Math.max(...exerciseProgressionData.map((d) => d["1RM estimé"]))} unit="kg" color="text-blue-400" /><StatCard icon={Calendar} label="Séances" value={exerciseProgressionData.length} color="text-green-400" /></div>
            </>)}
            {selectedExercise && exerciseProgressionData.length === 0 && <div className="text-center text-gray-500 py-12">Aucune donnée.</div>}
            {!selectedExercise && <div className="text-center text-gray-500 py-12"><TrendingUp size={40} className="mx-auto mb-3 opacity-30" />Sélectionnez un exercice.</div>}
          </div>
        )}

        {/* Records */}
        {activeTab === "records" && !loading && analytics && (
          <div className="space-y-4"><h2 className="text-lg font-semibold mb-2">Records personnels</h2><div className="grid gap-3">{Object.entries(analytics.prs).sort(([, a], [, b]) => b.max - a.max).map(([name, pr]) => (<div key={name} className="bg-gray-800 rounded-xl border border-gray-700 p-3 md:p-4 flex items-center justify-between gap-3"><div className="min-w-0"><div className="font-medium text-sm text-white truncate">{name}</div><div className="text-xs text-gray-400 mt-0.5">{formatDate(pr.date)}</div></div><div className="flex items-center gap-3 md:gap-6 shrink-0"><div className="text-right"><div className="text-[10px] md:text-xs text-gray-500 uppercase">Max</div><div className="text-base md:text-lg font-bold text-orange-400">{pr.max} <span className="text-xs text-gray-400">kg</span></div></div><div className="text-right"><div className="text-[10px] md:text-xs text-gray-500 uppercase">1RM</div><div className="text-base md:text-lg font-bold text-blue-400">{pr.best1RM} <span className="text-xs text-gray-400">kg</span></div></div><Trophy size={18} className="text-yellow-500 opacity-60 hidden sm:block" /></div></div>))}</div></div>
        )}

        {/* Programmes (Templates) */}
        {activeTab === "templates" && !loading && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base md:text-lg font-semibold flex items-center gap-2"><ClipboardList size={20} className="text-orange-400" /> {isCoach ? "Programmes" : "Programmes"}</h2>
              <button onClick={() => { resetTemplateForm(); setShowTemplateForm(true); }} className="bg-orange-500 hover:bg-orange-600 text-white px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-medium flex items-center gap-1.5 md:gap-2 transition-colors shrink-0">
                <Plus size={14} /> <span className="hidden sm:inline">{isCoach ? "Nouveau programme" : "Nouvelle routine"}</span><span className="sm:hidden">Nouveau</span>
              </button>
            </div>

            {/* Assigned templates for users */}
            {!isCoach && !isAdmin && assignedTemplates.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide flex items-center gap-2"><UserCheck size={14} className="text-green-400" /> Programmes de mon coach</h3>
                {assignedTemplates.map((tpl) => (
                  <div key={tpl.id} className="bg-gray-800 rounded-xl border border-green-500/30 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="font-medium text-white">{tpl.name}</div>
                        {tpl.description && <div className="text-xs text-gray-400 mt-0.5">{tpl.description}</div>}
                        <div className="text-xs text-gray-500 mt-1">Par {tpl.creator?.name}</div>
                      </div>
                      <button onClick={() => startFromTemplate(tpl)} className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
                        <Play size={14} /> Démarrer
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {tpl.exercises.map((ex, i) => (
                        <div key={i} className="bg-gray-700/60 rounded-lg px-3 py-1.5 flex items-center gap-2">
                          {exerciseMedia[ex.name]?.gifUrl && <img src={exerciseMedia[ex.name].gifUrl} alt="" className="w-5 h-5 rounded object-cover" loading="lazy" />}
                          <span className="text-xs text-gray-300">{ex.name}</span>
                          <span className="text-xs text-gray-500">{ex.sets.length}×{ex.sets[0]?.targetReps || "?"}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Section title for personal routines (user) or coach templates */}
            {!isCoach && !isAdmin && templates.length > 0 && (
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide flex items-center gap-2"><Save size={14} className="text-orange-400" /> Mes routines</h3>
            )}

            {/* Template list */}
            {templates.length === 0 && assignedTemplates.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <ClipboardList size={40} className="mx-auto mb-3 opacity-30" />
                <p>{isCoach ? "Aucun programme créé." : "Aucune routine enregistrée."}</p>
                <p className="text-xs mt-1">{isCoach ? "Créez un programme et assignez-le à vos athlètes." : "Sauvegardez une séance comme routine depuis l'historique."}</p>
              </div>
            )}

            {templates.map((tpl) => (
              <div key={tpl.id} className="bg-gray-800 rounded-xl border border-gray-700 p-4">
                <div className="flex items-start sm:items-center justify-between mb-3 gap-2">
                  <div className="min-w-0">
                    <div className="font-medium text-white truncate">{tpl.name}</div>
                    {tpl.description && <div className="text-xs text-gray-400 mt-0.5 line-clamp-2">{tpl.description}</div>}
                    {isCoach && tpl.assignments?.length > 0 && (
                      <div className="flex items-center gap-1 mt-1">
                        <Users size={10} className="text-green-400" />
                        <span className="text-xs text-green-400 truncate">{tpl.assignments.map((a) => a.client.name).join(", ")}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 md:gap-2 shrink-0 flex-wrap justify-end">
                    <button onClick={() => startFromTemplate(tpl)} className="bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 px-2.5 md:px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"><Play size={12} /> <span className="hidden sm:inline">Démarrer</span></button>
                    {isCoach && <button onClick={() => openAssignModal(tpl.id)} className="bg-green-500/20 hover:bg-green-500/30 text-green-400 px-2.5 md:px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"><Users size={12} /> <span className="hidden sm:inline">Assigner</span></button>}
                    <button onClick={() => editTemplate(tpl)} className="text-gray-400 hover:text-orange-400 p-1"><Edit3 size={14} /></button>
                    <button onClick={() => handleDeleteTemplate(tpl.id)} className="text-gray-400 hover:text-red-400"><Trash2 size={14} /></button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {tpl.exercises.map((ex, i) => (
                    <div key={i} className="bg-gray-700/60 rounded-lg px-3 py-1.5 flex items-center gap-2">
                      {exerciseMedia[ex.name]?.gifUrl && <img src={exerciseMedia[ex.name].gifUrl} alt="" className="w-5 h-5 rounded object-cover" loading="lazy" />}
                      <span className="text-xs text-gray-300">{ex.name}</span>
                      <span className="text-xs text-gray-500">{ex.sets.length} sér. × {ex.sets[0]?.targetReps || "?"} reps</span>
                      {ex.sets[0]?.suggestedWeight && <span className="text-xs text-orange-400">{ex.sets[0].suggestedWeight}kg</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Template Form Modal */}
        {showTemplateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex items-start justify-center pt-0 md:pt-10 px-0 md:px-4 overflow-y-auto">
            <div className="bg-gray-800 rounded-none md:rounded-2xl border-0 md:border border-gray-700 w-full max-w-2xl min-h-screen md:min-h-0 md:mb-10 shadow-2xl">
              <div className="flex items-center justify-between p-4 md:p-5 border-b border-gray-700 sticky top-0 bg-gray-800 z-10">
                <h2 className="text-lg font-bold">{editingTemplate ? "Modifier le programme" : (isCoach ? "Nouveau programme" : "Nouvelle routine")}</h2>
                <button onClick={resetTemplateForm} className="text-gray-400 hover:text-white p-1"><X size={20} /></button>
              </div>
              <div className="p-4 md:p-5 space-y-5">
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide block mb-1">Nom du programme</label>
                  <input type="text" value={tplName} onChange={(e) => setTplName(e.target.value)} className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm" placeholder="ex: Push Day A" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide block mb-1">Description</label>
                  <textarea value={tplDescription} onChange={(e) => setTplDescription(e.target.value)} className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm resize-none" rows={2} placeholder="Description optionnelle..." />
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide block mb-2">Ajouter un exercice</label>
                  <div className="flex gap-2 flex-nowrap overflow-x-auto scrollbar-hide pb-1 mb-2">{MUSCLE_GROUPS.map((mg) => (<button key={mg} onClick={() => setTplSelectedMuscle(mg)} className={`px-3 py-1.5 md:py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${tplSelectedMuscle === mg ? "bg-orange-500 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`}>{mg}</button>))}</div>
                  <div className="flex gap-2 flex-wrap">{EXERCISE_LIBRARY[tplSelectedMuscle]?.map((ex) => (<button key={ex} onClick={() => addExerciseToTemplate(ex)} className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-3 py-1.5 rounded-lg text-xs transition-colors border border-gray-600 hover:border-orange-500 flex items-center gap-2">
                    {exerciseMedia[ex]?.gifUrl && <img src={exerciseMedia[ex].gifUrl} alt="" className="w-6 h-6 rounded object-cover" loading="lazy" />}
                    + {ex}
                  </button>))}</div>
                </div>
                {tplExercises.map((ex, exIdx) => (
                  <div key={exIdx} className="rounded-xl border border-gray-700 p-4" style={{ backgroundColor: "rgba(31,41,55,0.8)" }}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        {exerciseMedia[ex.name]?.gifUrl && <img src={exerciseMedia[ex.name].gifUrl} alt={ex.name} className="w-10 h-10 rounded-lg object-cover border border-gray-600" loading="lazy" />}
                        <div><span className="font-medium text-white text-sm">{ex.name}</span><span className="text-xs text-orange-400 ml-2">{ex.muscleGroup}</span></div>
                      </div>
                      <button onClick={() => removeTplExercise(exIdx)} className="text-gray-500 hover:text-red-400"><Trash2 size={14} /></button>
                    </div>
                    {ex.sets.map((set, setIdx) => (
                      <div key={setIdx} className="flex items-center gap-2 py-1">
                        <span className="text-gray-500 w-6 text-center text-sm">{setIdx + 1}</span>
                        <input type="number" value={set.targetReps} onChange={(e) => updateTplSet(exIdx, setIdx, "targetReps", +e.target.value)} className="bg-gray-700 text-white rounded px-2 py-1 w-16 text-center text-sm border border-gray-600 focus:border-orange-500 focus:outline-none" min="0" placeholder="reps" />
                        <span className="text-gray-500 text-xs">reps</span>
                        <input type="number" value={set.suggestedWeight || ""} onChange={(e) => updateTplSet(exIdx, setIdx, "suggestedWeight", e.target.value ? +e.target.value : null)} className="bg-gray-700 text-white rounded px-2 py-1 w-20 text-center text-sm border border-gray-600 focus:border-orange-500 focus:outline-none" min="0" step="0.5" placeholder="kg" />
                        <span className="text-gray-500 text-xs">kg (opt.)</span>
                        <button onClick={() => removeTplSet(exIdx, setIdx)} className="text-gray-600 hover:text-red-400 ml-auto"><X size={14} /></button>
                      </div>
                    ))}
                    <button onClick={() => addTplSet(exIdx)} className="text-xs text-orange-400 hover:text-orange-300 mt-2 flex items-center gap-1"><Plus size={12} /> Ajouter une série</button>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 p-4 md:p-5 border-t border-gray-700 sticky bottom-0 bg-gray-800">
                <button onClick={resetTemplateForm} className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-200 py-3 md:py-2.5 rounded-lg text-sm font-medium transition-colors">Annuler</button>
                <button onClick={saveTemplate} disabled={!tplName.trim() || tplExercises.length === 0} className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-600 disabled:text-gray-400 text-white py-3 md:py-2.5 rounded-lg text-sm font-medium transition-colors">{editingTemplate ? "Enregistrer" : "Créer"}</button>
              </div>
            </div>
          </div>
        )}

        {/* Assign Modal */}
        {showAssignModal && (
          <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-end md:items-center justify-center px-0 md:px-4" onClick={() => setShowAssignModal(null)}>
            <div className="bg-gray-800 rounded-t-2xl md:rounded-2xl border-0 md:border border-gray-700 w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between p-5 border-b border-gray-700">
                <h2 className="text-lg font-bold">Assigner aux athlètes</h2>
                <button onClick={() => setShowAssignModal(null)} className="text-gray-400 hover:text-white"><X size={20} /></button>
              </div>
              <div className="p-5 space-y-2 max-h-80 overflow-y-auto">
                {coachClients.length === 0 && <p className="text-gray-500 text-sm text-center py-4">Aucun athlète assigné.</p>}
                {coachClients.map((client) => (
                  <label key={client.id} className="flex items-center gap-3 bg-gray-700/50 rounded-lg p-3 cursor-pointer hover:bg-gray-700 transition-colors">
                    <input type="checkbox" checked={selectedClientIds.includes(client.id)} onChange={(e) => { if (e.target.checked) setSelectedClientIds([...selectedClientIds, client.id]); else setSelectedClientIds(selectedClientIds.filter((id) => id !== client.id)); }} className="w-4 h-4 rounded border-gray-600 text-orange-500 focus:ring-orange-500 bg-gray-700" />
                    <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-xs font-bold text-green-400">{client.avatar}</div>
                    <div>
                      <div className="text-sm font-medium text-white">{client.name}</div>
                      <div className="text-xs text-gray-400">{client.stats?.totalSessions || 0} séances</div>
                    </div>
                  </label>
                ))}
              </div>
              <div className="flex gap-3 p-5 border-t border-gray-700">
                <button onClick={() => setShowAssignModal(null)} className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-200 py-2.5 rounded-lg text-sm font-medium transition-colors">Annuler</button>
                <button onClick={handleAssign} disabled={selectedClientIds.length === 0} className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-gray-600 disabled:text-gray-400 text-white py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"><CheckCircle size={14} /> Assigner ({selectedClientIds.length})</button>
              </div>
            </div>
          </div>
        )}

        {/* Corps (Body Measurements) */}
        {activeTab === "body" && !measureLoading && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base md:text-lg font-semibold flex items-center gap-2"><Activity size={20} className="text-purple-400" /> Suivi corporel</h2>
              <button onClick={() => { resetMeasureForm(); setShowMeasureForm(true); }} className="bg-orange-500 hover:bg-orange-600 text-white px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-medium flex items-center gap-1.5 transition-colors shrink-0">
                <Plus size={14} /> Mesure
              </button>
            </div>

            {/* Weight & Body Fat Charts */}
            {weightChartData.length > 1 && (
              <div className="bg-gray-800 rounded-xl border border-gray-700 p-3 md:p-5">
                <h3 className="text-sm font-semibold text-gray-300 mb-3 md:mb-4 uppercase tracking-wide">Évolution du poids</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={weightChartData}>
                    <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} /><stop offset="95%" stopColor="#a855f7" stopOpacity={0} /></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" /><XAxis dataKey="date" stroke="#6b7280" tick={{ fontSize: 11 }} /><YAxis stroke="#6b7280" tick={{ fontSize: 11 }} domain={["auto", "auto"]} /><Tooltip content={customTooltip} />
                    <Area type="monotone" dataKey="poids" name="Poids (kg)" stroke="#a855f7" fill="url(#wg)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
            {bodyFatChartData.length > 1 && (
              <div className="bg-gray-800 rounded-xl border border-gray-700 p-3 md:p-5">
                <h3 className="text-sm font-semibold text-gray-300 mb-3 md:mb-4 uppercase tracking-wide">Masse grasse</h3>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={bodyFatChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" /><XAxis dataKey="date" stroke="#6b7280" tick={{ fontSize: 11 }} /><YAxis stroke="#6b7280" tick={{ fontSize: 11 }} unit="%" /><Tooltip content={customTooltip} />
                    <Line type="monotone" dataKey="% Gras" name="% Masse grasse" stroke="#ef4444" strokeWidth={2} dot={{ fill: "#ef4444", r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Stats cards */}
            {latestMeasure && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4">
                {latestMeasure.weight && <StatCard icon={Activity} label="Poids" value={latestMeasure.weight} unit="kg" color="text-purple-400" sub={weightDelta !== null ? `${weightDelta > 0 ? "+" : ""}${weightDelta} kg` : undefined} />}
                {latestMeasure.bodyFat && <StatCard icon={Target} label="Masse grasse" value={latestMeasure.bodyFat} unit="%" color="text-red-400" />}
                {latestMeasure.weight && <StatCard icon={Calendar} label="Dernière mesure" value={formatDate(latestMeasure.date)} color="text-gray-400" />}
              </div>
            )}

            {/* Measurement History */}
            {measurements.length > 0 ? (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Historique</h3>
                {[...measurements].sort((a, b) => b.date.localeCompare(a.date)).map((m, idx) => {
                  const prevM = [...measurements].sort((a, b) => b.date.localeCompare(a.date))[idx + 1];
                  const delta = m.weight && prevM?.weight ? Math.round((m.weight - prevM.weight) * 10) / 10 : null;
                  return (
                    <div key={m.id} className="bg-gray-800 rounded-xl border border-gray-700 p-3 md:p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-medium text-sm text-white">{formatDateFull(m.date)}</div>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            {m.weight && <span className="text-sm text-purple-400 font-medium">{m.weight} kg</span>}
                            {delta !== null && <span className={`text-xs px-1.5 py-0.5 rounded ${delta > 0 ? "bg-red-500/20 text-red-400" : delta < 0 ? "bg-green-500/20 text-green-400" : "bg-gray-700 text-gray-400"}`}>{delta > 0 ? "+" : ""}{delta} kg</span>}
                            {m.bodyFat && <span className="text-xs text-gray-400">{m.bodyFat}% gras</span>}
                            {(m.chest || m.waist || m.hips || m.arms || m.thighs) && <span className="text-xs text-gray-500">+ mensurations</span>}
                          </div>
                          {m.notes && <div className="text-xs text-gray-500 mt-1 italic">{m.notes}</div>}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => editMeasurement(m)} className="text-gray-400 hover:text-orange-400 p-1"><Edit3 size={14} /></button>
                          <button onClick={() => handleDeleteMeasurement(m.id)} className="text-gray-400 hover:text-red-400 p-1"><Trash2 size={14} /></button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-16 text-gray-500">
                <Activity size={48} className="mx-auto mb-4 opacity-20" />
                <p>Aucune mesure enregistrée.</p>
                <p className="text-xs mt-1">Ajoutez votre première mesure pour suivre votre évolution.</p>
              </div>
            )}
          </div>
        )}
        {activeTab === "body" && measureLoading && <Loader />}

        {/* Body Measurement Form Modal */}
        {showMeasureForm && (
          <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex items-start justify-center pt-0 md:pt-10 px-0 md:px-4 overflow-y-auto">
            <div className="bg-gray-800 rounded-none md:rounded-2xl border-0 md:border border-gray-700 w-full max-w-lg min-h-screen md:min-h-0 md:mb-10 shadow-2xl">
              <div className="flex items-center justify-between p-4 md:p-5 border-b border-gray-700 sticky top-0 bg-gray-800 z-10">
                <h2 className="text-lg font-bold">{editingMeasure ? "Modifier la mesure" : "Nouvelle mesure"}</h2>
                <button onClick={resetMeasureForm} className="text-gray-400 hover:text-white p-1"><X size={20} /></button>
              </div>
              <div className="p-4 md:p-5 space-y-4">
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide block mb-1">Date</label>
                  <input type="date" value={measureForm.date} onChange={(e) => setMeasureForm({ ...measureForm, date: e.target.value })} className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-400 uppercase tracking-wide block mb-1">Poids (kg)</label>
                    <input type="number" value={measureForm.weight} onChange={(e) => setMeasureForm({ ...measureForm, weight: e.target.value })} className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm" placeholder="75" step="0.1" min="0" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 uppercase tracking-wide block mb-1">Masse grasse (%)</label>
                    <input type="number" value={measureForm.bodyFat} onChange={(e) => setMeasureForm({ ...measureForm, bodyFat: e.target.value })} className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm" placeholder="15" step="0.1" min="0" max="100" />
                  </div>
                </div>
                <div>
                  <button onClick={() => setShowMeasureDetails(!showMeasureDetails)} className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 transition-colors">
                    {showMeasureDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />} Mensurations détaillées
                  </button>
                  {showMeasureDetails && (
                    <div className="grid grid-cols-2 gap-3 mt-3">
                      <div><label className="text-xs text-gray-400 block mb-1">Poitrine (cm)</label><input type="number" value={measureForm.chest} onChange={(e) => setMeasureForm({ ...measureForm, chest: e.target.value })} className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm" step="0.5" min="0" /></div>
                      <div><label className="text-xs text-gray-400 block mb-1">Taille (cm)</label><input type="number" value={measureForm.waist} onChange={(e) => setMeasureForm({ ...measureForm, waist: e.target.value })} className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm" step="0.5" min="0" /></div>
                      <div><label className="text-xs text-gray-400 block mb-1">Hanches (cm)</label><input type="number" value={measureForm.hips} onChange={(e) => setMeasureForm({ ...measureForm, hips: e.target.value })} className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm" step="0.5" min="0" /></div>
                      <div><label className="text-xs text-gray-400 block mb-1">Bras (cm)</label><input type="number" value={measureForm.arms} onChange={(e) => setMeasureForm({ ...measureForm, arms: e.target.value })} className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm" step="0.5" min="0" /></div>
                      <div><label className="text-xs text-gray-400 block mb-1">Cuisses (cm)</label><input type="number" value={measureForm.thighs} onChange={(e) => setMeasureForm({ ...measureForm, thighs: e.target.value })} className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm" step="0.5" min="0" /></div>
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide block mb-1">Notes</label>
                  <textarea value={measureForm.notes} onChange={(e) => setMeasureForm({ ...measureForm, notes: e.target.value })} className="bg-gray-700 text-white rounded-lg px-3 py-2 w-full border border-gray-600 focus:border-orange-500 focus:outline-none text-sm resize-none" rows={2} placeholder="Observations..." />
                </div>
              </div>
              <div className="flex gap-3 p-4 md:p-5 border-t border-gray-700 sticky bottom-0 bg-gray-800">
                <button onClick={resetMeasureForm} className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-200 py-3 md:py-2.5 rounded-lg text-sm font-medium transition-colors">Annuler</button>
                <button onClick={handleSaveMeasurement} disabled={!measureForm.weight && !measureForm.bodyFat && !measureForm.chest && !measureForm.waist && !measureForm.hips && !measureForm.arms && !measureForm.thighs} className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-600 disabled:text-gray-400 text-white py-3 md:py-2.5 rounded-lg text-sm font-medium transition-colors">{editingMeasure ? "Enregistrer" : "Sauvegarder"}</button>
              </div>
            </div>
          </div>
        )}

        {/* Coach */}
        {activeTab === "coach" && (isCoach || isAdmin) && <CoachPanel />}

        {/* Admin */}
        {activeTab === "admin" && isAdmin && <AdminPanel />}
      </main>
    </div>
  );
}

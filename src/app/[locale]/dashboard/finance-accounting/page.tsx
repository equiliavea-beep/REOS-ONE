"use client";

import { ModuleFeatureSuite } from "@/components/modules/ModuleFeatureSuite";

import { useState } from "react";
import {
  BookOpen,
  Plus,
  Search,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  Wallet,
  RefreshCcw,
  CreditCard,
  Banknote,
  Landmark,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ModuleCover } from "@/components/modules/ModuleCover";

interface JournalEntry {
  id: string;
  date: string;
  account: string;
  label: string;
  project: string;
  dossier: string;
  debit: number;
  credit: number;
  category: "charges" | "recettes" | "amortissements" | "tva";
  status: "validée" | "en_cours" | "a_approcher" | "rapprochee" | "a_revoir";
}

interface Imputation {
  id: string;
  entryId: string;
  project: string;
  dossier: string;
  centre: string;
  item: string;
  rate: number;
  amount: number;
  status: "validée" | "en_cours" | "a_revoir";
}

interface Reconciliation {
  id: string;
  account: string;
  bankName: string;
  balance: number;
  uncleared: number;
  difference: number;
  status: "rapprochee" | "en_cours" | "a_verifier";
}

const entries: JournalEntry[] = [
  { id: "EC-2026-0001", date: "2026-01-05", account: "6064 - Sous-traitance", label: "Travaux de terrassement - chantier n°221", project: "Maison XYZ", dossier: "D-1042", debit: 45000, credit: 0, category: "charges", status: "validée" },
  { id: "EC-2026-0002", date: "2026-01-07", account: "4111 - Clients", label: "Facture chantier n°221", project: "Maison XYZ", dossier: "D-1042", debit: 0, credit: 68500, category: "recettes", status: "rapprochee" },
  { id: "EC-2026-0003", date: "2026-01-12", account: "4455 - TVA collectée", label: "TVA sur facture 221", project: "Maison XYZ", dossier: "D-1042", debit: 0, credit: 6205, category: "tva", status: "a_approcher" },
  { id: "EC-2026-0004", date: "2026-01-18", account: "5050 - Transport", label: "Transport matériaux - livraison béton", project: "Bâtiment", dossier: "D-1108", debit: 12400, credit: 0, category: "charges", status: "en_cours" },
  { id: "EC-2026-0005", date: "2026-01-22", account: "6210 - Rémunérations", label: "Paie du personnel - janvier", project: "Maison XYZ", dossier: "D-1042", debit: 18250, credit: 0, category: "charges", status: "validée" },
  { id: "EC-2026-0006", date: "2026-01-28", account: "4456 - Épargne retraite", label: "Cotisations retraite salariés", project: "Bâtiment", dossier: "D-1108", debit: 0, credit: 2150, category: "tva", status: "rapprochee" },
  { id: "EC-2026-0007", date: "2026-02-03", account: "2101 - Banque", label: "Affectation chèque d'usure", project: "Maison XYZ", dossier: "D-1042", debit: 0, credit: 45000, category: "charges", status: "a_approcher" },
  { id: "EC-2026-0008", date: "2026-02-06", account: "6811 - Amortissements", label: "Amortissement bâtiment 2026", project: "Bâtiment", dossier: "D-1108", debit: 6300, credit: 0, category: "amortissements", status: "validée" },
];

const imputations: Imputation[] = [
  { id: "IM-001", entryId: "EC-2026-0001", project: "Maison XYZ", dossier: "D-1042", centre: "A - Séjour", item: "Terrassement", rate: 100, amount: 45000, status: "validée" },
  { id: "IM-002", entryId: "EC-2026-0002", project: "Maison XYZ", dossier: "D-1042", centre: "B - Chantier", item: "Facture 221", rate: 100, amount: 68500, status: "validée" },
  { id: "IM-003", entryId: "EC-2026-0004", project: "Bâtiment", dossier: "D-1108", centre: "A - Séjour", item: "Transport", rate: 60, amount: 7440, status: "en_cours" },
  { id: "IM-004", entryId: "EC-2026-0004", project: "Bâtiment", dossier: "D-1108", centre: "C - Infrastructure", item: "Transport", rate: 40, amount: 4960, status: "en_cours" },
  { id: "IM-005", entryId: "EC-2026-0007", project: "Maison XYZ", dossier: "D-1042", centre: "B - Chantier", item: "Affectation chèque", rate: 100, amount: 45000, status: "a_revoir" },
  { id: "IM-006", entryId: "EC-2026-0008", project: "Bâtiment", dossier: "D-1108", centre: "C - Infrastructure", item: "Amortissement", rate: 100, amount: 6300, status: "validée" },
];

const reconciliations: Reconciliation[] = [
  { id: "R-001", account: "5111 - Banque", bankName: "Banque Populaire", balance: 1240500, uncleared: 480000, difference: 0, status: "rapprochee" },
  { id: "R-002", account: "5120 - Compte courant", bankName: "Crédit Mutuel", balance: 86200, uncleared: 12400, difference: 0, status: "en_cours" },
  { id: "R-003", account: "4455 - TVA collectée", bankName: "Service TVA", balance: 32400, uncleared: 6205, difference: 0, status: "a_verifier" },
  { id: "R-004", account: "4111 - Clients", bankName: "Comptes clients", balance: 540000, uncleared: 18500, difference: 0, status: "en_cours" },
  { id: "R-005", account: "4011 - Fournisseurs", bankName: "Comptes fournisseurs", balance: 210000, uncleared: 4300, difference: 0, status: "rapprochee" },
];

const statusStyles: Record<string, string> = {
  validée: "bg-green-100 text-green-700",
  en_cours: "bg-blue-100 text-blue-700",
  a_approcher: "bg-amber-100 text-amber-700",
  rapprochee: "bg-emerald-100 text-emerald-700",
  a_verifier: "bg-rose-100 text-rose-700",
  a_revoir: "bg-amber-100 text-amber-700",
};

const statusLabels: Record<string, string> = {
  validée: "Validée",
  en_cours: "En cours",
  a_approcher: "À rapprocher",
  rapprochee: "Rapprochée",
  a_verifier: "À vérifier",
  a_revoir: "À revoir",
};

const categoryLabels: Record<string, string> = {
  charges: "Charges",
  recettes: "Recettes",
  amortissements: "Amortissements",
  tva: "TVA",
};

const eur = (n: number) => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });

export default function FinanceAccountingPage() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<JournalEntry | null>(null);

  const filtered = entries.filter((e) => {
    const matchSearch =
      e.id.toLowerCase().includes(search.toLowerCase()) ||
      e.label.toLowerCase().includes(search.toLowerCase()) ||
      e.project.toLowerCase().includes(search.toLowerCase()) ||
      e.account.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === "all" || e.category === categoryFilter;
    const matchStatus = statusFilter === "all" || e.status === statusFilter;
    return matchSearch && matchCategory && matchStatus;
  });

  const totalDebit = filtered.reduce((s, e) => s + e.debit, 0);
  const totalCredit = filtered.reduce((s, e) => s + e.credit, 0);
  const unclearedCount = entries.filter((e) => e.status === "a_approcher").length;
  const imputationRate = Math.round((imputations.filter((i) => i.status === "validée").length / imputations.length) * 100);

  const selectedImputations = imputations.filter((i) => i.entryId === selected?.id);

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <ModuleCover moduleKey="finance-accounting" compact />
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-purple-600" />
              Comptabilité Projet
            </h1>
            <p className="text-sm text-gray-500">
              Comptabilité analytique, imputations et rapprochements bancaires par projet.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="gap-2">
              <FileText className="h-4 w-4" />
              Exporter le journal
            </Button>
            <Button className="gap-2 bg-purple-600 hover:bg-purple-700 text-white">
              <Plus className="h-4 w-4" />
              Saisir une écriture
            </Button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardKpi icon={BookOpen} label="Écritures du journal" value={String(entries.length)} sub="Sur la période sélectionnée" color="text-purple-600" bg="bg-purple-100" />
          <CardKpi icon={Wallet} label="Balance (débits/crédits)" value={eur(totalDebit)} sub={`Crédits : ${eur(totalCredit)}`} color="text-blue-600" bg="bg-blue-100" />
          <CardKpi icon={AlertTriangle} label="Écritures à rapprocher" value={String(unclearedCount)} sub="Requiert un contrôle" color="text-amber-600" bg="bg-amber-100" />
          <CardKpi icon={CheckCircle2} label="Imputations validées" value={`${imputationRate}%`} sub={`${imputations.filter((i) => i.status === "validée").length} lignes validées`} color="text-green-600" bg="bg-green-100" />
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un écriture, un projet…"
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 rounded-md border border-gray-200 dark:border-obsidian/20 bg-white dark:bg-walnut-shell px-3 text-sm text-gray-700 dark:text-gray-200"
            >
              <option value="all">Toutes catégories</option>
              <option value="charges">Charges</option>
              <option value="recettes">Recettes</option>
              <option value="amortissements">Amortissements</option>
              <option value="tva">TVA</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-md border border-gray-200 dark:border-obsidian/20 bg-white dark:bg-walnut-shell px-3 text-sm text-gray-700 dark:text-gray-200"
            >
              <option value="all">Tous statuts</option>
              <option value="validée">Validée</option>
              <option value="en_cours">En cours</option>
              <option value="a_approcher">À rapprocher</option>
              <option value="rapprochee">Rapprochée</option>
            </select>
          </div>
        </div>

        {/* Journal table */}
        <Card className="border-obsidian/10">
          <CardHeader className="border-b border-obsidian/10">
            <CardTitle className="font-modernera text-lg">Journal des écritures</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-gray-500 bg-obsidian/5">
                  <th className="px-4 py-3 font-medium">N° comptable</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Compte</th>
                  <th className="px-4 py-3 font-medium">Libellé</th>
                  <th className="px-4 py-3 font-medium">Projet / Dossier</th>
                  <th className="px-4 py-3 font-medium text-right">Débit</th>
                  <th className="px-4 py-3 font-medium text-right">Crédit</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr
                    key={e.id}
                    onClick={() => setSelected(e)}
                    className="border-t border-obsidian/10 cursor-pointer hover:bg-obsidian/5 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-gray-600 dark:text-gray-300">{e.id}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{e.date}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{e.account}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200 max-w-xs truncate" title={e.label}>{e.label}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{e.project} <span className="text-gray-400">/ {e.dossier}</span></td>
                    <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-200">{e.debit > 0 ? eur(e.debit) : "—"}</td>
                    <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-200">{e.credit > 0 ? eur(e.credit) : "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${statusStyles[e.status] ?? "bg-gray-100 text-gray-600"}`}>
                        {e.status === "rapprochee" || e.status === "validée" ? <CheckCircle2 className="h-3 w-3" /> : e.status === "a_approcher" || e.status === "a_revoir" ? <AlertTriangle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                        {statusLabels[e.status] ?? e.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                      Aucune écriture ne correspond aux filtres.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Imputations & reconciliations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="border-obsidian/10">
            <CardHeader className="border-b border-obsidian/10">
              <CardTitle className="font-modernera text-lg flex items-center gap-2">
                <Building2 className="h-5 w-5 text-blue-600" />
                Imputations analytiques
              </CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-gray-500 bg-obsidian/5">
                    <th className="px-4 py-3 font-medium">Écriture</th>
                    <th className="px-4 py-3 font-medium">Projet / Dossier</th>
                    <th className="px-4 py-3 font-medium">Centre</th>
                    <th className="px-4 py-3 font-medium">Poste</th>
                    <th className="px-4 py-3 font-medium text-right">Montant</th>
                    <th className="px-4 py-3 font-medium">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {imputations.map((i) => (
                    <tr key={i.id} className="border-t border-obsidian/10">
                      <td className="px-4 py-3 font-mono text-xs text-gray-600 dark:text-gray-300">{i.entryId}</td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{i.project} <span className="text-gray-400">/ {i.dossier}</span></td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{i.centre}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{i.item} <span className="text-gray-400">({i.rate}%)</span></td>
                      <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-200">{eur(i.amount)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs ${statusStyles[i.status] ?? "bg-gray-100 text-gray-600"}`}>
                          {statusLabels[i.status] ?? i.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="border-obsidian/10">
            <CardHeader className="border-b border-obsidian/10">
              <CardTitle className="font-modernera text-lg flex items-center gap-2">
                <RefreshCcw className="h-5 w-5 text-green-600" />
                Rapprochements bancaires
              </CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-gray-500 bg-obsidian/5">
                    <th className="px-4 py-3 font-medium">Compte</th>
                    <th className="px-4 py-3 font-medium">Banque / Tier</th>
                    <th className="px-4 py-3 font-medium text-right">Solde</th>
                    <th className="px-4 py-3 font-medium text-right">Non-imprûté</th>
                    <th className="px-4 py-3 font-medium">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {reconciliations.map((r) => (
                    <tr key={r.id} className="border-t border-obsidian/10">
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{r.account}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{r.bankName || "—"}</td>
                      <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-200">{eur(r.balance)}</td>
                      <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-200">{eur(r.uncleared)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${statusStyles[r.status] ?? "bg-gray-100 text-gray-600"}`}>
                          {r.status === "rapprochee" ? <CheckCircle2 className="h-3 w-3" /> : r.status === "a_verifier" ? <AlertTriangle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                          {statusLabels[r.status] ?? r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Detail modal */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelected(null)}>
            <div className="bg-white dark:bg-walnut-shell rounded-lg shadow-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-obsidian/10">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-modernera text-lg text-walnut-shell">{selected.id}</h2>
                    <p className="text-sm text-obsidian/60">{selected.date} · {categoryLabels[selected.category]}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>Fermer</Button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <DetailItem label="Compte" value={selected.account} />
                  <DetailItem label="Projet / Dossier" value={`${selected.project} / ${selected.dossier}`} />
                  <DetailItem label="Débit" value={eur(selected.debit)} />
                  <DetailItem label="Crédit" value={eur(selected.credit)} />
                  <DetailItem label="Statut" value={statusLabels[selected.status] ?? selected.status} />
                  <DetailItem label="Libellé" value={selected.label} />
                </div>

                <div>
                  <h3 className="font-semibold text-walnut-shell mb-2">Lignes d'imputations</h3>
                  {selectedImputations.length === 0 ? (
                    <p className="text-sm text-obsidian/60">Aucune imputation analytique associée à cette écriture.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-xs uppercase tracking-wider text-gray-500 bg-obsidian/5">
                            <th className="px-3 py-2 font-medium">Projet / Dossier</th>
                            <th className="px-3 py-2 font-medium">Centre</th>
                            <th className="px-3 py-2 font-medium">Poste</th>
                            <th className="px-3 py-2 font-medium text-right">Montant</th>
                            <th className="px-3 py-2 font-medium">Statut</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedImputations.map((i) => (
                            <tr key={i.id} className="border-t border-obsidian/10">
                              <td className="px-3 py-2 text-gray-700 dark:text-gray-200">{i.project} / {i.dossier}</td>
                              <td className="px-3 py-2 text-gray-600 dark:text-gray-300">{i.centre}</td>
                              <td className="px-3 py-2 text-gray-600 dark:text-gray-300">{i.item} ({i.rate}%)</td>
                              <td className="px-3 py-2 text-right text-gray-700 dark:text-gray-200">{eur(i.amount)}</td>
                              <td className="px-3 py-2">
                                <span className={`inline-flex px-2 py-1 rounded-full text-xs ${statusStyles[i.status] ?? "bg-gray-100 text-gray-600"}`}>
                                  {statusLabels[i.status] ?? i.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-obsidian/10">
                  <Button variant="outline">
                    <Landmark className="h-4 w-4 mr-2" />
                    Rapprocher
                  </Button>
                  <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Modifier l'imputation
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <ModuleFeatureSuite moduleKey="finance-accounting" />
    </DashboardLayout>
  );
}

function CardKpi({ icon: Icon, label, value, sub, color, bg }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; sub: string; color: string; bg: string }) {
  return (
    <div className="bg-white dark:bg-obsidian/10 rounded-lg border border-obsidian/10 p-4">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-sm text-obsidian/60">{label}</p>
          <p className="mt-1 font-modernera text-xl font-bold text-walnut-shell">{value}</p>
          <p className="text-xs text-obsidian/40">{sub}</p>
        </div>
        <div className={`h-9 w-9 rounded-lg ${bg} ${color} flex items-center justify-center flex-shrink-0`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-obsidian/60">{label}</p>
      <p className="text-sm font-medium text-walnut-shell break-words">{value}</p>
    </div>
  );
}
'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { GoogleMap, MapLegend, MapControls, MapParcel } from '@/components/maps/GoogleMap';
import {
  Plus,
  Search,
  Filter,
  MapPin,
  Map,
  List,
  Grid,
  Download,
  Settings,
  ChevronDown,
  Loader2,
  AlertTriangle,
  DollarSign,
  Tag,
} from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'all', label: 'parcels.status.all' },
  { value: 'prospecting', label: 'parcels.status.prospecting' },
  { value: 'under_negotiation', label: 'parcels.status.under_negotiation' },
  { value: 'due_diligence', label: 'parcels.status.due_diligence' },
  { value: 'acquired', label: 'parcels.status.acquired' },
  { value: 'disposed', label: 'parcels.status.disposed' },
  { value: 'archived', label: 'parcels.status.archived' },
];

const MOCK_PARCELS: MapParcel[] = [
  {
    id: '1',
    reference: 'PAR-2024-001',
    cadastre_ref: '075101000A0012',
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [2.3400, 48.8600], [2.3450, 48.8600], [2.3450, 48.8650], [2.3400, 48.8650], [2.3400, 48.8600]
      ]]
    },
    centroid: { lat: 48.8625, lng: 2.3425 },
    status: 'acquired',
    area_sqm: 5240,
    address: { formatted: '15 Rue de la Paix, 75002 Paris', city: 'Paris', postal_code: '75002' },
    acquisition_price: 2850000,
    current_value: 3200000,
  },
  {
    id: '2',
    reference: 'PAR-2024-002',
    cadastre_ref: '075108000B0045',
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [2.3500, 48.8700], [2.3550, 48.8700], [2.3550, 48.8750], [2.3500, 48.8750], [2.3500, 48.8700]
      ]]
    },
    centroid: { lat: 48.8725, lng: 2.3525 },
    status: 'under_negotiation',
    area_sqm: 3180,
    address: { formatted: '42 Avenue des Champs-Élysées, 75008 Paris', city: 'Paris', postal_code: '75008' },
    acquisition_price: 4200000,
  },
  {
    id: '3',
    reference: 'PAR-2024-003',
    cadastre_ref: '075116000C0078',
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [2.3600, 48.8800], [2.3650, 48.8800], [2.3650, 48.8850], [2.3600, 48.8850], [2.3600, 48.8800]
      ]]
    },
    centroid: { lat: 48.8825, lng: 2.3625 },
    status: 'due_diligence',
    area_sqm: 1850,
    address: { formatted: '8 Place de la Concorde, 75008 Paris', city: 'Paris', postal_code: '75008' },
  },
  {
    id: '4',
    reference: 'PAR-2024-004',
    cadastre_ref: '075104000D0023',
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [2.3300, 48.8500], [2.3350, 48.8500], [2.3350, 48.8550], [2.3300, 48.8550], [2.3300, 48.8500]
      ]]
    },
    centroid: { lat: 48.8525, lng: 2.3325 },
    status: 'prospecting',
    area_sqm: 7600,
    address: { formatted: '25 Boulevard Saint-Germain, 75005 Paris', city: 'Paris', postal_code: '75005' },
  },
  {
    id: '5',
    reference: 'PAR-2024-005',
    cadastre_ref: '075110000E0056',
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [2.3700, 48.8900], [2.3750, 48.8900], [2.3750, 48.8950], [2.3700, 48.8950], [2.3700, 48.8900]
      ]]
    },
    centroid: { lat: 48.8925, lng: 2.3725 },
    status: 'acquired',
    area_sqm: 4320,
    address: { formatted: '10 Rue de Rivoli, 75001 Paris', city: 'Paris', postal_code: '75001' },
    acquisition_price: 3800000,
    current_value: 4100000,
  },
  {
    id: '6',
    reference: 'PAR-2024-006',
    cadastre_ref: '075112000F0089',
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [2.3800, 48.8550], [2.3850, 48.8550], [2.3850, 48.8600], [2.3800, 48.8600], [2.3800, 48.8550]
      ]]
    },
    centroid: { lat: 48.8575, lng: 2.3825 },
    status: 'archived',
    area_sqm: 2950,
    address: { formatted: '55 Rue du Faubourg Saint-Honoré, 75008 Paris', city: 'Paris', postal_code: '75008' },
    acquisition_price: 1950000,
    current_value: 2100000,
  },
];

export default function LandParcelsPage() {
  const t = useTranslations('landParcels');
  const router = useRouter();
  const pathname = usePathname();
  const locale = pathname.split('/')[1];

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [selectedParcel, setSelectedParcel] = useState<MapParcel | null>(null);
  const [mapCenter, setMapCenter] = useState({ lat: 48.8566, lng: 2.3522 });
  const [mapZoom, setMapZoom] = useState(12);
  const [drawMode, setDrawMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const filteredParcels = MOCK_PARCELS.filter((parcel) => {
    const matchesSearch =
      parcel.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
      parcel.cadastre_ref?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      parcel.address?.formatted?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      parcel.address?.city?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || parcel.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: MOCK_PARCELS.length,
    acquired: MOCK_PARCELS.filter((p) => p.status === 'acquired').length,
    inProgress: MOCK_PARCELS.filter((p) =>
      ['prospecting', 'under_negotiation', 'due_diligence'].includes(p.status)
    ).length,
    totalArea: MOCK_PARCELS.reduce((sum, p) => sum + p.area_sqm, 0),
    totalValue: MOCK_PARCELS.reduce((sum, p) => sum + (p.acquisition_price || 0), 0),
  };

  const handleParcelClick = useCallback((parcel: MapParcel) => {
    setSelectedParcel(parcel);
    if (parcel.centroid) {
      setMapCenter(parcel.centroid);
      setMapZoom(16);
    }
  }, []);

  const handleMapClick = useCallback((coordinates: { lat: number; lng: number }) => {
    setMapCenter(coordinates);
  }, []);

  const handleDrawComplete = useCallback((geometry: any) => {
    // TODO: Create new parcel from drawn geometry
    console.log('New parcel geometry:', geometry);
    setDrawMode(false);
  }, []);

  const handleCenterMap = useCallback(() => {
    if (selectedParcel?.centroid) {
      setMapCenter(selectedParcel.centroid);
      setMapZoom(16);
    } else {
      setMapCenter({ lat: 48.8566, lng: 2.3522 });
      setMapZoom(12);
    }
  }, [selectedParcel]);

  const handleLocateUser = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setMapCenter(coords);
          setMapZoom(15);
        },
        () => {
          alert(t('map.geolocation_error'));
        }
      );
    }
  }, [t]);

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Page Header */}
      <div className="border-b border-border-primary bg-white">
        <div className="container-custom px-4 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-text-primary">{t('title')}</h1>
              <p className="text-text-secondary mt-1">{t('subtitle')}</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="w-4 h-4" />
                {t('actions.export')}
              </Button>
              <Button variant="outline" size="sm" className="gap-2">
                <Settings className="w-4 h-4" />
                {t('actions.settings')}
              </Button>
              <Button className="gap-2" onClick={() => router.push(`/${locale}/land-parcels/new`)}>
                <Plus className="w-4 h-4" />
                {t('actions.new_parcel')}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="container-custom px-4 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary">{t('stats.total_parcels')}</p>
                  <p className="text-2xl font-bold text-text-primary">{stats.total}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary">{t('stats.acquired')}</p>
                  <p className="text-2xl font-bold text-text-primary">{stats.acquired}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                  <Tag className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary">{t('stats.in_progress')}</p>
                  <p className="text-2xl font-bold text-text-primary">{stats.inProgress}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary">{t('stats.total_area')}</p>
                  <p className="text-2xl font-bold text-text-primary">
                    {stats.totalArea.toLocaleString('fr-FR')} m²
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Map className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content */}
      <div className="container-custom px-4 pb-8">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar - Filters & List */}
          <div className="lg:col-span-1 space-y-6">
            {/* Search & Filters */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  {t('filters.title')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="block text-sm font-medium text-text-secondary mb-1">
                    {t('filters.search')}
                  </Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <Input
                      placeholder={t('filters.search_placeholder')}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Separator />

                <div>
                  <Label className="block text-sm font-medium text-text-secondary mb-1">
                    {t('filters.status')}
                  </Label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-border-primary rounded-lg bg-white text-text-primary focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {t(opt.label)}
                      </option>
                    ))}
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* Parcel List */}
            <Card className="flex flex-col h-[calc(100vh-300px)]">
              <CardHeader className="pb-3 flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <List className="w-4 h-4" />
                  {t('list.title')} ({filteredParcels.length})
                </CardTitle>
                <div className="flex items-center gap-1">
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => setViewMode('list')}
                    className="h-8 w-8"
                  >
                    <List className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => setViewMode('grid')}
                    className="h-8 w-8"
                  >
                    <Grid className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'map' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => setViewMode('map')}
                    className="h-8 w-8"
                  >
                    <Map className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-0">
                {isLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  </div>
                ) : filteredParcels.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center px-4">
                    <MapPin className="w-12 h-12 text-text-muted mb-3" />
                    <p className="text-text-secondary">{t('list.empty')}</p>
                    <p className="text-sm text-text-muted mt-1">{t('list.empty_description')}</p>
                  </div>
                ) : viewMode === 'map' ? (
                  <div className="h-full">
                    <GoogleMap
                      apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''}
                      center={mapCenter}
                      zoom={mapZoom}
                      parcels={filteredParcels}
                      selectedParcelId={selectedParcel?.id}
                      onParcelClick={handleParcelClick}
                      onMapClick={handleMapClick}
                      drawMode={drawMode}
                      onDrawComplete={handleDrawComplete}
                      height="100%"
                      className="rounded-none"
                    />
                  </div>
                ) : viewMode === 'grid' ? (
                  <div className="p-4 space-y-3">
                    {filteredParcels.map((parcel) => (
                      <ParcelCard
                        key={parcel.id}
                        parcel={parcel}
                        isSelected={selectedParcel?.id === parcel.id}
                        onClick={() => handleParcelClick(parcel)}
                        locale={locale}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="p-4 space-y-3">
                    {filteredParcels.map((parcel) => (
                      <ParcelListItem
                        key={parcel.id}
                        parcel={parcel}
                        isSelected={selectedParcel?.id === parcel.id}
                        onClick={() => handleParcelClick(parcel)}
                        locale={locale}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Map Panel */}
          <div className="lg:col-span-3 space-y-6">
            <Card className="flex flex-col h-[70vh] min-h-[500px]">
              <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Map className="w-4 h-4" />
                  {t('map.title')}
                </CardTitle>
                <MapControls
                  mapType="satellite"
                  onMapTypeChange={() => {}}
                  onCenterMap={handleCenterMap}
                  onToggleDrawMode={() => setDrawMode(!drawMode)}
                  drawMode={drawMode}
                  onLocateUser={handleLocateUser}
                />
              </CardHeader>
              <CardContent className="flex-1 p-0 relative">
                <GoogleMap
                  apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''}
                  center={mapCenter}
                  zoom={mapZoom}
                  parcels={filteredParcels}
                  selectedParcelId={selectedParcel?.id}
                  onParcelClick={handleParcelClick}
                  onMapClick={handleMapClick}
                  drawMode={drawMode}
                  onDrawComplete={handleDrawComplete}
                  height="100%"
                  className="rounded-none"
                />
                {selectedParcel && (
                  <div className="absolute bottom-4 right-4 z-10">
                    <MapLegend parcels={filteredParcels} />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Selected Parcel Details */}
            {selectedParcel && (
              <Card>
                <CardHeader className="pb-3 flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {t('detail.title')}: {selectedParcel.reference}
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedParcel(null)}
                    className="gap-1"
                  >
                    <ChevronDown className="w-4 h-4" />
                    {t('detail.close')}
                  </Button>
                </CardHeader>
                <CardContent>
                  <ParcelDetailPanel parcel={selectedParcel} locale={locale} />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ParcelCard({
  parcel,
  isSelected,
  onClick,
  locale,
}: {
  parcel: MapParcel;
  isSelected: boolean;
  onClick: () => void;
  locale: string;
}) {
  const t = useTranslations('landParcels');
  const statusColors: Record<string, string> = {
    prospecting: 'bg-blue-100 text-blue-700',
    under_negotiation: 'bg-amber-100 text-amber-700',
    due_diligence: 'bg-violet-100 text-violet-700',
    acquired: 'bg-green-100 text-green-700',
    disposed: 'bg-red-100 text-red-700',
    archived: 'bg-gray-100 text-gray-700',
  };

  const statusLabels: Record<string, string> = {
    prospecting: t('status.prospecting'),
    under_negotiation: t('status.under_negotiation'),
    due_diligence: t('status.due_diligence'),
    acquired: t('status.acquired'),
    disposed: t('status.disposed'),
    archived: t('status.archived'),
  };

  return (
    <button
      onClick={onClick}
      className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
        isSelected
          ? 'border-primary bg-primary/5'
          : 'border-border-primary hover:border-primary/50 hover:bg-surface-muted'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="font-semibold text-text-primary truncate">{parcel.reference}</span>
            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusColors[parcel.status]}`}>
              {statusLabels[parcel.status]}
            </span>
          </div>
          {parcel.cadastre_ref && (
            <p className="text-sm text-text-muted mb-1">{t('fields.cadastre')}: {parcel.cadastre_ref}</p>
          )}
          {parcel.address?.formatted && (
            <p className="text-sm text-text-secondary mb-2 truncate">
              <MapPin className="w-3 h-3 inline mr-1" />
              {parcel.address.formatted}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-4 text-sm text-text-secondary">
            <span className="flex items-center gap-1">
              <Tag className="w-3 h-3" />
              {parcel.area_sqm.toLocaleString('fr-FR')} m²
            </span>
            {parcel.acquisition_price && (
              <span className="flex items-center gap-1">
                <DollarSign className="w-3 h-3" />
                {parcel.acquisition_price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
              </span>
            )}
          </div>
        </div>
        {isSelected && (
          <div className="w-6 h-6 rounded-full border-2 border-primary flex items-center justify-center flex-shrink-0">
            <div className="w-2.5 h-2.5 rounded-full bg-primary" />
          </div>
        )}
      </div>
    </button>
  );
}

function ParcelListItem({
  parcel,
  isSelected,
  onClick,
  locale,
}: {
  parcel: MapParcel;
  isSelected: boolean;
  onClick: () => void;
  locale: string;
}) {
  const t = useTranslations('landParcels');
  const statusColors: Record<string, string> = {
    prospecting: 'bg-blue-100 text-blue-700',
    under_negotiation: 'bg-amber-100 text-amber-700',
    due_diligence: 'bg-violet-100 text-violet-700',
    acquired: 'bg-green-100 text-green-700',
    disposed: 'bg-red-100 text-red-700',
    archived: 'bg-gray-100 text-gray-700',
  };

  const statusLabels: Record<string, string> = {
    prospecting: t('status.prospecting'),
    under_negotiation: t('status.under_negotiation'),
    due_diligence: t('status.due_diligence'),
    acquired: t('status.acquired'),
    disposed: t('status.disposed'),
    archived: t('status.archived'),
  };

  return (
    <button
      onClick={onClick}
      className={`w-full px-4 py-3 rounded-lg border transition-all flex items-center gap-4 ${
        isSelected
          ? 'border-primary bg-primary/5'
          : 'border-transparent hover:bg-surface-muted'
      }`}
    >
      <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: statusColors[parcel.status].replace('bg-', '').replace(' text-', '') + '20' }}>
        <MapPin className="w-5 h-5" style={{ color: statusColors[parcel.status].replace('bg-', '').replace(' text-', '') }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span className="font-medium text-text-primary truncate">{parcel.reference}</span>
          <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusColors[parcel.status]}`}>
            {statusLabels[parcel.status]}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm text-text-secondary">
          {parcel.address?.city && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {parcel.address.city}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Tag className="w-3 h-3" />
            {parcel.area_sqm.toLocaleString('fr-FR')} m²
          </span>
          {parcel.acquisition_price && (
            <span className="flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              {parcel.acquisition_price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
            </span>
          )}
        </div>
      </div>
      {isSelected && (
        <div className="w-6 h-6 rounded-full border-2 border-primary flex items-center justify-center flex-shrink-0">
          <div className="w-2.5 h-2.5 rounded-full bg-primary" />
        </div>
      )}
    </button>
  );
}

function ParcelDetailPanel({ parcel, locale }: { parcel: MapParcel; locale: string }) {
  const t = useTranslations('landParcels');

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Basic Info */}
      <div className="md:col-span-2 space-y-4">
        <h4 className="font-medium text-text-primary flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          {t('detail.basic_info')}
        </h4>
        <dl className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <dt className="text-sm text-text-secondary">{t('fields.reference')}</dt>
            <dd className="font-medium text-text-primary">{parcel.reference}</dd>
          </div>
          {parcel.cadastre_ref && (
            <div className="grid grid-cols-2 gap-2">
              <dt className="text-sm text-text-secondary">{t('fields.cadastre')}</dt>
              <dd className="font-medium text-text-primary">{parcel.cadastre_ref}</dd>
            </div>
          )}
          {parcel.address?.formatted && (
            <div className="grid grid-cols-2 gap-2">
              <dt className="text-sm text-text-secondary">{t('fields.address')}</dt>
              <dd className="font-medium text-text-primary">{parcel.address.formatted}</dd>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <dt className="text-sm text-text-secondary">{t('fields.area')}</dt>
            <dd className="font-medium text-text-primary">{parcel.area_sqm.toLocaleString('fr-FR')} m²</dd>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <dt className="text-sm text-text-secondary">{t('fields.status')}</dt>
            <dd className="font-medium text-text-primary">{t(`status.${parcel.status}`)}</dd>
          </div>
        </dl>
      </div>

      {/* Financial Info */}
      <div className="space-y-4">
        <h4 className="font-medium text-text-primary flex items-center gap-2">
          <DollarSign className="w-4 h-4" />
          {t('detail.financial')}
        </h4>
        <dl className="space-y-3">
          {parcel.acquisition_price && (
            <div className="grid grid-cols-2 gap-2">
              <dt className="text-sm text-text-secondary">{t('fields.acquisition_price')}</dt>
              <dd className="font-medium text-text-primary">
                {parcel.acquisition_price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
              </dd>
            </div>
          )}
          {parcel.current_value && (
            <div className="grid grid-cols-2 gap-2">
              <dt className="text-sm text-text-secondary">{t('fields.current_value')}</dt>
              <dd className="font-medium text-text-primary">
                {parcel.current_value.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
              </dd>
            </div>
          )}
          {parcel.acquisition_price && parcel.current_value && (
            <div className="grid grid-cols-2 gap-2">
              <dt className="text-sm text-text-secondary">{t('fields.appreciation')}</dt>
              <dd className="font-medium text-green-600">
                {((parcel.current_value - parcel.acquisition_price) / parcel.acquisition_price * 100).toFixed(1)}%
              </dd>
            </div>
          )}
          {parcel.acquisition_date && (
            <div className="grid grid-cols-2 gap-2">
              <dt className="text-sm text-text-secondary">{t('fields.acquisition_date')}</dt>
              <dd className="font-medium text-text-primary">
                {new Date(parcel.acquisition_date).toLocaleDateString(locale)}
              </dd>
            </div>
          )}
        </dl>
      </div>

      {/* Actions */}
      <div className="space-y-4">
        <h4 className="font-medium text-text-primary">{t('detail.actions')}</h4>
        <div className="space-y-2">
          <Button variant="outline" className="w-full justify-start gap-2">
            <MapPin className="w-4 h-4" />
            {t('actions.view_on_map')}
          </Button>
          <Button variant="outline" className="w-full justify-start gap-2">
            <Tag className="w-4 h-4" />
            {t('actions.edit')}
          </Button>
          <Button variant="outline" className="w-full justify-start gap-2">
            <DollarSign className="w-4 h-4" />
            {t('actions.valuation')}
          </Button>
          <Button variant="outline" className="w-full justify-start gap-2">
            <MapPin className="w-4 h-4" />
            {t('actions.documents')}
          </Button>
        </div>
      </div>
    </div>
  );
}
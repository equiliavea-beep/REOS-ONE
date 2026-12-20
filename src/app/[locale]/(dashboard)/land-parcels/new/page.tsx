'use client';

import { useState, useCallback, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GoogleMap, MapControls, MapParcel } from '@/components/maps/GoogleMap';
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
  ArrowLeft,
  Save,
  X,
  Undo,
  Redo,
  HelpCircle,
} from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'prospecting', label: 'parcels.status.prospecting' },
  { value: 'under_negotiation', label: 'parcels.status.under_negotiation' },
  { value: 'due_diligence', label: 'parcels.status.due_diligence' },
  { value: 'acquired', label: 'parcels.status.acquired' },
  { value: 'disposed', label: 'parcels.status.disposed' },
  { value: 'archived', label: 'parcels.status.archived' },
];

const CURRENCY_OPTIONS = [
  { value: 'EUR', label: 'currency.EUR' },
  { value: 'USD', label: 'currency.USD' },
  { value: 'GBP', label: 'currency.GBP' },
  { value: 'CHF', label: 'currency.CHF' },
  { value: 'CAD', label: 'currency.CAD' },
  { value: 'AUD', label: 'currency.AUD' },
  { value: 'JPY', label: 'currency.JPY' },
  { value: 'CNY', label: 'currency.CNY' },
  { value: 'MAD', label: 'currency.MAD' },
];

interface Coordinates {
  lat: number;
  lng: number;
}

interface ParcelGeometry {
  type: 'Polygon' | 'MultiPolygon';
  coordinates: number[][][] | number[][][][];
}

interface FormParcel {
  id?: string;
  reference: string;
  cadastre_ref: string;
  status: string;
  geometry: ParcelGeometry | null;
  address: {
    formatted: string;
    street: string;
    city: string;
    postal_code: string;
    country: string;
  };
  acquisition_price: number | null;
  acquisition_currency: string;
  acquisition_date: string | null;
  notes: string;
}

const DEFAULT_CENTER: Coordinates = { lat: 48.8566, lng: 2.3522 };
const DEFAULT_ZOOM = 13;

const INITIAL_FORM: FormParcel = {
  reference: '',
  cadastre_ref: '',
  status: 'prospecting',
  geometry: null,
  address: {
    formatted: '',
    street: '',
    city: '',
    postal_code: '',
    country: 'France',
  },
  acquisition_price: null,
  acquisition_currency: 'EUR',
  acquisition_date: null,
  notes: '',
};

export default function NewParcelPage() {
  const t = useTranslations('landParcels');
  const router = useRouter();
  const pathname = usePathname();
  const locale = pathname.split('/')[1];
  const { organization, project } = useAuth();

  const [formData, setFormData] = useState<FormParcel>(INITIAL_FORM);
  const [mapCenter, setMapCenter] = useState<Coordinates>(DEFAULT_CENTER);
  const [mapZoom, setMapZoom] = useState(DEFAULT_ZOOM);
  const [drawMode, setDrawMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [geometryHistory, setGeometryHistory] = useState<ParcelGeometry[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showHelp, setShowHelp] = useState(false);

  // Calculate area from geometry
  const calculateArea = useCallback((geometry: ParcelGeometry): number => {
    if (!geometry || geometry.type !== 'Polygon' || !geometry.coordinates[0]) return 0;

    const coords = geometry.coordinates[0] as number[][];
    if (coords.length < 3) return 0;

    // Shoelace formula for polygon area (approximate for lat/lng)
    let area = 0;
    for (let i = 0; i < coords.length - 1; i++) {
      const [lng1, lat1] = coords[i];
      const [lng2, lat2] = coords[i + 1];
      area += (lng2 - lng1) * (lat2 + lat1);
    }
    // Convert to square meters (rough approximation)
    return Math.abs(area) * 111320 * 111320 * Math.cos((coords[0][1] * Math.PI) / 180);
  }, []);

  // Calculate centroid from geometry
  const calculateCentroid = useCallback((geometry: ParcelGeometry): Coordinates | null => {
    if (!geometry || geometry.type !== 'Polygon' || !geometry.coordinates[0]) return null;

    const coords = geometry.coordinates[0] as number[][];
    if (coords.length < 3) return null;

    let lng = 0, lat = 0;
    for (const [cLng, cLat] of coords.slice(0, -1)) {
      lng += cLng;
      lat += cLat;
    }
    return { lat: lat / (coords.length - 1), lng: lng / (coords.length - 1) };
  }, []);

  // Handle draw complete
  const handleDrawComplete = useCallback((geometry: ParcelGeometry) => {
    const area = calculateArea(geometry);
    const centroid = calculateCentroid(geometry);

    // Add to history for undo/redo
    setGeometryHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(geometry);
      return newHistory;
    });
    setHistoryIndex(prev => prev + 1);

    setFormData(prev => ({
      ...prev,
      geometry,
                }));
    setDrawMode(false);
  }, [calculateArea, calculateCentroid, historyIndex]);

  // Handle map click (when not in draw mode)
  const handleMapClick = useCallback((coordinates: Coordinates) => {
    if (!drawMode) {
      setMapCenter(coordinates);
    }
  }, [drawMode]);

  // Handle parcel click on map
  const handleParcelClick = useCallback((parcel: MapParcel) => {
    if (parcel.centroid) {
      setMapCenter(parcel.centroid);
      setMapZoom(16);
    }
  }, []);

  // Undo geometry
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      const geometry = geometryHistory[newIndex];
      const area = calculateArea(geometry);
      const centroid = calculateCentroid(geometry);

      setHistoryIndex(newIndex);
      setFormData(prev => ({
        ...prev,
        geometry,
                      }));
    }
  }, [historyIndex, geometryHistory, calculateArea, calculateCentroid]);

  // Redo geometry
  const handleRedo = useCallback(() => {
    if (historyIndex < geometryHistory.length - 1) {
      const newIndex = historyIndex + 1;
      const geometry = geometryHistory[newIndex];
      const area = calculateArea(geometry);
      const centroid = calculateCentroid(geometry);

      setHistoryIndex(newIndex);
      setFormData(prev => ({
        ...prev,
        geometry,
                      }));
    }
  }, [historyIndex, geometryHistory, calculateArea, calculateCentroid]);

  // Clear geometry
  const handleClearGeometry = useCallback(() => {
    setGeometryHistory([]);
    setHistoryIndex(-1);
    setFormData(prev => ({
      ...prev,
      geometry: null,
    }));
    setDrawMode(false);
  }, []);

  // Center map on drawn geometry
  const handleCenterMap = useCallback(() => {
    if (formData.geometry && formData.geometry.type === 'Polygon' && formData.geometry.coordinates[0]) {
      const coords = formData.geometry.coordinates[0] as number[][];
      const centroid = calculateCentroid(formData.geometry);
      if (centroid) {
        setMapCenter(centroid);
        setMapZoom(16);
        return;
      }
    }
    setMapCenter(DEFAULT_CENTER);
    setMapZoom(DEFAULT_ZOOM);
  }, [formData.geometry, calculateCentroid]);

  // Locate user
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

  // Validate form
  const validateForm = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.reference.trim()) {
      newErrors.reference = t('validation.reference_required');
    }
    if (!formData.cadastre_ref.trim()) {
      newErrors.cadastre_ref = t('validation.cadastre_required');
    }
    if (!formData.geometry) {
      newErrors.geometry = t('validation.geometry_required');
    }
    if (!formData.address.city.trim()) {
      newErrors.city = t('validation.city_required');
    }
    if (!formData.address.postal_code.trim()) {
      newErrors.postal_code = t('validation.postal_code_required');
    }
    if (formData.acquisition_price !== null && formData.acquisition_price < 0) {
      newErrors.acquisition_price = t('validation.positive_price');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, t]);

  // Handle submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    if (!organization?.id) {
      alert(t('validation.organization_required'));
      return;
    }
    if (!project?.id) {
      alert(t('validation.project_required'));
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/parcels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organization_id: organization.id,
          project_id: project.id,
          reference: formData.reference,
          cadastre_ref: formData.cadastre_ref,
          status: formData.status,
          geometry: formData.geometry,
          address: formData.address,
          acquisition_price: formData.acquisition_price,
          acquisition_currency: formData.acquisition_currency,
          acquisition_date: formData.acquisition_date,
          notes: formData.notes,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || t('validation.submit_error'));
      }

      const parcel = await response.json();
      router.push(`/${locale}/land-parcels/${parcel.id}`);
    } catch (error) {
      console.error('Error creating parcel:', error);
      alert(error instanceof Error ? error.message : t('validation.submit_error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle input changes
  const handleChange = useCallback((field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  }, [errors]);

  const handleAddressChange = useCallback((field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      address: { ...prev.address, [field]: value },
      // Auto-update formatted address
      ...(field !== 'formatted' && {
        address: {
          ...prev.address,
          [field]: value,
          formatted: [
            prev.address.street,
            prev.address.postal_code + ' ' + prev.address.city,
            prev.address.country,
          ].filter(Boolean).join(', '),
        },
      }),
    }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  }, [errors]);

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Page Header */}
      <div className="border-b border-border-primary bg-white">
        <div className="container-custom px-4 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => router.back()}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-text-primary">{t('new.title')}</h1>
                <p className="text-text-secondary mt-1">{t('new.subtitle')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={() => router.push(`/${locale}/land-parcels`)}>
                <X className="w-4 h-4 mr-2" />
                {t('actions.cancel')}
              </Button>
              <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
                <Save className="w-4 h-4" />
                {isSubmitting ? t('actions.saving') : t('actions.save')}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container-custom px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Panel - Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  {t('form.basic_info')}
                </CardTitle>
                <CardDescription>{t('form.basic_info_description')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="reference">{t('fields.reference')} *</Label>
                    <Input
                      id="reference"
                      value={formData.reference}
                      onChange={(e) => handleChange('reference', e.target.value)}
                      placeholder={t('fields.reference_placeholder')}
                      error={!!errors.reference}
                    />
                    {errors.reference && <p className="mt-1 text-sm text-red-600">{errors.reference}</p>}
                  </div>
                  <div>
                    <Label htmlFor="cadastre_ref">{t('fields.cadastre')} *</Label>
                    <Input
                      id="cadastre_ref"
                      value={formData.cadastre_ref}
                      onChange={(e) => handleChange('cadastre_ref', e.target.value)}
                      placeholder={t('fields.cadastre_placeholder')}
                      error={!!errors.cadastre_ref}
                    />
                    {errors.cadastre_ref && <p className="mt-1 text-sm text-red-600">{errors.cadastre_ref}</p>}
                  </div>
                </div>

                <div>
                  <Label htmlFor="status">{t('fields.status')}</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => handleChange('status', value)}
                  >
                    <SelectTrigger id="status">
                      <SelectValue placeholder={t('fields.select_status')} />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {t(opt.label)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="notes">{t('fields.notes')}</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => handleChange('notes', e.target.value)}
                    placeholder={t('fields.notes_placeholder')}
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Address Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  {t('form.address_info')}
                </CardTitle>
                <CardDescription>{t('form.address_info_description')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="street">{t('fields.street')}</Label>
                  <Input
                    id="street"
                    value={formData.address.street}
                    onChange={(e) => handleAddressChange('street', e.target.value)}
                    placeholder={t('fields.street_placeholder')}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">{t('fields.city')} *</Label>
                    <Input
                      id="city"
                      value={formData.address.city}
                      onChange={(e) => handleAddressChange('city', e.target.value)}
                      placeholder={t('fields.city_placeholder')}
                      error={!!errors.city}
                    />
                    {errors.city && <p className="mt-1 text-sm text-red-600">{errors.city}</p>}
                  </div>
                  <div>
                    <Label htmlFor="postal_code">{t('fields.postal_code')} *</Label>
                    <Input
                      id="postal_code"
                      value={formData.address.postal_code}
                      onChange={(e) => handleAddressChange('postal_code', e.target.value)}
                      placeholder={t('fields.postal_code_placeholder')}
                      error={!!errors.postal_code}
                    />
                    {errors.postal_code && <p className="mt-1 text-sm text-red-600">{errors.postal_code}</p>}
                  </div>
                </div>
                <div>
                  <Label htmlFor="country">{t('fields.country')}</Label>
                  <Input
                    id="country"
                    value={formData.address.country}
                    onChange={(e) => handleAddressChange('country', e.target.value)}
                    placeholder={t('fields.country_placeholder')}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Financial Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  {t('form.financial_info')}
                </CardTitle>
                <CardDescription>{t('form.financial_info_description')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="acquisition_price">{t('fields.acquisition_price')}</Label>
                  <Input
                    id="acquisition_price"
                    type="number"
                    step="1000"
                    min="0"
                    value={formData.acquisition_price ?? ''}
                    onChange={(e) => handleChange('acquisition_price', e.target.value ? parseFloat(e.target.value) : null)}
                    placeholder={t('fields.price_placeholder')}
                    error={!!errors.acquisition_price}
                  />
                  {errors.acquisition_price && <p className="mt-1 text-sm text-red-600">{errors.acquisition_price}</p>}
                </div>
                <div>
                  <Label htmlFor="acquisition_currency">{t('fields.acquisition_currency')}</Label>
                  <Select
                    value={formData.acquisition_currency}
                    onValueChange={(value) => handleChange('acquisition_currency', value)}
                  >
                    <SelectTrigger id="acquisition_currency">
                      <SelectValue placeholder={t('fields.select_currency')} />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCY_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {t(opt.label)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="acquisition_date">{t('fields.acquisition_date')}</Label>
                  <Input
                    id="acquisition_date"
                    type="date"
                    value={formData.acquisition_date ?? ''}
                    onChange={(e) => handleChange('acquisition_date', e.target.value || null)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Geometry Information */}
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Map className="w-4 h-4" />
                    {t('form.geometry_info')}
                  </CardTitle>
                  <CardDescription>{t('form.geometry_info_description')}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleUndo}
                    disabled={historyIndex <= 0}
                    className="gap-1"
                  >
                    <Undo className="w-4 h-4" />
                    {t('actions.undo')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRedo}
                    disabled={historyIndex >= geometryHistory.length - 1}
                    className="gap-1"
                  >
                    <Redo className="w-4 h-4" />
                    {t('actions.redo')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClearGeometry}
                    disabled={!formData.geometry}
                    className="gap-1"
                  >
                    <X className="w-4 h-4" />
                    {t('actions.clear')}
                  </Button>
                  <Button
                    variant={drawMode ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setDrawMode(!drawMode)}
                    className="gap-1"
                  >
                    <MapPin className="w-4 h-4" />
                    {drawMode ? t('actions.cancel_draw') : t('actions.draw_parcel')}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Mini Map for Geometry Editing */}
                <div className="relative">
                  <GoogleMap
                    apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''}
                    center={mapCenter}
                    zoom={mapZoom}
                    parcels={formData.geometry ? [{
                      id: 'temp',
                      reference: formData.reference || t('form.new_parcel'),
                      geometry: formData.geometry,
                      status: formData.status,
                      address: formData.address,
                      acquisition_price: formData.acquisition_price || undefined,
                      area_sqm: calculateArea(formData.geometry),
                    }] : []}
                    selectedParcelId={formData.geometry ? 'temp' : undefined}
                    onParcelClick={handleParcelClick}
                    onMapClick={handleMapClick}
                    drawMode={drawMode}
                    onDrawComplete={handleDrawComplete}
                    height="400px"
                    className="rounded-lg"
                    mapType="satellite"
                    showControls={true}
                  />
                  {drawMode && (
                    <div className="absolute top-4 left-4 right-4 bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg shadow-lg text-center text-sm font-medium animate-pulse">
                      {t('map.draw_instructions')}
                    </div>
                  )}
                </div>

                {/* Geometry Stats */}
                {formData.geometry && (
                  <div className="grid grid-cols-3 gap-4 p-4 bg-surface-muted rounded-lg">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-text-primary">
                        {calculateArea(formData.geometry).toLocaleString('fr-FR', { maximumFractionDigits: 0 })}
                      </p>
                      <p className="text-sm text-text-secondary">{t('fields.area_sqm')}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-text-primary">
                        {(calculateCentroid(formData.geometry) ? `${calculateCentroid(formData.geometry)!.lat.toFixed(6)}, ${calculateCentroid(formData.geometry)!.lng.toFixed(6)}` : '—')}
                      </p>
                      <p className="text-sm text-text-secondary">{t('fields.centroid')}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-text-primary">
                        {formData.geometry.type === 'Polygon'
                          ? formData.geometry.coordinates[0].length - 1
                          : '—'}
                      </p>
                      <p className="text-sm text-text-secondary">{t('fields.vertices')}</p>
                    </div>
                  </div>
                )}

                {errors.geometry && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" />
                    {errors.geometry}
                  </p>
                )}

                {/* Help Panel */}
                {showHelp && (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2 flex items-center gap-2">
                      <HelpCircle className="w-4 h-4" />
                      {t('map.draw_help_title')}
                    </h4>
                    <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
                      <li>{t('map.draw_help_1')}</li>
                      <li>{t('map.draw_help_2')}</li>
                      <li>{t('map.draw_help_3')}</li>
                      <li>{t('map.draw_help_4')}</li>
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Map & Preview */}
          <div className="lg:col-span-1 space-y-6">
            {/* Map Controls */}
            <Card className="sticky top-24">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Map className="w-4 h-4" />
                  {t('map.title')}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <MapControls
                  mapType="satellite"
                  onMapTypeChange={() => {}}
                  onCenterMap={handleCenterMap}
                  onToggleDrawMode={() => setDrawMode(!drawMode)}
                  drawMode={drawMode}
                  onLocateUser={handleLocateUser}
                />
              </CardContent>
            </Card>

            {/* Preview Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  {t('preview.title')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-text-secondary">{t('fields.reference')}</p>
                    <p className="font-medium text-text-primary">{formData.reference || t('preview.not_set')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary">{t('fields.cadastre')}</p>
                    <p className="font-medium text-text-primary">{formData.cadastre_ref || t('preview.not_set')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary">{t('fields.status')}</p>
                    <p className="font-medium text-text-primary">
                      {STATUS_OPTIONS.find(o => o.value === formData.status)?.label
                        ? t(STATUS_OPTIONS.find(o => o.value === formData.status)!.label)
                        : t('preview.not_set')}
                    </p>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-sm text-text-secondary">{t('fields.area')}</p>
                    <p className="font-medium text-text-primary">
                      {formData.geometry ? `${calculateArea(formData.geometry).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} m²` : t('preview.not_set')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-text-secondary">{t('fields.address')}</p>
                    <p className="font-medium text-text-primary">
                      {formData.address.formatted || t('preview.not_set')}
                    </p>
                  </div>
                  {formData.acquisition_price && (
                    <div>
                      <p className="text-sm text-text-secondary">{t('fields.acquisition_price')}</p>
                      <p className="font-medium text-text-primary">
                        {formData.acquisition_price.toLocaleString('fr-FR', { style: 'currency', currency: formData.acquisition_currency })}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-border-primary flex items-center justify-between">
                  <Button variant="outline" className="w-full sm:w-auto" onClick={() => router.push(`/${locale}/land-parcels`)}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    {t('actions.back_to_list')}
                  </Button>
                  <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full sm:w-auto gap-2">
                    <Save className="w-4 h-4" />
                    {isSubmitting ? t('actions.saving') : t('actions.create_parcel')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
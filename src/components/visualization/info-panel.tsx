'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Info, Activity, MapPin, Stethoscope } from 'lucide-react';
import type { Scenario } from './control-panel';
import { useLanguage } from '@/lib/i18n';

interface InfoPanelProps {
  currentScenario: Scenario | null;
  showTumor: boolean;
  breastMode: 'left' | 'right' | 'both';
  manualPosition: [number, number, number];
  isManualMode: boolean;
}

export function InfoPanel({
  currentScenario,
  showTumor,
  breastMode,
  manualPosition,
  isManualMode
}: InfoPanelProps) {
  const { t, scenarioName } = useLanguage();

  const getBreastModeLabel = () => {
    switch (breastMode) {
      case 'left': return t('leftBreast');
      case 'right': return t('rightBreast');
      case 'both': return t('bothBreasts');
    }
  };

  const getTumorStatus = () => {
    if (!showTumor) return { label: t('notVisible'), variant: 'secondary' as const };
    if (isManualMode) return { label: t('manualMode'), variant: 'default' as const };
    if (currentScenario?.hasTumor) return { label: t('detected'), variant: 'destructive' as const };
    return { label: t('noTumor'), variant: 'secondary' as const };
  };

  const tumorStatus = getTumorStatus();

  const getQuadrantInfo = () => {
    if (!currentScenario?.hasTumor) return null;

    const quadrantNames: Record<string, { name: string; description: string }> = {
      'kuadran_I': {
        name: t('quadrantIName'),
        description: t('quadrantIDesc')
      },
      'kuadran_II': {
        name: t('quadrantIIName'),
        description: t('quadrantIIDesc')
      },
      'kuadran_III': {
        name: t('quadrantIIIName'),
        description: t('quadrantIIIDesc')
      },
      'kuadran_IV': {
        name: t('quadrantIVName'),
        description: t('quadrantIVDesc')
      },
      'dengan_tumor': {
        name: t('centerName'),
        description: t('centerDesc')
      }
    };

    return quadrantNames[currentScenario.name] || null;
  };

  const quadrantInfo = getQuadrantInfo();

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Stethoscope className="h-5 w-5" />
          {t('medicalInfo')}
        </CardTitle>
        <CardDescription>
          {t('medicalInfoDesc')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{t('activeScenario')}</span>
            <Badge variant={currentScenario ? 'default' : 'secondary'}>
              {currentScenario ? scenarioName(currentScenario) : t('none')}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{t('displayMode')}</span>
            <Badge variant="outline">{getBreastModeLabel()}</Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{t('tumorStatus')}</span>
            <Badge variant={tumorStatus.variant}>{tumorStatus.label}</Badge>
          </div>
        </div>

        <Separator />

        {/* Position Info */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">{t('tumorPosition')}</span>
          </div>
          <div className="bg-muted/50 rounded-lg p-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-xs text-muted-foreground">X</div>
                <div className="font-mono font-bold">
                  {isManualMode ? manualPosition[0].toFixed(2) : (currentScenario?.offsetX?.toFixed(2) || '0.00')}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Y</div>
                <div className="font-mono font-bold">
                  {isManualMode ? manualPosition[1].toFixed(2) : (currentScenario?.offsetY?.toFixed(2) || '0.00')}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Z</div>
                <div className="font-mono font-bold">
                  {isManualMode ? manualPosition[2].toFixed(2) : (currentScenario?.offsetZ?.toFixed(2) || '0.00')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quadrant Information */}
        {quadrantInfo && (
          <>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{t('anatomicalLocation')}</span>
              </div>
              <div className="bg-rose-50 dark:bg-rose-950/20 rounded-lg p-3 border border-rose-200 dark:border-rose-800">
                <div className="font-medium text-rose-700 dark:text-rose-400">
                  {quadrantInfo.name}
                </div>
                <div className="text-xs text-rose-600 dark:text-rose-500 mt-1">
                  {quadrantInfo.description}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Medical Quadrant Reference */}
        <Separator />
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">{t('quadrantReference')}</span>
          </div>
          <div className="bg-muted/50 rounded-lg p-3">
            <div className="grid grid-cols-3 gap-1 text-xs">
              <div></div>
              <div className="bg-yellow-100 dark:bg-yellow-900/30 rounded p-2 text-center border border-yellow-300">
                <div className="font-semibold text-yellow-700">II</div>
                <div className="text-muted-foreground text-xs">{t('quadrantUpper')}</div>
              </div>
              <div></div>
              <div className="bg-green-100 dark:bg-green-900/30 rounded p-2 text-center border border-green-300">
                <div className="font-semibold text-green-700">III</div>
                <div className="text-muted-foreground text-xs">{t('quadrantLeft')}</div>
              </div>
              <div className="bg-gray-100 rounded p-2 text-center">
                <div className="font-semibold text-gray-500">•</div>
              </div>
              <div className="bg-red-100 dark:bg-red-900/30 rounded p-2 text-center border border-red-300">
                <div className="font-semibold text-red-700">I</div>
                <div className="text-muted-foreground text-xs">{t('quadrantRight')}</div>
              </div>
              <div></div>
              <div className="bg-blue-100 dark:bg-blue-900/30 rounded p-2 text-center border border-blue-300">
                <div className="font-semibold text-blue-700">IV</div>
                <div className="text-muted-foreground text-xs">{t('quadrantLower')}</div>
              </div>
              <div></div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

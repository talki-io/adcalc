import { FunnelParamsPanel } from './FunnelParamsPanel';
import { QuickCalcTable } from './QuickCalcTable';
import { ScenarioMatrix } from './ScenarioMatrix';
import { ScenarioOverview } from './ScenarioOverview';

export function FunnelPage() {
  return (
    <>
      <ScenarioOverview />
      <FunnelParamsPanel />
      <QuickCalcTable />
      <ScenarioMatrix />
    </>
  );
}

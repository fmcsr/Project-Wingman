import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

const InspectorLayerContext = createContext<HTMLElement | null>(null);

type InspectorLayerHostProps = {
  /** Class that places the layer over the scene. */
  className?: string;
  children: ReactNode;
};

/**
 * Provides the unclipped layer that explainer balloons are drawn in. The layer comes after everything the host holds,
 * which can be a whole grid of examples, so in DOM order a balloon can be far from its example. Tab order keeps them
 * together: the example moves focus into its pinned balloon and back (see useInspectSurface).
 */
export function InspectorLayerHost({ className, children }: InspectorLayerHostProps) {
  const [layer, setLayer] = useState<HTMLDivElement | null>(null);

  return (
    <InspectorLayerContext value={layer}>
      {children}
      <div ref={setLayer} className={className} />
    </InspectorLayerContext>
  );
}

export function useInspectorLayer() {
  return useContext(InspectorLayerContext);
}

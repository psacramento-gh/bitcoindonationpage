import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import {
  desktopNodes,
  desktopRoutes,
  mobileNodes,
  mobileRoutes,
  type NetworkNode,
  type NetworkRoute,
} from "./donation-network-data";

type DonationNetworkProps = {
  className?: string;
};

const DESKTOP_MASK =
  "radial-gradient(ellipse 55% 48% at 50% 45%, transparent 0%, transparent 28%, rgba(0,0,0,0.25) 52%, black 78%)";

const MOBILE_MASK =
  "radial-gradient(ellipse 65% 55% at 50% 48%, transparent 0%, transparent 32%, rgba(0,0,0,0.3) 55%, black 80%)";

function NetworkNodeCircle({ node }: { node: NetworkNode }) {
  return (
    <g>
      <circle cx={node.cx} cy={node.cy} r={5} fill="var(--foreground)" opacity={0.08} />
      <circle cx={node.cx} cy={node.cy} r={2.25} fill="var(--foreground)" opacity={0.35} />
    </g>
  );
}

function NetworkComposition({
  className,
  nodes,
  routes,
  maskImage,
}: {
  className?: string;
  nodes: NetworkNode[];
  routes: NetworkRoute[];
  maskImage: string;
}) {
  const animatedRoutes = routes.filter((route) => route.animate);

  return (
    <div
      className={cn("absolute inset-0", className)}
      style={{
        WebkitMaskImage: maskImage,
        maskImage,
      }}
    >
      <svg
        viewBox="0 0 1000 600"
        preserveAspectRatio="xMidYMid slice"
        className="absolute -inset-[10%] h-[120%] w-[120%]"
        aria-hidden="true"
      >
        {routes.map((route) => (
          <path
            key={route.id}
            id={route.id}
            d={route.path}
            fill="none"
            stroke="var(--border)"
            strokeWidth={1}
            strokeOpacity={route.strokeOpacity}
          />
        ))}
        {nodes.map((node) => (
          <NetworkNodeCircle key={node.id} node={node} />
        ))}
      </svg>

      <div className="absolute -inset-[10%] h-[120%] w-[120%]">
        <svg
          viewBox="0 0 1000 600"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          aria-hidden="true"
        >
          {animatedRoutes.map((route) => (
            <g
              key={route.id}
              className="donation-network-particle"
              style={
                {
                  offsetPath: `path("${route.path}")`,
                  "--duration": `${route.duration}s`,
                  "--delay": `${route.delay}s`,
                } as CSSProperties
              }
            >
              <circle r={5} fill="var(--primary)" opacity={0.12} />
              <circle r={2.5} fill="var(--primary)" opacity={0.65} />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

export function DonationNetwork({ className }: DonationNetworkProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none animate-in fade-in select-none duration-700",
        className,
      )}
    >
      <NetworkComposition
        className="hidden md:block"
        nodes={desktopNodes}
        routes={desktopRoutes}
        maskImage={DESKTOP_MASK}
      />
      <NetworkComposition
        className="block md:hidden"
        nodes={mobileNodes}
        routes={mobileRoutes}
        maskImage={MOBILE_MASK}
      />
    </div>
  );
}

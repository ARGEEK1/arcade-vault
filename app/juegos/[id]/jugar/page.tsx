import { Suspense } from "react";
import { GAMES } from "@/lib/games";
import { GamePlayerLoader } from "./game-player-loader";

export function generateStaticParams() {
  return GAMES.map((g) => ({ id: g.id }));
}

function PlayerSkeleton() {
  return (
    <div className="av-player">
      <div className="crt">
        <div className="crt-screen"></div>
      </div>
    </div>
  );
}

export default function PlayPage({
  params,
}: PageProps<"/juegos/[id]/jugar">) {
  return (
    <Suspense fallback={<PlayerSkeleton />}>
      <GamePlayerLoader params={params} />
    </Suspense>
  );
}

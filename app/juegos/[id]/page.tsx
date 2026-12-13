import { Suspense } from "react";
import { GAMES } from "@/lib/games";
import { GameDetail } from "./game-detail";

export function generateStaticParams() {
  return GAMES.map((g) => ({ id: g.id }));
}

function DetailSkeleton() {
  return (
    <div className="av-detail">
      <div>
        <div className="detail-cover"></div>
      </div>
      <aside>
        <div className="leaderboard">
          <h3>MEJORES PUNTUACIONES</h3>
        </div>
      </aside>
    </div>
  );
}

export default function GameDetailPage({ params }: PageProps<"/juegos/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <GameDetail params={params} />
    </Suspense>
  );
}

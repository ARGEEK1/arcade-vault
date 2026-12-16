import { redirect } from "next/navigation";

// Temporal (SPEC 02, paso 1): se sustituye por <Home /> en el paso 6.
export default function Home() {
  redirect("/juegos");
}

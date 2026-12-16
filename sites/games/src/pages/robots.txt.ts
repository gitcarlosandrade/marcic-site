import releaseMode from "../../../../shared/release-mode.json";
import { robotsTxt } from "@marcic/ui/seo/robots.ts";
import { site } from "../site.ts";

export function GET() {
  return new Response(robotsTxt(releaseMode.mode, site.origin), { headers: { "content-type": "text/plain; charset=utf-8" } });
}

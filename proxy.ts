import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { OD_COOKIE, odFromParams } from "@/lib/feedback-format";
import { CHANNEL_COOKIE, channelFromParams } from "@/lib/products";

// 1) Atribuce kanálu: ?ref= / utm_source / utm_campaign se uloží do cookie (30 dní),
//    aby přežila až k odeslání poptávky.
// 2) Osobní odkaz ?od=jmeno se uloží do cookie a přidá se ke zpětné vazbě toho člověka.
// 3) Administrace (/admin) jen po přihlášení (admina hlídá requireAdmin()); zbytek webu je veřejný.
export default async function proxy(request: NextRequest) {
  const response = request.nextUrl.pathname.startsWith("/admin")
    ? await auth().middleware({ loginUrl: "/prihlaseni" })(request)
    : NextResponse.next();

  const channel = channelFromParams(request.nextUrl.searchParams);
  if (channel) {
    response.cookies.set(CHANNEL_COOKIE, channel, { maxAge: 60 * 60 * 24 * 30, sameSite: "lax", path: "/" });
  }
  const od = odFromParams(request.nextUrl.searchParams);
  if (od) {
    response.cookies.set(OD_COOKIE, od, { maxAge: 60 * 60 * 24 * 90, sameSite: "lax", path: "/" });
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|txt)$).*)"],
};

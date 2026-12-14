"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { trackMetaEvent } from "./metaPixelEvents";

const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;

// Routes where the pixel must not load at all (no PageView either).
// /enquete, /enquete-adultes: one-time surveys, kept out of Meta retargeting audiences.
// /teacher-availability: internal staff form, not marketing traffic.
const pixelDisabledPaths = new Set(["/enquete", "/enquete-adultes", "/teacher-availability"]);

export function MetaPixel() {
  const pathname = usePathname();
  if (!pixelId || pixelDisabledPaths.has(pathname)) return null;

  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${pixelId}');
          fbq('track', 'PageView');
        `}
      </Script>
      <Suspense fallback={null}>
        <MetaPageViewTracker />
      </Suspense>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  );
}

function MetaPageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedPath = useRef(
    typeof window === "undefined"
      ? ""
      : `${window.location.pathname}${window.location.search}`,
  );

  useEffect(() => {
    if (!pixelId) return;

    const query = searchParams.toString();
    const currentPath = query ? `${pathname}?${query}` : pathname;

    if (lastTrackedPath.current === currentPath) return;
    lastTrackedPath.current = currentPath;

    trackMetaEvent("PageView");
  }, [pathname, searchParams]);

  return null;
}

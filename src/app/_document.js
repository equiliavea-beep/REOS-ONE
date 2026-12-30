import Document from 'next/document'

export default function Document() {
  return (
    <html lang="fr">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="google-adsense-account" content="ca-pub-8634052650473065" />
        <link rel="stylesheet" href="/_next/static/immutable/chunks/01fwzoiltwm-1.css" data-precedence="next" />
        {/* AdSense script - will be injected by Next.js or we can add it here */}
      </head>
      <body>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8634052650473065"
          crossorigin="anonymous"
        ></script>
        <script>
          // Initialize AdSense after page load
          window.addEventListener("load", () => {
            (adsbygoogle = window.adsbygoogle || []).push({});
          });
        </script>
        <Children />
      </body>
    </html>
  )
# Tea 20 Cafeteria

Static site for the Jurf 2 branch of Tea 20 Cafeteria in Ajman. Serve this directory with any static host. For GitHub Pages, publish the branch and folder containing index.html. The WhatsApp order form builds a message in the browser and hands it to WhatsApp for the customer to send. It has no payment or order-processing backend.

## Search and local listings

- The canonical origin is https://tea-20.netlify.app/. When adding a page, update the internal links, canonical and Open Graph URLs, JSON-LD, sitemap.xml and _redirects. Keep the sitemap URL in robots.txt aligned with the domain. Update lastmod only for substantive changes.
- Add the public site URL to the verified Google Business Profile and verify the website in Search Console. Submit the sitemap and request indexing.
- Confirm the menu with the café and use café-approved storefront, product and menu images if publishing them directly. The current hero is generated illustrative artwork. The Google listing supplies the address, hours and telephone, and the menu photos inform the category descriptions.
- Keep Google hours and contact details current, and use the real business name and the most specific accurate category. Ask actual customers for honest feedback and reply to reviews.

## Scroll effects and artwork

Serve the repository root over HTTP so the browser can import the local JavaScript modules. No framework or build command is required. The HTML includes the menu, prices and ordering links. The real storefront photo appears in the visit section.

- `table.css` defines the static compositions and loads DM Sans and Fraunces. Their licenses are in `assets/`.
- `table.js` uses native scroll positions to move separate food layers. Reduced motion leaves the still compositions in place.
- `pour.js` uses Canvas 2D for the kettle, liquid and overflow. The glass and kettle artwork share a 710 × 780 glass coordinate system. `drops.js` animates beads between section boundaries. The served glass is also the fallback for reduced motion.
- When changing the menu, check the breakfast and poratta pages and featured dishes against the full menu and test the WhatsApp draft without sending an order. The call and WhatsApp numbers are separate.

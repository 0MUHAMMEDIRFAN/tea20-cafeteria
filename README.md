# Tea 20 Cafeteria

Static site for the Jurf 2 branch of Tea 20 Cafeteria in Ajman. Serve this directory with any static host. For GitHub Pages, publish the branch and folder containing index.html. The WhatsApp order form builds a message in the browser and hands it to WhatsApp for the customer to send. It has no payment or order-processing backend.

## Before public launch

- Verify the final public URL, add it as the canonical URL and structured-data URL, and add an XML sitemap with that URL.
- Add the public site URL to the verified Google Business Profile and verify the website in Search Console. Submit the sitemap and request indexing.
- Confirm the menu with the café and use café-approved storefront, product and menu images if publishing them directly. The current hero is generated illustrative artwork. The Google listing supplies the address, hours and telephone, and the menu photos inform the category descriptions.
- Keep Google hours and contact details current, and use the real business name and the most specific accurate category. Ask actual customers for honest feedback and reply to reviews.

## Scroll effects and artwork

Serve the repository root over HTTP so the browser can import the local JavaScript modules. No framework or build command is required. The HTML includes the menu, prices and ordering links. The real storefront photo appears in the visit section.

- `table.css` defines the static compositions and loads DM Sans and Fraunces. Their licenses are in `assets/`.
- `table.js` uses native scroll positions to move separate food layers. Reduced motion leaves the still compositions in place.
- `pour.js` draws the last part of the chai pour with WebGL2 over the responsive glass image. The glass and the featured shawarma and drink layers are generated illustrations. When updating the glass, export the 540px, 740px and 1060px WebP sizes and check the rim alignment at the start, middle and end of the pour.
- When changing the menu, check the featured dishes against the full menu and test the WhatsApp draft without sending an order. The call and WhatsApp numbers are separate.
